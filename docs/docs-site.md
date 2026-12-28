# Documentation website (`site/`)

A **Vite + React** single-page app that documents the library and **dogfoods it** — the docs are
built with the very components they describe. Deployed to **GitHub Pages**:
https://encryptionl.github.io/twico-ui/

## How it dogfoods the library

`site/vite.config.js` aliases the bare specifier `twico-ui` → `../src/index.ts`, so every
`import { Button } from "twico-ui"` in the site resolves to the library **source**. The docs always
reflect the latest code, and the example `import` statements match exactly what consumers write. The
shippable stylesheet (`../styles/twico-ui.css`) is imported once in `site/src/main.jsx`; fonts are
bundled by Vite from `styles/fonts/` (**no CDN**).

## Structure

```
site/
├─ src/pages/        Home, Installation, Theming, ThemeBuilder, DarkMode, Accessibility, Hooks,
│                    Playground, ComponentsIndex, ComponentPage
├─ src/components/   Layout, Sidebar, CodeBlock, LiveExample, PropsTable, Search, ThemeToggle, VersionSelector, ErrorBoundary, Logo
├─ public/
│   ├─ versions.json        the docs version manifest (both selectors read the ROOT copy;
│   │                        the deploy overwrites each snapshot's with it)
│   └─ version-switcher.js  standalone switcher injected into archived snapshots at deploy
├─ src/data/
│   ├─ components.js  AUTO-GENERATED: per-component summary + props table + usage snippet
│   ├─ exports.js     GENERATED (gen-exports.mjs): every twico-ui export name (for snippet imports)
│   └─ site.js        nav groups, slugs, repo/npm links
├─ src/demos/<Name>Demo.jsx        one self-contained live demo per component (lazy-loaded)
├─ src/demos/<Name>Variations.jsx  default-exports [{ title, description?, code, render }] — the
│                                  live "Variations" section examples (lazy-loaded, error-boundaried)
└─ scripts/
    ├─ gen-docs.mjs            generates components.js + the demo files
    ├─ enrich-props.mjs        appends the inherited DOM props (onClick, id, style, …) each component
    │                          forwards via ...rest, derived from its .d.ts root element (--check guards drift)
    ├─ gen-exports.mjs         regenerates exports.js hooks list from hooks/index.js (--check guards drift)
    ├─ gen-variations-index.mjs  extracts every *Variations.jsx title into variations.js for search (--check guards drift)
    └─ render-check.mjs        headless route sweep — fails on any uncaught page error (the behavioral gate)
```

- **Theme builder** (`pages/ThemeBuilder.jsx`) is the flagship demo: live controls for brand
  color, radius, type scale, density (`data-density`) and direction (`dir`) re-theme a gallery via
  inline CSS custom properties, with a copy-pasteable `:root` override export. **Playground**
  (`pages/Playground.jsx`) gives a curated set live prop knobs + a reactive code snippet. Both are
  className-free (pure Twico UI + token styles).

- Routing uses `HashRouter` (bulletproof for GitHub Pages — no 404 on refresh).
- Each component page renders its **live demo** (in an `ErrorBoundary`, so a bad demo degrades to a
  fallback instead of breaking the page), a **code snippet**, a **Variations** section (several live
  examples loaded from `<Name>Variations.jsx`, each with its own preview + copyable code), and a
  **props table**. The "Variations" heading renders synchronously so the on-this-page TOC finds it.
- **Variation demos render on-visible (`DeferOnVisible` in `Variations.jsx`).** Each variation's live
  preview mounts only once it scrolls near the viewport (IntersectionObserver, 400px margin; SSR / no-IO
  falls back to rendering immediately). This fixed a real bug: the Datatable page has ~12 variation demos,
  each a full grid, and rendering them all in one commit **starved the lazily-Suspended Usage demo** above
  them from ever committing — it sat on "Loading preview…" forever (no error, so `render-check` missed it).
  The heading + description still render eagerly (outside the gate), so the on-this-page TOC and deep links
  keep working — jumping to a section reveals its demo. `render-check.mjs` now also **asserts the Usage
  demo actually resolves** (no visible "Loading preview…" after load) on every component route, closing the
  blind spot that let this ship.
- **"All props" example.** Every component's `<Name>Variations.jsx` ends with an entry titled
  **"All props"** that exercises every *component-specific* prop in one live example (preview +
  copyable JS/TS code) — the generic DOM passthrough (`id`/`style`/`className`/`...rest`) is left out.
  Stateful/overlay cases use a module-level component (hooks can't run in the `render()` thunk, which
  is called inside a `.map()`). The whole Variations suite is **type-clean**: each demo file
  type-checks against the real library types (`tsc --checkJs` with `twico-ui` aliased to `src/`,
  data consts annotated via `/** @type {import("twico-ui").XColumn[]} */`), so example props can't
  drift from the contract.
- **Preview framing.** The demo/variation preview box (`LiveExample.jsx`, also used by the Playground
  preview) centers small demos (`justify-content: safe center`) but must let a **wide** demo (a
  many-column Datatable, a Kanban board) shrink to the card and scroll **internally** — never an outer
  horizontal scrollbar and never clipped. The catch: flex items default to `min-width: auto`
  (= min-content), so a wide child refuses to shrink and spills out / forces an outer scrollbar.
  `previewFit.js` injects one scoped rule — `[data-twc-preview] > * { min-width: 0; max-width: 100% }`
  (a `data-` attribute, no class names) — applied to the preview row so each demo element shrinks to
  the card width and its own `overflow:auto` region (e.g. the Datatable's table scroller) takes over.
- The **props table** (`PropsTable.jsx`) renders union types as one wrapping chip per member and
  complex single types as wrapping monospace, so a long `type` can never force horizontal scroll or
  crush the description column. Each prop `description` in `components.js` is written as a single
  informative sentence (~12–22 words) — what the prop does plus its effect or when to use it. Beyond
  the component-specific props, the table also lists the common **inherited DOM props** each component
  forwards via `...rest` (e.g. `onClick`, `id`, `style`), appended by `enrich-props.mjs` from the
  component's `.d.ts` root element, then a final `...rest` catch-all row. Those descriptions are
  **element-aware** (#471): they name the element the prop actually lands on — `<input>`,
  `<textarea>`, `<button>`, `<a>` or "the root element" — because for the input family the root is the
  field wrapper while `id` and the whole `{...rest}` (which carries `style`) go to the inner control.
  Saying "the root element" there told readers that `<Combobox style={{ width: 320 }} />` would size
  the field, when it sizes the bare `<input>`. Note the script is **additive** — it only appends rows
  that are missing — so changing a generated description also has to refresh it in place; it does that
  behind a pattern match, so a hand-written description is never clobbered.
- Code is highlighted with `prism-react-renderer` (bundled, not a CDN).
- Each code block has a toolbar: a **JS / TS** toggle (shared, persisted via `useLocalStorage` —
  `CodeLang.jsx`) that switches highlighting (`jsx`↔`tsx`), setup file extensions (`.jsx`↔`.tsx`), the
  `import type { … }` line, and any block's `tsCode`; plus **Expand/Collapse** (collapsed shows the
  simple JSX, expanded the full form with imports). Expanded imports are built by `buildImports`
  (`CodeBlock.jsx`): it derives the **React import** when the body uses `React.*` (default import) or
  bare hooks (named import) and **merges every used Twico export** into the snippet's `twico-ui` import
  line, so the copied code is actually runnable — not just the components that happened to be listed.
  A **long**
  snippet (> 16 lines, e.g. the Datatable Usage) is additionally **height-clamped** to ~360px while
  collapsed, with a bottom fade + "Expand code" affordance — otherwise the collapsed view dumped the
  whole body and "Expand" only added the import lines, which read as doing nothing.
- **Search** (`Search.jsx`, header + Cmd/Ctrl+K) runs Twico's `CommandPalette` over every component
  (name + tagline + summary + group + **prop names**, so "fullWidth" finds Button), the docs pages,
  and every **live "Variations" example** (from `variations.js`; "autoplay" → Carousel: Autoplay,
  deep-linking to `?s=variation-<i>`). It is a docs-browsing aid, so it is **hidden on the marketing
  landing page** (`/`); the navbar there shows Docs / Components / Theme builder / Changelog / npm.
- **Anchor links** (`AnchorHeading.jsx`): hovering a component/section heading reveals a copy-link
  button. The deep link is `#/components/<slug>?s=<section>`; `ComponentPage` reads `?s` and scrolls
  to that anchor on load.
- **Navigation feel:** in-page anchor jumps ease via a global `scroll-behavior: smooth` set on
  `<html>` from `main.jsx` (skipped under `prefers-reduced-motion`); route changes force
  `behavior: "instant"` so a new page lands at the top without a long animated scroll. Each component
  page ends with a **Prev/Next pager** (`ComponentPage.jsx`), and the right-hand "On this page" TOC is
  spaced off the article so it doesn't crowd the content.
- **"On this page" TOC** (`TableOfContents.jsx`, ≥1200 px) auto-builds from the `h2[id]`/`h3[id]`
  headings inside `#doc-article`, so it works uniformly on **every** doc page, not just component
  pages — Installation, Theming, Colors, Dark mode, Accessibility, Hooks, Theme builder, **Playground**,
  and the components index all list their sections. Only headings with an `id` are picked up, so
  example/demo headings (which have none) never leak in. The standard is: give each section heading an
  `id` via `AnchorHeading` (component pages) or `slugify(text)` (doc pages). `slugify` collapses any
  non-alphanumeric run to a hyphen so ids are always valid anchors (e.g. group "Buttons & actions" →
  `#buttons-actions`); component names are single words, so their route slugs are unaffected.
- Dark mode toggles the `.dark` class on `<html>` and persists to `localStorage`.

## Versioned docs (version selector)

Readers on an older release can switch to that version's docs via a **version selector** in the
navbar. The model is **frozen snapshots**, Docusaurus-style:

- The **live site** is built at the root base `/twico-ui/` and is always the latest. Its navbar
  carries a React **`VersionSelector`** (`src/components/VersionSelector.jsx`) — a dogfooded `Menu`
  whose trigger shows the current version. It knows *which* version it is from
  `import.meta.env.BASE_URL` (the live site is `/twico-ui/`; a snapshot is `/twico-ui/v1.1/`), and
  lists the options from `public/versions.json`.
- Each **released minor** is rebuilt from its **git tag** into a frozen snapshot under
  `/twico-ui/v<minor>/` by `deploy-docs.yml` (`npm run build -- --base=/twico-ui/v<minor>/`). Because
  each snapshot is built from its tag, its live demos, component data, and prose all reflect *that*
  version exactly. Patches share their minor's docs (the workflow points at the latest patch tag).
- Old tags **predate** the React selector, so the workflow injects the standalone, dependency-free
  **`version-switcher.js`** (a floating control, styled like the rest of the existing
  vanilla theme-flash script in `index.html`) into each snapshot's `index.html`. It reads the same
  `/twico-ui/versions.json` and navigates by base URL, preserving the in-page hash route.

**Single source of truth:** `site/public/versions.json` (`{ items: [{ label, base, latest? }] }`) — and
it is one only because the deploy *makes* it one. The React `<VersionSelector/>` fetches the manifest
relative to `import.meta.env.BASE_URL`, which Vite inlines at build time, so a snapshot built with
`--base="/twico-ui/v1.57/"` asks for `/twico-ui/v1.57/versions.json` — the copy frozen at that tag, not the
live one. Left alone that breaks twice over: a frozen manifest lists versions the current deploy no longer
publishes (each roll strands another), and it cannot list the snapshot itself, so `findCurrent`'s
longest-prefix match falls through to the root entry — the archived page labels itself **"Latest"** and
marks that option current, which makes it inert and leaves no way back to the live docs. The snapshot loop
therefore copies the root manifest over each snapshot's own after it builds. The standalone
`version-switcher.js` never had the problem: it hard-codes the root path.
**To publish docs for a new minor:** bump the `Latest` entry's `version`, add the *previous* minor as a
snapshot entry (newest first, after `Latest`), drop the oldest if there are already three, **and** add a
matching `"<minor>=<tag>"` pair to `DOC_SNAPSHOTS` in `deploy-docs.yml`. No code changes needed.

### Roll it in the release PR, not after

**Do the roll on `dev`, in the same PR that cuts the minor — before the merge, not after.**
`deploy-docs.yml` fires on the push to `main` and reads whatever manifest *that commit* carries, and
semantic-release's follow-up `chore(release): x.y.z` commit is `[skip ci]`, so it does not redeploy. Roll
late and the site serves the new version behind a switcher still naming the old one until someone pushes
again — which is exactly what happened at v1.44 (the switcher read "v1.43 · latest" over a v1.44 site) and
at every minor from v1.23 to v1.29.

This means the manifest is deliberately **one minor ahead of `package.json`** between the roll and the
release landing, because semantic-release bumps `package.json` only after the merge.
`tests/versioned-docs-manifest.test.js` is written for that: it fails if `Latest` is *behind* the released
version, fails if it is more than one release ahead, and when it is one ahead it additionally requires the
currently-released minor to have become a snapshot — so a half-done roll cannot pass either. (The first
version of that guard asserted plain equality, which would have forced the broken late-roll ordering.)

One half-done roll did still slip through, found by injection-testing the v1.63 roll: `delta === 0` is a
legitimate steady state — it holds both *before* the roll and right *after* a release lands — so a
manifest whose `Latest` was never bumped passes by design. That same tolerance let the mirror case
through: add the snapshot entry, forget to bump `version`, and `Latest` reads `v1.62` while `v1.62` is
simultaneously a frozen snapshot. The switcher lists one release twice and the deploy builds it as a
snapshot *and* serves it live. A **"Latest's own minor is not also a snapshot"** assertion now closes it;
measured, that shape passed every other assertion in the file. What remains deliberately un-caught is the
roll simply not being done before the merge — the guard turns red only once semantic-release bumps
`package.json`, which is *after* the docs have deployed, so the guard detects a late roll rather than
preventing one. Rolling in the release PR is still a hand step, and §7 is the only thing enforcing it.

## Regenerating the component reference

`site/src/data/components.js` and `site/src/demos/*Demo.jsx` are generated from each component's
`.d.ts` + `.prompt.md` + `.jsx`. To regenerate from a workflow output JSON:

```bash
cd site
node scripts/gen-docs.mjs <path-to-extraction-output.json>
```

When adding a component by hand, add its `site/src/demos/<Name>Demo.jsx` and a `components.js` entry
(name, slug, group, summary, importName, propsRows, snippet).

The **`snippet`** is the copy-paste "Usage" code shown on each component page. It should be a clean,
ready-to-run component — `const columns`/`const rows` literals plus an
`export default function Example() { return (<Component … />); }` with idiomatic JSX. A few snippets
that were originally machine-extracted came out as `React.createElement(...)` wrappers taking a
`props.users`-style argument; rewrite those by hand to plain JSX with inline sample data (the
Datatable snippet is the canonical example). Hand-editing a `snippet` is safe: the
`enrich-props.mjs --check` CI guard only re-derives `propsRows` (inherited DOM props) — it round-trips
the rest of the entry unchanged, so run `node scripts/enrich-props.mjs` once after editing to
re-canonicalize the file's formatting and the check stays green.

## Build, render-check, deploy

```bash
cd site
npm run build     # -> site/dist  (must succeed; it also compiles the library source)
```

- **Install the browser first (local runs only).** All four local sweeps — `render-check.mjs`,
  `interaction-sweep.mjs`, `behavior-check.mjs` and `diff-baselines.mjs` — call `chromium.launch()`
  with no arguments, and `playwright.config.ts` resolves the same way (`devices["Desktop Chrome"]`
  carries no `channel`), so Playwright wants the **headless shell** build, not full Chromium:

  ```bash
  cd site
  npm install
  npx playwright install chromium-headless-shell
  ```

  Use `npm install` here, **not `npm ci`**: if a `vite dev`/`preview` server is still running it holds
  a native binding (rolldown/esbuild `.node`) open, and `npm ci` removes `node_modules` wholesale
  *before* it fails on that one file — leaving a half-deleted tree. `npm install` repairs in place.

  The browser revision is pinned per Playwright version, so install **after** bumping
  `@playwright/test`, never before: 1.66.0 wanted `chromium_headless_shell-1259`, 1.66.1 wants
  `-1260`. Get that order wrong and every sweep dies with `Executable doesn't exist at …`, which reads
  like a broken checkout rather than a stale browser. Do **not** work around it by linking a revision
  you already have to the one Playwright asks for — that survives exactly until the next bump and then
  silently runs an old browser against the new test code. CI installs the superset
  (`npx playwright install --with-deps chromium`, which brings the shell with it) in
  `interaction.yml` and `visual.yml`.
- **Render-check (the verification bar):** serve `site/dist` (`npm run preview`) and drive it with a
  headless browser, visiting every component page to confirm each demo mounts without throwing
  (no error-boundary fallback, no console/page errors) and that overlays open on interaction.
  `node scripts/render-check.mjs` (override the URL with `ORIGIN=…`).
- **Interaction sweep (deeper gate):** `node scripts/interaction-sweep.mjs` visits every component
  route and *exercises* it — clicks up to 18 overlay/control triggers (Escape after each) and drives
  up to 10 inputs via the keyboard — asserting zero pageerrors/console errors throughout. Exits
  non-zero on any error (override the URL with `BASE=…`).
- **Behavioral assertions (deepest gate):** `node scripts/behavior-check.mjs` asserts each interactive
  component *does the right thing* — Switch/Checkbox toggle, Select/DatePicker open + commit + close,
  Dialog/Drawer open + trap focus + Escape, Menu/Popover/CommandPalette keyboard-nav, Slider/Rating/
  Pagination respond — 34 assertions across 18 components. (This is the gate that caught the
  Dialog/Drawer focus-on-open timing bug.)
  Each case gets a fresh page navigated with `waitUntil: "load"`, which on this hash-routed SPA fires
  BEFORE the route has rendered. Playwright auto-waits on a selector, so a bare `hover()`/`click()`
  can land on an element the instant it first appears - mid-hydration - after which React re-renders
  it and the interaction is lost. A case must therefore wait for its route (`waitForSelector` plus a
  short settle) before interacting; the Tooltip case had been passing on timing luck until a batch of
  extra effects tipped it over.
- **Writing a one-off probe for a prop you just added** (the "targeted interaction tests" half of the
  §8 bar): two things about this site will each cost you a run.
  1. **A variation card mounts lazily.** The heading is in the DOM from the start but its `render()`
     is not, so a locator for anything inside a variation other than the first few will time out.
     Scroll the variation's `h3` into view and settle before querying it.
  2. **Toggle inputs are deliberately invisible.** `Checkbox`/`Radio`/`Switch` hide their real
     `<input>` at `0x0`/`opacity: 0` and paint a sibling `<span>`, so Playwright's default
     *visible* wait can never match it. Wait for `state: "attached"`, read state through
     `evaluate(n => n.checked)`, and click the `<label>` (which is what a user clicks anyway).
  Both were hit while verifying #585.
- **CI enforcement:** `.github/workflows/interaction.yml` runs **all three** against a `vite preview`
  server on every push/PR to `dev`/`main` that touches the UI (and on manual dispatch), so the §8
  behavioral bar is automated, not just local. (`visual.yml` separately does Playwright pixel diffs.)
- **Visual regression** (`visual.yml`): Playwright pixel-diffs 7 high-traffic pages × 2 themes
  (14 snapshots, `tests/visual.spec.ts`) at 1320×900, `maxDiffPixelRatio: 0.02`, animations disabled.
  Baselines are **OS-sensitive** (font rasterization differs per OS) and the snapshot path has no
  platform suffix, so the **single committed set must be generated on the Linux runner**, not a dev
  machine. They live under `site/tests/__screenshots__/` (committed). **Seed or refresh them** via
  *Actions → Visual regression → Run workflow → mode=update* (or
  `gh workflow run "Visual regression" --ref dev -f mode=update`), download the `updated-baselines`
  artifact, and commit the PNGs. Without committed baselines every compare run fails — that is the
  bootstrap step, do it once. Thereafter every PR touching the UI runs `mode=compare` and uploads a
  diff-report artifact on mismatch.
  Running `npm run test:visual` on a dev machine is still worth one thing — proving the browser
  launches at all. On Windows it reports roughly **9 of 14 passing**, and the failures are
  `toHaveScreenshot` pixel diffs rather than `Executable doesn't exist`; that distinction *is* the
  signal. Never reseed from such a run, and never with `--update-snapshots=all` — it rewrites all 14
  and the ones that were fine come back as encoding noise.
- **Deploy:** `.github/workflows/deploy-docs.yml` builds `site/` and publishes to GitHub Pages on push
  to **`main`** only (the release branch) — or via manual dispatch. `enablement: true` lets the workflow
  turn Pages on; if blocked, enable it once under **Settings → Pages → Source = GitHub Actions**. Vite
  `base` is `/twico-ui/` to match the Pages path. The deploy also rebuilds each released minor from its
  git tag into `site/dist/v<minor>/` (a fresh `git worktree` per snapshot, `fetch-depth: 0` to get the
  tags) and uploads the whole tree — see **Versioned docs** above.
