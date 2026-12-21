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
    // `require` is in the alternation for the CJS half. tsup does not split CJS today - measured: no
    // relative require() in either .cjs output, so the walk is complete without it - but if splitting
    // were ever enabled, a walk that only followed ESM specifiers would stop at the entry and pass on
    // an empty graph, which is the failure this whole file exists to prevent.
    for (const m of src.matchAll(/(?:from|import|require\s*\()\s*['"](\.[^'"]+)['"]/g)) {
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
    // Comments stripped first: the generated header NAMES the peer while explaining which subpath
    // avoids it, and a bare /lucide-react/ over the whole file turned that prose into a failure. The
    // point of this arm is that no CODE in the brand half touches the peer, which it still pins.
    const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    expect(code, "no code in the brand half may reference the peer").not.toMatch(/lucide-react/);
  });

  it("exports a dedicated ./icons/brand subpath, with per-condition types", () => {
    // Per-condition `types` is how the other three subpaths keep `are-the-types-wrong` green for
    // ESM *and* CJS consumers; a single top-level "types" resolves wrong for one of them.
    const sub = pkg.exports["./icons/brand"];
    expect(sub, "package.json must export ./icons/brand").toBeTruthy();
    for (const cond of ["import", "require"]) {
      expect(Object.keys(sub[cond]), `${cond} needs types before default`).toEqual(["types", "default"]);
    }
    // Pin the TARGETS, not a shared `./dist/brand-icons.` prefix: that prefix is satisfied by every
    // one of .mjs/.cjs/.d.ts/.d.cts, so the fully INVERTED map (ESM pointed at the CJS build and the
    // CJS types, and vice versa) passed this test before. A one-character swap has to turn it red.
    expect(sub.import).toEqual({ types: "./dist/brand-icons.d.ts", default: "./dist/brand-icons.mjs" });
    expect(sub.require).toEqual({ types: "./dist/brand-icons.d.cts", default: "./dist/brand-icons.cjs" });
    // ...and the shape has to match the sibling subpath it was modelled on.
    expect(Object.keys(sub)).toEqual(Object.keys(pkg.exports["./icons"]));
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

  // These two are the commit's headline guard, and they are the two that can quietly assert nothing:
  // `dist/` is gitignored and CI runs `npm run test:run` BEFORE `npm run build`, so on a clean clone
  // the graph is empty and the loop body never executes. Skipping is declared rather than inferred,
  // so a pre-build run REPORTS them as skipped instead of reporting a pass it did not earn; ci.yml
  // runs this file again after the build, where `built` is true and they assert for real.
  const built = readDist("brand-icons.mjs") != null && readDist("icons.mjs") != null;

  it.skipIf(!built)("no built brand-icons artifact references the peer", () => {
    for (const entry of ["brand-icons.mjs", "brand-icons.cjs"]) {
      const graph = distGraph(entry);
      expect(graph.size, `dist/${entry} must exist and be walkable`).toBeGreaterThan(0);
      for (const [rel, src] of graph) {
        expect(src, `dist/${rel} (reached from ${entry}) must not reference lucide-react`).not.toMatch(
          /lucide-react/
        );
      }
    }
  });

  it.skipIf(!built)("twico-ui/icons still does reference it — the old path is deliberately unchanged", () => {
    // Guards the mirror error: "fixing" this by dropping Lucide from the main subpath would be a
    // silent breaking change for everyone importing a Lucide icon from twico-ui/icons.
    expect(distGraph("icons.mjs").size).toBeGreaterThan(0);
    expect([...distGraph("icons.mjs").values()].join("\n")).toMatch(/lucide-react/);
  });

  it("the docs name the subpath the no-peer claim applies to", () => {
    // The claim itself was never wrong about the implementation — only about reachability. Any doc
    // that still says "no peer" has to say which import path delivers it.
    // Every surface that makes the "no peer" promise, not just the two the first pass updated. The
    // AI guide SHIPS (llms.txt is in package.json `files`) and the docs-site Icons page is the one a
    // human reads, so both said "no peer needed" beside the import that throws; the brand-icons
    // header is generated, so it is pinned at its generator.
    for (const doc of [
      "README.md",
      "docs/icons.md",
      "scripts/llms-preamble.md",
      "llms.txt",
      "site/public/llms.txt",
      "site/src/pages/Icons.jsx",
      "scripts/gen-brand-icons.mjs",
      "src/brand-icons.tsx",
      "CLAUDE.md",
    ]) {
      expect(read(doc), `${doc} must name twico-ui/icons/brand`).toMatch(/twico-ui\/icons\/brand/);
    }
    // ...and none of them may still offer the peer-requiring path as the no-peer one.
    for (const doc of ["README.md", "docs/icons.md", "llms.txt", "scripts/llms-preamble.md"]) {
      expect(read(doc), `${doc} still pairs twico-ui/icons with a no-peer promise`).not.toMatch(
        /from "twico-ui\/icons";\s*\/\/[^\n]*no peer/
      );
    }
  });

  it("every no-peer promise names the subpath that keeps it", () => {
    // Presence alone is too weak: these files now mention the subpath several times, so deleting the
    // mention that matters leaves the test green on the strength of the ones that do not. What the
    // claim actually is: wherever a surface promises "no peer", the path that delivers it has to be
    // RIGHT THERE. Checked by proximity, which is what makes deleting any single one of them red.
    // Markup is stripped first, and the window is taken over the STRIPPED text: the claim is written
    // as "without** the peer" in Markdown and "<strong>no peer dependency</strong>" in JSX, so a
    // regex over the raw bytes silently matches neither - which is how README.md reported "no
    // no-peer claim at all" the first time this ran.
    // Comment markers have to go too, or a claim that wraps mid-phrase ("without the optional //
    // lucide-react peer") reads as no claim at all - which is how the generated header slipped past.
    //   Normalising by KEEPING the characters that can appear inside a claim, rather than stripping
    // tags with /<[^>]+>/, on purpose: that shape is CodeQL's js/incomplete-multi-character-
    // sanitization (it fired here, high severity - harmless in a test that only regex-matches repo
    // docs, but a sanitiser-shaped regex has no business being written even once). An allowlist
    // cannot be re-assembled past, and it handles Markdown emphasis and JSX tags in one pass.
    // `/` and `-` are kept so `twico-ui/icons/brand` survives intact.
    const strip = (t) => t.replace(/[^A-Za-z0-9/-]+/g, " ");
    const NO_PEER = /no[- ]peer|needs? no peer|without the (?:[\w/-]+ ){0,3}peer|peer dependency needed/gi;
    for (const doc of [
      "README.md",
      "docs/icons.md",
      "scripts/llms-preamble.md",
      "llms.txt",
      "site/public/llms.txt",
      "site/src/pages/Icons.jsx",
      "scripts/gen-brand-icons.mjs",
      "src/brand-icons.tsx",
      "CLAUDE.md",
    ]) {
      const text = strip(read(doc));
      const hits = [...text.matchAll(NO_PEER)];
      expect(hits.length, `${doc} makes no no-peer claim at all - has it been rewritten?`).toBeGreaterThan(0);
      for (const m of hits) {
        const window = text.slice(Math.max(0, m.index - 320), m.index + 320);
        expect(window, `${doc}: "${m[0]}" promised without twico-ui/icons/brand nearby`).toMatch(
          /twico-ui\/icons\/brand/
        );
      }
    }
  });
});
