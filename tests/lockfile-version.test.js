import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// `package-lock.json` carries a `version` field in two places, and semantic-release keeps it correct
// for free — but only if the file is in the release commit.
//
// What went wrong: `@semantic-release/npm`'s prepare step runs
// `npm version <v> --no-git-tag-version --allow-same-version`, which rewrites BOTH `package.json`
// AND `package-lock.json` (measured on @semantic-release/npm 14.0.1 — the log line only mentions
// package.json, which is what made this easy to miss). But `@semantic-release/git`'s `assets` listed
// only `package.json` and `CHANGELOG.md`, so the rewritten lockfile was thrown away with the runner.
// It had never been in that list since `.releaserc.json` was created (b397177); a hand sync at 0.1.0
// (91c60b2) was the only time it was ever corrected.
//
// How stale it got: the lockfile said `1.61.0` at every tag from v1.64.0 through v1.67.1 — six
// minors behind. It then moved to `1.67.1` only because a Dependabot bump (b9bcdcb) regenerated the
// file and incidentally stamped whatever `package.json` held at that moment. So the field records
// "the version that was live the last time anything regenerated this file", not the release version.
//
// Why it survived unnoticed: nothing enforces it. `npm ci` validates that the lockfile satisfies
// `package.json`'s *dependencies*; it does not look at the version field, and CI only ever runs
// `npm ci`. The one visible symptom is that `npm install` on a clean clone rewrites the field and
// leaves the working tree dirty for no reason the contributor can see.
//
// What this guard CAN do: catch the asset being dropped from `.releaserc.json` again, catch a
// hand-edited `package.json` version, and catch a regeneration that stamps a stale version.
//
// What it CANNOT do, stated plainly so nobody trusts it further than it goes: it says nothing about
// whether the dependency graph in the lockfile matches `package.json` — that is `npm ci`'s job, and
// that gap is exactly why this went six releases without being noticed. It also cannot see the drift
// at the moment it would be created: the bot's commit lands on `main` only, so this fails on the
// first push to `dev` after the release syncs back (CLAUDE.md §4.4), not before.

const ROOT = process.cwd();
const pkg = JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf8"));
const lock = JSON.parse(readFileSync(resolve(ROOT, "package-lock.json"), "utf8"));
const releaserc = JSON.parse(readFileSync(resolve(ROOT, ".releaserc.json"), "utf8"));

/** The `["@semantic-release/git", { … }]` plugin entry, or undefined. */
const gitPlugin = releaserc.plugins.find((p) => Array.isArray(p) && p[0] === "@semantic-release/git");

describe("package-lock.json version stays in sync with package.json", () => {
  it("has a version to compare at all", () => {
    // Guards against the whole suite passing vacuously if a future lockfileVersion drops the field
    // or moves the root package entry.
    expect(typeof pkg.version).toBe("string");
    expect(typeof lock.version).toBe("string");
    expect(lock.packages).toBeTypeOf("object");
    expect(lock.packages[""]).toBeTypeOf("object");
    expect(typeof lock.packages[""].version).toBe("string");
  });

  it("matches package.json in both places npm writes it", () => {
    // lockfileVersion 3 stores it at the root AND on the `""` (root package) entry. `npm version`
    // writes both; a hand edit usually gets one.
    expect(lock.version).toBe(pkg.version);
    expect(lock.packages[""].version).toBe(pkg.version);
  });

  it("names the lockfile among the assets semantic-release commits back", () => {
    // Without this the two fall out of sync again on the very next release, silently.
    expect(gitPlugin, "no @semantic-release/git plugin entry in .releaserc.json").toBeDefined();
    const assets = gitPlugin[1]?.assets;
    expect(Array.isArray(assets), "@semantic-release/git has no assets array").toBe(true);
    expect(assets).toContain("package-lock.json");
    expect(assets).toContain("package.json");
    expect(assets).toContain("CHANGELOG.md");
  });
});
