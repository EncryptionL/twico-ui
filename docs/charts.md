# Charts

Twico UI ships a **dependency-free SVG chart family** — no `apexcharts`, `recharts`, `d3`, or
`chart.js`. Every chart is a self-contained React component that renders inline `<svg>`, styles
itself through design tokens (so dark mode + theming are automatic), and exposes a visually-hidden
data table for screen readers. References for the API/coverage: **ApexCharts** and **MUI X Charts**.

## The two API styles (hybrid)

Following both references, the suite mixes two shapes:

- **`Chart`** — the cartesian family in ONE component (ApexCharts-style `type`): vertical/horizontal
  **bars** (grouped or stacked), **line**, and **area** (straight / smooth / stepped), single or
  multi-series. It stays generic over its series keys (`<Chart series={["sales"]} data={[{ label, sales }]}/>`)
  so data rows are type-checked. `type="column"` is an alias of `"bar"`.
- **Dedicated components** (MUI-X-style, one per shape) for data that doesn't fit the `{label, …series}`
  row model:

  | Component | Shape | Notes |
  | --- | --- | --- |
  | `PieChart` / `DonutChart` | `{label, value, color?}[]` | `DonutChart` = `PieChart` preset with a hole |
  | `Gauge` | `value` (+ optional `series` rings) | radial gauge / radial bars |
  | `Sparkline` | `number[]` | tiny inline line/area/bar, no axes |
  | `ScatterChart` / `BubbleChart` | `{name?, points:[{x,y,z?}]}[]` | `BubbleChart` = scatter with `bubble` on; dots sized by `z` |
  | `RadarChart` | `{label, …series}[]` | spider / multi-axis |
  | `PolarAreaChart` | `{label, value, color?}[]` | Coxcomb / rose — radius encodes value |
  | `Heatmap` | `{x, y, value}[]` | matrix of `color-mix` intensity cells |
  | `FunnelChart` | `{label, value, color?}[]` | descending stages |
  | `Treemap` | `{label, value, color?}[]` | squarified value tiles |
  | `Candlestick` | `{label, open, high, low, close}[]` | OHLC financial |
  | `Boxplot` | `{label, min, q1, median, q3, max, outliers?}[]` | box-and-whisker |
  | `RangeChart` | `{label, min, max}[]` | `type="bar"` timeline/Gantt · `type="area"` range band |

## The shared foundation — `components/data-display/_chart.js`

An **internal** helper module (not exported from the barrel; the same pattern as `_styles.js` /
`_overlay.js`). Every chart imports the pure helpers from here instead of re-deriving them, which is
what keeps the family visually and behaviourally consistent:

- **Palette** — `CHART_PALETTE` (the 7 `--color-chart-1…7` tokens) + `paletteAt(colors, i)` (cycles,
  honours a caller palette). The slots were primitives until #455, where slots 1 and 6 turned out to be
  **the same colour** (`--brand-500` aliases `--indigo-500`), so series 1 and 6 painted identically at
  1.00:1 with two identical legend swatches — and the cycling made the effective palette six colours,
  not seven. As tokens the ramp also flips per theme, which is what let light mode move off the `-500`
  steps: as graphics on a white surface those measured 1.96–2.77:1, under the SC 1.4.11 3:1 floor.
  Light is now `indigo-500 / sky-700 / emerald-700 / amber-700 / rose-600 / indigo-900 / slate-500`
  (4.08:1 at worst); dark **keeps the original `-500` steps** — it never had the contrast problem — with
  only slot 6 moving to `indigo-300` to break the duplicate. `tests/chart-palette.test.js` guards both
  properties, including a perceptual separation (CIE76 ΔE ≥ 15), because a contrast ratio alone cannot
  tell you whether two series are distinguishable — which is exactly how the duplicate survived.
- **Scales / numbers** — `niceScale(min, max, maxTicks)` → `{min, max, step, ticks[]}`, `niceCeil`,
  `shortNum` (1.2k / 3M), `fmtNumber`, `sum`, `r` (terse SVG rounding).
- **Geometry** — `polarDeg(cx, cy, r, deg)` (0° = 12 o'clock, clockwise), `arcPath` (pie wedge or donut
  ring, auto-clamps a full circle), `linePath({smooth, step})` (Catmull-Rom bézier / staircase),
  `areaPath`, `polygonPath` (radar/polar).
- **Shared CSS + a11y** — `CHART_BASE_CSS` (injected once under the id `twc-chart-base`; the `.twc-chart`
  root, the visually-hidden `.twc-chart__sr` table, the `.twc-chart__legend`, and a
  `prefers-reduced-motion` reset), plus the `ChartTable` and `ChartLegend` render helpers.

## Conventions every chart follows

- **Self-contained** — imports only `react`, `../_styles.js` (`useScopedStyles`), and `./_chart.js`.
  No other component imports, no npm deps, no CDNs.
- **Styling** — inline `<svg>`; scoped CSS via `useScopedStyles("twc-<name>-styles", CSS)` **plus** the
  shared `useScopedStyles("twc-chart-base", CHART_BASE_CSS)`. Every colour/size is a token
  (`var(--color-*)`, `var(--brand-500)`, `var(--space-*)`, …) — no hardcoded hex, so dark mode just works.
- **SSR-safe** — pure render; no `window`/`document` at module or render scope.
- **Accessible** — the `<svg>` is `role="img"` with an `aria-label`; a visually-hidden `<table>`
  (`tableFallback`, default on except `Sparkline`) gives assistive tech the underlying values
  (WCAG 1.1.1). Per-point `<title>` elements are native SVG tooltips.
- **Robust** — every chart guards empty / degenerate data (no rows, total 0, `min === max`) instead of
  throwing or dividing by zero.

## Data-label legibility (text on coloured marks)

Some charts print a value/percent **on top of a coloured mark** (pie/donut slice %, treemap
tile label + value, funnel stage caption, heatmap cell value). The mark fills span a wide lightness
range and are chosen for separation from the surface and from each other, not for carrying text, so a
theme-aware text colour
(`--color-surface` / `--color-text-inverted`) washed out on light slices like `amber-500` and
inverted the wrong way in dark mode. The fix is a **static light fill + a translucent dark halo**,
applied with SVG `paint-order: stroke` (the fill paints over the stroke, so the stroke reads as an
outline) so the label stays legible on **any** slice colour in **either** theme:

- This is also why the #455 palette change kept dark on its original `-500` fills: the halo strategy was
  tuned against those, and lightening them would have weakened white-on-slice for no contrast gain
  (dark already cleared 3:1). In light the fills got **darker** (`-700`/`-600`), so white-on-slice
  improved there — white on `amber-700` is 5.02:1, where on `amber-500` it was 2.15:1.
- Two static tokens (in `tokens/colors.css`, intentionally **not** re-declared under `.dark`):
  `--color-chart-on-fill` (white) and `--color-chart-on-fill-halo` (`slate-900 @ 55%`). Mirror
  them in `palette.html` or `verify:palette` fails.
- `PieChart`/`DonutChart`, `Treemap`, and `FunnelChart` use those tokens for their on-slice text.
- `Heatmap` is the exception: its cells are `color-mix(colorScale, transparent)` so they **do**
  track the page background — its cell values keep the theme-aware `--color-text` fill but gain a
  `--color-surface` halo (white outline in light mode, dark in dark mode), which reads on both
  faint and saturated cells.
- Charts whose `showValues` labels sit in the plot **background** rather than on a mark
  (`Chart` bar/line value labels, axis ticks, `Gauge`/radar centre text) are unaffected and keep
  their muted text colour.
- On the `preserveAspectRatio="none"` charts (Treemap, Funnel, Heatmap) the halo also sets
  `vector-effect: non-scaling-stroke` so anisotropic scaling can't distort the outline.

## Interactivity

All charts share one interaction layer (in `_chart.js`) so behavior is consistent:

- **Floating tooltip** — `useChartTooltip()` + `<ChartTooltip>` render a cursor-following card
  (colour swatch + label + value). Positioned from the pointer event, so it works regardless of
  `preserveAspectRatio`. Replaces native `<title>` tooltips.
- **Hover emphasis** — a `[data-mark]` + `[data-active]` + root `[data-hovering]` convention lets a
  chart fade every mark except the hovered/focused one (used by the slice charts and legend focus).
- **Legend** — `<ChartLegend>` supports `onToggle`/`hidden` (click a series to hide it) and
  `onFocus`/`onBlur` (hover a legend entry to spotlight that series and dim the rest).
- **Click + selection + focus** — every chart takes an **`onDataClick`** callback that fires with the
  clicked datum + metadata (each component documents its payload; `Chart` exports `ChartClickPayload`).
  Selection works standalone too (no callback required): the clicked mark toggles a soft
  `data-selected` ring, and the root's `data-has-selection` **dims the other marks** — a universal
  focus interaction on every chart. On the radial charts (Pie / Donut / PolarArea / Funnel) the
  selected slice/stage additionally **explodes** (pops outward), the radial equivalent of zoom.
- **Crosshair** (`Chart`) — a vertical guide line follows the hovered category on line/area/vertical-bar
  charts (`crosshair`, default on).
- **Zoom & pan** — opt-in **`zoomable`** on every chart with an axis or grid: `Chart` / `Candlestick` /
  `RangeChart` / `Boxplot` (categorical x-window) and `ScatterChart` / `Heatmap` (continuous 2-D
  region). A transparent full-plot overlay handles drag-to-select-a-range, **shift-drag to pan**, and a
  non-passive `wheel` listener zooms about the cursor; a **Reset** button appears while zoomed. All
  layout-derived coordinates are guarded so a zero-size (pre-layout / test) container never throws.
  (The radial/proportional charts — Pie, Gauge, Radar, Polar, Funnel, Treemap, Sparkline — have no
  pannable axis, so they get click-to-explode / focus-dim instead.)
- **Entrance animations** — bars grow, lines draw (`stroke-dashoffset`), arcs/areas/cells fade; all
  disabled under `prefers-reduced-motion`.

## Accessibility model

A chart is an image with a text alternative. Rather than making the SVG a screen-reader-navigable tree,
each chart renders the data twice: the visible `<svg role="img" aria-label>` for sighted users, and a
`.twc-chart__sr` `<table>` (built by the shared `ChartTable`) that the SVG points at via
`aria-describedby`. `valueFormat` formats both the tooltips and the table cells so they always agree.

### A caller's own `aria-describedby` merges with that link (#651-adjacent, found by the #650 guard)

That `aria-describedby` is the only thing the accessible object carried, and `{...rest}` lands on the root
`<div>`, not on the `<svg>`. So `<PieChart aria-describedby={captionId} />` put the caller's description on a
`role`-less wrapper that nothing announces, while the image itself kept pointing only at its own data table —
a screen reader reading the chart never reached the caption. Every chart was affected; no issue has ever
named one. All thirteen now destructure the key by name and concatenate:

```jsx
aria-describedby={[tableId, ariaDescribedby].filter(Boolean).join(" ") || undefined}
```

`BubbleChart` and `DonutChart` delegate to `ScatterChart` and `PieChart`, so they were fixed with them.
The `|| undefined` matters: with neither id present the attribute must be absent, not `""`. This is the
same merge the form controls got in #647, and the reason both are merges rather than raw writes after the
spread is that an id reference list is additive by definition — see
[attribute-ownership.md](./attribute-ownership.md).

## Adding a new chart type

1. If it fits the `{label, …series}` cartesian model, extend `Chart` (a new `type` branch); otherwise add
   a dedicated `components/data-display/<Name>.jsx` (+ `.d.ts` + `.prompt.md`).
2. Import the geometry/scale/palette helpers from `./_chart.js` — don't re-implement scales or arcs.
3. Give it `role="img"` + `aria-label`, a `ChartTable` fallback, `<title>` tooltips, and token-only styling.
   Put the `aria-describedby` merge above on the `<svg>`, not the root - `tests/attribute-ownership.test.jsx`
   fails a new export that strands a caller's description on the wrapper.
4. Export it (value + types) from `src/index.ts`, add a `tests/` render + degenerate-data case, a
   `site/src/data/components.js` entry (+ `Demo`/`Variations`), and run `gen:ds-bundle` / `gen:llms`.

## Verification

- `tests/chart-foundation.test.js` — the `_chart.js` scale + geometry helpers.
- `tests/Chart.test.jsx` — the cartesian family (bar/column/line/area, stacked, horizontal, curves) +
  the hidden-table a11y contract.
- `tests/charts.test.jsx` — smoke-renders all 14 dedicated components, asserts each is an accessible
  `role="img"` SVG, and checks each survives empty/degenerate input.
- `tests/types/charts-types.tsx` — compile-time prop-type guards.
