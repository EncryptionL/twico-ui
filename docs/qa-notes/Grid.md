# QA notes — Grid

- **Group:** layout
- **Status:** clean
- **Reviewed:** 2026-12-22

## Open issues

- [x] **[#637] `minChildWidth` compiled to one hard-coded template, and `justifyContent` was inert** -
  `repeat(auto-fill, minmax(min(W, 100%), 1fr))` with neither the repeat mode nor the max track reachable
  from the API. The reported symptom was a grid holding fewer items than it has room for stranding them
  beside reserved whitespace; the cause under it is narrower and is the part worth keeping: `1fr` tracks
  total **exactly** the container (measured at 1536px / `22rem` / 24px gap: 4 x 366 + 3 x 24 = 1536), so
  `justifyContent` had no free space to distribute and did nothing at all - measured, one child with
  `justifyContent="center"` still sat at x=0. `maxChildWidth` bounds the max track and carries the
  `auto-fill` -> `auto-fit` switch with it; the measurements show that switch is load-bearing, not
  implied, because with a max but still `auto-fill` one child sits at the left edge of a centred
  three-track block (x=120) rather than centred itself (x=560). Bare `auto-fit` is deliberately not
  exposed: with `1fr` still the max, one child measured **1536px** wide. `CardGrid` forwards
  `maxChildWidth` and `justifyContent`, since it always supplies a `minChildWidth` and so always had the
  defect. Full Chromium track table in [responsive-grids.md](../responsive-grids.md).
  - fixed 2026-12-22

## Verified OK
- **Responsive auto-fill grid** — `minChildWidth` uses `repeat(auto-fill, minmax(min(size, 100%), 1fr))`, which reflows columns dynamically as container width changes; the `min(size, 100%)` prevents overflow on tiny screens. Since #637, adding `maxChildWidth` emits `repeat(auto-fit, minmax(min(size, 100%), max))` instead — empty tracks collapse and `justifyContent` becomes effective. The `min(size, 100%)` floor is kept on both: measured at a 300px container, a `22rem` minimum still resolves to one 300px track with `scrollWidth === 300`.
- **Fixed-column fallback** — when `minChildWidth` is not set, `columns` prop creates a fixed `repeat(N, minmax(0, 1fr))` layout with equal-width columns.
- **Gap token conversion** — numeric `gap` maps to `var(--space-N)`; string CSS lengths like `"2rem"` pass through.
- **Alignment props** — `align` (alignItems) and `justify` (justifyItems) control cell positioning within tracks; works as expected in variations demo.
- **Semantic flexibility** — `as` prop renders any tag (e.g. `<ul>`) while preserving grid layout.
- **XSS protection on href** — `<a>` tags filter javascript:/data:/vbscript: URLs via `safeHref()`.
- **RTL-ready** — CSS Grid's logical auto-fill behavior respects text direction automatically.
- **SSR-safe** — no window/document at module/render scope.
- **minmax(0, 1fr) safety** — prevents flex/grid items from overflowing their container on content overflow.
