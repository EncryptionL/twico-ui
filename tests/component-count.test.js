import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

// The public "N components" claim had rotted to 61 against a real 84 and shipped on the npm package
// page for months - README.md and package.json's `description` are both npm surfaces, so nobody
// reading the repo would notice. Pin them to the docs-site reference, which is the same figure
// `gen:llms` prints, so the next component to land either updates the number or fails here.
const root = path.resolve(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

describe("the advertised component count matches the component reference", () => {
  const site = read("site/src/data/components.js");
  const documented = new Set([...site.matchAll(/"importName":\s*"([^"]+)"/g)].map((m) => m[1]));

  it("the reference has a plausible number of entries", () => {
    expect(documented.size).toBeGreaterThan(50);
  });

  it("README.md advertises exactly that many", () => {
    const m = read("README.md").match(/(\d+)\s+components\b/);
    expect(m, "README.md has no 'N components' claim to check").toBeTruthy();
    expect(Number(m[1])).toBe(documented.size);
  });

  it("package.json's description advertises exactly that many", () => {
    const desc = JSON.parse(read("package.json")).description;
    const m = desc.match(/(\d+)\s+components\b/);
    expect(m, "package.json description has no 'N components' claim to check").toBeTruthy();
    expect(Number(m[1])).toBe(documented.size);
  });

  it("CLAUDE.md states the same documented count", () => {
    const m = read("CLAUDE.md").match(/\*\*(\d+) documented components\*\*/);
    expect(m, "CLAUDE.md no longer states a documented-component count").toBeTruthy();
    expect(Number(m[1])).toBe(documented.size);
  });

  // llms.txt is the fourth npm surface and the one this guard missed. It is listed in
  // package.json's `files`, so all 266 kB of it publishes to the registry and is served from the
  // docs site - and its opening line is HAND-WRITTEN, concatenated verbatim from
  // scripts/llms-preamble.md by gen:llms. That is why `gen:llms:check` stayed green while the file
  // contradicted itself: line 3 advertised "62 components and 23 standalone hooks" against its own
  // generated "## Component reference (84 components)" and "## Hooks (26)" further down, and had
  // done so since at least v1.50.0. Exactly the rot the three assertions above exist to catch, in
  // the one surface they did not cover. Assert the preamble against BOTH generated figures, and
  // assert the generated headings against each other, so neither half can drift alone.
  it("llms.txt's hand-written preamble matches its own generated reference", () => {
    const llms = read("llms.txt");
    const preamble = llms.match(/(\d+)\s+components\s+and\s+(\d+)\s+standalone/);
    expect(preamble, "llms.txt line 3 no longer states 'N components and M standalone hooks'").toBeTruthy();

    const heading = llms.match(/^## Component reference \((\d+) components\)/m);
    expect(heading, "llms.txt has no '## Component reference (N components)' heading").toBeTruthy();
    expect(Number(heading[1])).toBe(documented.size);
    expect(Number(preamble[1]), "llms.txt preamble component count").toBe(documented.size);

    const hooksHeading = llms.match(/^## Hooks \((\d+)\)/m);
    expect(hooksHeading, "llms.txt has no '## Hooks (N)' heading").toBeTruthy();
    expect(Number(preamble[2]), "llms.txt preamble hook count").toBe(Number(hooksHeading[1]));
  });

  // And pin that generated hook heading to the actual exported API, so the pair above cannot agree
  // on a number that is wrong. `hooks/index.d.ts` is the contract; useToast is deliberately NOT in
  // it (it ships from ToastProvider.jsx), which is why the published figure is the standalone count.
  it("llms.txt's hook count matches the standalone hooks API", () => {
    const dts = read("hooks/index.d.ts");
    const hooks = new Set([...dts.matchAll(/export\s+(?:declare\s+)?(?:function|const)\s+(use\w+)/g)].map((m) => m[1]));
    expect(hooks.size).toBeGreaterThan(10);
    const m = read("llms.txt").match(/^## Hooks \((\d+)\)/m);
    expect(Number(m[1])).toBe(hooks.size);
  });
});
