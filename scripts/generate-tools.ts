/**
 * Generates the MCP tools from the OpenAPI specs, in two stages.
 *
 *   npm run generate          # fetch the specs, write raw tools, then build
 *   npm run generate:tools    # build only, offline: after editing src/overrides
 *   npm run generate:check    # fail if the built tools or docs are out of date (offline)
 *
 * Stage one fetches the specs (never committed) and writes one raw,
 * spec-derived definition per operation to src/generated/raw. Stage two
 * applies src/overrides, summarizes large schemas and writes the tools the
 * worker serves to src/generated/tools, plus docs/tools-*.md. Both outputs are
 * committed: a spec change shows up as a diff to the raw tools, and every
 * change to what clients see shows up as a diff to the built ones.
 *
 * Point KNOCK_MAPI_OPENAPI_URL or KNOCK_API_OPENAPI_URL at another copy of a
 * spec (JSON or YAML, a URL or a local path) to generate from it instead.
 * `npm run generate -- --check` checks both stages, fetching the specs.
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

import type { BuiltTool, GeneratedTool, JSONSchema, KnockApi, SharedDefs } from "../src/tool-types";
import { buildTools } from "./generator/build";
import { renderToolDocs } from "./generator/docs";
import { mergeAll, toBuiltTool } from "./generator/merge";
import type { OpenApiDoc } from "./generator/schema";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const SOURCES: Record<KnockApi, { name: string; url: string; envVar: string }> = {
  mapi: {
    name: "Management API",
    url: "https://control.knock.app/v1/openapi",
    envVar: "KNOCK_MAPI_OPENAPI_URL",
  },
  api: {
    name: "public API",
    url: "https://api.knock.app/v1/openapi",
    envVar: "KNOCK_API_OPENAPI_URL",
  },
};

const RAW_DIR = "src/generated/raw";
const TOOLS_DIR = "src/generated/tools";
const DEFS_DIR = "src/generated/defs";
const APIS: KnockApi[] = ["mapi", "api"];

const TOOL_HEADER =
  "// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.\n";

/** Fetches a spec, from its live URL unless the environment points elsewhere. */
async function loadSpec(api: KnockApi): Promise<OpenApiDoc> {
  const { url: defaultUrl, envVar } = SOURCES[api];
  const source = process.env[envVar] || defaultUrl;
  let text: string;
  if (/^https?:\/\//.test(source)) {
    const response = await fetch(source, { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`GET ${source}: ${response.status}`);
    text = await response.text();
  } else {
    text = readFileSync(source, "utf8");
  }
  console.log(`Read the ${SOURCES[api].name} spec from ${source}`);
  return (text.trimStart().startsWith("{") ? JSON.parse(text) : parseYaml(text)) as OpenApiDoc;
}

/** Stage one: the raw tools, from the specs. */
async function renderRaw(): Promise<Map<string, string>> {
  const files = new Map<string, string>();
  for (const api of APIS) {
    for (const tool of buildTools(await loadSpec(api), api)) {
      files.set(`${RAW_DIR}/${api}/${tool.name}.json`, `${JSON.stringify(tool, null, 2)}\n`);
    }
  }
  return files;
}

/** Reads raw tools from rendered files, or from disk when none are given. */
function readRaw(rendered?: Map<string, string>): Record<KnockApi, GeneratedTool[]> {
  const all: Record<KnockApi, GeneratedTool[]> = { mapi: [], api: [] };
  for (const api of APIS) {
    const prefix = `${RAW_DIR}/${api}/`;
    const contents = rendered
      ? [...rendered].filter(([path]) => path.startsWith(prefix)).map(([, content]) => content)
      : readdirSync(join(ROOT, prefix))
          .filter((name) => name.endsWith(".json"))
          .map((name) => readFileSync(join(ROOT, prefix, name), "utf8"));
    all[api] = contents
      .map((content) => JSON.parse(content) as GeneratedTool)
      .sort((a, b) => a.name.localeCompare(b.name));
  }
  return all;
}

function renderBuiltTool(tool: BuiltTool): string {
  return `${TOOL_HEADER}import type { BuiltTool } from "../../tool-types";

const tool: BuiltTool = ${JSON.stringify(tool, null, 2)};

export default tool;
`;
}

function renderIndex(tools: BuiltTool[]): string {
  const ident = (name: string) => `t_${name}`;
  const imports = tools.map((t) => `import ${ident(t.name)} from "./${t.name}";`).join("\n");
  return `${TOOL_HEADER}import type { BuiltTool } from "../../tool-types";

${imports}

export const builtTools: BuiltTool[] = [
${tools.map((t) => `  ${ident(t.name)},`).join("\n")}
];
`;
}

function renderDef(def: JSONSchema): string {
  return `${TOOL_HEADER}import type { JSONSchema } from "../../../tool-types";

const def: JSONSchema = ${JSON.stringify(def, null, 2)};

export default def;
`;
}

function renderDefsIndex(defs: SharedDefs): string {
  const imports: string[] = [];
  const maps = APIS.map((api) => {
    const names = Object.keys(defs[api]).sort();
    for (const name of names) imports.push(`import ${api}_${name} from "./${api}/${name}";`);
    return `  ${api}: {\n${names.map((name) => `    ${JSON.stringify(name)}: ${api}_${name},`).join("\n")}\n  },`;
  });
  return `${TOOL_HEADER}import type { SharedDefs } from "../../tool-types";

${imports.join("\n")}

/** Schema definitions shared by the built tools' full schemas. */
export const sharedDefs: SharedDefs = {
${maps.join("\n")}
};
`;
}

/** Stage two: the built tools and the docs, from the raw tools and the overrides. */
function renderBuilt(raw: Record<KnockApi, GeneratedTool[]>): Map<string, string> {
  const files = new Map<string, string>();
  const entries = mergeAll(raw);
  const defs: SharedDefs = { mapi: {}, api: {} };
  const built = entries
    .filter((entry) => !entry.excluded)
    .map((entry) => toBuiltTool(entry, defs))
    .sort((a, b) => a.name.localeCompare(b.name));
  for (const tool of built) files.set(`${TOOLS_DIR}/${tool.name}.ts`, renderBuiltTool(tool));
  files.set(`${TOOLS_DIR}/index.ts`, renderIndex(built));
  for (const api of APIS) {
    for (const [name, def] of Object.entries(defs[api])) {
      files.set(`${DEFS_DIR}/${api}/${name}.ts`, renderDef(def));
    }
  }
  files.set(`${DEFS_DIR}/index.ts`, renderDefsIndex(defs));
  for (const [path, content] of renderToolDocs(entries)) files.set(path, content);
  return files;
}

/** Files on disk under the given directories that the generator would no longer write. */
function staleFiles(files: Map<string, string>, dirs: string[]): string[] {
  const stale: string[] = [];
  for (const dir of dirs) {
    const full = join(ROOT, dir);
    if (!existsSync(full)) continue;
    for (const name of readdirSync(full)) {
      const path = `${dir}/${name}`;
      if (!files.has(path) && !statSync(join(ROOT, path)).isDirectory()) stale.push(path);
    }
  }
  return stale;
}

async function main(): Promise<void> {
  const flags = new Set(process.argv.slice(2));
  const offline = flags.has("--offline");
  const raw = offline ? undefined : await renderRaw();
  const files = new Map([...(raw ?? []), ...renderBuilt(readRaw(raw))]);
  const dirs = [
    TOOLS_DIR,
    `${DEFS_DIR}`,
    ...APIS.map((api) => `${DEFS_DIR}/${api}`),
    ...(offline ? [] : APIS.map((api) => `${RAW_DIR}/${api}`)),
  ];
  const stale = staleFiles(files, dirs);

  if (flags.has("--check")) {
    const changed = [...files].filter(([path, content]) => {
      const full = join(ROOT, path);
      return !existsSync(full) || readFileSync(full, "utf8") !== content;
    });
    const problems = [...changed.map(([path]) => path), ...stale];
    if (problems.length) {
      const fix = offline ? "npm run generate:tools" : "npm run generate";
      console.error(`Generated files are out of date. Run ${fix}.\n${problems.join("\n")}`);
      process.exit(1);
    }
    console.log(`Generated files are up to date (${files.size} files).`);
    return;
  }

  for (const path of stale) rmSync(join(ROOT, path));
  for (const [path, content] of files) {
    const full = join(ROOT, path);
    mkdirSync(dirname(full), { recursive: true });
    if (!existsSync(full) || readFileSync(full, "utf8") !== content) writeFileSync(full, content);
  }
  console.log(`Wrote ${files.size} files under ${relative(process.cwd(), ROOT) || "."}.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
