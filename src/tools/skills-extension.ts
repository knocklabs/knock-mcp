import {
  ProtocolError,
  ProtocolErrorCode,
  type McpServer,
  type ServerContext,
} from "@modelcontextprotocol/server";
import * as Sentry from "@sentry/cloudflare";
import { z } from "zod";

import { skills as bundledSkills } from "../generated/skills";
import type { GeneratedSkill } from "../registry/types";
import { learnResourceUri } from "./learn";

/**
 * The MCP Skills extension (SEP-2640): skills/list and skills/get describe the
 * learn topics as Agent Skills, so a host can offer them beside its own skills
 * and verify what it reads. The files themselves are the skill:// resources
 * registerLearnResources serves. https://modelcontextprotocol.io/extensions/skills
 */
export const SKILLS_EXTENSION = "io.modelcontextprotocol/skills";

/** Skills change only with a deploy; this is how long hosts may reuse a listing. */
const LIST_TTL_MS = 60 * 60 * 1000;

interface SkillResource {
  uri: string;
  digest: string;
  size: number;
}

export interface SkillEntry {
  uri: string;
  frontmatter: Record<string, string>;
  resources: SkillResource[];
}

/**
 * A SKILL.md's frontmatter as JSON. The generator only accepts `key: value`
 * lines (name and description), so this reads exactly what a YAML parser would;
 * a test checks that against the yaml package.
 */
export function skillFrontmatter(content: string): Record<string, string> {
  const block = /^---\n([\s\S]*?)\n---/.exec(content)?.[1] ?? "";
  const fields: Record<string, string> = {};
  for (const line of block.split("\n")) {
    const pair = /^([a-z-]+):\s*(.*)$/.exec(line);
    if (pair) fields[pair[1]] = pair[2].trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  return fields;
}

async function describeFile(uri: string, text: string): Promise<SkillResource> {
  const bytes = new TextEncoder().encode(text);
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  const hex = Array.from(hash, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return { uri, digest: `sha256:${hex}`, size: bytes.byteLength };
}

/** A skill's entry: SKILL.md and every file beside it, each with its digest and size. */
export async function skillEntry(skill: GeneratedSkill): Promise<SkillEntry> {
  const uri = learnResourceUri(skill.name);
  const files = Object.entries(skill.files).sort(([a], [b]) => a.localeCompare(b));
  return {
    uri,
    frontmatter: skillFrontmatter(skill.content),
    resources: await Promise.all([
      describeFile(uri, skill.content),
      ...files.map(([path, text]) => describeFile(learnResourceUri(skill.name, path), text)),
    ]),
  };
}

/** Entries are the same for every request in an isolate, so they're worked out once. */
const entryCache = new WeakMap<GeneratedSkill[], Promise<SkillEntry[]>>();
function skillEntries(skills: GeneratedSkill[]): Promise<SkillEntry[]> {
  let entries = entryCache.get(skills);
  if (!entries) {
    entries = Promise.all(skills.map(skillEntry));
    entryCache.set(skills, entries);
  }
  return entries;
}

/** Declares the extension and serves skills/list and skills/get. Call with registerLearnResources. */
export function registerSkillsExtension(
  server: McpServer,
  skills: GeneratedSkill[] = bundledSkills,
): void {
  server.server.registerCapabilities({ extensions: { [SKILLS_EXTENSION]: {} } });

  // One page holds every skill (a dozen), so a cursor is accepted and ignored.
  server.server.setRequestHandler(
    "skills/list",
    { params: z.object({ cursor: z.string().optional() }).passthrough() },
    async (_params: unknown, _ctx: ServerContext) => {
      Sentry.setTag("knock.tool", "skills/list");
      return { skills: await skillEntries(skills), ttlMs: LIST_TTL_MS, cacheScope: "public" };
    },
  );

  server.server.setRequestHandler(
    "skills/get",
    { params: z.object({ uri: z.string() }).passthrough() },
    async ({ uri }: { uri: string }, _ctx: ServerContext) => {
      Sentry.setTag("knock.tool", "skills/get");
      const skill = (await skillEntries(skills)).find((entry) => entry.uri === uri);
      if (!skill) throw new ProtocolError(ProtocolErrorCode.InvalidParams, `No skill ${uri}`);
      return { skill };
    },
  );
}
