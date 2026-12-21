import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// #628 — the 31 vendored brand icons were documented in three places as needing NO peer
// dependency, and they could not be reached without one.
//
// `src/icons.ts` opens with `export * from "lucide-react"`, and both halves of the icon set lived
// behind that single subpath. A static ESM/CJS re-export must RESOLVE whether or not you import
// anything through it, so a consumer who wanted only `GithubIcon` got ERR_MODULE_NOT_FOUND until
// they installed an icon library the mark does not use. Tree-shaking cannot help: bundlers resolve
// the module graph first and drop unused bindings second, so a bare `export *` whose specifier
// cannot be resolved is a hard failure at build time, not a dead branch.
//
// `peerDependenciesMeta.lucide-react.optional` is `true`, which is correct for `npm install` and is
// probably why this went unnoticed for so long — the install is clean and the failure appears only
// at the first import.
//
// Fixed by option A from the issue: a second subpath, `twico-ui/icons/brand`, built from the same
// `src/brand-icons.tsx`. Additive, so `twico-ui/icons` is unchanged and keeps serving both halves.

const ROOT = process.cwd();
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const pkg = JSON.parse(read("package.json"));

/** Read a built file, or null when the tree has not been built (dist is not committed). */
const readDist = (p) => {
  try {
    return readFileSync(join(ROOT, "dist", p), "utf8");
  } catch {
    return null;
  }
};

/**
 * brand-icons.mjs re-exports from a hashed shared chunk, so the claim is about the whole graph, not
 * the entry file. Everything tsup emits is flat in dist/, so the basename of a relative specifier IS
 * the file - deliberately NOT path.resolve(), whose first cut returned "C:\\chunk-X.mjs" on Windows
 * and, after the slice meant to strip a leading "/", a path that readDist could never open. The walk
 * then visited nothing, the loop below had no files to assert on, and an injected
 * `import "lucide-react"` in the chunk shipped green. Matches bare `import "x"` as well as
 * `from "x"`, since a side-effect import is how a peer would sneak back in.
 */
const distGraph = (entry) => {
  const seen = new Map();
  const walk = (rel) => {
    if (seen.has(rel)) return;
    const src = readDist(rel);
    if (src == null) return;
    seen.set(rel, src);
    for (const m of src.matchAll(/(?:from|import)\s*['"](\.[^'"]+)['"]/g)) {
      walk(m[1].replace(/^.*\//, ""));
    }
  };
  walk(entry);
  return seen;
};

describe("#628 the brand icons are reachable without the lucide-react peer", () => {
  it("the source imports nothing but react", () => {
    const src = read("src/brand-icons.tsx");
    const specifiers = [...src.matchAll(/^\s*(?:import|export)[^'"\n]*from\s*['"]([^'"]+)['"]/gm)].map((m) => m[1]);
    expect(specifiers, "brand-icons.tsx must stay zero-dependency").toEqual(
      specifiers.filter((s) => s === "react" || s.startsWith("."))
    );
    expect(src).not.toMatch(/lucide-react/);
  });

  it("exports a dedicated ./icons/brand subpath, with per-condition types", () => {
    // Per-condition `types` is how the other three subpaths keep `are-the-types-wrong` green for
    // ESM *and* CJS consumers; a single top-level "types" resolves wrong for one of them.
    const sub = pkg.exports["./icons/brand"];
    expect(sub, "package.json must export ./icons/brand").toBeTruthy();
    for (const cond of ["import", "require"]) {
      expect(Object.keys(sub[cond]), `${cond} needs types before default`).toEqual(["types", "default"]);
      for (const target of Object.values(sub[cond])) {
        expect(target).toMatch(/^\.\/dist\/brand-icons\./);
      }
    }
  });

  it("the build emits it as its own entry", () => {
    expect(read("tsup.config.ts")).toMatch(/"brand-icons":\s*"src\/brand-icons\.tsx"/);
  });

  it("does not break twico-ui/icons, which still serves both halves", () => {
    // The fix is additive on purpose — reversing the subpaths would break every existing consumer.
    // Anchored to the start of a line: the file's own comments now quote
    // `export * from "lucide-react"` while explaining why this subpath cannot be the no-peer one, so
    // an unanchored match stayed green with the real re-export deleted.
    const icons = read("src/icons.ts");
    expect(icons, "twico-ui/icons must keep exporting the brand icons").toMatch(
      /^export \* from "\.\/brand-icons";$/m
    );
    expect(icons, "twico-ui/icons must keep re-exporting Lucide - removing it is breaking").toMatch(
      /^export \* from "lucide-react";$/m
    );
  });

  it("no built brand-icons artifact references the peer", () => {
    for (const entry of ["brand-icons.mjs", "brand-icons.cjs"]) {
      const graph = distGraph(entry);
      if (!graph.size) continue; // not built
      for (const [rel, src] of graph) {
        expect(src, `dist/${rel} (reached from ${entry}) must not reference lucide-react`).not.toMatch(
          /lucide-react/
        );
      }
    }
  });

  it("twico-ui/icons still does reference it — the old path is deliberately unchanged", () => {
    // Guards the mirror error: "fixing" this by dropping Lucide from the main subpath would be a
    // silent breaking change for everyone importing a Lucide icon from twico-ui/icons.
    const icons = readDist("icons.mjs");
    if (icons == null) return;
    expect(icons).toMatch(/lucide-react/);
  });

  it("the docs name the subpath the no-peer claim applies to", () => {
    // The claim itself was never wrong about the implementation — only about reachability. Any doc
    // that still says "no peer" has to say which import path delivers it.
    for (const doc of ["README.md", "docs/icons.md"]) {
      expect(read(doc), `${doc} must name twico-ui/icons/brand`).toMatch(/twico-ui\/icons\/brand/);
    }
  });
});
