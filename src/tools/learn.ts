import {
  ProtocolError,
  ProtocolErrorCode,
  ResourceTemplate,
  type CallToolResult,
  type McpServer,
} from "@modelcontextprotocol/server";
import * as Sentry from "@sentry/cloudflare";
import { z } from "zod";

import { skills as bundledSkills } from "../generated/skills";
import type { GeneratedSkill } from "../registry/types";
import { queryWords, resolveName, similarNames } from "./names";

/** Where a topic's files live, as in the Agent Skills layout. */
const REFERENCES = "references/";

/**
 * A topic's file by its path (`references/email.md`), or by its bare name
 * (`email.md`), which is how files were named before they moved to references/.
 */
function findFile(skill: GeneratedSkill, file: string): string | undefined {
  const paths = Object.keys(skill.files);
  const path = resolveName(file, paths) ?? resolveName(`${REFERENCES}${file}`, paths);
  return path === undefined ? undefined : skill.files[path];
}

const MAX_SEARCH_RESULTS = 8;

interface SearchHit {
  topic: string;
  file?: string;
  score: number;
  snippet?: string;
}

/** One searchable topic or file, lowercased once when the tool is registered. */
interface SearchDoc {
  topic: string;
  file?: string;
  name: string;
  /** The topic description: matches here count more than in the text. */
  extra: string;
  body: string;
  /** The original text, for snippets. */
  text: string;
  /** Shown instead of a matching line (the topic description). */
  summary?: string;
}

function occurrences(text: string, word: string): number {
  let count = 0;
  for (let at = text.indexOf(word); at !== -1 && count < 5; at = text.indexOf(word, at + 1))
    count++;
  return count;
}

/** The first line of `text` holding one of `words`, trimmed for a result list. */
function snippetFor(text: string, words: string[]): string | undefined {
  const line = text
    .split("\n")
    .map((l) => l.trim())
    .find((l) => !l.startsWith("<!--") && words.some((word) => l.toLowerCase().includes(word)));
  if (!line) return undefined;
  return line.length > 160 ? `${line.slice(0, 157)}…` : line;
}

/**
 * Every topic and file, ready to search. JSON schema files only match on
 * their name, since their text is field names rather than guidance.
 */
export function buildSearchIndex(skills: GeneratedSkill[]): SearchDoc[] {
  return skills.flatMap((skill) => [
    {
      topic: skill.name,
      name: skill.name,
      extra: skill.description.toLowerCase(),
      body: skill.content.toLowerCase(),
      text: skill.content,
      summary: skill.description,
    },
    ...Object.entries(skill.files).map(([path, text]) => ({
      topic: skill.name,
      file: path,
      name: path.slice(REFERENCES.length).toLowerCase(),
      extra: "",
      body: path.endsWith(".json") ? "" : text.toLowerCase(),
      text,
    })),
  ]);
}

/** Ranks topics and files by query words: in the name (most), the topic description, then the text. */
export function searchTopics(index: SearchDoc[], query: string): SearchHit[] {
  const words = queryWords(query);
  if (!words.length) return [];
  const hits: SearchHit[] = [];
  for (const doc of index) {
    const score = words.reduce((total, word) => {
      if (doc.name.includes(word)) return total + 5;
      if (doc.extra.includes(word)) return total + 3;
      return total + occurrences(doc.body, word);
    }, 0);
    if (score) {
      hits.push({
        topic: doc.topic,
        file: doc.file,
        score,
        snippet: doc.summary ?? snippetFor(doc.text, words),
      });
    }
  }
  return hits
    .sort(
      (a, b) =>
        b.score - a.score ||
        `${a.topic}/${a.file ?? ""}`.localeCompare(`${b.topic}/${b.file ?? ""}`),
    )
    .slice(0, MAX_SEARCH_RESULTS);
}

function searchResult(search: string, hits: SearchHit[], none: string): CallToolResult {
  if (!hits.length) return result(none);
  const lines = hits.map((hit) => {
    const where = hit.file ? `topic ${hit.topic}, file ${hit.file}` : `topic ${hit.topic}`;
    return `- ${where}${hit.snippet ? `: ${hit.snippet}` : ""}`;
  });
  return result(
    `Matches for "${search}", best first:\n${lines.join("\n")}\nRead one with learn and its topic (and file).`,
  );
}

function result(text: string, isError = false): CallToolResult {
  return { content: [{ type: "text", text }], ...(isError ? { isError: true } : {}) };
}

/**
 * Serves the Agent Skills in skills/ (bundled by the generator): guidance and
 * full schemas for areas whose tools trim their advertised schemas. Trimmed
 * fields name the topic to read. A tool, because most clients don't support
 * the MCP Skills extension yet; registerLearnResources also serves the topics
 * as resources at that extension's URIs.
 */
export function registerLearnTool(
  server: McpServer,
  skills: GeneratedSkill[] = bundledSkills,
): void {
  const byName = new Map(skills.map((skill) => [skill.name, skill]));
  const topics = skills.map((skill) => `- ${skill.name}: ${skill.description}`).join("\n");
  const index = buildSearchIndex(skills);
  const topicNames = skills.map((skill) => skill.name).join(", ");

  server.registerTool(
    "learn",
    {
      title: "Learn how to use Knock tools",
      description: `Guidance and full schemas for Knock tools whose advertised schemas are trimmed. Read a topic when a tool or field names it, or before working in that area.\n\nTopics:\n${topics}\n\nPass topic to read a topic. Some topics list files under references/, such as one schema per workflow step type; pass topic and the file's path (e.g. references/email.md) to read one. Not sure which covers something? Pass search with a few keywords (e.g. "batch window" or "sms template") to find the topics and files that mention it.`,
      inputSchema: z.object({
        topic: z.string().optional().describe(`The topic to read: ${topicNames}`),
        file: z
          .string()
          .optional()
          .describe("A file the topic lists, e.g. references/WorkflowDelayStep.json"),
        search: z
          .string()
          .optional()
          .describe(
            "Keywords to find the topics and files that cover something; with topic, searches just that topic",
          ),
      }),
      annotations: {
        title: "Learn how to use Knock tools",
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ topic, file, search }) => {
      Sentry.setTag("knock.tool", "learn");
      if (!topic) {
        if (!search?.trim()) {
          return result(
            `Pass topic to read one, or search with keywords. Topics:\n${topics}`,
            true,
          );
        }
        return searchResult(
          search,
          searchTopics(index, search),
          `Nothing in the topics mentions "${search}". Topics:\n${topics}`,
        );
      }

      Sentry.setTag("knock.learn_topic", topic);
      // Hyphens, underscores and case don't matter: email_layouts is email-layouts.
      const skill = byName.get(topic) ?? byName.get(resolveName(topic, byName.keys()) ?? "");
      if (!skill) {
        const closest = similarNames(topic, byName.keys());
        return result(
          `No topic named "${topic}".${closest.length ? ` Closest: ${closest.join(", ")}.` : ""} Topics: ${topicNames}. Or pass search with keywords.`,
          true,
        );
      }
      // topic and search: search within that topic.
      if (!file && search?.trim()) {
        return searchResult(
          search,
          searchTopics(
            index.filter((doc) => doc.topic === skill.name),
            search,
          ),
          `Nothing in topic ${skill.name} mentions "${search}". Read it without search, or search all topics.`,
        );
      }
      if (!file) return result(skill.content);

      const content = findFile(skill, file);
      if (content === undefined) {
        const files = Object.keys(skill.files);
        const closest = similarNames(
          file.replace(/^references\//, ""),
          files.map((path) => path.slice(REFERENCES.length)),
        ).map((name) => `${REFERENCES}${name}`);
        return result(
          files.length
            ? `Topic "${skill.name}" has no file "${file}".${closest.length ? ` Closest: ${closest.join(", ")}.` : ""} Files: ${files.join(", ")}.`
            : `Topic "${skill.name}" has no files; read it without file.`,
          true,
        );
      }
      return result(content);
    },
  );
}

/**
 * The resource URI of a topic's SKILL.md or one of its files (a path such as
 * `references/email.md`), as the MCP Skills extension names them.
 */
export function learnResourceUri(topic: string, file = "SKILL.md"): string {
  return `skill://${topic}/${file}`;
}

function mimeTypeOf(file: string): string {
  return file.endsWith(".json") ? "application/json" : "text/markdown";
}

/**
 * Serves the same topics as MCP resources, for clients that let the user
 * attach a resource or read them on their own. URIs follow the MCP Skills
 * extension (`skill://<topic>/SKILL.md`, files beside it); skills/list and
 * skills/get (./skills-extension.ts) describe them with digests.
 * Each topic's SKILL.md is listed; its files (`skill://<topic>/references/<file>`)
 * are read through a template and left out of resources/list, which would otherwise hold ~55 schema
 * and how-to files.
 */
export function registerLearnResources(
  server: McpServer,
  skills: GeneratedSkill[] = bundledSkills,
): void {
  const byName = new Map(skills.map((skill) => [skill.name, skill]));

  for (const skill of skills) {
    const uri = learnResourceUri(skill.name);
    // The Skills extension names a SKILL.md resource after its skill.
    server.registerResource(
      skill.name,
      uri,
      { title: `Knock: ${skill.name}`, description: skill.description, mimeType: "text/markdown" },
      async () => {
        Sentry.setTag("knock.learn_topic", skill.name);
        return { contents: [{ uri, mimeType: "text/markdown", text: skill.content }] };
      },
    );
  }

  const withFiles = skills.filter((skill) => Object.keys(skill.files).length);
  server.registerResource(
    "learn-file",
    new ResourceTemplate(learnResourceUri("{topic}", `${REFERENCES}{file}`), {
      list: undefined,
      complete: {
        topic: (value) =>
          withFiles.map((skill) => skill.name).filter((name) => name.startsWith(value)),
        file: (value, context) =>
          Object.keys(byName.get(context?.arguments?.topic ?? "")?.files ?? {})
            .filter((path) => path.startsWith(REFERENCES))
            .map((path) => path.slice(REFERENCES.length))
            .filter((file) => file.startsWith(value)),
      },
    }),
    {
      title: "Knock: a file from a learn topic",
      description: `A file a topic lists, such as one schema per workflow step type. Topics with files: ${withFiles.map((skill) => skill.name).join(", ")}.`,
    },
    async (uri, variables) => {
      const topic = String(variables.topic);
      const file = String(variables.file);
      Sentry.setTag("knock.learn_topic", topic);
      const text = byName.get(topic)?.files[`${REFERENCES}${file}`];
      if (text === undefined) {
        throw new ProtocolError(ProtocolErrorCode.InvalidParams, `No learn file ${uri.href}`);
      }
      return { contents: [{ uri: uri.href, mimeType: mimeTypeOf(file), text }] };
    },
  );
}
