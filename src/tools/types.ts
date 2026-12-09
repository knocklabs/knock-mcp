import type { CallToolResult, ServerContext } from "@modelcontextprotocol/server";
import type { z } from "zod";

import type { ToolAnnotations } from "../tool-types";

/**
 * A tool written by hand rather than generated from a spec: the Knock agent,
 * docs search and the exec tools. Authored with zod; the registry serves its
 * schema as JSON Schema next to the generated tools.
 */
export interface HandwrittenTool<Shape extends z.ZodRawShape = z.ZodRawShape> {
  name: string;
  title: string;
  description: string;
  toolset: string;
  annotations: ToolAnnotations;
  schema: z.ZodObject<Shape>;
  run(args: z.infer<z.ZodObject<Shape>>, ctx: ServerContext): Promise<CallToolResult>;
}

/** Keeps each tool's argument type while collecting tools of different shapes. */
export function handwritten<Shape extends z.ZodRawShape>(
  tool: HandwrittenTool<Shape>,
): HandwrittenTool {
  return tool as unknown as HandwrittenTool;
}
