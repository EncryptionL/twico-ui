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
});
