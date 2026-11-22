// Lets scripts run on Node's type stripping while importing src/ modules,
// which use extensionless relative imports (`./schema`) as the bundler and
// vitest allow. Tries `<specifier>.ts` when the plain specifier isn't found.
//
//   node --import ./scripts/resolve-ts.mjs scripts/generate-tools.ts
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (error) {
      const relative = specifier.startsWith("./") || specifier.startsWith("../");
      if (!relative || /\.[cm]?[jt]s$/.test(specifier)) throw error;
      return nextResolve(`${specifier}.ts`, context);
    }
  },
});
