# Twico UI — developer documentation

This directory is the **developer/contributor record** for the project: how it's built, released,
secured, and documented. (End-user API docs with live examples live on the **docs website**,
`site/` → https://encryptionl.github.io/twico-ui/.)

> **Policy:** every change to this project — even the smallest — must be reflected here.
> See [documentation.md](./documentation.md).

## Index

| Doc | What it covers |
| --- | --- |
| [architecture.md](./architecture.md) | Repo structure, the three parts (package / design system / docs site), build pipeline, component model. |
| [ssr-styles.md](./ssr-styles.md) | The `useScopedStyles` helper — how components render scoped CSS into the SSR output (no FOUC) on React 19, with a React 18 fallback. |
| [development.md](./development.md) | Local setup, commands, adding or changing a component, conventions. |
| [releases.md](./releases.md) | Automated semantic-versioning, Conventional Commits, `dev → main` flow, version sync, npm publishing. |
| [security.md](./security.md) | Security standards: URL sanitization, the no-CDN rule, dependency auditing, CodeQL (what the alerts actually are, and triaging them), Dependabot. |
| [docs-site.md](./docs-site.md) | How the documentation website works, regenerating it, deploying to GitHub Pages, the render-check. |
| [hooks.md](./hooks.md) | The exported React hooks API — where it lives, the full set, conventions, how to add one. |
| [overlays.md](./overlays.md) | The shared modal-overlay pattern (Dialog/Drawer/CommandPalette), the `useFocusTrap` / `usePortal` hooks extracted into `components/_overlay.js` (#177), the dismissable-layer stack (#389), and disabled-trigger tooltips (#398). Includes the `trigger` contract (#447), the `{...rest}` handler-composition rule (#452), and why Menu moved to the APG focus model (#459). Plus the menu-width floor: a portaled option list is at least as wide as its trigger and grows to the widest option, because pinning it to the trigger's exact width left it ~18px LESS room for a label than the trigger had. |
| [tooltip.md](./tooltip.md) | Tooltip positioning — portal + fixed positioning, viewport clamp/flip, `width: max-content` (no near-edge collapse), and the trigger-tracking arrow. |
| [colors.md](./colors.md) | The `twico-ui/colors` JS export, the primitive↔semantic split, the drift guards (`tests/colors.test.js` + `verify:palette`), and the MUI-style Color docs page. |
| [fonts.md](./fonts.md) | Self-hosted OFL webfonts: the three variable faces, why they ship as WOFF2 (#450), regenerating them with `build:fonts`, and the CI guard. |
| [icons.md](./icons.md) | The `twico-ui/icons` subpath — re-exporting Lucide via an optional `lucide-react` peer, the build wiring, and why the core stays zero-dependency. |
| [tone-variant-system.md](./tone-variant-system.md) | The library-wide `tone` × `variant` model: the `--_accent` pattern, which components have which axis, and how to extend it. |
| [prop-conventions.md](./prop-conventions.md) | The standard prop vocabulary (size/tone/variant/value/onChange/items/overlay/label/…) every component follows, and how a consumer handler composes with an internal one rather than replacing it (#452). |
| [polymorphic-types.md](./polymorphic-types.md) | The `as`-driven polymorphic type kit (Box/Stack/Grid/Container/Text/Heading, plus Badge/Tag since #574) — props + `ref` inferred from `as`, why it uses two call signatures, and why a linked badge should own its own focus ring. |
| [sx.md](./sx.md) | The `sx` style-prop escape hatch — flat CSS inline + nested selectors/at-rules compiled to a scoped stylesheet (pseudo-classes, media queries under the no-className policy). |
| [datatable.md](./datatable.md) | Datatable advanced features — opt-in row virtualization, keyboard row reorder, ARIA menu semantics, row-level style hooks, server-mode column projection, a row height that persists (#542), and a selection the host can correct (#540/#541). Plus the row resizer's two defects (#556 it was inert without `checkboxSelection`; #557 its strip was 44px wide because a sticky cell was the containing block), its keyboard contract (#558), the grid's own resizable height (#559), and the seven follow-ups that came back at that gesture model (#562–#568: a cancelled drag that silently stopped the grid persisting anything, a height you could not reset, frame coalescing, and a ceiling that belongs to the host). Then the second round (#570–#573: the persist gate had skipped the commonest gesture of the three, the keyboard path threw away its last commit on unmount, both grips advertised a reset no key performed, and `End` went to a sanity bound instead of to the window) and what a reorder actually was (#583 — `onRowOrderChange`'s drop context, and the opt-in `rowDropInto` third zone for tree-shaped data). |
| [fileupload.md](./fileupload.md) | FileUpload's two 2026-12-17 gaps: #606 the dropzone could not fill its container (an unconditional `flex-grow` on the zone plus a `fullHeight` prop, and why it is `min-height: 100%` rather than Card's `height: 100%` — an explicit height *cancels* a flex parent's `align-items: stretch`), and #607 there was no way to keep the drop target but drop the built-in list (`showList={false}` plus `remove`/`clear`/`files` on the ref, because suppressing the list alone leaves phantom files eating the `maxFiles` budget). Plus the file row's `text-overflow: ellipsis` that had never engaged, because it sat on an inline box. |
| [provider-defaults.md](./provider-defaults.md) | `TwicoProvider defaults={…}` (#554) — app-wide component defaults merged under each call site, the allow-list and why it is one, and how to opt another component in. |
| [appshell.md](./appshell.md) | AppShell layout notes — the skip link and the `tabindex="-1"` content region's focus-ring suppression. |
| [charts.md](./charts.md) | The dependency-free SVG chart family — the `_chart.js` foundation, the hybrid `Chart` + dedicated-component model, the shared a11y/token conventions, and how to add a chart type. |
| [bundle-size.md](./bundle-size.md) | What the published package actually ships — the size-limit budget, and #534: the scoped-style template literals were shipping 96 kB of CSS comments to every consumer (string content, so no minifier touched them), worth 20.26 kB brotli. Plus #539: why the **stylesheet** half of that was wrong, so the authoring copy keeps its comments and `twico-ui/styles.min.css` carries the saving, with the custom-property carve-out that makes the two provably CSSOM-identical. Plus #551: 59 components re-declared a font `base.css` already supplies by inheritance, which blocked a consumer's container font and hid the fact that form controls never inherited it at all — and #555, the one it left behind. |
| [ai-guide.md](./ai-guide.md) | `llms.txt` — the generated AI usage guide for consumers; how it's built from the component/hook API, where it ships, and the drift guard. |
| [examples.md](./examples.md) | The `examples/` apps (e.g. the Next.js auth + RBAC dashboard) — how they consume the npm package and why they're isolated from the library build/tarball. |
| [design-sync.md](./design-sync.md) | Publishing the library to claude.ai/design — the `.design-sync/` inputs (config, previews, conventions), the converter, the preview verify loop, and how to re-sync. Also documents the root `_ds_bundle.js` skill artifact + its drift guard. |
| [documentation.md](./documentation.md) | The "document everything in `/docs`" policy — what, where, when. |
| [design-suggestions.md](./design-suggestions.md) | Reviewed-but-not-yet-implemented proposals (component API, visual, site, infra) to pick up later. |
| [qa-notes/](./qa-notes/) | Per-component QA review notes plus the pre-publish audit ([publish-audit.md](./qa-notes/publish-audit.md)) and the copy-paste example-snippet audit ([examples-audit.md](./qa-notes/examples-audit.md)). |

## At a glance

- **Package:** `twico-ui` — 84 React components + a 26-hook API (incl. useToast), zero runtime dependencies, MIT.
- **Build:** `tsup` (`src/index.ts` → `dist/` ESM+CJS+`.d.ts`) + a `"use client"` post-build step.
- **Releases:** automated by semantic-release on every push to `main`.
- **Docs site:** Vite + React, dogfoods the library, deployed to GitHub Pages.
- **Security:** 0 consumer-facing vulnerabilities, no CDNs, CodeQL + Dependabot, least-privilege CI.
