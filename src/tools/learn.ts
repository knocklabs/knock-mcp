import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import * as Sentry from "@sentry/cloudflare";
import { z } from "zod";

import { skills as bundledSkills } from "../generated/skills";
import type { GeneratedSkill } from "../registry/types";

function result(text: string, isError = false): CallToolResult {
  return { content: [{ type: "text", text }], ...(isError ? { isError: true } : {}) };
}

/**
 * Serves the Agent Skills in skills/ (bundled by the generator): guidance and
 * full schemas for areas whose tools trim their advertised schemas. Trimmed
 * fields name the topic to read. A tool, not the MCP Skills extension, because
 * most clients don't support that extension yet; the SKILL.md files can be
 * served through it later unchanged.
 */
export function registerLearnTool(
  server: McpServer,
  skills: GeneratedSkill[] = bundledSkills,
): void {
  const byName = new Map(skills.map((skill) => [skill.name, skill]));
  const topics = skills.map((skill) => `- ${skill.name}: ${skill.description}`).join("\n");
  const topicNames = skills.map((skill) => skill.name).join(", ");

  server.registerTool(
    "learn",
    {
      title: "Learn how to use Knock tools",
      description: `Guidance and full schemas for Knock tools whose advertised schemas are trimmed. Read a topic when a tool or field names it, or before working in that area.\n\nTopics:\n${topics}\n\nPass topic to read a topic. Some topics list files, such as one schema per workflow step type; pass topic and file to read one.`,
      inputSchema: {
        topic: z.string().describe(`The topic to read: ${topicNames}`),
        file: z.string().optional().describe("A file the topic lists, e.g. WorkflowDelayStep.json"),
      },
      annotations: {
        title: "Learn how to use Knock tools",
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ topic, file }) => {
      Sentry.setTag("knock.tool", "learn");
      Sentry.setTag("knock.learn_topic", topic);
      const skill = byName.get(topic);
      if (!skill) return result(`No topic named "${topic}". Topics: ${topicNames}.`, true);
      if (!file) return result(skill.content);

      const content = skill.files[file];
      if (content === undefined) {
        const files = Object.keys(skill.files);
        return result(
          files.length
            ? `Topic "${topic}" has no file "${file}". Files: ${files.join(", ")}.`
            : `Topic "${topic}" has no files; read it without file.`,
          true,
        );
      }
      return result(content);
    },
  );
}
