# Releases & versioning

Releases are **fully automated** with [semantic-release](https://semantic-release.gitbook.io/) and
follow [Semantic Versioning](https://semver.org/). **No one bumps the version by hand.**

## How a release happens

1. Work lands on `dev` via Conventional Commits.
2. `dev → main` is merged.
3. `.github/workflows/release.yml` runs on the push to `main` and:
   - analyzes commits since the last release tag,
   - computes the next version,
   - publishes to **npm** (with provenance),
   - tags **`vX.Y.Z`**,
   - writes/updates **`CHANGELOG.md`**,
   - bumps **`package.json`**,
   - opens a **GitHub Release**,
   - commits the changelog + `package.json` back to `main` with `[skip ci]`.

A push to `main` with no release-worthy commits does nothing.

### Merge the release PR with a MERGE COMMIT — never squash

The repo allows all three merge methods and nothing forces the choice, so this is a real way to
publish nothing at all. **Squash-merging a release PR makes semantic-release a no-op.**

`conventional-commits-parser` reads the type from a commit's **header only**. A squash collapses the
branch into one commit whose subject is the PR title (`squash_merge_commit_title` is
`COMMIT_OR_PR_TITLE`, and with more than one commit GitHub takes the PR title) and whose body is the
branch's messages concatenated (`squash_merge_commit_message: COMMIT_MESSAGES`). Release PR titles
here are `release: 1.65.0 — …`, which is not a Conventional Commit type, so a `feat(…)`/`fix(…)` line
survives only inside the body and contributes nothing.

Measured on the 1.65.0 range, feeding both shapes to the installed plugins:

| merge method | `analyzeCommits` | notes |
| --- | --- | --- |
| merge commit (6 commits land individually) | `minor` | 3 bullets, closing exactly the 3 issues |
| squash (1 commit, PR title as subject) | `null` | 0 bullets — just the version heading |

A `null` release type means no version, no npm publish, no tag and no GitHub Release, while `main`
silently moves ahead of the last tag. So:

```bash
gh pr merge <n> --merge      # correct
gh pr merge <n> --squash     # publishes NOTHING
```

The merge commit's own message (`Merge pull request #n from EncryptionL/dev` + the PR title) is
discarded by the angular writer, which drops any commit whose header has no recognized type — so it
contributes no changelog entry and the PR number is never harvested as a reference. Verified by
re-running both plugins with that merge commit prepended to the range: identical output.

### If the merge produced no release run

`release.yml` also has a **`workflow_dispatch`** trigger, and dispatching it on `main` does exactly
what the push would have: semantic-release reads the Conventional Commits since the last tag, and is a
no-op if there are none.

```bash
gh workflow run release.yml --ref main
```

It exists because the push trigger is the single point of failure for the entire release. During the
v1.45 release, GitHub silently created **no run at all** for pushes to `dev` and for a `pull_request`
into `main` — no workflow run, no check suite, nothing queued — while `workflow_dispatch` worked
normally throughout and the service status page reported Actions operational. Every workflow was
`active`, the YAML was valid, and the repo was public and not disabled. Without a manual trigger the
only recovery is to push another commit to `main` and hope, which leaves `main` ahead of the last tag
with nothing published in the meantime.

Check for that state with:

```bash
gh api "repos/EncryptionL/twico-ui/commits/<sha>/check-suites" --jq .total_count   # 0 == none created
```

`interaction.yml`, `visual.yml` and `deploy-docs.yml` already had `workflow_dispatch`; `ci.yml` still
does not, so a missing CI run has to be verified locally (`npm run build && npm run typecheck &&
npm run test:run && …`, per CLAUDE.md §8) rather than re-triggered.

## Version bumps (from commit types)

| Commit | Bump |
| --- | --- |
| `fix:` | patch — `x.y.Z` |
| `feat:` | minor — `x.Y.0` |
| `feat!:` or a `BREAKING CHANGE:` footer | major — `X.0.0` |
| `docs:` / `chore:` / `ci:` / `refactor:` / `test:` / `style:` | no release |

## Version sync (repo ↔ npm)

`package.json` holds a **real** version (starts at `0.1.0`). After every release the bot commits the
bumped `package.json` (+ `package-lock.json` + `CHANGELOG.md`) back to `main`, so **the version on
`main` always matches the latest npm release** — they never drift. Don't edit the version manually;
let the bot own it.

### The lockfile was left out of that commit, for all 105 releases

`package-lock.json` carries the same version in two places, and `@semantic-release/npm`'s prepare step
already keeps it correct: it runs `npm version <v> --no-git-tag-version --allow-same-version`, which
rewrites **both** files (measured on `@semantic-release/npm` 14.0.1 — its log line reads only
"Write version X to package.json", which is what made this easy to miss). The rewritten lockfile was
then discarded with the runner, because `@semantic-release/git`'s `assets` named only `package.json`
and `CHANGELOG.md` — as it had since `.releaserc.json` was created (`b397177`), i.e. for every one of
the 105 releases tagged since. A hand sync at `0.1.0` (`91c60b2`, "sync lockfile" in its subject) was
the only time it was ever corrected.

**How stale it got**, measured at the tags rather than assumed: the lockfile said `1.61.0` at
v1.64.0, v1.65.0, v1.66.0, v1.66.2, v1.67.0 **and** v1.67.1 — six minors behind. It then moved to
`1.67.1` not because of a release but because a Dependabot bump (`b9bcdcb`) regenerated the file and
incidentally stamped whatever `package.json` held at that moment. The field records *the version that
was live the last time anything regenerated this file*, so finding it "one release behind" is a
coincidence, not the pattern.

**Why nobody noticed:** nothing enforced it. `npm ci` validates that the lockfile satisfies
`package.json`'s **dependencies**; it never reads the version field, and CI only ever runs `npm ci`.
The single visible symptom is that `npm install` on a clean clone rewrites the field and leaves the
working tree dirty for no reason the contributor can see — which is exactly how it surfaced, during
the v1.67.2 release.

**Fixed two ways:** `package-lock.json` is now in the `@semantic-release/git` assets, and
[`tests/lockfile-version.test.js`](../tests/lockfile-version.test.js) ties the two files together, so
dropping that asset again is a red suite on `dev`. The guard is deliberately strict — it fails if
there is no version field to compare rather than passing vacuously — and it was injection-tested both
ways (revert the lockfile sync, and remove the asset), at file scope and in the full `test:run`. What
it cannot do is check that the lockfile's dependency *graph* matches `package.json`; that is still
`npm ci`'s job, and that gap is precisely why this ran unnoticed for so long.

## First release baseline

A `v0.0.0` git tag was seeded so the **first** automated release would be `0.1.0` (not
semantic-release's default of `1.0.0`), keeping the library on its 0.x line until a
`feat!:`/`BREAKING CHANGE:` takes it to `1.0.0`.

**However, `0.1.0` was published to npm manually** (2026-06-11, from commit `90893af`) before
semantic-release ever ran. With only the `v0.0.0` tag, the next release run would recompute
`0.1.0` and **fail on the npm publish collision**. The fix (done 2026-06-12): an annotated
`v0.1.0` tag now points at `90893af`, so semantic-release's baseline matches reality and the
next `dev → main` merge computes from there (the pending `feat:` commits → `0.2.0`).

## Why you don't see version bumps in `dev` commits

This is by design. Version numbers are owned by the bot and only ever change **on `main`, at
release time**: semantic-release analyzes the commits since the last tag, picks the bump, updates
`package.json` + `CHANGELOG.md`, tags `vX.Y.Z`, publishes to npm, and commits the bump back to
`main`. Commits on `dev` intentionally never touch the version — the Conventional Commit *types*
(`feat:`/`fix:`/…) are the version record until they land on `main`. To "see" the pending version:
every `feat:` on dev = minor bump queued, every `fix:` = patch queued.

## Changelog

Every version's changes are recorded automatically in two places, both generated from the
Conventional Commits in that release — **never edit them by hand**:

- [`CHANGELOG.md`](../CHANGELOG.md) at the repo root (grouped by version, newest first), written by
  `@semantic-release/changelog` and committed back to `main` by `@semantic-release/git`.
- The [GitHub Releases](https://github.com/EncryptionL/twico-ui/releases) page, created by
  `@semantic-release/github`.

The docs website links to the changelog from its header ("Changelog").

### Write issue numbers in a commit BODY carefully

`conventional-changelog` harvests **every** `#NNN` in a commit message as a closes-reference, not
just the ones after a `Closes`/`Fixes` keyword — and it renders each as a link in the changelog
entry. A commit body that explains itself by citing prior issues therefore produces a long
`closes [#536] [#530] [#537] …` tail with duplicates, and a range written as a bare
hyphenated pair is parsed as one malformed reference: `#530-#533` became
`https://github.com/530-/issues/533`. Both happened in 1.52.0, and 1.51.1 carries a second malformed
link of the same shape.

**It is not cosmetic, and calling it cosmetic is how it got through twice more.** The tail is a
*claim*. 1.57.0 shipped `closes [#582] [#582] [#585]` because a body cited 582 as background, so
that release now permanently asserts it closed an issue 1.56.0 had already shipped. The reasoning
that allowed it — "they are all real issues, so the links resolve" — answers the wrong question:
the harm is the assertion, not the href.

The harvest is also **not predictable enough to audit by eye**. In that same 1.57.0 range `#582`
appears four times across the bodies and was harvested twice, while `#398`, written as
`since #398:`, was not harvested at all. In the 1.65.0 range `#626` appeared three times in one body
and was harvested twice, and `#624-review` — a hyphenated word, not a range — became a single
reference pointing at `/issues/624-review`.

None of it can be repaired afterwards: `CHANGELOG.md` is generated and must not be hand-edited, and
rewriting it would mean a push to `main`, which §4.4 forbids. The entry is permanent in the file
*and* on the GitHub Release.

**The damage stops at the notes**, which is worth stating exactly so the rule is not over-sold.
`@semantic-release/github` picks the issues it comments on with `issue-parser`'s close *keywords*
(`lib/success.js` → `parser(message).actions.close`), so a bare hash in a body does **not** post a
"released in v…" comment on an issue the release never closed. Only the changelog entry and the
release body carry the false claim.

Avoid it at the source: in a commit **body**, name past work as "issue 530", "the 530 work" or
"v1.56.0" rather than with a bare hash, and keep the hash form for the real `Closes` footers — one
per issue, since a comma-separated `Closes #a, #b` only closes the first.

**Then check it by generating the notes, not by reading the message.** `grep -o '#[0-9]*'` tells you
a hash is present; it does not tell you what the entry will claim, and the two differ. The release
plugins are installed locally, so the real answer is one script away: build the commit list from
`git log origin/main..dev` (hash + full message) and hand it to
`@semantic-release/release-notes-generator`'s `generateNotes`, with a stub `lastRelease`/
`nextRelease` and `options.repositoryUrl`. It prints the exact entry that would ship.
`@semantic-release/commit-analyzer`'s `analyzeCommits` on the same context prints the bump, so one
run also confirms whether the release is the minor that triggers the versioned-docs roll
(CLAUDE.md §7). The 1.65.0 range was caught this way before the release PR was opened, and the
reworded commits were re-checked the same way before the merge.

## Configuration

- `.releaserc.json` — plugins: commit-analyzer, release-notes-generator, changelog, npm, github, git.
  The `git` plugin's `assets` are `package.json`, `package-lock.json` and `CHANGELOG.md`; all three
  must stay listed (see "The lockfile was left out of that commit" above).
- `.github/workflows/release.yml` — runs `npx semantic-release` on push to `main`.

## Requirements

- **Node ≥ 26.13** on the *release* runner. semantic-release reads its own `engines.node` at
  **runtime** — `bin/semantic-release.js` compares `process.version` and exits — so the floor moves
  with the tool, and npm only *warns* about it at install time. v26.0.1 requires `>=26.13`
  (v26.13.1 "Lithium" is the current LTS); v25 required `^22.14.0 || >= 24.10.0`.

  `release.yml` therefore pins `node-version: "26"` while **every other workflow stays on 22** —
  nothing else runs semantic-release, and 22 is a deliberate mid-range test of the package's own
  `engines: ">=18"`. Do not "normalise" release.yml back to 22.

  **This is guarded**, because it got through once: Dependabot auto-merged v25 → v26 (#546) and
  `release.yml` is the only workflow that runs the tool *and* it fires only on a push to `main`, so
  no job on `dev` exercised the combination — the first sign would have been a failed release run
  on `main`, after the merge.
  [`tests/release-node-version.test.js`](../tests/release-node-version.test.js) now ties the pinned
  version to the installed `engines.node`, so the next such bump is a red suite on `dev`. It is
  dependency-free on purpose (`js-yaml` and `semver` are only transitive here) and **strict**: an
  `engines` range or a `node-version` spelling it does not understand *fails* rather than passing
  vacuously, and it fails if another workflow starts running semantic-release. It also allows for a
  bare major: `node-version: "26"` resolves to the newest 26.x, so it is compared as `26.∞` rather
  than `26.0.0`.
- **`NPM_TOKEN`** repository secret (npm automation token with publish rights). Already configured.
- `GITHUB_TOKEN` (provided automatically) for tags, the release, and the changelog commit.
- If you enable **branch protection** on `main`, allow the `github-actions` bot to push the changelog
  commit, or run semantic-release with a personal access token.
