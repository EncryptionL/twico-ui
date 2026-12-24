import React from "react";
import { useScopedStyles } from "../_styles.js";
import { Select } from "../inputs/Select.jsx";
import { Input } from "../inputs/Input.jsx";
import { MultiSelect } from "../inputs/MultiSelect.jsx";
import { DatePicker } from "../inputs/DatePicker.jsx"; // #602: the `date` filter type's value input
import { Pagination } from "./Pagination.jsx";
import { Tooltip } from "../overlay/Tooltip.jsx";
import { Badge } from "./Badge.jsx";
import { classifyDiff, DIFF_OPS } from "../_diff.js";
import { makeRowComparator, dateKey } from "../_sort.js";
import { warnOnce } from "../_warn.js";
import { useComponentDefaults } from "../_defaults.js";

// #330: default Filters-panel width, shared by the JS-side consumers (resize-grip aria-valuetext fallback,
// open-position clamp) so they stay in lockstep with the CSS default. NOTE: must equal the literal in DT_CSS
// below — `.twc-dt__filters { width: var(--twc-dt-panel-w, 700px) }`. Intentionally NOT interpolated into
// DT_CSS: doing so turns that big scoped-CSS string into a non-constant template literal esbuild can no
// longer tree-shake (it leaked ~8.6 kB of Datatable CSS into every single-component bundle). Edit together.
// (The And/Or connector width is not a constant — it is a resizable filter field; see F_MIN/F_SEL.logic.)
const DT_FILTER_PANEL_W = 700;

// #399: block javascript:/data:/vbscript: URLs from reaching a row-action anchor (consumer hrefs are
// untrusted). Mirrors the shared `safeHref` used in the nav components (Menu, Breadcrumbs, …).
const safeHref = (url) => {
  if (url == null) return undefined;
  const s = String(url).replace(/[\x00-\x20]+/g, "").toLowerCase();
  return s.startsWith("javascript:") || s.startsWith("data:") || s.startsWith("vbscript:") ? undefined : url;
};

// #397: a column's natural (default) alignment by type — `data-align` is emitted only when the effective
// alignment OVERRIDES this, so the attribute never fights the pre-existing data-num right-alignment / header
// row-reverse on default columns (which would regress every number column).
const dtNaturalAlign = (c) => (c.type === "number" || c.type === "actions") ? "right" : "left";

// #392: interactive controls inside a data cell that the "widget" cell-navigation mode focuses/roves (a
// toggle, link, chip, switch or checkbox). Deliberately excludes text inputs/selects (those are for editing,
// guarded elsewhere) and arrow-consuming widgets (listbox/slider/menu/radiogroup) that need arrows themselves.
const DT_CELL_WIDGET_SEL = 'button:not(:disabled), a[href], [role="button"], [role="switch"], [role="checkbox"], [role="link"]';
const dtCellWidgets = (td) => td ? Array.from(td.querySelectorAll(DT_CELL_WIDGET_SEL)).filter((el) => el.getAttribute("aria-hidden") !== "true" && el.getAttribute("aria-disabled") !== "true") : [];
// #433: stable "nothing selected" result for the batch-edit selection scan, so the no-selection fast path keeps a
// constant identity and the memo downstream of it doesn't recompute on every render.
const EMPTY_BATCH_SEL = Object.freeze({ testable: Object.freeze([]), hasUntestable: false });

const DT_CSS = `
.twc-dt { display: flex; flex-direction: column; color: var(--color-text);
  border: var(--border-thin) solid var(--color-border); border-radius: var(--radius-lg);
  background: var(--color-surface); overflow: hidden;
  /* Stay inside the parent even in a flex/grid container: min-width:0 lets a wide
     grid shrink (default min-width:auto would force it to its content width and
     overflow), so the internal __scroll handles horizontal scrolling. */
  width: 100%; min-width: 0; max-width: 100%; position: relative; }
/* #320: visible clipboard feedback — a transient in-grid toast + a brief flash on the copied/pasted cells,
   alongside the SR-only aria-live message (position: relative on the root anchors the toast; it does NOT
   create a containing block for the position: fixed popovers, so those stay viewport-anchored). */
.twc-dt__clip-toast { position: absolute; inset-block-end: 12px; inset-inline-end: 12px; z-index: 6; background: var(--color-text); color: var(--color-surface); font-size: var(--text-xs); font-weight: var(--font-semibold); padding: 6px 12px; border-radius: var(--radius-md); box-shadow: var(--shadow-md); pointer-events: none; }
@keyframes twc-dt-copyflash { from { box-shadow: inset 0 0 0 2px var(--color-primary); } to { box-shadow: inset 0 0 0 2px transparent; } }
.twc-dt__td[data-copied="true"] { animation: twc-dt-copyflash 1.3s var(--ease-standard); }
@media (prefers-reduced-motion: reduce) { .twc-dt__td[data-copied="true"] { animation: none; } }

/* Toolbar */
.twc-dt__toolbar { position: relative; z-index: 10; display: flex; align-items: center; gap: 6px; padding: 8px 10px;
  border-bottom: var(--border-thin) solid var(--color-divider); flex-wrap: wrap; }
/* #286: host-supplied leading toolbar slot — a flex cluster so multiple buttons align with the built-ins. */
.twc-dt__toolbar-actions { display: inline-flex; align-items: center; gap: 6px; }
/* z-index above the scroll area's sticky header (z:3) so a toolbar button's
   hover tooltip (a ::after that hangs below the bar) paints over the table
   instead of being covered by the header/first rows. */
.twc-dt__tbtn { display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 10px;
  border: var(--border-thin) solid transparent; border-radius: var(--radius-md); background: transparent;
  font-family: inherit; font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-text-muted);
  cursor: pointer; transition: background-color var(--duration-fast), color var(--duration-fast); }
.twc-dt__tbtn:hover { background: var(--color-surface-sunken); color: var(--color-text); }
.twc-dt__tbtn[data-tip], .twc-dt__export-toggle[data-tip], .twc-dt__export-main[data-tip] { position: relative; }
.twc-dt__tbtn[data-tip]::after, .twc-dt__export-toggle[data-tip]::after, .twc-dt__export-main[data-tip]::after {
  content: attr(data-tip); position: absolute; top: calc(100% + 8px); inset-inline-start: 0;
  transform: translateY(2px); transform-origin: top center;
  background: var(--color-text); color: var(--color-surface);
  font-size: var(--text-xs); font-weight: var(--font-medium); letter-spacing: 0;
  padding: 5px 9px; border-radius: var(--radius-md); white-space: nowrap;
  box-shadow: var(--shadow-md); opacity: 0; pointer-events: none; z-index: var(--z-tooltip);
  transition: opacity var(--duration-fast) var(--ease-standard), transform var(--duration-fast) var(--ease-spring); }
/* The toolbar tool buttons sit at the grid's start edge: anchor their tooltip to the button's
   start so it grows inward (over the table) and is never clipped by .twc-dt's overflow:hidden left
   border. The export split-button sits at the end edge, so anchor its tooltip to the end instead.
   inset-inline-* keeps both correct under RTL. */
.twc-dt__export-toggle[data-tip]::after, .twc-dt__export-main[data-tip]::after { inset-inline-start: auto; inset-inline-end: 0; }
.twc-dt__tbtn[data-tip]:hover::after, .twc-dt__export-toggle[data-tip]:hover::after, .twc-dt__export-main[data-tip]:hover::after {
  opacity: 1; transform: translateY(0); transition-delay: 0.4s; }
.twc-dt__tbtn[data-active="true"] { background: var(--color-primary-subtle); color: var(--color-primary-subtle-fg); }
.twc-dt__tbtn svg { width: 16px; height: 16px; }
.twc-dt__export { display: inline-flex; align-items: stretch; border-radius: var(--radius-md); box-shadow: var(--shadow-xs); }
.twc-dt__export-main, .twc-dt__export-toggle { height: 32px; border: none; appearance: none; -webkit-appearance: none; background: var(--color-primary); color: var(--color-primary-fg);
  font-family: inherit; font-weight: var(--font-semibold); cursor: pointer; display: inline-flex; align-items: center; transition: background-color var(--duration-fast); }
.twc-dt__export-main { gap: 6px; padding: 0 12px; font-size: var(--text-xs); border-start-start-radius: var(--radius-md); border-end-start-radius: var(--radius-md); }
.twc-dt__export-main svg { width: 16px; height: 16px; }
.twc-dt__export-toggle { padding: 0 7px; gap: 0; border-start-end-radius: var(--radius-md); border-end-end-radius: var(--radius-md); border-inline-start: var(--border-thin) solid color-mix(in srgb, var(--color-primary-fg) 28%, var(--color-primary)); }
.twc-dt__export-toggle svg { width: 15px; height: 15px; transition: transform var(--duration-base) var(--ease-spring); }
.twc-dt__export-main:hover, .twc-dt__export-toggle:hover { background: var(--color-primary-hover); }
.twc-dt__export-toggle[aria-expanded="true"] { background: var(--color-primary-active); }
.twc-dt__export-toggle[aria-expanded="true"] svg { transform: rotate(180deg); }
.twc-dt__tbadge { min-width: 16px; height: 16px; padding: 0 4px; border-radius: var(--radius-full);
  background: var(--color-primary); color: var(--color-primary-fg); font-size: 10px; font-weight: 700;
  display: inline-grid; place-items: center; }
.twc-dt__tdot { width: 8px; height: 8px; padding: 0; border-radius: var(--radius-full); background: var(--color-primary);
  display: inline-block; flex: none; align-self: center; }
.twc-dt__search { margin-inline-start: auto; display: flex; align-items: center; gap: 7px; height: 32px; padding: 0 10px;
  border: var(--border-thin) solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface);
  transition: border-color var(--duration-fast), box-shadow var(--duration-fast); }
.twc-dt__search:focus-within { border-color: var(--color-primary); box-shadow: var(--ring); }
.twc-dt__search svg { width: 15px; height: 15px; color: var(--color-text-subtle); flex: none; }
.twc-dt__search input { border: none; outline: none; background: transparent; font-family: inherit;
  font-size: var(--text-sm); color: var(--color-text); width: 150px; }
.twc-dt__search input:focus, .twc-dt__search input:focus-visible { outline: none; box-shadow: none; }
.twc-dt__search input::placeholder { color: var(--color-text-subtle); }
/* #327: trailing clear (X) for the built-in search inputs (quick-search + column-menu search). */
.twc-dt__search-clear { border: none; background: transparent; color: var(--color-text-subtle); cursor: pointer; display: inline-grid; place-items: center; width: 20px; height: 20px; padding: 0; border-radius: var(--radius-sm); flex: none; }
.twc-dt__search-clear:hover { color: var(--color-text); background: var(--color-surface-sunken); }
.twc-dt__search-clear:focus-visible { outline: none; box-shadow: var(--ring); }
.twc-dt__search-clear svg { width: 14px; height: 14px; }
.twc-dt__tlabel { display: inline; }
/* Narrow grid: collapse the toolbar to icon-only buttons (labels survive as
   hover tooltips via data-tip) and let the search flex so nothing wraps. */
.twc-dt__toolbar[data-compact="true"] { flex-wrap: nowrap; gap: 4px; }
/* #449: these labels sit on --color-surface-sunken, where --color-text-subtle only reaches 4.34:1
   (the background moves with the text, so the token change could not lift it). --color-text-muted is
   6.92:1 there and is what Kbd/CommandPalette use on the same background. */
/* #448: visually hidden, NOT display:none. The label is each toolbar button's only text node, so
   removing it from the a11y tree left Columns/Filters/Density/Aggregation/Pivot with an empty (or
   badge-number-only) accessible name - an axe/Lighthouse button-name failure. Same declarations as
   .twc-dt__sr below. Compact is driven by a ResizeObserver on the GRID width, not a media query, so
   a narrow grid in a wide viewport hits this too. */
.twc-dt__toolbar[data-compact="true"] .twc-dt__tlabel { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
.twc-dt__toolbar[data-compact="true"] .twc-dt__tbtn { padding: 0 8px; gap: 0; }
.twc-dt__toolbar[data-compact="true"] .twc-dt__tbtn .twc-dt__tbadge { margin-inline-start: 4px; }
.twc-dt__toolbar[data-compact="true"] .twc-dt__export-main { padding: 0 9px; gap: 0; }
.twc-dt__toolbar[data-compact="true"] .twc-dt__search { flex: 1 1 64px; min-width: 0; margin-inline-start: 6px; padding: 0 8px; }
.twc-dt__toolbar[data-compact="true"] .twc-dt__search input { width: 100%; min-width: 0; }

/* Scroll area + table */
.twc-dt__scroll { overflow: auto; position: relative; }
.twc-dt__table { border-collapse: separate; border-spacing: 0; min-width: 100%; table-layout: fixed; }
.twc-dt__th, .twc-dt__td { box-sizing: border-box; text-align: start; }
.twc-dt__th { position: sticky; top: 0; z-index: 3; background: var(--color-surface-sunken);
  border-bottom: var(--border-thin) solid var(--color-border); padding: 0; height: 44px;
  font-size: var(--text-xs); font-weight: var(--font-bold);
  color: var(--color-text-muted); white-space: nowrap; }
/* #400: the upper-case + letter-spacing live on a text-only span, not the whole cell, so a renderHeader
   node starts from neutral type (a <span>/Text no longer renders UPPER-CASE while a <button> — which UA
   styles reset to text-transform:none — does not). The default headerName keeps the styled look + ellipsis. */
.twc-dt__th-text { text-transform: uppercase; letter-spacing: var(--tracking-wide); overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.twc-dt__th-inner { display: flex; align-items: center; gap: 6px; height: 100%; padding: 0 12px; }
.twc-dt__th[data-num="true"] .twc-dt__th-inner { flex-direction: row-reverse; }
.twc-dt__th-label { user-select: none; flex: 1; overflow: hidden; text-overflow: ellipsis;
  display: inline-flex; align-items: center; gap: 5px; }
.twc-dt__th-label[role="button"] { cursor: pointer; } /* #400: pointer only when the header is sortable */
.twc-dt__th[data-num="true"] .twc-dt__th-label { flex-direction: row-reverse; }
/* #397: per-column alignment OVERRIDE (emitted only when it differs from the type default). The .twc-dt__table
   prefix raises specificity above the data-num text-align so an explicit align wins regardless of source order;
   the header resets the data-num row-reverse and drives alignment via justify-content (so number headers keep
   their default arrow-left row-reverse when NOT overridden). */
.twc-dt__table .twc-dt__td[data-align="left"], .twc-dt__table tfoot td[data-align="left"] { text-align: start; }
.twc-dt__table .twc-dt__td[data-align="center"], .twc-dt__table tfoot td[data-align="center"] { text-align: center; }
.twc-dt__table .twc-dt__td[data-align="right"], .twc-dt__table tfoot td[data-align="right"] { text-align: end; }
.twc-dt__th[data-align] .twc-dt__th-label { flex-direction: row; }
.twc-dt__th[data-align="left"] .twc-dt__th-label { justify-content: flex-start; }
.twc-dt__th[data-align="center"] .twc-dt__th-label { justify-content: center; }
.twc-dt__th[data-align="right"] .twc-dt__th-label { justify-content: flex-end; }
.twc-dt__sort { display: inline-flex; opacity: 0; transition: opacity var(--duration-fast), transform var(--duration-base) var(--ease-spring); color: var(--color-primary); }
.twc-dt__sort svg { width: 14px; height: 14px; }
.twc-dt__th[data-sorted="asc"] .twc-dt__sort, .twc-dt__th[data-sorted="desc"] .twc-dt__sort { opacity: 1; }
.twc-dt__th[data-sorted="desc"] .twc-dt__sort { transform: rotate(180deg); }
.twc-dt__th:hover .twc-dt__sort { opacity: 0.4; }
.twc-dt__filterdot { width: 6px; height: 6px; border-radius: var(--radius-full); background: var(--color-primary); flex: none; }
.twc-dt__menu-btn { display: inline-grid; place-items: center; width: 24px; height: 24px; border: none;
  background: transparent; color: var(--color-text-subtle); cursor: pointer; border-radius: var(--radius-sm);
  opacity: 0; transition: opacity var(--duration-fast), background-color var(--duration-fast); flex: none; }
.twc-dt__th:hover .twc-dt__menu-btn { opacity: 1; }
.twc-dt__menu-btn:hover { background: var(--color-surface); color: var(--color-text); }
.twc-dt__menu-btn svg { width: 16px; height: 16px; }

/* Column resize handle */
.twc-dt__resizer { position: absolute; top: 0; inset-inline-end: 0; width: 8px; height: 100%; cursor: col-resize; z-index: 6; touch-action: none; }
.twc-dt__resizer::after { content: ""; position: absolute; top: 22%; right: 2px; width: 2px; height: 56%; background: transparent; border-radius: 2px; transition: background-color var(--duration-fast); }
.twc-dt__th:hover .twc-dt__resizer::after { background: var(--color-border-strong); }
.twc-dt__resizer:hover::after, .twc-dt__resizer[data-active="true"]::after { background: var(--color-primary); }
.twc-dt__resizer:focus-visible { outline: none; }
.twc-dt__resizer:focus-visible::after { background: var(--color-primary); }
.twc-dt[data-resizing="true"] { cursor: col-resize; user-select: none; }

/* Column reorder (drag) — the grab affordance lives on the header grip only (#267, the column analog
   of #263), not the whole header, so a plain hover to read/sort/open the ⋮ menu isn't shown as
   draggable (the header stays a drag source for the mouse). */
.twc-dt__th[data-dragging="true"] { opacity: 0.45; }
.twc-dt__th[data-dropbefore="true"] .twc-dt__th-inner { box-shadow: inset 3px 0 0 var(--color-primary); }
.twc-dt__th[data-dropafter="true"] .twc-dt__th-inner { box-shadow: inset -3px 0 0 var(--color-primary); }
.twc-dt__grip { display: inline-flex; color: var(--color-text-subtle); opacity: 0; margin-inline-end: -2px; transition: opacity var(--duration-fast); flex: none; cursor: grab; }
.twc-dt__grip svg { width: 13px; height: 13px; }
.twc-dt__th:hover .twc-dt__grip { opacity: 0.5; }
.twc-dt__grip:active, .twc-dt__th[data-dragging="true"] .twc-dt__grip { cursor: grabbing; }

/* Summary / aggregation footer row */
.twc-dt__table tfoot td { position: sticky; bottom: 0; z-index: 3; background: var(--color-surface-sunken);
  border-top: var(--border-thin) solid var(--color-border); height: 42px; padding: 0 12px; box-sizing: border-box;
  font-size: var(--text-sm); color: var(--color-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 0; }
.twc-dt__table tfoot td[data-num="true"] { text-align: end; font-variant-numeric: tabular-nums; }
.twc-dt__table tfoot td[data-pin] { z-index: 4; }
.twc-dt__agg-label { color: var(--color-text-muted); font-weight: 700; text-transform: uppercase; letter-spacing: var(--tracking-wide); font-size: 10px; margin-inline-end: 5px; }
.twc-dt__agg-val { font-weight: var(--font-bold); }

/* Row grouping */
.twc-dt__groupbar { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding: 8px 12px;
  border-bottom: var(--border-thin) solid var(--color-border); background: var(--color-surface-sunken); }
.twc-dt__groupbar > svg { width: 15px; height: 15px; color: var(--color-text-subtle); }
.twc-dt__groupbar-label { font-size: var(--text-xs); font-weight: 700; text-transform: uppercase; letter-spacing: var(--tracking-wide); color: var(--color-text-muted); }
.twc-dt__groupchip { display: inline-flex; align-items: center; gap: 4px; padding: 3px 4px 3px 10px; height: 26px;
  background: var(--color-primary-subtle); color: var(--color-primary-subtle-fg); border-radius: var(--radius-full); font-size: var(--text-xs); font-weight: var(--font-semibold); }
.twc-dt__groupchip-x { display: inline-grid; place-items: center; width: 18px; height: 18px; border: none; padding: 0; background: transparent; color: inherit; cursor: pointer; border-radius: var(--radius-full); opacity: 0.7; }
.twc-dt__groupchip-x:hover { opacity: 1; background: color-mix(in srgb, currentColor 18%, transparent); }
.twc-dt__groupchip-x svg { width: 12px; height: 12px; }
.twc-dt__groupbar-clear { margin-inline-start: 2px; border: none; background: transparent; color: var(--color-text-muted); font-family: inherit; font-size: var(--text-xs); font-weight: var(--font-semibold); cursor: pointer; border-radius: var(--radius-sm); padding: 4px 6px; }
.twc-dt__groupbar-clear:hover { color: var(--color-danger-subtle-fg); background: var(--color-danger-subtle); }
.twc-dt__group-row td { background: var(--color-surface-sunken); border-bottom: var(--border-thin) solid var(--color-border); }
.twc-dt__group-cell { padding: 0 12px !important; height: var(--_rowh, 44px); }
.twc-dt__group-toggle { display: inline-flex; align-items: center; gap: 7px; border: none; background: transparent; cursor: pointer;
  font-family: inherit; font-size: var(--text-sm); color: var(--color-text); padding: 6px 4px; border-radius: var(--radius-sm); }
.twc-dt__group-toggle:focus-visible { outline: none; box-shadow: var(--ring); }
.twc-dt__group-chev { display: inline-flex; color: var(--color-text-subtle); transform: rotate(-90deg); transition: transform var(--duration-base) var(--ease-spring); }
.twc-dt__group-chev[data-open] { transform: rotate(0deg); color: var(--color-primary); }
.twc-dt__group-chev svg { width: 16px; height: 16px; }
.twc-dt__group-name { color: var(--color-text-muted); font-weight: var(--font-medium); }
.twc-dt__group-val { font-weight: var(--font-bold); }
.twc-dt__group-count { display: inline-grid; place-items: center; min-width: 20px; height: 18px; padding: 0 6px; border-radius: var(--radius-full); background: var(--color-primary-subtle); color: var(--color-primary-subtle-fg); font-size: 11px; font-weight: 700; }
.twc-dt__group-sub { margin-inline-start: 14px; display: inline-flex; gap: 14px; font-size: var(--text-xs); color: var(--color-text-muted); }
.twc-dt__group-sub span { font-variant-numeric: tabular-nums; }
.twc-dt__group-sub span b { color: var(--color-text); }

/* #350: expandable row detail (renderRowDetail) — leading chevron column + full-width detail row */
.twc-dt__expand-cell { text-align: center; padding-inline: 0; }
.twc-dt__expand-btn { display: inline-grid; place-items: center; width: 24px; height: 24px; border: none; padding: 0; background: transparent; color: var(--color-text-subtle); cursor: pointer; border-radius: var(--radius-sm); }
.twc-dt__expand-btn:hover { color: var(--color-text); background: color-mix(in srgb, currentColor 12%, transparent); }
.twc-dt__expand-btn:focus-visible { outline: none; box-shadow: var(--ring); }
.twc-dt__expand-chev { display: inline-flex; transform: rotate(-90deg); transition: transform var(--duration-base) var(--ease-spring); }
.twc-dt__expand-chev[data-open] { transform: rotate(0deg); color: var(--color-primary); }
.twc-dt__expand-chev svg { width: 16px; height: 16px; }
.twc-dt__detail-cell { box-sizing: border-box; background: var(--color-surface-sunken); border-bottom: var(--border-thin) solid var(--color-divider); padding: 12px 16px; }

/* Pivot view */
.twc-dt__pivot { table-layout: auto; width: 100%; }
.twc-dt__pivot th, .twc-dt__pivot td { white-space: nowrap; }
.twc-dt__pivot-vhcell, .twc-dt__pivot-cell { min-width: 104px; }
.twc-dt__pivot-rowhead { min-width: 180px; }
/* Corner (row-field label) */
.twc-dt__pivot-corner { position: sticky; inset-inline-start: 0; top: 0; vertical-align: middle; text-align: center; background: var(--color-surface-sunken); z-index: 9 !important; border-inline-end: var(--border-medium) solid var(--color-border-strong); }
.twc-dt__pivot-corner-label { font-size: var(--text-xs); font-weight: 700; letter-spacing: var(--tracking-wide); text-transform: uppercase; color: var(--color-text-muted); }
/* Column-group header levels (e.g. Status ▸ Plan) */
.twc-dt__pivot-colgroup { text-align: center !important; border-inline-start: var(--border-medium) solid var(--color-border-strong);
  background: var(--color-surface-sunken); font-weight: var(--font-bold); color: var(--color-text); letter-spacing: var(--tracking-wide); }
/* Value sub-header (field + aggregation), centered to sit over its column */
.twc-dt__pivot-vhcell { vertical-align: bottom; text-align: center !important; border-inline-start: var(--border-thin) solid var(--color-divider); padding-top: 6px; padding-bottom: 6px; }
.twc-dt__pivot-vhcell[data-group-start] { border-inline-start: var(--border-medium) solid var(--color-border-strong); }
.twc-dt__pivot-vh { display: inline-flex; flex-direction: column; align-items: center; gap: 1px; line-height: 1.15; }
.twc-dt__pivot-vh-label { font-weight: var(--font-bold); color: var(--color-text); text-transform: none; letter-spacing: 0; }
.twc-dt__pivot-vh-agg { font-size: 10px; font-weight: var(--font-semibold); color: var(--color-primary-subtle-fg); text-transform: uppercase; letter-spacing: 0.04em; }
/* Row headers + record counts */
.twc-dt__pivot tbody .twc-dt__pivot-rowhead[data-pin],
.twc-dt__pivot tfoot .twc-dt__pivot-rowhead[data-pin] { position: sticky; inset-inline-start: 0; z-index: 5; }
.twc-dt__pivot-rowhead { font-weight: var(--font-semibold); color: var(--color-text); background: var(--color-surface); border-inline-end: var(--border-medium) solid var(--color-border-strong); }
.twc-dt__row[data-zebra] .twc-dt__pivot-rowhead { background: color-mix(in srgb, var(--color-surface-sunken) 45%, var(--color-surface)); }
.twc-dt__pivot-rowcount { color: var(--color-text-muted); font-weight: var(--font-normal); font-size: var(--text-xs); }
/* Body value cells — centered under their header, with group separators */
.twc-dt__pivot-cell { text-align: center !important; border-inline-start: var(--border-thin) solid var(--color-divider); font-variant-numeric: tabular-nums; }
.twc-dt__pivot-cell[data-group-start] { border-inline-start: var(--border-medium) solid var(--color-border-strong); }
.twc-dt__row[data-zebra] .twc-dt__pivot-cell { background: color-mix(in srgb, var(--color-surface-sunken) 45%, transparent); }
/* #462 (review 2): text-MUTED. The row underneath takes a sunken hover fill and the hover rule sets
   no colour, so this text stays put at 4.34:1 in light. */
.twc-dt__pivot td[data-empty] { color: var(--color-text-muted); }
/* Total column group (right) */
.twc-dt__pivot-total-h:not(.twc-dt__pivot-vhcell) { text-align: center !important; vertical-align: middle; }
.twc-dt__pivot-total, .twc-dt__pivot-total-h { background: var(--color-primary-subtle); color: var(--color-primary-subtle-fg); font-weight: var(--font-bold); }
.twc-dt__pivot-total[data-group-start], .twc-dt__pivot-total-h[data-group-start] { border-inline-start: var(--border-medium) solid var(--color-primary) !important; }
.twc-dt__pivot-total-h .twc-dt__pivot-vh-label { color: var(--color-primary-subtle-fg); }
.twc-dt__pivot-total-h .twc-dt__pivot-vh-agg { color: var(--color-primary-subtle-fg); }
.twc-dt__row[data-zebra] .twc-dt__pivot-total { background: var(--color-primary-subtle); }
/* Grand-total footer row */
.twc-dt__pivot tfoot td, .twc-dt__pivot tfoot th { position: sticky; bottom: 0; background: var(--color-surface-sunken); font-weight: var(--font-bold); border-top: var(--border-medium) solid var(--color-border-strong); }
.twc-dt__pivot tfoot .twc-dt__pivot-rowhead { z-index: 6; }
.twc-dt__pivot-grand { background: var(--color-surface-sunken); }
.twc-dt__pivot tfoot .twc-dt__pivot-total { background: var(--color-primary-subtle); color: var(--color-primary-subtle-fg); }

/* Config panels (aggregation / pivot) */
.twc-dt__cfg { padding: 0; }
.twc-dt__cfg-toggle { display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 10px 12px; font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text);
  border-bottom: var(--border-thin) solid var(--color-divider); }
.twc-dt__cfg-list { max-height: 280px; overflow-y: auto; padding: 6px; }
.twc-dt__cfg-row { display: flex; align-items: center; gap: 8px; padding: 4px 6px; }
.twc-dt__cfg-name { flex: 1; min-width: 0; font-size: var(--text-sm); color: var(--color-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.twc-dt__cfg-ctl { width: 120px; flex: none; }
.twc-dt__cfg-x { flex: none; display: inline-grid; place-items: center; width: 28px; height: 28px; border: none;
  background: transparent; color: var(--color-text-subtle); cursor: pointer; border-radius: var(--radius-md);
  transition: background-color var(--duration-fast), color var(--duration-fast); }
.twc-dt__cfg-x:hover { background: var(--color-danger-subtle); color: var(--color-danger-subtle-fg); }
.twc-dt__cfg-x svg { width: 15px; height: 15px; }
.twc-dt__cfg-section { padding: 10px 12px; border-bottom: var(--border-thin) solid var(--color-divider); display: flex; flex-direction: column; gap: 7px; }
.twc-dt__cfg-section:last-child { border-bottom: none; }
.twc-dt__cfg-label { font-size: var(--text-xs); font-weight: var(--font-bold); letter-spacing: var(--tracking-wide); text-transform: uppercase; color: var(--color-text-subtle); }
.twc-dt__cfg-add { margin-top: 1px; }
.twc-dt__cfg-hint { padding: 9px 12px; font-size: var(--text-xs); color: var(--color-text-muted); background: var(--color-warning-subtle); border-bottom: var(--border-thin) solid var(--color-divider); }
.twc-dt__cfg-hint b { color: var(--color-text); }
.twc-dt__cfg-head { padding: 10px 12px; font-size: var(--text-sm); font-weight: var(--font-bold); color: var(--color-text); border-bottom: var(--border-thin) solid var(--color-divider); }
.twc-dt__cfg-foot { display: flex; justify-content: flex-end; gap: 8px; padding: 10px 12px; border-top: var(--border-thin) solid var(--color-divider); }
.twc-dt__cfg-btn { height: 32px; padding: 0 14px; border: var(--border-thin) solid var(--color-border-strong); border-radius: var(--radius-md);
  background: var(--color-surface); color: var(--color-text); font-family: inherit; font-size: var(--text-xs); font-weight: var(--font-semibold);
  cursor: pointer; transition: background-color var(--duration-fast), border-color var(--duration-fast), color var(--duration-fast); }
.twc-dt__cfg-btn:hover { background: var(--color-surface-sunken); }
.twc-dt__cfg-btn[data-primary="true"] { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-primary-fg); }
.twc-dt__cfg-btn[data-primary="true"]:hover { background: var(--color-primary-hover); border-color: var(--color-primary-hover); }
/* #244: batch editor = pick columns (searchable), then set a value for each. */
.twc-dt__be-add { padding: 6px 6px 8px; border-bottom: var(--border-thin) solid var(--color-divider); }
.twc-dt__be-row { display: flex; align-items: center; gap: 8px; padding: 5px 6px; }
/* #341: cap width at min(260, row − 160px) so the value control keeps ~120px (+ gaps + remove) and never
   collapses — panel-width-aware in pure CSS, so it also grows if the (resizable) panel is widened. */
.twc-dt__be-name { position: relative; flex: none; width: clamp(88px, var(--twc-dt-be-name-usr, 108px), min(260px, 100% - 160px)); font-size: var(--text-sm); color: var(--color-text); }
/* #341: ellipsis lives on the inner text span so the outer field can host the (edge-overhanging) resize handle without clipping it. */
.twc-dt__be-name-txt { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
/* #341: reveal the batch-name resize handle (reused .twc-dt__f-rz) on row hover, like the filter fields. */
.twc-dt__be-row:hover .twc-dt__f-rz { opacity: 1; }
.twc-dt__be-ctl { flex: 1; min-width: 0; }
.twc-dt__be-x { flex: none; display: inline-grid; place-items: center; width: 24px; height: 24px; padding: 0; border: none;
  background: transparent; color: var(--color-text-subtle); cursor: pointer; border-radius: var(--radius-sm);
  transition: background-color var(--duration-fast), color var(--duration-fast); }
.twc-dt__be-x:hover { background: var(--color-surface-sunken); color: var(--color-text); }
.twc-dt__be-x svg { width: 14px; height: 14px; }
.twc-dt__be-empty { padding: 14px 8px; font-size: var(--text-xs); color: var(--color-text-muted); text-align: center; }

/* Pinned rows */
.twc-dt__row[data-pinned-row] > .twc-dt__td { background: var(--color-primary-subtle); }
.twc-dt__row[data-pinned-row] > .twc-dt__td[data-pin] { background: var(--color-primary-subtle); }
.twc-dt__row[data-pinned-row="top"] > .twc-dt__td { border-bottom: var(--border-medium) solid var(--color-primary-border); box-shadow: 0 1px 0 var(--color-primary-border); }
.twc-dt__row[data-pinned-row="bottom"] > .twc-dt__td { border-top: var(--border-medium) solid var(--color-primary-border); }

/* Row reordering — the grab affordance lives on the drag handle only (#263), not the whole row, so
   hovering a normal data cell isn't presented as draggable (the row stays a drag source for the mouse). */
.twc-dt__row[data-row-dragging] { opacity: 0.4; }
/* #239 diff mode: row op tint + before→after cells (single-line, clipped by the td's own overflow). */
.twc-dt__row[data-op="added"] > .twc-dt__td { background: color-mix(in srgb, var(--color-success) 7%, transparent); }
.twc-dt__row[data-op="removed"] > .twc-dt__td { background: color-mix(in srgb, var(--color-danger) 7%, transparent); }
.twc-dt__row[data-op="modified"] > .twc-dt__td { background: color-mix(in srgb, var(--color-warning) 6%, transparent); }
/* #242: pinned cells in a diff row must stay OPAQUE (composite the tint over the surface, not over
   transparent) or the cells scrolling under a sticky column bleed through. Specificity (0,4,0) wins
   over the (0,3,0) tint above and matches the non-pinned cells' effective color (tint over surface). */
.twc-dt__row[data-op="added"] > .twc-dt__td[data-pin] { background: color-mix(in srgb, var(--color-success) 7%, var(--color-surface)); }
.twc-dt__row[data-op="removed"] > .twc-dt__td[data-pin] { background: color-mix(in srgb, var(--color-danger) 7%, var(--color-surface)); }
.twc-dt__row[data-op="modified"] > .twc-dt__td[data-pin] { background: color-mix(in srgb, var(--color-warning) 6%, var(--color-surface)); }
.twc-dt__diff-change { display: inline-flex; align-items: center; gap: 4px; min-width: 0; max-width: 100%; }
/* #462 (review): text-MUTED. This text sits inside an element that takes a sunken or tinted fill,
   and a child's own color declaration beats the parent's, so it does not follow the row. Subtle on
   either fill is 4.26-4.34:1 in light - the pairing the token rules forbid. */
.twc-dt__diff-old { text-decoration: line-through; color: var(--color-text-muted); }
.twc-dt__diff-new { color: var(--color-success-subtle-fg); font-weight: var(--font-medium); }
.twc-dt__diff-arrow { color: var(--color-text-subtle); flex: none; }
[dir="rtl"] .twc-dt__diff-arrow { transform: scaleX(-1); display: inline-block; }
.twc-dt__diff-summary { display: inline-flex; align-items: center; gap: 4px; flex: none; }
.twc-dt__diff-toggle { display: inline-flex; align-items: center; gap: 6px; font-size: var(--text-sm); color: var(--color-text-muted); cursor: pointer; white-space: nowrap; flex: none; }
.twc-dt__diff-toggle input { width: 15px; height: 15px; accent-color: var(--color-primary); cursor: pointer; margin: 0; }
.twc-dt__row[data-row-dropbefore] > .twc-dt__td { box-shadow: inset 0 3px 0 var(--color-primary); }
.twc-dt__row[data-row-dropafter] > .twc-dt__td { box-shadow: inset 0 -3px 0 var(--color-primary); }
/* #583: the "into" band reads as a FILL, deliberately unlike the before/after edge lines - the
   gesture means "inside this row", not "at this edge", so an edge line would be the wrong picture. */
.twc-dt__row[data-row-dropinto] > .twc-dt__td { background: var(--color-primary-subtle); box-shadow: inset 0 1px 0 var(--color-primary), inset 0 -1px 0 var(--color-primary); }
/* Keyboard row reorder (grabbed) */
.twc-dt__row[data-row-grabbed] > .twc-dt__td { background: var(--color-primary-subtle); box-shadow: inset 0 0 0 2px var(--color-primary); }
.twc-dt__row[data-row-grabtarget] > .twc-dt__td { box-shadow: inset 0 3px 0 var(--color-primary); }
.twc-dt__row[data-row-grabtarget="after"] > .twc-dt__td { box-shadow: inset 0 -3px 0 var(--color-primary); }
.twc-dt__row-handle { display: inline-flex; align-items: center; justify-content: center; color: var(--color-text-subtle);
  background: transparent; border: none; padding: 0; margin: 0; cursor: grab; border-radius: var(--radius-sm); opacity: 0; transition: opacity var(--duration-fast), color var(--duration-fast); }
.twc-dt__row:hover .twc-dt__row-handle, .twc-dt__row-handle:focus-visible { opacity: 0.7; }
.twc-dt__row-handle:focus-visible { outline: none; box-shadow: var(--ring); color: var(--color-primary); }
.twc-dt__row-handle[data-grabbed="true"] { opacity: 1; color: var(--color-primary); }
.twc-dt__row-handle:active, .twc-dt__row-handle[data-grabbed="true"] { cursor: grabbing; }
.twc-dt__row-handle svg { width: 14px; height: 14px; }
/* Visually-hidden aria-live region for reorder announcements */
.twc-dt__sr { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
/* Row resizing. #557: the strip is meant to span the whole row, so the ROW has to be the containing
   block - 'left: 0; right: 0' resolves against the nearest POSITIONED ancestor, and the strip's only
   mount used to be the checkbox cell, which carries data-pin="left" and is therefore position:sticky.
   The grabbable area was 44x7px in each row's bottom-LEFT corner (68 with rowReorder) instead of the
   full bottom edge, with the hover bar drawn under the checkbox - and "drag the bottom edge of the
   row" is exactly what the cursor invites you to do anywhere along it.
   The rule this replaces - '.twc-dt__row > .twc-dt__td:first-child:not([data-pin])' - prepared a
   non-pinned FIRST cell to be that containing block, but the checkbox cell always carries data-pin,
   so the selector could never match the one mount that existed: it was dead as shipped.
   data-row-resizable is set only on rows that actually render a resizer, so no grid without
   rowResize changes its positioning.
   The 'z-index: 0' is not cosmetic and must not be dropped. #557 asked for "a check against the
   sticky/pinned cells AND the z-index: 6 stacking", and only the first half was done: a positioned
   box with 'z-index: auto' creates NO stacking context, so moving the strip out of the sticky
   checkbox cell (whose context had trapped it) let its z-index: 6 escape and outrank the sticky
   header (.twc-dt__th, 3; [data-pin], 5) and the sticky tfoot (3/4). Measured in Chromium over a
   301-offset scroll sweep: 372 of 3612 header hit-tests landed on the strip across 31 offsets, the
   sort control was unreachable, and 35 of 301 footer probes were taken too. 'z-index: 0' gives the
   row a stacking context that confines the 6 inside it, and takes all of that to zero while the
   strip stays full-row width.
   It also fixes the strip's 'bottom: -3px' overhang: each resizable row is now its own stacking
   context at the same level, so row N+1 paints over row N's overhang instead of the overhang
   capturing the top 3px of every row - which, once the strip spanned the full width, had quietly
   taken cell click-to-select and double-click-to-edit along that whole band. */
.twc-dt__row[data-row-resizable] { position: relative; z-index: 0; }
.twc-dt__row-resizer { position: absolute; left: 0; right: 0; bottom: -3px; height: 7px; cursor: row-resize; z-index: 6; touch-action: none; }
.twc-dt__row-resizer::after { content: ""; position: absolute; left: 6px; right: 6px; bottom: 3px; height: 2px; border-radius: 2px; background: transparent; transition: background-color var(--duration-fast); }
.twc-dt__row:hover .twc-dt__row-resizer::after { background: var(--color-border-strong); }
.twc-dt__row-resizer:hover::after, .twc-dt__row-resizer[data-active="true"]::after { background: var(--color-primary); }
/* #558: the handle is keyboard-reachable now, so it has to show where focus is. Mirrors
   .twc-dt__resizer, the column handle. */
.twc-dt__row-resizer:focus-visible { outline: none; }
.twc-dt__row-resizer:focus-visible::after { background: var(--color-primary); }
/* #559: the grid's own height. A full-width strip under the scroll area is the better hit target,
   and it is why the hint lives in aria-label rather than a Tooltip: .twc-tooltip-wrap is
   inline-flex and would collapse a full-width child to its content width. The visible grip is a
   centred bar, so the affordance still reads as a handle. */
.twc-dt__hgrip { display: block; position: relative; width: 100%; height: 11px; cursor: ns-resize; touch-action: none; }
.twc-dt__hgrip::after { content: ""; position: absolute; left: 50%; transform: translateX(-50%); top: 4px; width: 36px; height: 3px; border-radius: 2px; background: var(--color-border-strong); transition: background-color var(--duration-fast); }
.twc-dt__hgrip:hover::after, .twc-dt__hgrip[data-active="true"]::after { background: var(--color-primary); }
.twc-dt__hgrip:focus-visible { outline: none; }
.twc-dt__hgrip:focus-visible::after { background: var(--color-primary); box-shadow: var(--ring); }

/* #481: the cell background reads --twc-dt-row-bg, which getRowStyle sets on the <tr>. It has to come
   through a custom property rather than straight off the row, because this rule paints an OPAQUE
   --color-surface on every cell: a background set on the <tr> would sit behind it and never show,
   which would make the commonest use of a row-style hook silently do nothing. Cells in a pinned
   COLUMN inherit it too, so a tinted row does not develop a hole where a sticky column scrolls over
   it.
   Layering: this rule is (0,1,0), the LOWEST specificity of any background in this sheet, so the
   row tint is the bottom layer above the plain surface and every built-in state covers it - hover,
   row selection, data-active, data-pinned-row, data-row-grabbed, the diff data-op washes, cell
   selection/active, inline editing (each (0,3,0), (0,4,0) for the pinned-column twins, or (0,2,0)
   for the cell-level ones) - and an inline per-cell cellStyle
   covers them all. That is the intended rule, not an accident of ordering: a row tint is a
   data-derived wash, and no data wash should be able to hide an interaction state. Consumers who
   need a tint that outranks those use getRowClassName and a rule of their own. */
.twc-dt__td { padding: 0 12px; height: var(--_rowh, 44px); border-bottom: var(--border-thin) solid var(--color-divider);
  font-size: var(--text-sm); color: var(--color-text); background: var(--twc-dt-row-bg, var(--color-surface));
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 0; }
/* Wrap-text columns: content flows onto multiple lines (the row grows down) instead of
   clipping to one line. height stays a per-row minimum, so single-line cells are unchanged.
   The top alignment here is only a DEFAULT for wrapped cells - an explicit verticalAlign at any
   level resolves to data-valign below, which is more specific and wins. Before that existed, a row
   mixing a wrapped column with normal ones was silently inconsistent: the wrapped cell sat top and
   its neighbours sat middle, with no way to say otherwise. */
.twc-dt__td[data-wrap="true"] { white-space: normal; overflow: hidden; text-overflow: clip;
  word-break: break-word; overflow-wrap: anywhere; vertical-align: top; padding-block: 10px; line-height: 1.45; }
/* Vertical alignment. One attribute, already resolved: column > row > table default, computed in
   renderLeaf rather than left to three competing selectors, so the precedence is readable in the
   code and cannot be reordered by an unrelated CSS edit. Matters whenever rows vary in height -
   wrapText, a multi-line renderCell, or a drag-resized row. */
.twc-dt__td[data-valign="top"] { vertical-align: top; }
.twc-dt__td[data-valign="middle"] { vertical-align: middle; }
.twc-dt__td[data-valign="bottom"] { vertical-align: bottom; }
/* #338: "combined" column cell — one column showing several source columns' values. */
.twc-dt__combine--stack { display: flex; flex-direction: column; gap: 1px; }
.twc-dt__combine-sep { color: var(--color-text-subtle); padding-inline: 3px; }
.twc-dt__combine-label { color: var(--color-text-muted); font-weight: var(--font-medium); }
/* #339: the runtime combine-columns editor panel. */
.twc-dt__combine-hint { padding: 2px 12px 8px; font-size: var(--text-xs); color: var(--color-text-muted); }
.twc-dt__combine-opts { padding: 8px 12px; border-top: var(--border-thin) solid var(--color-divider); display: flex; flex-direction: column; gap: 8px; }
.twc-dt__combine-opt { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: var(--text-sm); color: var(--color-text); }
.twc-dt__combine-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px; border-top: var(--border-thin) solid var(--color-divider); }
.twc-dt__combine-apply { border: none; background: var(--color-primary); color: var(--color-primary-fg); font-family: inherit; font-size: var(--text-sm); font-weight: var(--font-semibold); padding: 6px 14px; border-radius: var(--radius-md); cursor: pointer; }
.twc-dt__combine-apply:hover { opacity: 0.9; }
.twc-dt__combine-apply:focus-visible { outline: none; box-shadow: var(--ring); }
/* #462: text-MUTED, not text-subtle. A hover/active rule swaps --color-surface-sunken (or
   --color-primary-subtle) in under this text without changing its colour, and text-subtle on
   either is 4.34:1 / 4.26:1 in light - the pairing the token rules forbid (docs/colors.md). It
   passes at rest on --color-surface and fails only while hovered, which is why it survived. */
.twc-dt__col-combined { color: var(--color-text-muted); font-size: var(--text-xs); font-style: italic; }
.twc-dt__td[data-num="true"] { text-align: end; font-variant-numeric: tabular-nums; }
/* Auto row-number gutter (rowNumbers) — a sticky-left ordinal column. */
.twc-dt__rownum { text-align: end; font-variant-numeric: tabular-nums; color: var(--color-text-muted);
  font-size: var(--text-xs); }
td.twc-dt__rownum { padding-inline: 8px; }
th.twc-dt__rownum { color: var(--color-text-muted); }
/* Tighten the narrow gutter header so the # label and its ⋮ menu button fit without overflowing. */
th.twc-dt__rownum .twc-dt__th-inner { padding-inline: 8px; gap: 2px; justify-content: space-between; }
.twc-dt[data-density="compact"] .twc-dt__td { --_rowh: 36px; }
.twc-dt[data-density="comfortable"] .twc-dt__td { --_rowh: 56px; }
.twc-dt__row:hover .twc-dt__td { background: var(--color-surface-sunken); }
.twc-dt__row[data-selected="true"] .twc-dt__td { background: var(--color-primary-subtle); }
.twc-dt__row[data-selectable="true"] { cursor: pointer; }
.twc-dt__row[data-active="true"] .twc-dt__td { background: var(--color-primary-subtle); box-shadow: inset 0 0 0 9999px transparent; }
.twc-dt__row[data-active="true"] .twc-dt__td[data-pin] { background: var(--color-primary-subtle); }
/* #317: data-cell-selected fills the range rectangle; data-cell-active keeps the ring on the moving corner. */
.twc-dt__td[data-cell-selected="true"] { background: var(--color-primary-subtle); }
.twc-dt__td[data-cell-active="true"] { box-shadow: inset 0 0 0 2px var(--color-primary); background: var(--color-primary-subtle); }
.twc-dt__row:last-child .twc-dt__td { border-bottom: none; }

/* Pinning */
.twc-dt__th[data-pin], .twc-dt__td[data-pin] { position: sticky; z-index: 2; }
/* Pinned header cells must outrank every pinned BODY cell (z:2) — including a selected/active
   row's opaque primary-subtle pinned cell — so a selected row's background can never bleed up
   over the sticky header in the pinned (corner) zone. z:5 keeps a clear margin above z:2. */
.twc-dt__th[data-pin] { z-index: 5; }
/* Pinned-edge separator shadow. box-shadow has no logical form, so --_pin-sx carries
   the x-direction and flips under RTL (left-pinned sits at the inline-start = right edge). */
.twc-dt__th[data-pin-edge], .twc-dt__td[data-pin-edge] { --_pin-sx: 6px; }
[dir="rtl"] .twc-dt__th[data-pin-edge], [dir="rtl"] .twc-dt__td[data-pin-edge] { --_pin-sx: -6px; }
.twc-dt__th[data-pin-edge="left"], .twc-dt__td[data-pin-edge="left"] { box-shadow: var(--_pin-sx) 0 8px -6px rgb(15 23 42 / 0.18); }
.twc-dt__th[data-pin-edge="right"], .twc-dt__td[data-pin-edge="right"] { box-shadow: calc(-1 * var(--_pin-sx)) 0 8px -6px rgb(15 23 42 / 0.18); }
.dark .twc-dt__th[data-pin-edge="left"], .dark .twc-dt__td[data-pin-edge="left"] { box-shadow: var(--_pin-sx) 0 10px -6px rgb(0 0 0 / 0.5); }
.dark .twc-dt__th[data-pin-edge="right"], .dark .twc-dt__td[data-pin-edge="right"] { box-shadow: calc(-1 * var(--_pin-sx)) 0 10px -6px rgb(0 0 0 / 0.5); }

/* Checkbox column */
.twc-dt__check { width: 20px; height: 20px; display: grid; place-items: center; border: var(--border-medium) solid var(--color-border-strong);
  border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-primary-fg); cursor: pointer; transition: background-color var(--duration-fast), border-color var(--duration-fast); }
.twc-dt__check[data-checked="true"], .twc-dt__check[data-indeterminate="true"] { background: var(--color-primary); border-color: var(--color-primary); }
/* #540: a row the grid itself has decided nothing can be done to. Rendered rather than removed, so
   the column keeps its rhythm and the row still reads as a row - an absent box in one cell of a
   checkbox column looks like a rendering fault, and a user cannot tell "not selectable" from
   "failed to draw". aria-disabled rather than natively disabled, because this is a span: it stays in
   the tab order so a reason Tooltip is keyboard-reachable, the same contract #479 settled for a
   batch button. cursor: not-allowed is the only affordance that says WHY before the click. */
.twc-dt__check[aria-disabled="true"] { cursor: not-allowed; opacity: 0.45; border-color: var(--color-border); background: var(--color-surface-sunken); }
.twc-dt__check svg { width: 13px; height: 13px; opacity: 0; }
.twc-dt__check[data-checked="true"] svg, .twc-dt__check[data-indeterminate="true"] svg { opacity: 1; }

/* Skeleton */
.twc-dt__sk { display: inline-block; height: 12px; border-radius: var(--radius-sm); background: var(--color-surface-sunken);
  position: relative; overflow: hidden; width: var(--_w, 70%); }
.twc-dt__sk::after { content: ""; position: absolute; inset: 0; transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--color-text) 8%, transparent), transparent);
  animation: twico-shimmer 1.4s infinite; }

/* Footer */
.twc-dt__footer { display: flex; flex-direction: column; align-items: stretch; gap: 8px; padding: 10px 12px;
  border-top: var(--border-thin) solid var(--color-divider); font-size: var(--text-xs); color: var(--color-text-muted); }
.twc-dt__footer-row { display: flex; align-items: center; gap: 10px 18px; flex-wrap: wrap; }
.twc-dt__footer-row[data-bottom="true"] { justify-content: space-between; }
.twc-dt__footer-row[data-pager="true"] { justify-content: flex-end; }
.twc-dt__status { white-space: nowrap; }
.twc-dt__rpp { display: inline-flex; align-items: center; gap: 8px; flex: none; }
.twc-dt__rpp-label { white-space: nowrap; }
.twc-dt__status b { color: var(--color-text); font-weight: var(--font-semibold); }

/* Floating panels & menus */
.twc-dt__pop { position: fixed; z-index: var(--z-popover); min-width: 220px; background: var(--color-surface-raised);
  border: var(--border-thin) solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg);
  padding: 6px; animation: twico-scale-in var(--duration-fast) var(--ease-spring); transform-origin: top; }
.twc-dt__caret { position: absolute; top: -6px; width: 11px; height: 11px; background: var(--color-surface-raised);
  border-left: var(--border-thin) solid var(--color-border); border-top: var(--border-thin) solid var(--color-border);
  border-radius: 3px 0 0 0; transform: rotate(45deg); }
.twc-dt__mi { display: flex; align-items: center; gap: 10px; width: 100%; padding: 8px 10px; border: none; background: transparent;
  font-family: inherit; font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text); text-align: start;
  border-radius: var(--radius-md); cursor: pointer; transition: background-color var(--duration-fast); }
.twc-dt__mi { text-decoration: none; } /* #399: link (<a role="menuitem">) variant */
.twc-dt__mi:hover { background: var(--color-surface-sunken); }
.twc-dt__mi:disabled { color: var(--color-text-subtle); opacity: 0.5; cursor: default; pointer-events: none; }
.twc-dt__mi-hint { margin-inline-start: auto; padding-inline-start: 12px; color: var(--color-text-muted); font-size: var(--text-xs); font-weight: var(--font-normal); } /* #399: disabledReason */
.twc-dt__mi svg { width: 16px; height: 16px; color: var(--color-text-subtle); flex: none; }
.twc-dt__mi[data-active="true"] { color: var(--color-primary-subtle-fg); }
.twc-dt__mi[data-active="true"] svg { color: var(--color-primary-subtle-fg); }
.twc-dt__sep { height: 1px; background: var(--color-divider); margin: 5px 4px; }

/* Columns panel */
.twc-dt__cols { width: 268px; }
.twc-dt__col-search { display: flex; align-items: center; gap: 7px; height: 34px; margin: 2px 4px 6px; padding: 0 10px;
  border: var(--border-thin) solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface);
  transition: border-color var(--duration-fast), box-shadow var(--duration-fast); }
.twc-dt__col-search:focus-within { border-color: var(--color-primary); box-shadow: var(--ring); }
.twc-dt__col-search svg { width: 15px; height: 15px; color: var(--color-text-subtle); flex: none; }
.twc-dt__col-search input { border: none; outline: none; background: transparent; font-family: inherit; font-size: var(--text-sm); color: var(--color-text); width: 100%; }
.twc-dt__col-search input:focus, .twc-dt__col-search input:focus-visible { outline: none; box-shadow: none; }
.twc-dt__col-search input::placeholder { color: var(--color-text-subtle); }
.twc-dt__col-list { max-height: 230px; overflow-y: auto; }
.twc-dt__col-row { display: flex; align-items: center; gap: 10px; padding: 7px 8px; border-radius: var(--radius-md); cursor: pointer; }
.twc-dt__col-row:hover { background: var(--color-surface-sunken); }
/* #271 (columns-panel analog of #263/#267): grab lives on the grip only, not the whole row — the row
   keeps its 'cursor: pointer' (toggles visibility) and stays a drag source for the mouse. */
.twc-dt__col-row[data-dragging="true"] { opacity: 0.5; }
.twc-dt__col-row[data-dropbefore="true"] { box-shadow: inset 0 3px 0 var(--color-primary); }
.twc-dt__col-row[data-dropafter="true"] { box-shadow: inset 0 -3px 0 var(--color-primary); }
.twc-dt__col-grip { display: inline-flex; color: var(--color-text-subtle); flex: none; opacity: 0.45; cursor: grab; }
.twc-dt__col-row:hover .twc-dt__col-grip { opacity: 0.8; }
.twc-dt__col-grip svg { width: 14px; height: 14px; }
.twc-dt__col-grip:active, .twc-dt__col-row[data-dragging="true"] .twc-dt__col-grip { cursor: grabbing; }
.twc-dt__col-name { flex: 1; font-size: var(--text-sm); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.twc-dt__col-pins { display: inline-flex; gap: 2px; flex: none; }
.twc-dt__col-pin { display: inline-grid; place-items: center; width: 24px; height: 24px; border: none; padding: 0; background: transparent; color: var(--color-text-subtle); cursor: pointer; border-radius: var(--radius-sm); transition: background-color var(--duration-fast), color var(--duration-fast); }
.twc-dt__col-pin:hover { background: var(--color-surface); color: var(--color-text); }
/* #451 (review): this icon sits ON --color-primary-subtle, where plain primary is 2.76:1 in dark -
   under the 3:1 graphics floor. Every other icon use of primary is on a plain surface (>=3.27:1). */
.twc-dt__col-pin[data-on="true"] { color: var(--color-primary-subtle-fg); background: var(--color-primary-subtle); }
.twc-dt__col-pin svg { width: 14px; height: 14px; }
/* #454 (review): Datatable's own hand-rolled switch has the same off-track problem as Switch. */
.twc-dt__sw { width: 32px; height: 18px; border-radius: var(--radius-full); background: var(--color-control-track); position: relative; flex: none; cursor: pointer; transition: background-color var(--duration-base); }
.twc-dt__sw[aria-disabled="true"] { cursor: default; }
.twc-dt__sw[data-on="true"] { background: var(--color-primary); }
.twc-dt__sw::after { content: ""; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: var(--radius-full); background: var(--color-control-thumb); box-shadow: var(--shadow-sm); transition: transform var(--duration-base) var(--ease-spring); }
.twc-dt__sw:focus-visible { outline: none; box-shadow: var(--ring); }
.twc-dt__sw[data-on="true"]::after { transform: translateX(14px); }
.twc-dt__panel-head { display: flex; align-items: center; justify-content: space-between; padding: 6px 8px 8px; }
.twc-dt__panel-title { font-size: var(--text-xs); font-weight: 700; letter-spacing: var(--tracking-wide); text-transform: uppercase; color: var(--color-text-subtle); }
.twc-dt__panel-count { font-weight: 600; color: var(--color-text-muted); text-transform: none; letter-spacing: 0; margin-inline-start: 6px; font-variant-numeric: tabular-nums; }
.twc-dt__link { border: none; background: transparent; color: var(--color-primary-subtle-fg); font-family: inherit; font-size: var(--text-xs); font-weight: 600; cursor: pointer; padding: 2px 4px; border-radius: var(--radius-sm); }
.twc-dt__link:hover { background: var(--color-primary-subtle); }
/* #330: MUI DataGrid-style per-row And/Or connector. Row 1 shows a static "Where"; the first connector
   row (row 2) hosts an editable And/Or Select bound to the single filterLogic; rows 3+ echo it as static
   text. Leading cell aligns the Column/Operator/Value cells across rows. It is a first-class resizable
   filter field like col/op: auto-fit to its content (-fit, from the #289 measurer) with a user drag tier
   (-usr) winning in the clamp cascade, so it no longer truncates and the width can be adjusted manually. */
.twc-dt__f-logic { position: relative; flex: none; min-width: 84px;
  width: clamp(84px, var(--twc-dt-flogic-usr, var(--twc-dt-flogic-fit, 84px)), var(--twc-dt-flogic-cap, 180px)); }
.twc-dt__f-where { display: inline-flex; align-items: center; height: 38px; padding-inline: 6px; color: var(--color-text-muted); font-size: var(--text-sm); font-weight: var(--font-medium); }

/* Filter panel — user-resizable (#292): panel size + per-field widths resolve through a two-tier CSS var
   cascade — user drag (-usr) > #289 measured auto-fit (-fit) > 118px fallback — entirely in clamp(), so
   neither writer reads the other (reset = remove the -usr var and auto-fit instantly re-wins). */
.twc-dt__filters {
  /* #294: do NOT set 'position' here — this element also carries .twc-dt__pop (position: fixed), and an
     equal-specificity 'position: relative' defined later would clobber it, dropping the popover into normal
     flow below the table. The panel stays position: fixed, which already anchors the absolutely-positioned
     .twc-dt__pop-grip; per-field handles anchor to their own position: relative .twc-dt__f-* fields. */
  /* 620px was tuned for the pre-#601 row. That row has since gained a drag handle (18), a duplicate
     action (30 + a gap) and a connective field that auto-fits "Where not" rather than "And" (84 -> 118):
     ~94px of new chrome against an unchanged default, so one plain filter wrapped its own actions onto
     a second line out of the box. The floor row - handle + logic + col + op + value + three actions +
     gaps + padding - needs ~652px; 700 clears it and leaves f-col room to auto-fit a little. */
  width: var(--twc-dt-panel-w, 700px); max-width: calc(100vw - 32px);
  height: var(--twc-dt-panel-h, auto); max-height: calc(100vh - 32px);
  display: flex; flex-direction: column;
}
/* Rows list scrolls only once the user pins a height; Add-filter stays sticky. Safe because the filter
   Selects portal to <body> — an inline (non-portaled) menu would be clipped by this scroll box. */
.twc-dt__frows { min-height: 0; }
.twc-dt__filters[data-panel-sized] .twc-dt__frows { flex: 1 1 auto; overflow-y: auto; }
.twc-dt__filters[data-panel-sized] .twc-dt__f-add { position: sticky; bottom: 0; background: var(--color-surface-raised); padding-inline-end: 20px; }
/* #289: wrap is a safety net — a beyond-cap label or the narrow responsive panel drops the value input
   to its own line instead of clipping the remove button; no effect in the normal (capped) case. */
.twc-dt__frow { display: flex; align-items: center; gap: 6px; padding: 5px 4px; flex-wrap: wrap; }
/* col/op: user > measured (-fit, written by the #289 measurer) > 118px, clamped to a drag cap that
   filterFieldMaxWidth can raise. Position:relative hosts the resize handle. */
.twc-dt__f-col { position: relative; flex: none; min-width: 118px;
  width: clamp(118px, var(--twc-dt-fcol-usr, var(--twc-dt-fcol-fit, 118px)), var(--twc-dt-fcol-cap, 360px)); }
.twc-dt__f-op { position: relative; flex: none; min-width: 118px;
  width: clamp(118px, var(--twc-dt-fop-usr, var(--twc-dt-fop-fit, 118px)), var(--twc-dt-fop-cap, 260px)); }
/* value: the flex shock-absorber by default; the first drag flips it to a fixed width (data-val-fixed). */
.twc-dt__f-val { position: relative; flex: 1 1 140px; min-width: 140px; }
.twc-dt__filters[data-val-fixed] .twc-dt__f-val { flex: 0 0 clamp(140px, var(--twc-dt-fval-usr, 240px), 640px); }
/* #303: each row now has two .twc-dt__frm-x (the add-condition "+" then remove "x"); put the auto margin
   only on the first so the pair hugs the row end together (two auto margins would split the free space). */
.twc-dt__filters[data-val-fixed] .twc-dt__frm-x:first-of-type { margin-inline-start: auto; }
.twc-dt__frm-x { display: inline-grid; place-items: center; width: 30px; height: 38px; border: none; background: transparent; color: var(--color-text-subtle); border-radius: var(--radius-md); cursor: pointer; flex: none; align-self: flex-start; }
.twc-dt__frm-x:hover { background: var(--color-danger-subtle); color: var(--color-danger-subtle-fg); }
.twc-dt__frm-x svg { width: 15px; height: 15px; }
/* #598: the resolved condition, in words. The panel is otherwise a flat, unlabelled list of rows, so
   two operators that differ in BINDING STRENGTH render as two values of one flat Select - this line
   is what turns a misread precedence into a five-second self-correction. Dashed rule, not a boxed
   callout: it describes the rows below it rather than standing apart from them. */
.twc-dt__fsummary { margin: 0; padding: 7px 8px 9px; font-size: var(--text-xs); line-height: 1.5; color: var(--color-text-muted); border-bottom: var(--border-thin) dashed var(--color-border); }
.twc-dt__fsummary-k { text-transform: uppercase; letter-spacing: var(--tracking-wide); font-weight: 700; color: var(--color-text-subtle); }
.twc-dt__fsummary strong { color: var(--color-text); font-weight: var(--font-medium); overflow-wrap: anywhere; }
/* #598: a bracketed group. The inline-start rule IS the bracket — making the structure visible is the
   entire point, since a distributed condition records nothing about the shape the user meant. */
.twc-dt__fgroup { border-inline-start: 2px solid var(--color-border-strong); border-radius: var(--radius-md); margin-block: 3px; margin-inline-start: 4px; background: var(--color-surface-sunken); }
.twc-dt__fgroup[data-neg] { border-inline-start-color: var(--color-danger); }
.twc-dt__fgroup-head { display: flex; align-items: center; gap: 6px; padding: 4px 4px 0; flex-wrap: wrap; }
.twc-dt__fgroup-match { display: inline-flex; align-items: center; gap: 6px; font-size: var(--text-sm); color: var(--color-text-muted); white-space: nowrap; }
.twc-dt__fgroup-match .twc-sel { width: 78px; }
.twc-dt__fgroup-body { padding-inline-start: 6px; padding-block-end: 2px; }
.twc-dt__fgroup-add { color: var(--color-primary-subtle-fg); }
/* #600: a negated node reads as an exclusion, so it is marked as one rather than relying on the
   connective label alone (which a reader scanning the column names never looks at). */
.twc-dt__frow[data-neg] { box-shadow: inset 2px 0 0 0 var(--color-danger); border-radius: var(--radius-md); }
[dir="rtl"] .twc-dt__frow[data-neg] { box-shadow: inset -2px 0 0 0 var(--color-danger); }
/* #601: the reorder handle. Always-on baseline opacity so it is discoverable and hittable on touch,
   where there is no hover - same reasoning as the field resize grips above. */
.twc-dt__fdrag { display: inline-grid; place-items: center; width: 18px; height: 38px; flex: none; align-self: flex-start; color: var(--color-text-subtle); cursor: grab; border-radius: var(--radius-sm); opacity: 0.45; transition: opacity var(--duration-fast); }
.twc-dt__frow:hover .twc-dt__fdrag, .twc-dt__fgroup-head:hover .twc-dt__fdrag, .twc-dt__fdrag:focus-visible { opacity: 1; }
.twc-dt__fdrag:focus-visible { outline: none; box-shadow: var(--ring); }
.twc-dt__fdrag:active { cursor: grabbing; }
.twc-dt__fdrag svg { width: 14px; height: 14px; }
.twc-dt__frow[data-fdrop], .twc-dt__fgroup-head[data-fdrop] { box-shadow: inset 0 2px 0 0 var(--color-primary); }
.twc-dt__f-add { display: flex; align-items: center; gap: 2px; flex-wrap: wrap; }
/* per-field resize handle — cloned from the grid's .twc-dt__resizer; always-on baseline opacity so it's
   discoverable/hittable on touch (no hover there), with a non-color-only focus ring. */
.twc-dt__f-rz { position: absolute; top: 0; inset-inline-end: -3px; width: 8px; height: 100%; cursor: col-resize; touch-action: none; z-index: 6; opacity: 0.28; transition: opacity var(--duration-fast); }
.twc-dt__f-rz::after { content: ""; position: absolute; top: 22%; inset-inline-end: 2px; width: 2px; height: 56%; background: var(--color-border-strong); border-radius: 2px; transition: width var(--duration-fast), background-color var(--duration-fast); }
.twc-dt__frow:hover .twc-dt__f-rz, .twc-dt__f-rz:focus-visible, .twc-dt__f-rz[data-active="true"] { opacity: 1; }
.twc-dt__f-rz:focus-visible { outline: none; box-shadow: 0 0 0 2px var(--color-primary); border-radius: 2px; }
.twc-dt__f-rz:focus-visible::after, .twc-dt__f-rz[data-active="true"]::after { width: 3px; background: var(--color-primary); }
/* panel corner grip (2-axis) at the bottom-inline-end. */
.twc-dt__pop-grip { position: absolute; inset-block-end: 2px; inset-inline-end: 2px; width: 14px; height: 14px; cursor: nwse-resize; touch-action: none; z-index: 8; opacity: 0.5; border-radius: 3px; background: linear-gradient(135deg, transparent 0 55%, var(--color-border-strong) 55% 64%, transparent 64% 73%, var(--color-border-strong) 73% 82%, transparent 82%); transition: opacity var(--duration-fast); }
.twc-dt__pop-grip:hover, .twc-dt__pop-grip:focus-visible, .twc-dt__pop-grip[data-active="true"] { opacity: 1; }
.twc-dt__pop-grip:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 1px; }
[dir="rtl"] .twc-dt__pop-grip { cursor: nesw-resize; }
/* #316: a second grip in the bottom-inline-start corner grows a right-anchored panel toward the empty side (right edge pinned). */
.twc-dt__pop-grip[data-side="start"] { inset-inline-start: 2px; inset-inline-end: auto; cursor: nesw-resize; background: linear-gradient(225deg, transparent 0 55%, var(--color-border-strong) 55% 64%, transparent 64% 73%, var(--color-border-strong) 73% 82%, transparent 82%); }
[dir="rtl"] .twc-dt__pop-grip[data-side="start"] { cursor: nwse-resize; }
@media (pointer: coarse) {
  .twc-dt__f-rz { width: 16px; inset-inline-end: -6px; opacity: 0.4; }
  .twc-dt__pop-grip { width: 20px; height: 20px; opacity: 0.6; }
}
/* #304: generic resizable popovers. When the grip commits a size, the panel carries data-pop-sized +
   --twc-dt-pop-w/-h; the width override beats each panel default (incl. inline widths) and the inner
   scroll list drops its max-height and flexes to fill the taller panel. The panel keeps its base
   position: fixed (the absolute grip anchors to it) — do NOT set position here (see #294). Filters keep
   their own data-panel-sized system (untouched). */
.twc-dt__pop[data-pop-sized] { display: flex; flex-direction: column; width: var(--twc-dt-pop-w) !important; height: var(--twc-dt-pop-h); max-width: calc(100vw - 32px); max-height: calc(100vh - 32px); }
.twc-dt__pop[data-pop-sized] .twc-dt__col-list, .twc-dt__pop[data-pop-sized] .twc-dt__cfg-list, .twc-dt__pop[data-pop-sized] .twc-dt__pivot-body { max-height: none; flex: 1 1 auto; overflow-y: auto; }
.twc-dt__empty { padding: 30px 12px; text-align: center; color: var(--color-text-subtle); font-size: var(--text-sm); }

/* Action cell */
.twc-dt__th[data-actions-col="true"], .twc-dt__td[data-actions="true"] { border-inline-start: var(--border-thin) solid var(--color-border); }
.twc-dt__td[data-actions="true"] { overflow: visible; }
.twc-dt__actions { display: inline-flex; align-items: center; gap: 2px; width: 100%; }

/* Editable cells */
.twc-dt__td[data-editable="true"] { position: relative; cursor: text; padding-inline-end: 30px; }
/* A pinned cell must stay position:sticky to line up with its (also sticky) header. The rule above
   sets position:relative at equal specificity, so an editable AND pinned column's body cells would
   un-stick and drift out of alignment. Re-assert sticky for that combination (sticky still anchors
   the absolutely-positioned edit hint). */
.twc-dt__td[data-pin][data-editable="true"] { position: sticky; }
.twc-dt__td[data-editable="true"]:hover { box-shadow: inset 0 0 0 1px var(--color-border-strong); }
.twc-dt__edit-hint { position: absolute; inset-inline-end: 8px; top: 50%; transform: translateY(-50%); display: none;
  align-items: center; justify-content: center; color: var(--color-primary); pointer-events: none; }
.twc-dt__edit-hint svg { width: 13px; height: 13px; }
.twc-dt__td[data-editable="true"]:hover .twc-dt__edit-hint { display: inline-flex; }
/* Editing state — the cell becomes a transparent shell; the editor itself is the rounded control */
.twc-dt__td[data-editing="true"] { padding: 0 6px; overflow: visible; box-shadow: none; background: var(--color-surface); }
.twc-dt__editor-wrap { width: 100%; }
.twc-dt__editor {
  width: 100%; height: 32px; box-sizing: border-box; padding: 0 10px;
  font-family: inherit; font-size: var(--text-sm); color: var(--color-text);
  background: var(--color-surface); border: var(--border-medium) solid var(--color-primary);
  border-radius: var(--radius-md); outline: none; box-shadow: var(--ring);
}
.twc-dt__td[data-num="true"] .twc-dt__editor { text-align: end; }
/* Keyboard focus (roving tabindex) */
.twc-dt__td:focus { outline: none; }
.twc-dt__td:focus-visible { outline: none; box-shadow: inset 0 0 0 2px var(--color-primary); border-radius: 2px; }
.twc-dt__check:focus-visible { outline: none; box-shadow: var(--ring); }
.twc-dt__th-label:focus-visible { outline: none; box-shadow: var(--ring); border-radius: var(--radius-sm); }
.twc-dt__act { display: inline-grid; place-items: center; width: 30px; height: 30px; border: none; background: transparent;
  color: var(--color-text-subtle); cursor: pointer; border-radius: var(--radius-md); text-decoration: none; /* #399: link (<a>) variant */
  transition: background-color var(--duration-fast), color var(--duration-fast), transform var(--duration-fast) var(--ease-spring); }
.twc-dt__act:hover:not([aria-disabled="true"]) { background: var(--color-surface-sunken); color: var(--color-text); }
.twc-dt__act:active { transform: scale(0.88); }
.twc-dt__act[data-danger="true"]:hover:not([aria-disabled="true"]) { background: var(--color-danger-subtle); color: var(--color-danger-subtle-fg); }
/* #419: a disabled inline action reads as disabled (menu items already do). Pointer-blocking for the
   aria-disabled (with-reason) case comes from the Tooltip wrap. */
.twc-dt__act:disabled, .twc-dt__act[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; color: var(--color-text-subtle); }
.twc-dt__act svg { width: 16px; height: 16px; }

/* Batch (selection) toolbar overlay */
.twc-dt__batch { position: absolute; inset: 0; z-index: 6; display: flex; align-items: center; gap: 10px;
  padding: 8px 10px; background: var(--color-primary-subtle); animation: twico-slide-down var(--duration-fast) var(--ease-out); }
.twc-dt__batch-x { display: inline-grid; place-items: center; width: 28px; height: 28px; border: none; background: transparent;
  color: var(--color-primary-subtle-fg); cursor: pointer; border-radius: var(--radius-md); transition: background-color var(--duration-fast); flex: none; }
.twc-dt__batch-x:hover { background: color-mix(in srgb, var(--color-primary) 20%, transparent); }
.twc-dt__batch-x svg { width: 16px; height: 16px; }
.twc-dt__batch-count { font-size: var(--text-sm); font-weight: var(--font-bold); color: var(--color-primary-subtle-fg); white-space: nowrap; }
/* #492: the host's running total, sitting with the count it qualifies. Same colour as the count,
   differentiated by WEIGHT rather than by a lighter token: this bar is --color-primary-subtle, and
   --color-text-subtle on that is 4.26:1, under the 4.5:1 needed for normal text. */
.twc-dt__batch-summary { display: inline-flex; align-items: center; gap: 6px; font-size: var(--text-sm);
  color: var(--color-primary-subtle-fg); white-space: nowrap; }
.twc-dt__batch-summary::before { content: ""; width: var(--border-thin); height: 14px; background: currentColor; opacity: 0.35; }
.twc-dt__batch-actions { margin-inline-start: auto; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.twc-dt__batch-btn { display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 12px;
  border: var(--border-thin) solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface);
  color: var(--color-text); font-family: inherit; font-size: var(--text-xs); font-weight: var(--font-semibold); cursor: pointer;
  transition: border-color var(--duration-fast), color var(--duration-fast), background-color var(--duration-fast); }
.twc-dt__batch-btn:hover { border-color: var(--color-primary-subtle-fg); color: var(--color-primary-subtle-fg); }
.twc-dt__batch-btn[data-danger="true"]:hover { border-color: var(--color-danger); color: var(--color-danger-subtle-fg); background: var(--color-danger-subtle); }
.twc-dt__batch-btn svg { width: 15px; height: 15px; }
`;

const I = {
  arrow: "M12 19V5M5 12l7-7 7 7",
  filter: "M3 4h18l-7 8v6l-4 2v-8z",
  columns: "M3 3h18v18H3zM9 3v18M15 3v18",
  eyeOff: "M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61M2 2l20 20",
  pinL: "M9 4v6l-3 3v2h12v-2l-3-3V4M12 17v4",
  pin: "M12 17v5M9 4h6l-1 7 3 2v2H7v-2l3-2z",
  more: "M12 5h.01M12 12h.01M12 19h.01",
  check: "M20 6 9 17l-5-5",
  minus: "M5 12h14",
  x: "M18 6 6 18M6 6l12 12",
  plus: "M12 5v14M5 12h14",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3",
  density: "M3 6h18M3 12h18M3 18h18",
  trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6",
  download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
  grip: "M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01",
  pencil: "M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z",
  sigma: "M18 7V5a1 1 0 0 0-1-1H6l6 8-6 8h11a1 1 0 0 0 1-1v-2",
  chevDown: "M6 9l6 6 6-6",
  group: "M3 6h7M3 12h11M3 18h7M17 9l3 3-3 3",
  pinUp: "M12 19V5M6 11l6-6 6 6",
  pinDown: "M12 5v14M6 13l6 6 6-6",
  pivot: "M3 3h18v18H3zM3 9h18M9 9v12M9 3v6",
  chevronDown: "M6 9l6 6 6-6",
  fileText: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 13h6M9 17h6",
  sheet: "M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18",
  wrap: "M3 6h18M3 12h15a3 3 0 1 1 0 6h-4M16 16l-2 2 2 2M3 18h6",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1", // #601: duplicate a filter condition / group
};
function Svg({ d, ...p }) {
  return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
    {d.split("M").filter(Boolean).map((seg, i) => <path key={i} d={"M" + seg} />)}
  </svg>);
}

const STR_OPS = [
  { value: "contains", label: "contains" },
  { value: "equals", label: "equals" },
  { value: "isAnyOf", label: "is any of", multi: true },
  { value: "startsWith", label: "starts with" },
  { value: "endsWith", label: "ends with" },
  { value: "isEmpty", label: "is empty", noInput: true },
  { value: "isNotEmpty", label: "is not empty", noInput: true },
];
const NUM_OPS = [
  { value: "=", label: "=" }, { value: "!=", label: "≠" },
  { value: ">", label: ">" }, { value: ">=", label: "≥" },
  { value: "<", label: "<" }, { value: "<=", label: "≤" },
  { value: "isAnyOf", label: "is any of", multi: true },
  // #603: blankness is orthogonal to the type, so a numeric column must be able to ask it too.
  // Until now `filterType: "number"` BOUGHT the ordered comparisons at the price of isEmpty/
  // isNotEmpty — on exactly the columns ("which rows are missing this measurement?") where the
  // question is asked most. `testFilter` dispatches both before it looks at the type, so they
  // already mean the same thing on either side; they were simply not offered here.
  { value: "isEmpty", label: "is empty", noInput: true },
  { value: "isNotEmpty", label: "is not empty", noInput: true },
];
// #602: ordered comparison on a date column — the one thing no Datatable could express. A date
// column was a string column, so it was offered `contains · equals · starts with · …` and nothing
// ordered: "after 1 March" was unwritable on any column by any gesture, even though `FilterBar`
// next door has had `daterange` all along and DatePicker/Calendar are exported.
//
// The wire ops are the SAME `= > >= < <=` the number type uses, relabelled in date words, rather
// than a parallel `dateAfter`/`dateBefore` vocabulary: a server consuming filters already has arms
// for them, it already knows the column is a date from its own schema, and a host that was
// hand-building `op: ">="` clauses to work around this gap keeps working unchanged. Switching a
// column between `number` and `date` also leaves an existing clause valid.
//
// No `between`: it would need a two-element value on the wire and a new arm in every server engine,
// to save one row in a popover. `>= start` AND `<= end` is two rows that need no protocol change —
// which is how FilterBar's own `daterange` already decomposes.
const DATE_OPS = [
  { value: ">", label: "after" },
  { value: "<", label: "before" },
  { value: "=", label: "on" },
  { value: ">=", label: "on or after" },
  { value: "<=", label: "on or before" },
  { value: "isEmpty", label: "is empty", noInput: true },
  { value: "isNotEmpty", label: "is not empty", noInput: true },
];
const opsFor = (type) => (type === "number" ? NUM_OPS : type === "date" ? DATE_OPS : STR_OPS);
const isMultiOp = (op) => op === "isAnyOf";
// #289: every operator label (deduped) — measured to auto-fit the filter panel's operator Select width.
const ALL_OP_LABELS = [...new Set([...STR_OPS, ...NUM_OPS, ...DATE_OPS].map((o) => o.label))];
// ...and every CONNECTIVE label the f-logic Select can show, for the same reason. #330 measured the
// literal ["And", "Or"], which was the entire set at the time; #600's negation added "Where not",
// "Except" and "Or not", every one of them wider than the 84px floor, and nothing told the measurer.
// The field therefore stayed at its floor and ellipsised its own trigger — a Select too narrow to
// spell the option it had selected. Derive it from the labels instead of restating them.
const ALL_LOGIC_LABELS = ["Where", "Where not", "And", "Or", "Except", "Or not"];
// #270: the type that drives a column's FILTER operators + value comparison, decoupled from its edit
// `type`. A `filterType` override lets a column that must edit as a custom/string type (e.g. a
// value+unit measurement, whose number-column commit coercion would wipe the pair) still present
// numeric filter operators. Falls back to the edit `type`. Sort uses `sortType` (#604), not this.
// #602 adds "date".
const filterTypeOf = (col) => {
  const ft = col && col.filterType;
  if (ft === "number" || ft === "string" || ft === "date") return ft;
  return col && col.type === "number" ? "number" : "string";
};
// #602: a filter value travels as a plain `YYYY-MM-DD` string, not a Date — it is persisted under
// `stateKey`, round-trips through JSON in `onStateChange`/`onServerChange`, and must mean the same
// day wherever it is read. Built from the LOCAL parts: `toISOString()` would shift the day for
// every reader east or west of UTC, which is the exact bug the date filter exists to avoid.
const dtDateToIso = (d) =>
  d instanceof Date && !Number.isNaN(d.getTime())
    ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
    : "";
// The inverse, for seeding the DatePicker. Built with the local-midnight constructor for the same
// reason: `new Date("2026-03-01")` is parsed as UTC and renders as 28 February west of Greenwich.
const dtIsoToDate = (s) => {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s || "").trim());
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return Number.isNaN(d.getTime()) ? null : d;
};

// #284: reconcile a saved/custom column order (`saved`) with the code-defined order (`propFields`).
// Columns still present keep their saved positions; a column added in code (in `propFields` but not
// `saved`) is inserted at its PROP-relative position — right after the nearest preceding prop column
// already placed (or before the nearest following one) — instead of being appended at the end.
// Columns dropped from `propFields` are removed. Used on `stateKey` restore AND runtime column-prop
// changes, so a changed column set follows the code order rather than stranding new columns at the end.
function mergeColOrder(saved, propFields) {
  const known = new Set(propFields);
  const result = saved.filter((f) => known.has(f)); // keep saved order, drop removed columns
  const placed = new Set(result);
  for (let i = 0; i < propFields.length; i++) {
    const f = propFields[i];
    if (!f || placed.has(f)) continue;
    let at = 0;
    for (let j = i - 1; j >= 0; j--) { const idx = result.indexOf(propFields[j]); if (idx !== -1) { at = idx + 1; break; } }
    if (at === 0) { let before = result.length; for (let j = i + 1; j < propFields.length; j++) { const idx = result.indexOf(propFields[j]); if (idx !== -1) { before = idx; break; } } at = before; }
    result.splice(at, 0, f);
    placed.add(f);
  }
  return result;
}

// #213: resolve a column's value for a row — a `valueGetter(row)` (nested/computed) or the raw
// `row[field]`. Everything that derives a value (sort/filter/search/group/aggregate/render/pivot/
// export) routes through this, so all honour valueGetter; inline edits keep writing the raw key.
// Crash-safe when `col` is missing (row[undefined] → undefined), so callers can pass `{ field }`.
const getColVal = (col, row) =>
  col && col.valueGetter ? col.valueGetter(row) : row == null ? undefined : row[col && col.field];

// #338: normalize a `combine` prop (array shorthand or { fields, layout, separator, labels }) to a config,
// or null when absent/empty. Shared by the `cols` resolution and the diff-mode column wrap.
function combineCfg(combine) {
  if (!combine) return null;
  const cfg = Array.isArray(combine) ? { fields: combine } : combine;
  const fields = Array.isArray(cfg.fields) ? cfg.fields.filter((f) => f != null) : [];
  if (!fields.length) return null;
  return { fields, separator: cfg.separator != null ? cfg.separator : " · ", labels: !!cfg.labels, layout: cfg.layout === "stack" ? "stack" : "inline" };
}
// #367: the plain-text label for a column — headerName when it's a string, else the field. A custom
// `renderHeader` (or a non-string headerName) must never reach a STRING consumer: the Columns menu's
// `.toLowerCase()` filter, the Columns/Filters/Pivot pickers' Select/MultiSelect option labels (also
// `.toLowerCase()`d), CSV/Excel export headers, aggregation subtotals, autoWidth, and the a11y
// sort/resize + switch/pin/remove aria-labels. They all go through this, so a ReactNode header degrades
// to the field label instead of crashing or emitting "[object Object]" (the Columns filter threw a
// TypeError — #367). (Quick-search filters cell VALUES, not headerName, so it isn't a consumer here.)
const colLabel = (c) => (typeof c.headerName === "string" ? c.headerName : String(c.field ?? ""));
// Resolve a combine config's source columns against a field→column map (bare {field} fallback for a field
// that isn't itself a defined column).
const combineSrcCols = (cfg, byField) => cfg.fields.map((f) => (byField && byField[f]) || { field: f, headerName: String(f) });
// The derived VALUE for a combined column: the raw source values (label-prefixed when cfg.labels) joined by
// the separator. This is what sort/filter/quick-search/grouping/aggregation/export use via getColVal; the
// CELL render (renderCombined) additionally applies each source column's valueFormatter — so a combined
// column's stored value uses raw source values while its cell can show formatted ones (same split as any
// column whose valueGetter and valueFormatter differ).
const combineValueGetter = (srcCols, cfg) => (row) =>
  srcCols
    .map((sc) => { const v = getColVal(sc, row); const s = v == null ? "" : String(v); return cfg.labels && s ? `${colLabel(sc)}: ${s}` : s; })
    .filter(Boolean)
    .join(cfg.separator);

// #338: render a "combined" column cell — several source columns' values shown together in one cell.
// `inline` joins them with a muted separator; `stack` puts each on its own line (pair with wrapText so the
// row grows); `labels` prefixes each value with its source column's header. Each value reuses its source
// column's valueFormatter so it reads like that column's own cell; empty values are skipped.
function renderCombined(srcCols, row, cfg) {
  const nodes = [];
  let count = 0;
  srcCols.forEach((sc, idx) => {
    const v = getColVal(sc, row);
    if (v == null || v === "") return;
    const disp = sc.valueFormatter ? sc.valueFormatter(v, row) : v;
    const label = cfg.labels ? React.createElement("span", { className: "twc-dt__combine-label" }, colLabel(sc) + ": ") : null;
    // Key by source INDEX (not field) so a duplicate field in `combine` can't collide on React key.
    if (count > 0 && cfg.layout !== "stack") nodes.push(React.createElement("span", { key: "sep" + idx, className: "twc-dt__combine-sep", "aria-hidden": "true" }, cfg.separator));
    nodes.push(React.createElement("span", { key: idx, className: "twc-dt__combine-item" }, label, disp));
    count++;
  });
  if (!nodes.length) return "";
  return React.createElement("span", { className: cfg.layout === "stack" ? "twc-dt__combine twc-dt__combine--stack" : "twc-dt__combine" }, nodes);
}

// #239 diff mode: render one value through the ORIGINAL column's renderer.
const diffValueNode = (col, v, row) =>
  (col.renderCell ? col.renderCell(v, row) : col.valueFormatter ? col.valueFormatter(v, row) : v == null ? "" : v);
// The diff-aware cell for a wrapped column: before→after for a changed cell, old for removed,
// new for added, else the plain (current) value. Single-line/clipped by CSS (no flex-wrap blowup).
function renderDiffCell(col, val, row) {
  const meta = row && row.__diffMeta;
  if (!meta) return diffValueNode(col, val, row);
  if (meta.op === "removed") return React.createElement("span", { className: "twc-dt__diff-old" }, diffValueNode(col, getColVal(col, meta.from), meta.from));
  if (meta.op === "added") return React.createElement("span", { className: "twc-dt__diff-new" }, diffValueNode(col, getColVal(col, meta.to), meta.to));
  if (meta.op === "modified" && meta.changed.has(col.field)) {
    return React.createElement("span", { className: "twc-dt__diff-change" },
      React.createElement("span", { className: "twc-dt__diff-old" }, diffValueNode(col, getColVal(col, meta.from), meta.from)),
      React.createElement("span", { className: "twc-dt__diff-arrow", "aria-hidden": "true" }, "→"),
      React.createElement("span", { className: "twc-dt__diff-new" }, diffValueNode(col, getColVal(col, meta.to), meta.to)));
  }
  return diffValueNode(col, val, row);
}
// The synthetic leading "Change" column carrying the per-row op badge.
const DIFF_OP_COLUMN = {
  field: "__diffop", headerName: "Change", width: 122, pinned: "left",
  sortable: true, filterable: false, groupable: true, reorderable: false, resizable: true, wrappable: false, hideable: false,
  renderCell: (v) => (v && DIFF_OPS[v] ? React.createElement(Badge, { size: "sm", variant: "soft", tone: DIFF_OPS[v].tone }, DIFF_OPS[v].label) : null),
  exportValue: (v) => (v && DIFF_OPS[v] ? DIFF_OPS[v].label : ""),
};

function testFilter(raw, op, target, type) {
  if (op === "isEmpty") return raw == null || raw === "";
  if (op === "isNotEmpty") return !(raw == null || raw === "");
  if (op === "isAnyOf") {
    if (!Array.isArray(target) || target.length === 0) return true;
    return target.map(String).includes(String(raw));
  }
  if (target === "" || target == null) return true;
  // #602: ordered comparison by CALENDAR DAY, through the same key the `date` sort uses (_sort.js),
  // so a grid's filter and its sort never disagree about which day a value is on. Two decisions the
  // issue asked to be made explicitly rather than left to fall out:
  //
  //  - A target that is not a date yet (half-typed, cleared) narrows nothing — same as the empty
  //    `target` rule above, and the state a row sits in between picking a column and picking a day.
  //  - A cell that is empty or unparseable FAILS an ordered comparison: a row with no date is not
  //    after 1 March. `is empty` is how you ask for blanks, which is why it is in DATE_OPS. (Under
  //    #600's `negate` the row comes back, because "not after 1 March" is true of a row with no
  //    date — that is the NULL hazard noted there, handled once, at the negation.)
  if (type === "date") {
    const b = dateKey(target);
    if (Number.isNaN(b)) return true;
    const a = dateKey(raw);
    if (Number.isNaN(a)) return false;
    switch (op) { case "=": return a === b; case "!=": return a !== b; case ">": return a > b;
      case ">=": return a >= b; case "<": return a < b; case "<=": return a <= b; default: return true; }
  }
  if (type === "number") {
    const a = Number(raw), b = Number(target);
    if (Number.isNaN(a) || Number.isNaN(b)) return true;
    switch (op) { case "=": return a === b; case "!=": return a !== b; case ">": return a > b;
      case ">=": return a >= b; case "<": return a < b; case "<=": return a <= b; default: return true; }
  }
  const s = String(raw ?? "").toLowerCase(), t = String(target).toLowerCase();
  switch (op) {
    case "equals": return s === t;
    case "startsWith": return s.startsWith(t);
    case "endsWith": return s.endsWith(t);
    default: return s.includes(t);
  }
}

/**
 * Apply a Datatable server-query (the object passed to `onServerChange`) to a
 * plain array of rows — quick search, per-column filters, sort, and paging —
 * using the EXACT same operator semantics the grid uses in client mode. Returns
 * the current page (`rows`), the filtered `total` (for `rowCount`), and the full
 * `filtered` set (pre-paging, e.g. to compute server-side aggregation totals).
 *
 * Lets you drive a `serverMode` Datatable from any backend (or fake one in tests)
 * and get results identical to client mode. Pass `columns` so number columns
 * compare numerically and quick-search scans the right fields.
 */
// #593: split filter clauses into AND-runs. A clause's own `logic` joins it to the PREVIOUS clause
// and is ignored on the first; omitted, it falls back to the grid's `filterLogic`, which keeps every
// existing grid, saved layout and onServerChange payload behaving exactly as before. AND binds
// tighter than OR, as in every language and every spreadsheet, so `A and B or C and D` reads
// `(A and B) or (C and D)` - which is precisely the shape a single grid-wide connective could not
// express ("name contains A or B, all of type C" needs it). Left to right, no nesting, no grouping UI.
// Each entry is the [column, clause] pair both engines already build.
// #596: drop clauses by a predicate while PRESERVING the condition's shape. #523 drops a clause whose
// column is filterable:false, and since #593 a clause's `logic` joins it to the PREVIOUS clause - so
// dropping one also removes the connective that OPENED its branch, and the clause after it, which sat
// inside that branch, silently rejoins the branch before. `[A, B(or), C(and)]` is `A OR (B AND C)`;
// drop B and the naive array `[A, C(and)]` reads as `A AND C`, a different and narrower question than
// the `A OR C` that actually survives - fewer rows, with nothing on screen to explain why.
// So the dropped clause's effective connective is handed to whatever takes its place, unless that
// clause already opened a branch of its own with an `or`. For a run of consecutive drops it is the
// FIRST one's connective that is handed on, since that is what joined the run to the last survivor.
// Dropping the leading clause needs nothing: the new first clause's `logic` is ignored either way.
// #598: a filter node is a CLAUSE (a leaf predicate) or a GROUP (a bracketed set of children joined
// by one connective, which then joins its own siblings as a unit). Groups are what make `(A or B)
// and C` writable: before them the only route was DISTRIBUTING it to `(A and C) or (B and C)`, which
// works but duplicates the shared clause into every branch (edit it in N places or the condition
// silently means something else), scales as the product of the branches, is not reversible — nothing
// records that the user meant one group, so the panel can never show the structure back — and which
// nobody derives unprompted. Expecting users to hand-convert to disjunctive normal form is not a UI.
//
// A group names how ALL its direct children join (`conjunction`), so inside a bracket there is no
// precedence left to get wrong — the Airtable/Notion model, and strictly better than teaching a
// binding rule. The TOP LEVEL keeps #593's per-node `logic` (AND binding tighter than OR) because
// that is what every existing grid, saved layout and payload already means; it reads as an implicit
// `{conjunction: "or", children: andRuns}`, which is exactly what dtAndRuns computes.
//
// #600: `negate` sits on the NODE, not on the connective. Modelling Except as a third `logic` value
// would work for a flat list and stop composing the moment a GROUP needs negating — excluding a
// whole bracketed set in one gesture is most of the value of brackets. On the node it covers clauses
// and groups with one idea, and `Or not` falls out for free.
const dtIsGroup = (n) => !!n && Array.isArray(n.children);
const dtLogicOf = (n, fallback) => (n && (n.logic === "or" || n.logic === "and") ? n.logic : fallback);

/**
 * A condition the user has not finished — a row with a column and an operator but no value yet.
 *
 * It is DROPPED rather than evaluated, which matters only now that OR can appear anywhere. testFilter
 * has always answered `true` for an empty target so a half-typed value does not empty the grid, and
 * under the all-AND default "true" and "absent" are the same thing — which is why this never had to
 * be decided before. Inside an OR branch they are opposites: a `true` branch widens the result to
 * EVERY row. Clicking the per-row + (#599), which adds an empty alternative, would otherwise show
 * the whole table until the second value was typed.
 *
 * Dropped from the server payload too, so the client and a host's own engine cannot disagree about
 * a row that is not a condition yet. `isEmpty`/`isNotEmpty` take no value, so they are never inert.
 */
const dtInert = (n) => {
  if (dtIsGroup(n) || n.op === "isEmpty" || n.op === "isNotEmpty") return false;
  if (isMultiOp(n.op)) return !Array.isArray(n.value) || n.value.length === 0;
  return n.value === "" || n.value == null;
};

// #593/#598: split a sibling list into AND-runs. A node's own `logic` joins it to the PREVIOUS one
// and is ignored on the first. Used for the top level only — a group's children are joined by its
// `conjunction`, with no per-child connective to split on.
function dtAndRuns(nodes, fallback) {
  const runs = [];
  for (let i = 0; i < nodes.length; i++) {
    if (i === 0 || dtLogicOf(nodes[i], fallback) === "or") runs.push([nodes[i]]);
    else runs[runs.length - 1].push(nodes[i]);
  }
  return runs;
}

// #596: drop nodes by a predicate while PRESERVING the condition's shape. #523 drops a clause whose
// column is filterable:false, and since #593 a node's `logic` joins it to the PREVIOUS one - so
// dropping one also removes the connective that OPENED its branch, and the node after it, which sat
// inside that branch, silently rejoins the branch before. `[A, B(or), C(and)]` is `A OR (B AND C)`;
// drop B and the naive array `[A, C(and)]` reads as `A AND C`, a different and narrower question than
// the `A OR C` that actually survives - fewer rows, with nothing on screen to explain why.
// So the dropped node's effective connective is handed to whatever takes its place, unless that node
// already opened a branch of its own with an `or`. For a run of consecutive drops it is the FIRST
// one's connective that is handed on, since that is what joined the run to the last survivor.
// Dropping the leading node needs nothing: the new first node's `logic` is ignored either way.
//
// #598: recursive. A group's children carry no connective, so pruning one is a plain drop - the
// group's `conjunction` still joins whatever remains. A group left with NO children is dropped
// entirely rather than kept as a vacuous one: an empty group is true, and OR-ing a true into the
// condition widens it to every row. That also means the engines below never meet an empty group,
// which is what keeps their degenerate cases (always-true / always-false branches) unreachable.
function dtDropClauses(nodes, keep, fallback) {
  const out = [];
  let carried; // undefined = nothing pending; else the connective opening the dropped run
  for (const n of nodes || []) {
    let kept;
    if (dtIsGroup(n)) {
      const kids = dtDropClauses(n.children || [], keep, "and");
      kept = kids.length ? { ...n, children: kids } : null;
    } else kept = keep(n) ? n : null;
    const own = dtLogicOf(n, fallback);
    if (!kept) {
      if (carried === undefined && out.length) carried = own;
      continue;
    }
    out.push(carried !== undefined && own !== "or" ? { ...kept, logic: carried } : kept);
    carried = undefined;
  }
  return out;
}

// #600: negating a predicate must not drop rows whose cell is EMPTY. "except name contains alpha"
// plainly means to keep a row with no name - it does not contain alpha - and the SQL analogue is the
// same trap one level down: `NOT (name ILIKE '%alpha%')` is NULL when name is NULL, and NULL is not
// true, so a whole class of rows silently vanishes from an exclusion. (Hosts want
// `(expr IS NULL OR NOT (<predicate>))`.) isEmpty/isNotEmpty are the exception: they are ABOUT
// emptiness, so negating them is a plain NOT.
function dtTestClause(node, raw, type) {
  const r = testFilter(raw, node.op, node.value, type);
  if (!node.negate) return r;
  // isEmpty/isNotEmpty are ABOUT emptiness, so negating them is a plain NOT...
  if (node.op === "isEmpty" || node.op === "isNotEmpty") return !r;
  const missing = raw == null || raw === "";
  // ...and so is a list that explicitly NAMES the empty value: the user put blank in "is any of",
  // so "except is any of (blank, x)" is a request to exclude blanks, not to protect them.
  if (missing && isMultiOp(node.op) && Array.isArray(node.value) && node.value.some((v) => v === "" || v == null)) return !r;
  // Everywhere else a missing cell survives the exclusion. Mostly this already fell out — testFilter
  // reads a missing cell as "" and answers false, so `not contains alpha` keeps an unnamed row
  // without help. It does NOT fall out on the numeric path, where `Number("")` and `Number(null)`
  // are 0, so a blank cell MATCHES `< 5` and an exclusion would then drop it: "except quantity
  // under 5" would silently remove every row whose quantity has not been entered, which is the
  // opposite of what a reviewer hunting gaps wants. A row with no value is not known to satisfy
  // the thing being excluded.
  return missing ? true : !r;
}

// One row predicate for a whole filter tree, shared by the client engine and runDatatableQuery so
// they cannot drift. `colOf(field)` resolves a column (for filterTypeOf) and `valOf(col, field, row)`
// reads the cell — the two things the call sites genuinely differ on. Pass nodes that have already
// been through dtDropClauses.
function dtMakePredicate(nodes, fallback, colOf, valOf) {
  const runs = dtAndRuns(nodes, fallback);
  if (!runs.length) return null;
  const test = (n, row) => {
    if (dtIsGroup(n)) {
      const kids = n.children;
      const r = n.conjunction === "or" ? kids.some((k) => test(k, row)) : kids.every((k) => test(k, row));
      return n.negate ? !r : r;
    }
    const col = colOf(n.field);
    return dtTestClause(n, valOf(col, n.field, row), filterTypeOf(col));
  };
  // The all-AND case is a single run, so `every` short-circuits on the first failing node — one pass
  // instead of the old clause-by-clause `filter` chain, which allocated an array per clause.
  return (row) => runs.some((run) => run.every((n) => test(n, row)));
}

// #598: the WIRE stays flat. Making `DatatableFilter` a tree end to end would force every host with
// a server-side filter implementation to understand the new shape, and a host that did not would
// fail silently in the DANGEROUS direction: a group arriving where a clause is expected unmarshals
// to an empty field, the predicate drops, the branch becomes always-true, and the server returns
// MORE rows than asked for with no error anywhere. So the tree is distributed to disjunctive normal
// form here, inside twico, at serialization — the same OR-of-AND-runs every server already handles.
// A host that never adopts anything gets correct results the day a user makes a group.
//
// Negation is pushed to the leaves first (De Morgan: NOT (A or B) => NOT A and NOT B), i.e. negation
// normal form, then distributed. That has a tidy consequence worth relying on: the flat wire only
// ever carries `negate` on a CLAUSE, never on a group, so a host implementing Except needs to negate
// single predicates and nothing more.
//
// Returns an array of AND-runs of clauses. Depth is a UI decision, not a protocol one: every boolean
// expression has a DNF, so an arbitrarily nested tree still serializes to what the wire already carries.
function dtNodeDnf(node, invert) {
  const flip = invert !== !!node.negate; // XOR — the node's own negate composes with the inherited one
  if (!dtIsGroup(node)) {
    const { id, logic, negate, ...clause } = node; // eslint-disable-line no-unused-vars
    return [[flip ? { ...clause, negate: true } : clause]];
  }
  // De Morgan: under a flip, AND becomes OR and OR becomes AND.
  const asOr = flip ? node.conjunction !== "or" : node.conjunction === "or";
  const parts = node.children.map((k) => dtNodeDnf(k, flip));
  if (asOr) return parts.flat(); // union of the children's AND-runs
  let acc = [[]];                // AND of several DNFs — the cartesian product of their runs
  for (const p of parts) {
    const next = [];
    for (const a of acc) for (const b of p) next.push([...a, ...b]);
    acc = next;
  }
  return acc;
}

// The flat `DatatableFilter[]` for the wire: DNF, with `logic` re-attached so the runs read back the
// way #593 already specifies — "and" within a run, "or" to open the next.
function dtSerializeFilters(nodes, fallback) {
  const hasGroup = nodes.some((n) => dtIsGroup(n) || n.negate);
  // Fast path: a flat, un-negated condition is already its own DNF. Keep the clauses byte-identical
  // so an existing grid's payload is unchanged down to the key order.
  if (!hasGroup) return nodes.map(({ id, ...f }) => f); // eslint-disable-line no-unused-vars
  const runs = [];
  for (const run of dtAndRuns(nodes, fallback)) {
    // Each top-level run is an AND of nodes; expand it to an OR of AND-runs of clauses.
    let acc = [[]];
    for (const n of run) {
      const next = [];
      for (const a of acc) for (const b of dtNodeDnf(n, false)) next.push([...a, ...b]);
      acc = next;
    }
    runs.push(...acc);
  }
  if (process.env.NODE_ENV !== "production" && runs.length > 256) {
    warnOnce("Datatable.filter-dnf-large",
      "Datatable: this grouped filter distributes to " + runs.length + " OR-branches on the wire. " +
      "That is correct but large — the flat `onServerChange` form is the product of the group sizes. " +
      "Nothing is truncated; if the payload matters, flatten the condition or filter server-side from " +
      "`onStateChange`'s tree instead.");
  }
  const out = [];
  for (const run of runs) run.forEach((c, i) => out.push(i === 0 ? { ...c, logic: "or" } : { ...c, logic: "and" }));
  if (out.length) delete out[0].logic; // the first clause's connective is ignored; don't invent one
  return out;
}

/**
 * #598: the resolved condition, in words.
 *
 * The cheapest half of the whole issue and arguably the most valuable: the panel is a flat,
 * unlabelled list of rows, so two operators that differ in BINDING STRENGTH render as two values of
 * one flat Select. A user who writes `A | Or B | And C` sees three rows that look parallel and reads
 * them as one left-to-right fold. A line saying
 *
 *   Matching rows: (Name contains "alpha") or (Name contains "bravo" and Type is any of gold)
 *
 * turns that bug report into a five-second self-correction. It is also the authoritative statement
 * the connective's accessible name no longer has to make.
 *
 * `describeClause` is supplied by the panel (it owns the column labels and operator labels).
 */
function dtDescribe(nodes, fallback, describeClause) {
  const one = (n) => {
    if (!dtIsGroup(n)) { const t = describeClause(n); return n.negate ? "not (" + t + ")" : t; }
    const inner = n.children.map(one).join(n.conjunction === "or" ? " or " : " and ");
    return (n.negate ? "not (" : "(") + inner + ")";
  };
  const runs = dtAndRuns(nodes, fallback);
  return runs
    .map((run) => { const t = run.map(one).join(" and "); return runs.length > 1 ? "(" + t + ")" : t; })
    .join(" or ");
}

/** Every clause in the tree, depth-first — for the toolbar badge, the "this column is filtered"
 *  marks, and anything else that counts conditions rather than top-level branches. */
function dtFlattenClauses(nodes, out = []) {
  for (const n of nodes || []) { if (dtIsGroup(n)) dtFlattenClauses(n.children, out); else out.push(n); }
  return out;
}

// ── persistence ─────────────────────────────────────────────────────────────────────────────────
// Internal node ids: React keys for the panel's sibling lists, never rendered to the DOM and never
// persisted. A module counter rather than Date.now()+random because only uniqueness within a sibling
// list matters, and because every id is minted on the client (filters start empty; `initialState`
// and `stateKey` are applied in a mount effect), so there is no hydration mismatch to create.
let dtNodeSeq = 0;
const dtNewId = () => "f" + ++dtNodeSeq;

/** Strip internal ids for persistence — recursive, since a group's children carry them too. */
const dtStripIds = (nodes) => (nodes || []).map(({ id, ...n }) => (dtIsGroup(n) ? { ...n, children: dtStripIds(n.children) } : n)); // eslint-disable-line no-unused-vars

/**
 * Rebuild a persisted tree with fresh ids.
 *
 * Field by field rather than by spreading, so a snapshot — which may be hand-written, from a URL, or
 * from an older release — cannot smuggle arbitrary keys into state. That also means every new field
 * has to be added HERE as well: #593's `logic` had to be, and #600's `negate` does, or a saved
 * condition comes back meaning something else with nothing on screen to explain it.
 */
function dtRehydrate(nodes) {
  const out = [];
  for (const n of nodes || []) {
    if (!n) continue;
    const logic = n.logic === "or" || n.logic === "and" ? n.logic : undefined;
    const negate = n.negate === true ? true : undefined;
    if (Array.isArray(n.children)) {
      const children = dtRehydrate(n.children);
      if (!children.length) continue; // an empty group is dropped, exactly as dtDropClauses does
      out.push({ id: dtNewId(), conjunction: n.conjunction === "or" ? "or" : "and", children, logic, negate });
    } else if (n.field) {
      out.push({ id: dtNewId(), field: n.field, op: n.op, value: n.value, logic, negate });
    }
  }
  return out;
}

// ── tree edits by path ──────────────────────────────────────────────────────────────────────────
// A path is the chain of child indices from the top level, so every node in the panel has a stable
// address that survives nesting. All of these are pure: they rebuild the spine and share the rest.
const dtNodeAt = (nodes, path) => path.reduce((n, i) => (n ? (dtIsGroup(n) ? n.children[i] : undefined) : nodes[i]), null);
function dtMapAt(nodes, path, fn) {
  if (!path.length) return nodes;
  const [i, ...rest] = path;
  return nodes.map((n, idx) => {
    if (idx !== i) return n;
    return rest.length ? { ...n, children: dtMapAt(n.children, rest, fn) } : fn(n);
  });
}
function dtRemoveAt(nodes, path) {
  const [i, ...rest] = path;
  if (!rest.length) return nodes.filter((_, idx) => idx !== i);
  const kids = dtRemoveAt(nodes[i].children, rest);
  // A group emptied by the removal goes with it (see dtDropClauses).
  return kids.length ? nodes.map((n, idx) => (idx === i ? { ...n, children: kids } : n)) : nodes.filter((_, idx) => idx !== i);
}
function dtInsertAt(nodes, path, node) {
  const [i, ...rest] = path;
  if (!rest.length) { const out = nodes.slice(); out.splice(i, 0, node); return out; }
  return nodes.map((n, idx) => (idx === i ? { ...n, children: dtInsertAt(n.children, rest, node) } : n));
}
const dtSamePath = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
// Is `inner` inside `outer`? Guards a drag from dropping a group into one of its own descendants.
const dtPathInside = (inner, outer) => inner.length > outer.length && outer.every((v, i) => v === inner[i]);

// #601: move a node to another position. The sequence of CONNECTIVES stays where it is and the nodes
// permute through it — they are positional, not a property of the row they render on.
//
// That is the trap, and a naive implementation gets it wrong SILENTLY: the connective renders as the
// leading cell of its row, so it looks like the row owns it, but it describes the join BETWEEN two
// rows and the first row's is suppressed in favour of "Where". Carry it along and
// `A | Or B | And C` with C dragged to the top becomes `C(and, now suppressed) | A(none) | B(or)` —
// one drag, a different condition, a vanished operator and a clause whose connective fell back to
// the grid default. Positional instead: `A | Or C | And B` is still `A OR (C AND B)`, so a drag
// WITHIN an AND-run can never change the result, which is the common case and the one where a
// surprise would be least forgivable. Inside a group it is moot — one `conjunction` for all
// children, and both connectives commute, so reordering there cannot change the result at all.
function dtMoveNode(nodes, from, to) {
  if (dtSamePath(from, to) || dtPathInside(to, from)) return nodes;
  const node = dtNodeAt(nodes, from);
  if (!node) return nodes;
  const sameParent = from.length === to.length && from.slice(0, -1).every((v, i) => v === to[i]);
  const logicsBefore = nodes.map((n) => n.logic);
  // `to` is the destination index in the list AS THE USER SEES IT, and the node ends up at exactly
  // that index. Removing first and inserting at the unadjusted index gives precisely that in all
  // three directions (up, down, across) — shifting the index down for a downward move, which looks
  // like the obvious correction, silently makes "move down one" a no-op.
  let next = dtInsertAt(dtRemoveAt(nodes, from), to, node);
  // Top-level moves re-pin the connectives to their positions. A move that crosses levels changes
  // how many nodes the top level has, so only a same-level permutation can be re-pinned.
  if (sameParent && from.length === 1 && next.length === logicsBefore.length) {
    next = next.map((n, i) => (logicsBefore[i] === undefined ? (n.logic === undefined ? n : { ...n, logic: undefined }) : { ...n, logic: logicsBefore[i] }));
  }
  return next;
}

export function runDatatableQuery(rows, query, options = {}) {
  const q = query || {};
  const cols = options.columns || [];
  const searchFields = options.searchFields
    || (cols.length ? cols.filter((c) => c.field && c.type !== "actions").map((c) => c.field)
                    : (rows && rows[0] ? Object.keys(rows[0]) : []));

  // #213: resolve each field's value via its column's valueGetter (falling back to the raw key).
  const gv = (field, r) => getColVal(cols.find((c) => c.field === field) || { field }, r);

  let out = Array.isArray(rows) ? rows : [];
  const quick = String(q.quickFilter || "").trim().toLowerCase();
  if (quick) out = out.filter((r) => searchFields.some((f) => String(gv(f, r) ?? "").toLowerCase().includes(quick)));
  // #303: mirror the client engine's AND/OR — "or" keeps a row matching ANY clause, "and" (default) narrows by all.
  // Drop clauses on unknown fields (parity with the client `processed` engine): under OR a stray unknown-field
  // clause could match every row (e.g. isEmpty on a missing field) and wrongly broaden the result.
  // #523: also drop a clause whose column OPTED OUT of filtering. `filterable !== false` rather
  // than a truthy test on purpose: `cols` here is the caller's raw column defs, which never ran
  // the component's defaultColumn merge, so `filterable` is normally undefined and a truthy
  // test would discard every filter a consumer passes.
  // #596: drop THEN repair the connectives, rather than filtering the pairs - see dtDropClauses.
  // #593: per-node connectives, AND-runs OR-ed together — the all-OR case degenerates to one run per
  // node, so `some(run => run.every(...))` reproduces the pre-#593 union exactly. #598: the same
  // evaluator handles a tree, so this accepts either the flat wire form or a grouped `state.filters`.
  const qFallback = q.filterLogic === "or" ? "or" : "and";
  const qKeep = (f) => { const c = cols.find((c2) => c2.field === f.field); return !!c && c.filterable !== false && !dtInert(f); };
  const qF = dtDropClauses(q.filters || [], qKeep, qFallback);
  const qPred = dtMakePredicate(qF, qFallback, (field) => cols.find((c) => c.field === field), (col, field, r) => gv(field, r));
  if (qPred) out = out.filter(qPred);
  if (q.sort && q.sort.field) {
    // #604: one shared comparator (components/_sort.js) for this path, the grid's own sort and
    // <Table>, so a column's `sortComparator` / `sortType` is honoured identically wherever the
    // rows are ordered — and the three copies of the old type-only rule cannot drift again.
    const { field, dir } = q.sort;
    const sortCol = cols.find((c) => c.field === field);
    out = [...out].sort(makeRowComparator(sortCol, dir, (r) => gv(field, r)));
  }
  const total = out.length;
  const pageSize = q.pageSize ?? 0;
  const page = pageSize > 0 ? out.slice((q.page || 0) * pageSize, (q.page || 0) * pageSize + pageSize) : out;
  return { rows: page, total, filtered: out };
}

function useFloating() {
  const [pos, setPos] = React.useState(null);
  // Remember the trigger + alignment so the popover can be re-placed as the page
  // scrolls or resizes (a fixed popover otherwise stays at its open-time viewport
  // coordinates while the trigger scrolls away — it detaches and floats wrong).
  const cfg = React.useRef(null);
  const place = React.useCallback(() => {
    const c = cfg.current;
    if (!c || !c.el || !c.el.isConnected) return null;
    const r = c.el.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight, M = 8;
    // Trigger scrolled fully out of view -> signal the popover should close.
    if (r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) return false;
    // anchor left edge; right-aligned menus start from the trigger's right edge
    let left = c.align === "right" ? r.right - c.width : r.left;
    // clamp into the viewport so menus never clip off-screen
    left = Math.max(M, Math.min(left, vw - c.width - M));
    const top = r.bottom + 6;
    return { top, left, width: c.width, anchorX: r.left + r.width / 2, maxHeight: Math.max(180, vh - top - M) };
  }, []);
  const open = React.useCallback((el, align = "left", width = 220) => {
    cfg.current = { el, align, width };
    const p = place();
    if (p) setPos(p);
  }, [place]);
  const close = React.useCallback(() => { cfg.current = null; setPos(null); }, []);

  const isOpen = pos != null;
  React.useEffect(() => {
    if (!isOpen) return undefined;
    const update = () => {
      const p = place();
      if (p === false) { cfg.current = null; setPos(null); } // trigger left the viewport
      else if (p) setPos((cur) => (cur && cur.top === p.top && cur.left === p.left && cur.maxHeight === p.maxHeight ? cur : p));
    };
    // capture:true so scroll inside ANY ancestor (the grid's own __scroll, a modal,
    // the page) re-places the popover, not just window scroll.
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [isOpen, place]);

  return [pos, open, close];
}

function Caret({ pos }) {
  if (!pos) return null;
  const left = Math.max(12, Math.min(pos.anchorX - pos.left, pos.width - 20));
  return <span className="twc-dt__caret" style={{ left }} />;
}

// #232: async "is any of" filter value picker — a MultiSelect driven by the column's
// `loadValueOptions(query)` server loader (searchable, lazy) instead of a static list.
// Reuses the MultiSelect async surface (onInputChange + filter={false} + loading) added in #208.
function AsyncFilterValue({ col, value, onChange }) {
  const [opts, setOpts] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const reqRef = React.useRef(0);
  const debRef = React.useRef();
  const load = React.useCallback((query) => {
    const id = ++reqRef.current;
    setLoading(true);
    Promise.resolve(col.loadValueOptions(query)).then(
      (res) => { if (reqRef.current === id) { setOpts((Array.isArray(res) ? res : []).map((o) => (typeof o === "string" ? { value: o, label: o } : o))); setLoading(false); } },
      () => { if (reqRef.current === id) setLoading(false); },
    );
  }, [col]);
  // Prime with the canonical head of the list; debounce type-ahead so we don't hammer the server.
  React.useEffect(() => { load(""); return () => clearTimeout(debRef.current); }, [load]);
  const onInput = React.useCallback((q) => { clearTimeout(debRef.current); debRef.current = setTimeout(() => load(q), 250); }, [load]);
  const selected = Array.isArray(value) ? value : [];
  // Keep already-selected values labelled even when they're outside the current result page.
  const merged = React.useMemo(() => {
    const seen = new Set(opts.map((o) => o.value));
    return [...selected.filter((v) => !seen.has(v)).map((v) => ({ value: v, label: String(v) })), ...opts];
  }, [opts, selected]);
  return (
    <MultiSelect portal placeholder="Any of…" value={selected} options={merged}
      filter={false} loading={loading} onInputChange={onInput} onChange={onChange} />
  );
}

function EditCell({ col, value, options, onChange, onCommit, onCommitValue, onCancel, onKeyDown }) {
  const ref = React.useRef(null);
  const isSelect = col.editType === "select" || (options && col.editType !== "text");

  React.useEffect(() => {
    if (isSelect) {
      // auto-open the Twico Select popover so one double-click is enough
      const t = setTimeout(() => ref.current?.querySelector(".twc-sel__trigger")?.click(), 0);
      return () => clearTimeout(t);
    }
    const el = ref.current; if (!el) return;
    el.focus();
    if (el.select && col.type !== "number") el.select();
  }, [isSelect]);

  if (isSelect) {
    const opts = options || (col.valueOptions || []).map((o) => (typeof o === "string" ? { value: o, label: o } : o));
    return (
      <div className="twc-dt__editor-wrap" ref={ref}
        onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); onCancel(); } }}>
        <Select size="sm" portal value={value ?? ""} options={opts} placeholder="Select…"
          onChange={(v) => onCommitValue(v)} />
      </div>
    );
  }
  return (
    <div className="twc-dt__editor-wrap">
      <input
        ref={ref}
        className="twc-dt__editor"
        type={col.type === "number" ? "number" : "text"}
        value={value ?? ""}
        aria-label={`Edit ${colLabel(col)}`}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={onCommit}
      />
    </div>
  );
}

// ---- Minimal, dependency-free .xlsx (OOXML) writer -------------------------
// Builds a real SpreadsheetML workbook and packs it into a ZIP by hand (stored,
// no compression — so no deflate dependency), keeping the library's zero-runtime
// -deps rule. Strings use inline-string cells so there is no shared-strings part;
// finite numbers become numeric cells so Excel/Sheets treat them as numbers.
// All of this runs only inside the export click handler, never at render scope,
// so TextEncoder / the DOM are safe to touch (SSR-safe).
let _crcTable = null;
function crc32(bytes) {
  if (!_crcTable) {
    _crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      _crcTable[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ _crcTable[(crc ^ bytes[i]) & 0xff];
  return (crc ^ 0xffffffff) >>> 0;
}
// Pack [{ name, data: Uint8Array }] into an uncompressed (method 0) ZIP archive.
function zipStore(files) {
  const u16 = (n) => [n & 255, (n >>> 8) & 255];
  const u32 = (n) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
  const enc = new TextEncoder();
  const local = [];
  const central = [];
  let offset = 0;
  const DOSTIME = 0;
  const DOSDATE = 0x21; // 1980-01-01, a valid fixed timestamp
  for (const f of files) {
    const nameB = enc.encode(f.name);
    const data = f.data;
    const crc = crc32(data);
    const hdr = [
      ...u32(0x04034b50), ...u16(20), ...u16(0), ...u16(0), ...u16(DOSTIME), ...u16(DOSDATE),
      ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nameB.length), ...u16(0),
    ];
    local.push(Uint8Array.from(hdr), nameB, data);
    central.push(Uint8Array.from([
      ...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0), ...u16(0), ...u16(DOSTIME), ...u16(DOSDATE),
      ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nameB.length),
      ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset),
    ]), nameB);
    offset += hdr.length + nameB.length + data.length;
  }
  const cdStart = offset;
  let cdSize = 0;
  for (const c of central) cdSize += c.length;
  const end = Uint8Array.from([
    ...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length),
    ...u32(cdSize), ...u32(cdStart), ...u16(0),
  ]);
  const parts = [...local, ...central, end];
  let total = 0;
  for (const p of parts) total += p.length;
  const out = new Uint8Array(total);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}
// 0-based column index -> spreadsheet letters (0->A, 26->AA, …).
function colLetter(n) {
  let s = "";
  for (n += 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}
// Wrap a <worksheet> XML string in the fixed package parts and return ZIP bytes.
function xlsxPackage(sheetXml) {
  const enc = (s) => new TextEncoder().encode(s);
  const XD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  return zipStore([
    { name: "[Content_Types].xml", data: enc(XD +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
      "</Types>") },
    { name: "_rels/.rels", data: enc(XD +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
      "</Relationships>") },
    { name: "xl/workbook.xml", data: enc(XD +
      `<workbook xmlns="${NS}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
      '<sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>') },
    { name: "xl/_rels/workbook.xml.rels", data: enc(XD +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      "</Relationships>") },
    { name: "xl/styles.xml", data: enc(XD +
      `<styleSheet xmlns="${NS}">` +
      '<fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>' +
      '<fills count="1"><fill><patternFill patternType="none"/></fill></fills>' +
      '<borders count="1"><border/></borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs>' +
      "</styleSheet>") },
    { name: "xl/worksheets/sheet1.xml", data: enc(sheetXml) },
  ]);
}

export function Datatable(twcProps) {
  // #554: provider defaults merged UNDER the call site's own props - built-in < provider < prop.
  // Props are taken as one object rather than destructured in the signature so that there is
  // something to merge into; the `=` defaults below still apply when neither the provider nor the
  // call site supplies a value, because useComponentDefaults copies only DEFINED props over them.
  const {
  columns: columnsProp, rows: rowsProp = [], loading = false, rowKey: rowKeyProp, checkboxSelection = false,
  diff,
  density: densityProp = "comfortable", pageSize = 10, pageSizeOptions = [5, 10, 25, 50],
  page, onPageChange, onPageSizeChange,
  height = 440, heightResize = false, heightMax, onHeightResize, serverMode = false, rowCount, onServerChange, onColumnVisibilityChange, batchActions = [], onRowSelectionChange,
  selectionSummary,
  // #540 / #541: per-row selectability, and a controlled selection.
  isRowSelectable, rowSelectionDisabledReason, selectedKeys, onSelectionChange,
  verticalAlign, getRowVerticalAlign,
  getRowStyle, getRowClassName,
  showExport = false, showDensity = false, showPivot = false, showColumns, showFilters, exportFilename = "export", aggregationValues = null,
  disableColumnReorder = false, disableColumnResize = false, defaultColumn,
  columnCombining = false,
  emptyMessage, renderEmpty,
  editMode = false, onRowUpdate, onRowsChange, onBatchUpdate, onEditingChange,
  showBatchEdit = true, batchEditFields = null,
  stateKey, initialState, onStateChange,
  showPageJumper = true,
  selectionMode = "none", cellNavigation = "cell", onRowClick, onCellClick, onActiveCellChange, onCellSelectionChange,
  activeRowId, scrollActiveRowIntoView = true, activeCell, scrollActiveCellIntoView = false,
  enableClipboard = false, onCellsCopy, onCellsPaste, onCellsCommit,
  showAggregation = false, ariaLabel = "Data table", "aria-label": ariaLabelAttr, rowGrouping = [], showGroupBar = true, renderGroupLabel,
  collapsedGroups, defaultCollapsedGroups = [], onCollapsedGroupsChange,
  rowNumbers = false,
  searchFields = null,
  searchable = true,
  quickFilter,
  onQuickFilterChange,
  filterLogic: filterLogicProp,
  defaultFilterLogic = "and",
  onFilterLogicChange,
  toolbarActions,
  resizableFilters = true,
  resizablePopovers = true, // #314: default-on (matches resizableFilters) — set false to opt a grid out
  filterFieldMaxWidth,
  rowPinning = false, rowReorder = false, rowDropInto = false, rowResize = false, onRowOrderChange,
  persistRowHeights = false, onRowResize,
  pivot = null, pivotMode = false,
  virtualized = false, overscan = 8, rowHeight,
  // #350 (first pass): expandable/collapsible rows. `renderRowDetail(row)` returns the detail panel for a
  // row (return null/undefined ⇒ that row isn't expandable). Presence of the fn enables a leading chevron
  // column + a full-width detail <tr> under each expanded row. Expansion is uncontrolled unless
  // `expandedRowIds` is supplied; `onExpandedRowsChange` fires the next expanded-key array on every toggle.
  renderRowDetail, expandedRowIds, onExpandedRowsChange,
  // #359: server-mode lazy row-tree — `getRowCanExpand(row)` draws the same leading chevron on parent DATA
  // rows (independent of renderRowDetail); expanding reveals CHILD data rows in the SAME columns rather than a
  // panel. In server mode the host returns children inline (the expanded set is folded into onServerChange);
  // in client mode `getSubRows(row)` supplies them. `getRowDepth(row)` indents nested rows so they read as a tree.
  getRowCanExpand, getRowDepth, getSubRows,
  className = "", ...rest
  } = useComponentDefaults("Datatable", twcProps);
  const __twcStyles = useScopedStyles("twc-dt-styles", DT_CSS);
  // Bounds helper. Declared up here (it used to live beside the filter-panel resize) because the
  // grid height (#559) has to clamp during RENDER - the virtualizer windows against the clamped
  // value, and a restore applies before the viewport ceiling is known.
  const clampNum = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v)));

  // #239: diff mode. When `diff` is set, pair diff.from↔diff.to, classify each row, and render
  // before→after through THIS engine — so density, resize, pin, reorder, sort, filter, grouping,
  // export, virtualization, and pagination all apply. `rows` is ignored; `columns` is wrapped with a
  // leading op-badge column. serverMode/editMode/onRowUpdate/onRowsChange are not meaningful in diff mode.
  const isDiff = !!diff;
  const [diffOnly, setDiffOnly] = React.useState(diff && diff.onlyChanged !== undefined ? diff.onlyChanged : true);
  const diffRowKey = (diff && diff.rowKey) || rowKeyProp || ((r) => (r == null ? r : r.id));
  const diffData = React.useMemo(
    () => (isDiff ? classifyDiff(diff.from || [], diff.to || [], columnsProp, diffRowKey, { moveDetection: diff.moveDetection, compare: diff.compare }) : null),
    [isDiff, diff, columnsProp], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const onClassifiedRef = React.useRef(diff && diff.onClassified);
  onClassifiedRef.current = diff && diff.onClassified;
  React.useEffect(() => { if (diffData && onClassifiedRef.current) onClassifiedRef.current(diffData.counts); }, [diffData]);
  const diffRowKeyFn = React.useCallback((r) => r.__diffKey, []);
  // #339: runtime user-defined combined columns (opt-in via `columnCombining`), keyed by TARGET field →
  // { fields:[target, ...sources], layout, separator, labels }. Overrides a column's declarative `combine`.
  // Declared here (before the diff `columns` memo) so diff mode can honour a runtime combine too.
  const [userCombine, setUserCombine] = React.useState({});
  const columns = React.useMemo(
    () => {
      if (!isDiff) return columnsProp;
      // #338/#339: enrich a combined column (declarative OR runtime) with its derived value getter BEFORE the
      // diff wrap, so renderDiffCell's getColVal(col, meta.from/to) yields the combined text for added/removed
      // rows (otherwise they'd render blank — the synthetic combine field isn't a real key on the row data).
      const byField = {};
      for (const c of columnsProp) if (c && c.field != null) byField[c.field] = c;
      return [DIFF_OP_COLUMN, ...columnsProp.map((c) => {
        const cfg = combineCfg(userCombine[c.field] || c.combine);
        // #369: a runtime user combine applies the join value even over a consumer valueGetter (declarative keeps it).
        const base = cfg && (!!userCombine[c.field] || !c.valueGetter) ? { ...c, valueGetter: combineValueGetter(combineSrcCols(cfg, byField), cfg) } : c;
        return { ...base, renderCell: (val, row) => renderDiffCell(base, val, row) };
      })];
    },
    [isDiff, columnsProp, userCombine],
  );
  const rows = React.useMemo(
    () => (isDiff ? diffData.rows.filter((r) => !diffOnly || r.op !== "unchanged").map((r) => ({ ...(r.to || r.from), __diffop: r.op, __diffMeta: r, __diffKey: r.key })) : rowsProp),
    [isDiff, diffData, diffOnly, rowsProp],
  );
  const rowKey = isDiff ? diffRowKeyFn : rowKeyProp;

  const cols = React.useMemo(() => {
    // #404: a `columns` array with two entries sharing a `field` misbehaves silently — width, visibility,
    // order and pins are all keyed by field (last-wins), and React logs duplicate-key warnings. Warn once
    // per repeated field in development (no-op in prod / after first fire), naming both headers.
    const seenFields = new Map();
    for (const c of columns) {
      if (!c || c.field == null) continue;
      const name = c.headerName ?? c.field;
      if (seenFields.has(c.field)) {
        warnOnce(`Datatable.dupField.${c.field}`, `Twico Datatable: duplicate column field "${c.field}" (headers "${seenFields.get(c.field)}" and "${name}"). \`field\` must be unique within \`columns\` — it is the column's identity for width, visibility, order, pinning and persisted stateKey state.`);
      } else {
        seenFields.set(c.field, name);
      }
    }
    const out = columns.map((c) => {
      const isActions = c.type === "actions";
      return {
        width: isActions ? 120 : 160, type: "string",
        sortable: !isActions, filterable: !isActions, hideable: !isActions, pinnable: true,
        groupable: !isActions && c.type !== "number",
        disableColumnMenu: false, headerName: isActions ? "Actions" : c.field,
        // #403: `defaultColumn` shallow-merges UNDER each column (built-in defaults < defaultColumn < column),
        // so a fixed-layout grid sets its flags once. Spreading `undefined` is a no-op → default unchanged.
        align: c.type === "number" ? "right" : isActions ? "right" : "left", ...defaultColumn, ...c,
      };
    });
    // Row pinning exposes "Pin to top/bottom" through a row's ⋮ actions menu. If the consumer didn't
    // supply an actions column there'd be no menu to host them, so add a minimal trailing one.
    if (rowPinning && !out.some((c) => c.type === "actions")) {
      out.push({
        field: "__pinactions__", type: "actions", width: 96, headerName: "Actions", align: "right",
        sortable: false, filterable: false, hideable: false, pinnable: false, groupable: false,
        disableColumnMenu: true, getActions: () => [],
      });
    }
    // #338: resolve "combined" columns — a column whose `combine` lists other fields shows their values
    // together in one cell. Auto-derive a valueGetter (combined text → drives sort/filter/search/group/
    // aggregate/export via getColVal) and a renderCell (combined display), unless the consumer supplied
    // their own. The value is synthetic, so the column is forced display-only (never inline-editable).
    const byField = {};
    for (const c of out) if (c.field != null) byField[c.field] = c;
    for (let i = 0; i < out.length; i++) {
      const c = out[i];
      // #339: a runtime user combine (from the ⋮-menu editor) overrides the column's declarative `combine`.
      // srcCols resolve against `byField`, which holds the PRE-resolution column objects (built above before
      // this loop reassigns out[i]), so a target that lists its own field can't recurse into its own getter.
      const cfg = combineCfg(userCombine[c.field] || c.combine);
      if (!cfg) continue;
      const srcCols = combineSrcCols(cfg, byField);
      // #339/#369: a runtime user combine (from the ⋮-menu editor) is an EXPLICIT action, so it applies the
      // source-join value + render even when the target already has its own valueGetter/renderCell (a synthetic
      // sidecar column has no choice but to supply a getter, which used to silently disqualify it — the combine
      // toggles worked, sources hid, but the target kept showing only its own value). A DECLARATIVE `combine`
      // keeps the old precedence below: a consumer's own valueGetter/renderCell wins, so overriding the value
      // alone merely changes which value shows (kept in sync with sort/filter/search/export).
      const explicit = !!userCombine[c.field];
      const useJoin = explicit || !c.valueGetter;
      out[i] = {
        ...c,
        editable: false, // the combined value is synthetic — inline editing would write to a phantom field
        valueGetter: useJoin ? combineValueGetter(srcCols, cfg) : c.valueGetter,
        // In diff mode the diff `columns` memo already wrapped renderCell in renderDiffCell (over the enriched
        // combined value) — keep that wrapper, or an EXPLICIT combine's `!explicit` short-circuit would strip the
        // diff arrows / old→new styling (#369 review). Declarative diff already preserved it (c.renderCell truthy).
        renderCell: isDiff ? c.renderCell : ((!explicit && c.renderCell) || (useJoin ? ((value, row) => renderCombined(srcCols, row, cfg)) : undefined)),
      };
    }
    return out;
  }, [columns, rowPinning, userCombine, defaultColumn]);

  // Stable per-row key. Prefer rowKey, then r.id; otherwise fall back to a key
  // tied to the row's object IDENTITY (a WeakMap), NOT its index — an index-based
  // key collapses/shifts across pages, sort, grouping and pinning, which would
  // mis-target selection, inline-edit commits and "select all" for id-less rows.
  const _autoKey = React.useRef();
  if (!_autoKey.current) _autoKey.current = { map: new WeakMap(), n: 0 };
  // #630: `rowKey` is declared `(row, index)`, but `keyOf` is called 25 times WITHOUT an index and
  // 23 times with one - and the sites that pass one do not agree on which array it indexes (`rows`
  // for selection, `leafRows` for `keyIndex`, the clipboard rectangle's own `r`). A key that changes
  // with the caller is not a key: `selected` was keyed one way and probed another, so one click on a
  // checkbox selected EVERY row, `onSelectionChange` reported `row-undefined`, every row lost its
  // `aria-rowindex`, and React could no longer tell the rows apart. Measured, not inferred.
  //   So the index is supplied HERE, once, and the callers' own index arguments are ignored for a
  // user-supplied `rowKey`. It is the row's position in a pre-order walk of `rows` + `getSubRows` -
  // the only index that is well defined at every call site and stable under sort, filter, grouping,
  // pagination and expand/collapse. `rows` is the memo above, so diff mode is covered too.
  //   Built only when a `rowKey` actually declares the parameter (`length > 1`), so the walk costs
  // nothing for the default and for the single-argument keys that are almost always passed. A
  // default-valued second parameter reports `length === 1`, which reads as "does not use the index"
  // - correct for `(r, i = 0) => r.id`, and the one shape this cannot detect.
  const rowPos = React.useMemo(() => {
    if (typeof rowKey !== "function" || rowKey.length < 2) return null;
    const m = new Map();
    const seen = new Set(); // same cycle guard the row-tree walk uses; a Set takes primitives too,
    let n = 0;              // so one guard covers both and there is no second, unreachable one
    const visit = (r) => {
      if (r == null || seen.has(r)) return;
      seen.add(r);
      m.set(r, n);
      n++;
      // every sub-row, not just the expanded ones, or expanding a node would renumber its siblings
      if (typeof getSubRows === "function") for (const c of (getSubRows(r) || [])) visit(c);
    };
    for (const r of rows) visit(r);
    return m;
  }, [rowKey, rows, getSubRows]);
  // #460: memoized - an unstable keyOf invalidated the treeRows/depthByKey/treeSeqByKey memos that
  // list it in their deps, so they recomputed on every render. The auto-key WeakMap lives in a ref,
  // so the only real dependency is the caller's rowKey.
  const keyOf = React.useCallback(
    (rowPos ? (r) => rowKey(r, rowPos.get(r) ?? -1) : rowKey) || ((r, i) => {
    if (r != null && r.id != null) return r.id;
    if (r != null && typeof r === "object") {
      const m = _autoKey.current.map;
      let k = m.get(r);
      if (k === undefined) { k = "·r" + _autoKey.current.n++; m.set(r, k); }
      return k;
    }
    return i;
  }), [rowKey, rowPos]);
  const [sort, setSort] = React.useState(null);
  const [filters, setFilters] = React.useState([]);
  // #601: the in-flight condition drag — { from, over } as tree paths — and the live-region text
  // that reports where a keyboard move landed.
  const [fDrag, setFDrag] = React.useState(null);
  const [fMoveMsg, setFMoveMsg] = React.useState("");
  // #303/#330: how the filter clauses combine — "and" (all must match, default) or "or" (any). A set-wide
  // connective (matching MUI DataGrid's single logicOperator), surfaced as a per-row And/Or connector in
  // the Filters panel. Controllable: pass `filterLogic` (+ `onFilterLogicChange`) to drive it, else it is
  // uncontrolled and seeded by `defaultFilterLogic`. Hand-rolled controlled/uncontrolled (no hook import).
  const filterLogicControlled = filterLogicProp !== undefined;
  const [filterLogicInternal, setFilterLogicInternal] = React.useState(defaultFilterLogic === "or" ? "or" : "and");
  const filterLogic = filterLogicControlled ? (filterLogicProp === "or" ? "or" : "and") : filterLogicInternal;
  // #593 left this unreachable: the Filters panel's connectors write their own clause's `logic`, and
  // nothing else in the grid ever changed the grid-wide default - so the wrapper, and with it
  // `onFilterLogicChange`, could no longer fire. Removed rather than left as dead code that CodeQL
  // flags and a reader has to reason about; `onFilterLogicChange` is documented as inert in the d.ts.
  // `setFilterLogicInternal` is still used by the state-restore path, which deliberately does NOT
  // echo back to the host.
  const [hidden, setHidden] = React.useState(() => new Set());
  // Runtime visibility of the row-number gutter, seeded from the `rowNumbers` prop and
  // toggled from the Columns panel (the prop just enables the feature + sets the default).
  const [showRowNum, setShowRowNum] = React.useState(rowNumbers);
  // Per-column text wrapping: cells in these fields wrap onto multiple lines
  // (the row grows down) instead of clipping to one line. Seeded from a column's
  // `wrapText`, toggled live from the column ⋮ menu.
  const [wrapped, setWrapped] = React.useState(() => new Set((columns || []).filter((c) => c.wrapText).map((c) => c.field)));
  const toggleWrap = (field) => setWrapped((w) => { const n = new Set(w); n.has(field) ? n.delete(field) : n.add(field); return n; });

  // #339: open/apply/clear a runtime combined column. Sources are hidden while combined; editing swaps the
  // hidden set from the old sources to the new; uncombining (or applying with none selected) restores them.
  const openCombineEditor = (field) => {
    const existing = userCombine[field];
    setCombineTarget(field);
    setCombineDraft({
      selected: existing ? existing.fields.filter((f) => f !== field) : [],
      layout: existing && existing.layout === "stack" ? "stack" : "inline",
      labels: !!(existing && existing.labels),
    });
  };
  const closeCombineEditor = () => { setPanel(null); closePanel(); setCombineTarget(null); setCombineDraft(null); restoreTriggerFocus(); };
  const applyCombine = () => {
    if (!combineTarget || !combineDraft) return;
    const field = combineTarget;
    // Source hiding + stack wrapping are DERIVED from userCombine (effectiveHidden/effectiveWrapped) — nothing
    // to add/remove on the hidden/wrapped sets here, so there's no bookkeeping to get wrong on edit/uncombine.
    const sources = combineDraft.selected.filter((f) => f !== field);
    setUserCombine((m) => {
      const next = { ...m };
      if (sources.length) next[field] = { fields: [field, ...sources], layout: combineDraft.layout === "stack" ? "stack" : "inline", separator: " · ", labels: !!combineDraft.labels };
      else delete next[field]; // nothing selected → treat Apply as Uncombine
      return next;
    });
    closeCombineEditor();
  };
  const uncombine = (field) => {
    setUserCombine((m) => { const next = { ...m }; delete next[field]; return next; });
    closeCombineEditor();
  };
  const [pins, setPins] = React.useState(() => {
    const left = [], right = [];
    columns.forEach((c) => { if (c.pinned === "left") left.push(c.field); else if (c.pinned === "right") right.push(c.field); });
    return { left, right };
  });
  const [density, setDensity] = React.useState(densityProp);
  // #235: quick-search is controllable — a host can externalize it (searchable={false} + its own
  // Input wired to quickFilter), mirroring CardGrid. Uncontrolled unless `quickFilter` is provided.
  const [internalQuick, setInternalQuick] = React.useState("");
  const quick = quickFilter !== undefined ? quickFilter : internalQuick;
  const commitQuick = (v) => { onQuickFilterChange?.(v); if (quickFilter === undefined) setInternalQuick(v); commitPage(0); };
  // ---- Row selection. Two layers over one Set (#540, #541).
  //
  // #541: CONTROLLED, mirroring the page/onPageChange split this component already uses -
  // uncontrolled when `selectedKeys` is omitted, controlled when it is passed. Without it the host
  // could only CLEAR the selection, and only from inside a batch action's onClick: the sole writes
  // were user gestures, so an ordinary host-driven `rows` refresh left ticked keys with no row to
  // untick them from. The toolbar then said "3 selected" with two rows on screen, every predicate
  // counted three, onClick was handed three, and there was no gesture that could remove the third.
  // onRowSelectionChange is an OUTPUT and does not help: it is guarded on a keys-only signature, so
  // it does not even re-fire when `rows` is replaced.
  const [internalSelected, setInternalSelected] = React.useState(() => new Set());
  const selControlled = selectedKeys !== undefined;
  // Memoised on a SIGNATURE rather than on the array, because a host writing selectedKeys={[...]}
  // hands us a new array identity every render, and `selected` feeds selectedRows / batchSelection /
  // the aggregation footer - all O(rows) memos that would then recompute on every unrelated render.
  const selKeysSig = selControlled ? JSON.stringify(selectedKeys) : "";
  const selectedKeysRef = React.useRef(selectedKeys);
  selectedKeysRef.current = selectedKeys;
  const selectedRaw = React.useMemo(
    () => (selControlled ? new Set(selectedKeysRef.current) : internalSelected),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selControlled, selKeysSig, internalSelected]
  );
  // #540: per-row selectability. `checkboxSelection` was a single boolean for the whole grid, so a
  // grid whose rows are not uniformly actionable had no way to say so: a tombstone row rendered
  // struck through with its per-row actions correctly withheld still got an identical checkbox, and
  // the only place left to notice was each batch action, AFTER the click. The repair then had to be
  // written per action rather than per grid, had to re-derive eligibility from the `rows` argument
  // and join it to `keys` on an assumed id, and could not reach the checkbox at all - so the row
  // still invited a selection that could do nothing, select-all still took it, and "3 selected"
  // could mean one deletable row. Same signature MUI's DataGrid has carried for years.
  const unselectable = React.useMemo(() => {
    if (typeof isRowSelectable !== "function") return null;
    const s = new Set();
    rows.forEach((r, i) => { if (!isRowSelectable(r, i)) s.add(keyOf(r, i)); });
    return s;
  }, [rows, isRowSelectable, keyOf]);
  const canSelectRow = React.useCallback((k) => !unselectable || !unselectable.has(k), [unselectable]);
  // The PRUNED view, and the one every reader below sees. Guarding the three write paths is not
  // enough on its own: a row can become unselectable while it is ticked (the record is withdrawn by
  // someone else, and `rows` comes back saying so), and a selection the grid itself has decided
  // nothing can be done to must not reach batchActions, selectionSummary or onRowSelectionChange.
  // Only keys we can actually judge are dropped - in serverMode an off-page key is absent from
  // `rows`, so it is left alone rather than silently discarded.
  const selected = React.useMemo(() => {
    if (!unselectable || unselectable.size === 0) return selectedRaw;
    let dirty = false;
    for (const k of selectedRaw) if (unselectable.has(k)) { dirty = true; break; }
    if (!dirty) return selectedRaw;
    const n = new Set();
    for (const k of selectedRaw) if (!unselectable.has(k)) n.add(k);
    return n;
  }, [selectedRaw, unselectable]);
  const onSelectionChangeRef = React.useRef(onSelectionChange);
  onSelectionChangeRef.current = onSelectionChange;
  // The only write path. Reports first, then writes internal state only when uncontrolled - exactly
  // how commitPage behaves, so a controlled host stays the single source of truth.
  //
  // It takes an UPDATER, not a value, because two toggles can land in one React batch and a value
  // computed from `selected` would be computed from the same stale set twice - the second write
  // would drop the first. The old code got this free from setSelected((s) => ...); controlled mode
  // cannot, because the previous value is a prop that has not re-rendered yet. So the last set
  // committed this tick is held in a ref and used as the base, and cleared once a render lands.
  // Measured before the fix, driving two checkbox clicks in one evaluate: the host received [2]
  // where it should have received [1, 2].
  const selectedRef = React.useRef(null);
  selectedRef.current = selected;
  const pendingRef = React.useRef(null);
  React.useEffect(() => { pendingRef.current = null; });
  const commitSelection = React.useCallback((mutate) => {
    const next = mutate(new Set(pendingRef.current || selectedRef.current));
    pendingRef.current = next;
    onSelectionChangeRef.current?.([...next]);
    if (!selControlled) setInternalSelected(next);
  }, [selControlled]);
  const [activeRow, setActiveRow] = React.useState(null);
  // #324: controlled active row (selectionMode="row"), mirroring the controlled/uncontrolled `page` split —
  // when `activeRowId` is provided the highlight follows the prop; onRowClick still fires so the host updates it.
  const activeRowControlled = activeRowId !== undefined;
  const activeRowVal = activeRowControlled ? activeRowId : activeRow;
  const [internalActiveCell, setInternalActiveCell] = React.useState(null); // { key, field } — the moving/focus corner
  // #395: controllable active cell (mirrors activeRowId). Drives the highlight in cell mode AND gives a stable
  // scroll target in any mode. commitActiveCell reports via onActiveCellChange and self-updates when uncontrolled.
  const activeCellControlled = activeCell !== undefined;
  const activeCellVal = activeCellControlled ? activeCell : internalActiveCell;
  // #421: remember the cell the grid itself just committed (click/arrow), so the host-driven-jump effect below
  // can tell a genuine external activeCell change from an echo of the grid's own update (which already set
  // anchor + roving focus) and not clobber a Shift+Arrow range extend.
  const selfCellSigRef = React.useRef(null);
  // #421: which activeCell value the host-jump effect has already applied — so it applies once per value and
  // the setFocus re-render (keyIndex churn) doesn't loop. Reset on every grid-originated commit so a host can
  // RE-jump to a cell the grid has since navigated away from.
  const jumpAppliedRef = React.useRef(null);
  const commitActiveCell = (next) => { const sig = next ? next.key + "\u0000" + next.field : null; selfCellSigRef.current = sig; jumpAppliedRef.current = null; onActiveCellChange?.(next); if (!activeCellControlled) setInternalActiveCell(next); };
  const [anchorCell, setAnchorCell] = React.useState(null); // #317: fixed corner of a rectangular range
  const gridId = React.useId(); // #317: stable prefix for cell ids (aria-activedescendant)
  // #45: controlled/uncontrolled pagination (hand-rolled per project rule — no
  // useControllableState). `page` controlled when provided; `pageSize` controlled when
  // `onPageSizeChange` is supplied. `commitPage`/`commitPageSize` always fire the callback
  // and only touch internal state when uncontrolled.
  const [internalPage, setInternalPage] = React.useState(0);
  const [internalRpp, setInternalRpp] = React.useState(pageSize > 0 ? pageSize : 10);
  const pageControlled = page !== undefined;
  const pageSizeControlled = onPageSizeChange !== undefined;
  const pageVal = pageControlled ? page : internalPage;
  const sizeVal = pageSizeControlled ? (pageSize > 0 ? pageSize : 10) : internalRpp;
  // #620: hoisted from where `totalPages` is computed, ~800 lines down. It derives from the `pageSize`
  // PROP alone, so it was never waiting on anything, and both outbound payloads now have to read it -
  // including the persist effect, whose dep array sat ABOVE the old declaration. A dep array is
  // evaluated during render, so naming it there threw "Cannot access 'paginated' before initialization".
  const paginated = pageSize > 0;
  const commitPage = (next) => { onPageChange?.(next); if (!pageControlled) setInternalPage(next); };
  const commitPageSize = (next) => { onPageSizeChange?.(next); if (!pageSizeControlled) setInternalRpp(next); commitPage(0); };
  const [colQuery, setColQuery] = React.useState("");
  const [widths, setWidths] = React.useState({});
  const [order, setOrder] = React.useState(() => columns.map((c) => c.field));
  const [drag, setDrag] = React.useState({ from: null, over: null, after: false });
  const [aggOn, setAggOn] = React.useState(showAggregation);
  const [focus, setFocus] = React.useState({ r: 0, c: 0 });
  // #392: widget-mode interaction state — {r,c} of the multi-widget cell whose Tab-cycle is active, else null.
  const [interacting, setInteracting] = React.useState(null);
  const gridRef = React.useRef(null);
  const [groupBy, setGroupBy] = React.useState(rowGrouping || []);
  // #393: controllable/persisted group-collapse state (mirrors activeRowId / expandedRowIds). Keys are the
  // internal group-path strings ("/status:open", nested "/status:open/owner:ann").
  const [internalCollapsed, setInternalCollapsed] = React.useState(() => new Set(defaultCollapsedGroups));
  const collapsedControlled = collapsedGroups !== undefined;
  const collapsedSet = React.useMemo(() => new Set(collapsedControlled ? collapsedGroups : internalCollapsed), [collapsedControlled, collapsedGroups, internalCollapsed]);
  // #393 (review): a stable CONTENT signature of the collapsed set — the persist effect keys on this, not the
  // Set object, so a controlled inline `collapsedGroups={[...]}` (new array each render) can't churn
  // onStateChange/localStorage every render (or loop when the emitted state is fed back).
  const collapsedKey = React.useMemo(() => [...collapsedSet].sort().join("\u0000"), [collapsedSet]);
  // #350: expanded row-detail keys. Uncontrolled by default; `expandedRowIds` (a controlled array of keys)
  // takes over when supplied, mirroring the activeRow/page controlled pattern.
  const [internalExpanded, setInternalExpanded] = React.useState(() => new Set());
  const expandControlled = expandedRowIds !== undefined;
  const expandedSet = React.useMemo(
    () => new Set(expandControlled ? expandedRowIds : internalExpanded),
    [expandControlled, expandedRowIds, internalExpanded],
  );
  // #359: stable content key for the expanded set (the memo above is a fresh Set each render).
  const expandedKey = React.useMemo(() => JSON.stringify([...expandedSet].sort()), [expandedSet]);
  const [pinnedRows, setPinnedRows] = React.useState({ top: [], bottom: [] });
  const [headH, setHeadH] = React.useState(41);
  const theadRef = React.useRef(null);
  const [rowOrder, setRowOrder] = React.useState(null);
  // #296: in server mode the internal drag order is an *optimistic overlay* on the incoming `rows`;
  // the server owns the real order. So whenever the parent hands us a new `rows` reference (reloads
  // after persisting a reorder, OR rejects it and reloads the authoritative order), drop the overlay
  // so the fresh `rows` win. Without this the stale drag order kept re-applying to every `rows` prop,
  // so a parent could neither revert a rejected drop nor reflect a server-corrected order without
  // remounting. Client mode is intentionally excluded: there the overlay IS the source of truth, so it
  // must survive unrelated `rows` updates (e.g. a cell edit) rather than being reset by them.
  React.useEffect(() => { if (serverMode) setRowOrder(null); }, [rows, serverMode]);
  // #542: a drag-resized row height was the ONE user resize that did not survive a reload.
  // columnWidths, filterPanelSize, filterFieldWidths, popoverSizes and batchNameWidth all round-trip
  // through DatatableState (#292/#304/#341) and "density" is persisted as the table-wide row-height
  // control; the per-row one lived in a map that never left the component, with no onRowResize to
  // observe it either. So the two halves of one gesture behaved differently: resize a COLUMN and the
  // width comes back, resize a ROW and the height is gone on the next reload, route change or
  // remount.
  //
  // WHAT to persist is the real question, because column widths are safe only because "field" is a
  // bounded, stable set - a table has a dozen columns and the same dozen tomorrow. Row keys are
  // neither: on a server-paged table a key is a record id, so a per-row map grows an entry for every
  // row anyone has ever dragged, unbounded, and for a host persisting onStateChange to a user
  // profile that blob is written to a server on every change.
  // So the default is ONE height for every row. "Make the rows taller so I can read the wrapped
  // cells" is what the drag usually means; a single number is bounded, stable, survives paging and
  // applies to rows the user has never scrolled to. It is the density control with a continuous
  // scale instead of three presets - and it answers what a capped or opt-in per-row map cannot: a
  // row dragged taller on page 1 says nothing about page 2, so per-row heights reset every time you
  // move. rowResize="row" keeps the per-row gesture, and its map persists only behind
  // persistRowHeights.
  const rowResizeMode = rowResize === "row" ? "row" : rowResize ? "all" : null;
  const [rowHeights, setRowHeights] = React.useState({});
  // Named dragRowH, not rowHeight: "rowHeight" is already a PROP here - the virtualizer's estimate
  // for rows it has not measured yet. The two are the same shape as the density prop and
  // DatatableState.density: one is what the host asks for, the other is what the user did. The
  // persisted key is DatatableState.rowHeight for that reason, and the prop keeps meaning only
  // "estimate", so passing it still does not force a height on anything.
  const [dragRowH, setDragRowH] = React.useState(null);
  // #558: which row's strip is mid-drag, so the handle stays highlighted once the pointer leaves it.
  // The column resizer has had `data-active` all along; `:hover` alone loses the cue the moment the
  // drag outruns the 7px strip, which it does immediately.
  const [rowResizing, setRowResizing] = React.useState(null);
  // #558: the row-height bounds. The DRAG used to be floored at 32 and uncapped while applyState
  // clamped a restored height to [32, 2000], so the gesture and the restore disagreed about what a
  // legal height was - and a keyboard step needs a real ceiling to report as aria-valuemax.
  const ROW_H_MIN = 32, ROW_H_MAX = 2000;
  // Column widths had a floor and no ceiling at all, which is why the column resizer could not
  // report an aria-valuemax (#567). A per-column `maxWidth` wins when it is tighter.
  const COL_W_MIN = 72, COL_W_MAX = 2000;
  const colMaxOf = (c) => (c && typeof c.maxWidth === "number" ? Math.max(COL_W_MIN, Math.min(COL_W_MAX, c.maxWidth)) : COL_W_MAX);
  // How long after the last resize keystroke the gesture is considered over (#566).
  const KB_GESTURE_MS = 180;
  // #559: the grid's own height - the last user resize that was not one. Column widths persist
  // (columnWidths) and row height became persistent in 1.52 (rowHeight), but `height` stayed a
  // developer constant with no affordance and no state field, and it is the number that decides how
  // many rows a reader sees at once: a 13" laptop and a 27" monitor got the same 440px window onto
  // the same data. Row height is not a substitute - shortening rows to fit more of them in trades
  // legibility for quantity, which is the opposite trade from "make the window taller".
  // Null until the user drags, so every existing call site renders unchanged and `height` stays the
  // STARTING value rather than a cap.
  const [gridH, setGridH] = React.useState(null);
  const [hResizing, setHResizing] = React.useState(false);
  // H_MIN is the floor and is not negotiable: a grid dragged to nothing has no grip left to grab.
  // H_SANITY is the absolute bound, so a corrupt or hand-authored preference cannot hand the grid an
  // absurd height; it was 2000 in 1.54.0, which doubled as "about two viewports" and became too low
  // once a host could opt out of the viewport ceiling (#568). H_PRE is the ceiling used before the
  // viewport has been measured - the server and the first client render - and keeps 1.54.0's value.
  const H_MIN = 160, H_SANITY = 10000, H_PRE = 2000;
  // The DEFAULT ceiling is viewport-relative, because a flat pixel ceiling goes stale on another
  // screen. It must NOT be read during render: `window` does not exist on the server, and an
  // aria-valuemax that differs between the server and the first client render is a hydration
  // mismatch. So it starts at H_PRE and an effect refines it after mount.
  const [vhCap, setVhCap] = React.useState(null);
  const viewportCeil = vhCap == null ? H_PRE : vhCap;
  // #568: the ceiling is the application's judgement, not the library's. A grid taller than the
  // window pushes its own pager and grip below the fold, which is a real trap - so the
  // viewport-relative cap stays the default. But "a long grid inside a scrolling page" is a
  // legitimate shape: the reader scrolls the page instead of the grid, which is exactly what they
  // asked for by dragging past the viewport. A host could not work around it either, because the
  // clamp is applied to the RENDER and not only to the gesture, so feeding a larger number through
  // initialState did not help.
  const heightCeil = heightMax === false
    ? H_SANITY
    : typeof heightMax === "number" ? clampNum(heightMax, H_MIN, H_SANITY) : viewportCeil;
  // Measured whenever the grip is on. It no longer has to wait for a height to exist: since #564
  // gates the restore on the prop, `gridH` can only be set while `heightResize` is true, and
  // measuring from mount means a restored height is already viewport-clamped on its FIRST paint
  // rather than painting once at full size on a small screen.
  //
  // #573 also asked whether this should additionally be gated on `heightMax === undefined`, since the
  // ternary above discards `viewportCeil` whenever a host sets `heightMax` - one setVhCap and one
  // re-render per window-resize event for a value nothing read. It should NOT be, and the issue was
  // right that the two halves had to be decided together: now that End resolves to
  // min(heightCeil, viewportCeil), the measurement is load-bearing for EVERY value of heightMax, so
  // adding that guard would break End in exactly the `heightMax={false}` case the issue was about.
  React.useEffect(() => {
    if (!heightResize) return undefined;
    const measure = () => setVhCap(Math.max(240, Math.round(window.innerHeight * 0.95)));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [heightResize]);
  // #564: a stored height that is NOT applied is still remembered, so turning the prop off and on
  // again restores it rather than losing it. Holds a value only while the prop is off.
  const storedHRef = React.useRef(null);
  // ...and if the prop goes false while a dragged height is live, the height is un-applied rather
  // than left standing with no grip to change it. Turning the feature off has to turn it off.
  //
  // This effect is the load-bearing half of #564 and the gate in applyState is the braces: with
  // both in place, removing the gate alone changes nothing observable, because this un-applies a
  // height the gate would have refused. The gate still earns its place by avoiding the render in
  // between - a stored 1900 would otherwise paint once at full size on a small screen before this
  // took it away.
  React.useEffect(() => {
    if (heightResize || gridH == null) return;
    storedHRef.current = gridH;
    setGridH(null);
  }, [heightResize, gridH]);
  // What the scroll area actually gets. A RESTORED height is re-clamped here as well as at apply
  // time, because applyState clamps only to the absolute bound: the ceiling may be viewport-relative
  // and a snapshot written on a 27" monitor would otherwise render at full height on a laptop. The
  // STORED number is left as the user set it, so it un-clamps again on the big screen.
  const effHeight = gridH == null ? height : clampNum(gridH, H_MIN, heightCeil);
  // #566: a run of key events is one gesture as well. The drag flags suppress the persist effect,
  // and the keyboard path bypassed them entirely - so every keydown, including every auto-repeat of
  // a held Arrow, wrote the whole state and called onStateChange. Holding ArrowDown for two seconds
  // was ~60 writes, which is exactly the host the row-height docs single out as the reason to prefer
  // one bounded number: one persisting to a server rather than to localStorage.
  //
  // Cleared by an idle timer rather than by keyup, deliberately. keyup never arrives if focus moves
  // mid-hold, and a flag that gates persistence must not be able to stick - that is #562, and this
  // must not reintroduce it one axis over.
  //
  // Declared HERE, beside the other resize state, and not next to the drag harness that uses it:
  // the persist effect lists it as a dependency, and a dependency array is evaluated during RENDER,
  // so a later `const` put every Datatable render into a temporal-dead-zone ReferenceError.
  const [kbResizing, setKbResizing] = React.useState(false);
  const kbTimerRef = React.useRef(0);
  // #571: this cleanup used to CANCEL the pending commit. The keyboard path debounces its store
  // write (#566), so a height or width set by the keyboard was silently LOST whenever the grid
  // unmounted inside the window - a route change, a closing dialog. The pointer path was never
  // exposed to it, because pointerup commits immediately: it was specifically the path that exists
  // for users who cannot drag that discarded its last gesture, which is the wrong way round.
  //
  // Flush instead of cancel. The writer lives in a ref reassigned on every render so this runs the
  // LATEST closure - `serializeState` has to read the state as of the final render, not mount's.
  const flushStoreRef = React.useRef(null);
  // Whether a keyboard gesture's write is still OUTSTANDING. Deliberately not `kbTimerRef.current`:
  // the timer callback zeroes that ref before React has committed setKbResizing(false), so for the
  // length of that scheduling gap "pending" read false while the write had not happened yet, and an
  // unmount landing in it would have lost the gesture again. This flag is cleared only by a write
  // that actually ran.
  const kbPendingRef = React.useRef(false);
  React.useEffect(() => () => {
    if (kbTimerRef.current) { clearTimeout(kbTimerRef.current); kbTimerRef.current = 0; }
    if (!kbPendingRef.current) return;
    flushStoreRef.current?.();
  }, []);
  const markKbResize = () => {
    kbPendingRef.current = true; // #571: outstanding until a write actually lands
    setKbResizing(true);
    if (kbTimerRef.current) clearTimeout(kbTimerRef.current);
    kbTimerRef.current = setTimeout(() => { kbTimerRef.current = 0; setKbResizing(false); }, KB_GESTURE_MS);
  };
  // #570: the COLUMN drag's flag. 1.55.0 gated the persist effect on the row-height, grid-height and
  // keyboard flags and left this one out, while the d.ts told hosts "the same gate covers [...] a
  // column resize" - so the commonest of the three gestures (every grid with resizable columns has
  // it; the row and height grips are opt-in) still emitted a full serializeState + JSON.stringify +
  // onStateChange per pointermove. One of the two had to change and the docs were the better claim.
  //
  // Declared HERE rather than at the column-resize section below, for the same reason kbResizing is:
  // the persist effect lists it as a dependency, dependency arrays are evaluated during RENDER, and a
  // `const` declared later put every Datatable render into a temporal-dead-zone ReferenceError.
  const [resizing, setResizing] = React.useState(false);

  // #583: `into` is the third drop zone - the middle band of a row, meaning "inside this one"
  // rather than "at this boundary". Off unless `rowDropInto` is set, so nothing changes by default.
  const [rowDrag, setRowDrag] = React.useState({ from: null, over: null, after: false, into: false });
  // Keyboard row reorder ("grab" mode): { key, index } where index is the live target slot among middleRows.
  const [rowGrab, setRowGrab] = React.useState(null);
  const [reorderMsg, setReorderMsg] = React.useState("");
  const rowFocusRef = React.useRef(null); // key to restore focus to after a keyboard drop

  // #292: user-resized filter panel + field widths (declared before the persist effect so its deps can
  // include them). Committed on pointerup/keystroke; live drags write CSS vars imperatively.
  const [fWidths, setFWidths] = React.useState({});     // { col?, op?, val?, logic? } px
  const [fPanelSize, setFPanelSize] = React.useState(null); // { w, h } | null
  const [batchNameW, setBatchNameW] = React.useState(null); // #341: batch-editor column-name field width (px) | null
  // #304: user-resized sizes for the OTHER toolbar popovers (Columns/Aggregation/Pivot/Batch-edit),
  // keyed by popover id → { w, h }. The Filters panel keeps its richer #292 resize above (panel size +
  // per-field widths); this generic store powers `resizablePopovers` for the rest.
  const [popSizes, setPopSizes] = React.useState({});

  // #259: persist/restore the full view state. `stateKey` → localStorage; `initialState` seeds it;
  // `onStateChange` reports it (for URL/server persistence). SSR-safe: never read storage during render —
  // start from defaults on the server + first client render (so hydration matches), then apply the saved
  // state in a mount effect. Robust to unknown columns (a version/schema change won't break restore).
  const serializeState = () => ({
    // #598: the snapshot keeps the TREE — that is the whole point of groups, since a distributed
    // condition records nothing about the structure the user drew and so can never be shown back.
    // A flat array stays valid, so existing saved layouts need no migration. (The flat, distributed
    // form is what `onServerChange` carries; see dtSerializeFilters.)
    filters: dtStripIds(filters),
    filterLogic, // #303: "and" (default) | "or"
    sort,
    quickFilter: quick,
    page: pageVal,
    pageSize: paginated ? sizeVal : 0, // #620: the contract, not the coerced divisor
    columnOrder: order,
    columnWidths: widths,
    columnVisibility: Object.fromEntries([...hidden].map((f) => [f, false])), // absent = visible
    columnPinning: Object.fromEntries([...pins.left.map((f) => [f, "left"]), ...pins.right.map((f) => [f, "right"])]),
    density,
    // #292: additive, optional — user-resized filter panel + field widths (panel-global, not per column).
    filterPanelSize: fPanelSize || undefined,
    filterFieldWidths: (fWidths.col != null || fWidths.op != null || fWidths.val != null || fWidths.logic != null) ? fWidths : undefined,
    // #304: additive, optional — user-resized sizes of the other toolbar popovers, keyed by popover id.
    popoverSizes: Object.keys(popSizes).length ? popSizes : undefined,
    // #339: additive, optional — runtime user-defined combined columns, keyed by target field.
    columnCombine: Object.keys(userCombine).length ? userCombine : undefined,
    // #341: additive, optional — user-resized batch-editor column-name field width (px).
    batchNameWidth: batchNameW != null ? batchNameW : undefined,
    // #393: additive, optional — the active grouping fields + which groups are collapsed.
    // #592: never persist a grouping the host has denied - otherwise the stale field rides in the
    // snapshot for ever, invisible and unremovable, and springs back if the column is ever made
    // groupable again. A field that is merely absent from `columns` right now is still kept: that
    // can be transient (columns arriving late), and the restore path already filters on existence.
    grouping: (() => { const g = groupBy.filter((f) => !groupDenied.has(f)); return g.length ? g : undefined; })(),
    collapsedGroups: collapsedSet.size ? [...collapsedSet] : undefined,
    // #542: additive, optional. The shared height is one bounded number, so it always round-trips.
    // The per-row map does not, unless the host says its storage can take it - a key there is a
    // record id, so the map grows one entry per row anyone has ever dragged, and a host persisting
    // this to a user profile writes that blob to a server on every change.
    rowHeight: dragRowH != null ? dragRowH : undefined,
    rowHeights: persistRowHeights && Object.keys(rowHeights).length ? rowHeights : undefined,
    // #559: the scroll area's height. One bounded number - the argument rowHeight's doc comment
    // makes for preferring that over an unbounded map applies here too, only more simply: there is
    // exactly one - so it round-trips like columnWidths and rowHeight and needs no opt-in.
    // #564: a height that is held but not applied (the prop is off) still round-trips, so switching
    // the prop back on gets the user's size back instead of losing it.
    height: gridH != null ? gridH : (storedHRef.current != null ? storedHRef.current : undefined),
  });
  const applyState = (s) => {
    if (!s || typeof s !== "object") return;
    const known = new Set(cols.map((c) => c.field).filter(Boolean));
    // #523: a filter clause has to name a column the condition row's Select can OFFER, which is the
    // filterable ones. Restoring one on a filterable:false column (a stateKey snapshot written
    // before the column was locked down, or an initialState built by hand) used to filter the grid
    // from a row whose Select showed only its placeholder. `sort` keeps the wider `known` set.
    const knownFilterable = new Set(cols.filter((c) => c.field && c.filterable !== false).map((c) => c.field));
    // #593: carry each clause's own `logic` through the restore. This rebuilds the clause field by
    // field rather than spreading it, so a connective would otherwise be silently dropped on reload -
    // the grid would come back as all-AND and the user's mixed condition would quietly change meaning.
    // #596: the snapshot's OWN filterLogic is the fallback here, not the grid's current one - the
    // connectives being repaired belong to the condition as it was saved.
    if (Array.isArray(s.filters)) setFilters(dtRehydrate(dtDropClauses(s.filters.filter(Boolean), (f) => knownFilterable.has(f.field), s.filterLogic === "or" ? "or" : "and")));
    if ((s.filterLogic === "or" || s.filterLogic === "and") && !filterLogicControlled) setFilterLogicInternal(s.filterLogic); // #303: default "and" when absent (back-compat); skip when controlled (parent owns it)
    if ("sort" in s) setSort(s.sort && known.has(s.sort.field) ? { field: s.sort.field, dir: s.sort.dir === "desc" ? "desc" : "asc" } : null);
    if (typeof s.quickFilter === "string" && quickFilter === undefined) setInternalQuick(s.quickFilter);
    if (typeof s.page === "number" && !pageControlled) setInternalPage(Math.max(0, Math.floor(s.page)));
    if (typeof s.pageSize === "number" && !pageSizeControlled) setInternalRpp(s.pageSize > 0 ? s.pageSize : 10);
    if (Array.isArray(s.columnOrder)) {
      // #284: new columns (in `columns` but not the saved order) land at their code-defined position,
      // not appended at the end.
      setOrder(mergeColOrder(s.columnOrder, cols.map((c) => c.field).filter(Boolean)));
    }
    if (s.columnWidths && typeof s.columnWidths === "object") setWidths(Object.fromEntries(Object.entries(s.columnWidths).filter(([f, w]) => known.has(f) && typeof w === "number")));
    if (s.columnVisibility && typeof s.columnVisibility === "object") setHidden(new Set(Object.keys(s.columnVisibility).filter((f) => known.has(f) && s.columnVisibility[f] === false)));
    if (s.columnPinning && typeof s.columnPinning === "object") {
      const l = [], r = [];
      for (const [f, side] of Object.entries(s.columnPinning)) { if (!known.has(f)) continue; if (side === "left") l.push(f); else if (side === "right") r.push(f); }
      setPins({ left: l, right: r });
    }
    if (s.density === "compact" || s.density === "standard" || s.density === "comfortable") setDensity(s.density);
    // #292: restore filter panel + field sizes, viewport-re-clamped so a persisted size can't strand off-screen.
    if (s.filterFieldWidths && typeof s.filterFieldWidths === "object") {
      const fw = {};
      for (const k of ["col", "op", "val", "logic"]) if (typeof s.filterFieldWidths[k] === "number") fw[k] = s.filterFieldWidths[k];
      if (Object.keys(fw).length) setFWidths(fw);
    }
    if (s.filterPanelSize && typeof s.filterPanelSize === "object") {
      const w = typeof s.filterPanelSize.w === "number" ? clampNum(s.filterPanelSize.w, 220, fMaxW()) : undefined;
      const h = typeof s.filterPanelSize.h === "number" ? clampNum(s.filterPanelSize.h, 120, fMaxH()) : undefined;
      if (w != null || h != null) setFPanelSize({ ...(w != null ? { w } : {}), ...(h != null ? { h } : {}) });
    }
    // #304: restore other popover sizes, viewport-re-clamped; only well-formed {w,h} entries survive.
    if (s.popoverSizes && typeof s.popoverSizes === "object") {
      const next = {};
      for (const [id, sz] of Object.entries(s.popoverSizes)) {
        if (!sz || typeof sz !== "object" || typeof sz.w !== "number" || typeof sz.h !== "number") continue;
        next[id] = { w: clampNum(sz.w, popMinW(id), fMaxW()), h: clampNum(sz.h, 120, fMaxH()) };
        if (typeof sz.left === "number") next[id].left = clampNum(sz.left, 8, fMaxW()); // #316: restore the left-grip shift
      }
      if (Object.keys(next).length) setPopSizes(next);
    }
    // #339: restore runtime combined columns — drop unknown target/source fields and NORMALIZE the target to
    // index 0 (so combineValueGetter/render + effectiveHidden's fields.slice(1) all agree); keep entries with
    // ≥1 real source. Source hiding + stack wrapping are DERIVED (effectiveHidden/effectiveWrapped), so nothing
    // needs re-hiding here — a hand-authored initialState with only `columnCombine` hides its sources on its own.
    if (s.columnCombine && typeof s.columnCombine === "object") {
      const uc = {};
      for (const [f, cfg] of Object.entries(s.columnCombine)) {
        if (!known.has(f) || !cfg || !Array.isArray(cfg.fields)) continue;
        const rest = cfg.fields.filter((x) => known.has(x) && x !== f);
        if (rest.length) uc[f] = { fields: [f, ...rest], layout: cfg.layout === "stack" ? "stack" : "inline", separator: typeof cfg.separator === "string" ? cfg.separator : " · ", labels: !!cfg.labels };
      }
      if (Object.keys(uc).length) setUserCombine(uc);
    }
    if (typeof s.batchNameWidth === "number") setBatchNameW(clampNum(s.batchNameWidth, 88, 260)); // #341
    // #393: restore grouping fields (known only) + collapsed groups (skip collapsed when host-controlled).
    if (Array.isArray(s.grouping)) setGroupBy(s.grouping.filter((f) => known.has(f)));
    if (Array.isArray(s.collapsedGroups) && !collapsedControlled) setInternalCollapsed(new Set(s.collapsedGroups.filter((k) => typeof k === "string")));
    // #542: clamped to the same floor the drag enforces, and sanity-capped - a hand-authored
    // initialState or a corrupted snapshot must not be able to make one row taller than the grid.
    // #563: an explicit null - or a key that is present and undefined - CLEARS. That is the only
    // way back to the density preset and to the `height` prop, and 1.54.0 assigned only on a number,
    // so re-applying a cleared snapshot left the dragged value standing: a host's "Reset layout"
    // control was a no-op for these two fields, and `dragRowH`/`gridH` could never return to null.
    // Any OTHER non-numeric value is still ignored rather than read as a reset, so a corrupt
    // preference cannot wipe a deliberate height.
    if (s.rowHeight === null || ("rowHeight" in s && s.rowHeight === undefined)) setDragRowH(null);
    else if (typeof s.rowHeight === "number") setDragRowH(clampNum(s.rowHeight, ROW_H_MIN, ROW_H_MAX));
    if (s.height === null || ("height" in s && s.height === undefined)) { storedHRef.current = null; setGridH(null); }
    else if (typeof s.height === "number") {
      // The ABSOLUTE bound here, not the ceiling: this runs in a mount effect and the ceiling may be
      // viewport-relative. The render clamp applies that.
      const v = clampNum(s.height, H_MIN, H_SANITY);
      // #564: applied only when the prop is ON. A grid with heightResize off used to adopt a height
      // from its saved state anyway, so turning the feature off did not turn it off: a stale
      // preference silently overrode the developer's `height`, with no grip left to change it and
      // nothing in the code to explain it. `rowHeights` already had exactly this shape of gate, via
      // persistRowHeights - `height` was the field without one. The value is kept either way.
      if (heightResize) { storedHRef.current = null; setGridH(v); }
      else storedHRef.current = v;
    }
    if (s.rowHeights && typeof s.rowHeights === "object") {
      setRowHeights(Object.fromEntries(Object.entries(s.rowHeights)
        .filter(([, h]) => typeof h === "number")
        .map(([k, h]) => [k, clampNum(h, 32, 2000)])));
    }
  };
  const stateReadyRef = React.useRef(false);
  const stateRestoredRef = React.useRef(false); // #298: restore applied at most once (survives a Strict Mode remount)
  const onStateChangeRef = React.useRef(onStateChange);
  onStateChangeRef.current = onStateChange;
  // The store write itself, factored out so the unmount flush (#571) runs the same code the persist
  // effect does rather than a second copy of it. Declared BEFORE the effect on purpose: `const`
  // arrows are not hoisted, and relying on "the effect body runs after render, so it is assigned by
  // then" is the same trap that put `resizing` in a TDZ above.
  // The last snapshot actually written, as JSON. Adding `resizing` to the gate (#570) made the flag's
  // true -> false toggle a dependency change in its own right, so a bare CLICK on a column resizer -
  // and the two clicks that precede a double-click auto-fit - re-ran this effect and emitted a
  // snapshot identical to the previous one: three writes where there had been one. Deduping is the
  // honest fix rather than unpicking the gate, and it serves the same host #570 was filed for, the one
  // posting every onStateChange to a server. It also makes the prop's own wording ("whenever the view
  // state changes") true, where before it fired when nothing had changed.
  const lastWrittenRef = React.useRef(null);
  const writeStore = () => {
    if (!stateReadyRef.current) return;
    if (!stateKey && !onStateChange) return;
    const state = serializeState();
    const json = JSON.stringify(state);
    if (json === lastWrittenRef.current) { kbPendingRef.current = false; return; }
    lastWrittenRef.current = json;
    kbPendingRef.current = false;
    onStateChangeRef.current?.(state);
    if (stateKey) { try { window.localStorage.setItem(stateKey, json); } catch { /* storage unavailable/full */ } }
  };
  flushStoreRef.current = writeStore;
  // Persist effect — declared BEFORE the restore effect so on MOUNT it runs first (ready=false → skips),
  // then restore applies the saved state, then this re-runs once with the restored state. Prevents the
  // default state from being written over the saved one on mount.
  React.useEffect(() => {
    if (!stateReadyRef.current) return undefined;
    if (!stateKey && !onStateChange) return undefined;
    // #559: a drag is ONE gesture, not dozens of commits. `gridH` (and #542's `dragRowH`) change on
    // every pointermove to drive the live render, and both are deps here, so a 200px drag used to
    // emit a full serializeState + JSON.stringify + localStorage.setItem + onStateChange per move -
    // measured at 5 moves -> 5 calls. The issue asked for the store to be written "once on pointerup
    // (the rule your own onRowResize doc states)", and the code claimed it did that while doing the
    // opposite. Gating on the live-drag flags is what makes the claim true, for the row height as
    // well as the new grid height: the flag clearing on pointerup re-runs this effect exactly once,
    // with the settled value.
    // #570 adds `resizing` - the column drag - to the three 1.55.0 shipped with.
    if (hResizing || rowResizing != null || resizing || kbResizing) return undefined;
    writeStore();
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, filterLogic, sort, quick, pageVal, sizeVal, paginated, order, widths, hidden, pins, density, fWidths, fPanelSize, popSizes, userCombine, batchNameW, stateKey, groupBy, collapsedKey, dragRowH, rowHeights, persistRowHeights, gridH, hResizing, rowResizing, resizing, kbResizing]); // #620: `paginated` - see the server-query effect
  // Reads localStorage[stateKey] (else initialState) and applies it. Cheap to call more than once —
  // applyState is idempotent for a given snapshot — but callers gate it (see the two effects below).
  const restoreState = () => {
    let saved = null;
    if (stateKey) { try { const raw = window.localStorage.getItem(stateKey); if (raw) saved = JSON.parse(raw); } catch { /* ignore corrupt/unreadable */ } }
    if (!saved && initialState) saved = initialState;
    if (saved) applyState(saved);
    stateRestoredRef.current = true;
  };
  // Restore effect — mount only. Applies the saved/initial state, but ONLY once `columns` exist, so
  // applyState can resolve saved fields against a real column set. The cleanup resets stateReadyRef so a
  // React Strict Mode double-mount (setup → cleanup → setup) — or a real remount — re-gates the persist
  // effect: without it, setup B saw stateReadyRef still `true` while the restored setState from setup A
  // hadn't committed yet, so it serialized the DEFAULT state and wrote it over the saved snapshot (#298).
  React.useEffect(() => {
    if (columns.length) { restoreState(); stateReadyRef.current = true; }
    return () => { stateReadyRef.current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // #298 (async columns): if `columns` was empty at mount (a column catalogue that loads later), the
  // mount restore above was skipped — otherwise applyState would filter every saved field against an
  // empty set and drop it, and the first settle would then persist that emptied state (a permanent
  // clobber). Restore once columns first arrive. `stateRestoredRef` keeps this at-most-once, so a later
  // columns change can't re-apply the stale saved snapshot over the user's live edits.
  React.useEffect(() => {
    if (stateRestoredRef.current || !columns.length) return;
    restoreState();
    stateReadyRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columns.length]);
  // Collapse the toolbar to icon-only when the grid is too narrow for full labels.
  const rootRef = React.useRef(null);
  const [compact, setCompact] = React.useState(false);
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const measure = () => setCompact((el.clientWidth || 0) < 720);
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(el);
    else if (typeof window !== "undefined") window.addEventListener("resize", measure);
    return () => {
      if (ro) ro.disconnect();
      else if (typeof window !== "undefined") window.removeEventListener("resize", measure);
    };
  }, []);
  // Row virtualization scroll state.
  const scrollRef = React.useRef(null);
  const filterPanelRef = React.useRef(null);   // #289: filter panel root, for measuring field widths
  const measureCanvas = React.useRef(null);     // #289: reused canvas for text measurement
  const [scrollTop, setScrollTop] = React.useState(0);
  const [viewportH, setViewportH] = React.useState(0);

  // #265: one shared overflow Tooltip for the whole grid — reveals a truncated cell/header's full
  // value through the twico Tooltip instead of the native `title`. Pointer/focus delegation on the
  // scroll container catches any element carrying `data-ovtext` (set only on plain-text cells +
  // headers) and shows the tip only when it's actually clipped (`scrollWidth > clientWidth`). One
  // instance, measured lazily on hover — no Tooltip per cell.
  const [ovTip, setOvTip] = React.useState(null); // { anchor: Element, text: string } | null
  const ovTimer = React.useRef(null);
  const hideOverflowTip = () => { clearTimeout(ovTimer.current); setOvTip((t) => (t ? null : t)); };
  const onOverflowOver = (e) => {
    const el = e.target.closest?.("[data-ovtext]");
    if (!el) return;
    if (ovTip && ovTip.anchor === el) return;               // already tracking this element
    clearTimeout(ovTimer.current);
    if (el.scrollWidth > el.clientWidth + 1) {              // only when actually truncated
      const text = el.getAttribute("data-ovtext");
      ovTimer.current = setTimeout(() => setOvTip({ anchor: el, text }), 120);
    } else if (ovTip) setOvTip(null);
  };
  const onOverflowOut = (e) => {
    const el = e.target.closest?.("[data-ovtext]");
    if (el && !el.contains(e.relatedTarget)) hideOverflowTip();
  };
  const onOverflowFocus = (e) => {
    const el = e.target.closest?.("[data-ovtext]");
    if (el && el.scrollWidth > el.clientWidth + 1) setOvTip({ anchor: el, text: el.getAttribute("data-ovtext") });
    else hideOverflowTip();
  };
  React.useEffect(() => () => clearTimeout(ovTimer.current), []);
  React.useEffect(() => {
    if (!ovTip) return undefined;
    const onKey = (e) => { if (e.key === "Escape") setOvTip(null); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [ovTip]);
  const [pivotOn, setPivotOn] = React.useState(pivotMode);
  // Runtime, user-editable aggregation config: { [field]: "sum"|"avg"|"min"|"max"|"count" }
  const [aggConfig, setAggConfig] = React.useState(() => {
    const m = {}; (columns || []).forEach((c) => { if (typeof c.aggregation === "string") m[c.field] = c.aggregation; });
    return m;
  });
  // Effective aggregation for a column: user config wins, else a function preset on the column.
  const aggOf = (c) => aggConfig[c.field] || (typeof c.aggregation === "function" ? c.aggregation : null);
  // Runtime, user-editable pivot model.
  const [pivotConfig, setPivotConfig] = React.useState(() => ({
    rows: (pivot && pivot.rows) || [], columns: (pivot && pivot.columns) || [],
    values: (pivot && pivot.values) || [],
  }));
  const pivotActive = pivotOn && pivotConfig.rows.length > 0 && pivotConfig.values.length > 0;

  // Keep custom order in sync if the columns prop changes: drop removed columns and insert added ones at
  // their code-defined position (#284), preserving the user's saved/dragged order for the rest.
  React.useEffect(() => {
    setOrder((prev) => mergeColOrder(prev, columns.map((c) => c.field).filter(Boolean)));
  }, [columns]);

  // Live-sync the props that seed internal toolbar state: changing the prop re-applies it
  // (the user can still adjust each one from the toolbar between prop changes). The density and
  // pageSize syncs act only on an ACTUAL prop-value change, never on mount: each state already
  // initializes to its prop, so a mount run would be a redundant reset — and would overwrite a
  // restored view state (#259, whose restore runs on the same mount). #298: comparing the previous
  // prop VALUE (not a boolean "have I run" flag) is what makes this React-Strict-Mode-safe — the
  // dev double-mount (setup → cleanup → setup) re-runs the effect with an unchanged value, and a
  // boolean flag would misread setup B as a prop change and clobber the restore. (See rowGrouping below.)
  const densityPropRef = React.useRef(densityProp);
  React.useEffect(() => {
    if (densityPropRef.current === densityProp) return;
    densityPropRef.current = densityProp;
    setDensity(densityProp);
  }, [densityProp]);
  React.useEffect(() => { setAggOn(showAggregation); }, [showAggregation]);
  // #45: re-apply `pageSize` when the prop changes (mirrors the density sync) so an uncontrolled
  // table honors a new page size and resets to the first page. Skipped when pageSize is controlled
  // (the parent drives it via onPageSizeChange), and on mount / a Strict Mode remount (#298).
  const pageSizePropRef = React.useRef(pageSize);
  React.useEffect(() => {
    if (pageSizePropRef.current === pageSize) return;
    pageSizePropRef.current = pageSize;
    if (pageSizeControlled) return;
    setInternalRpp(pageSize > 0 ? pageSize : 10);
    setInternalPage(0);
  }, [pageSize]);
  // Keyed on content (not array identity) so inline `rowGrouping={[…]}` literals don't reset the user's grouping.
  const rowGroupingKey = (rowGrouping || []).join("\u0000");
  const rowGroupingKeyRef = React.useRef(rowGroupingKey);
  React.useEffect(() => {
    if (rowGroupingKeyRef.current === rowGroupingKey) return;
    rowGroupingKeyRef.current = rowGroupingKey;
    setGroupBy(rowGrouping || []);
  }, [rowGroupingKey]);

  // #229: column sizing. `width` is a px number (default 160 / 120 actions) or "auto".
  // "auto" estimates the header's intrinsic width (chrome + label) so a short column
  // (e.g. an ordinal) fits its header without truncating and without the wasteful 160px
  // default; `minWidth`/`maxWidth` clamp the result (and a user resize). Double-click the
  // resize grip for a pixel-exact content fit (autoFitColumn).
  const AUTO_CHROME = 74; // th padding (24) + sort icon (14) + menu btn (24) + gaps, reserved even when hidden
  const autoWidth = (c) => {
    const label = colLabel(c);
    return AUTO_CHROME + Math.ceil(label.length * 8); // ~8px/char (semibold text-sm), slight over-estimate so labels never clip
  };
  const clampWidth = (w, c) => {
    let x = w;
    if (typeof c.maxWidth === "number") x = Math.min(x, c.maxWidth);
    if (typeof c.minWidth === "number") x = Math.max(x, c.minWidth); // min wins over max, matching CSS
    return Math.max(40, x);
  };
  const intrinsicWidth = (c) => (c.width === "auto" ? autoWidth(c) : (typeof c.width === "number" ? c.width : 160));
  const widthOf = (c) => clampWidth(widths[c.field] ?? intrinsicWidth(c), c);

  const [colMenu, setColMenu] = React.useState(null);
  const [menuPos, openMenu, closeMenu] = useFloating();
  const [panel, setPanel] = React.useState(null);
  const [panelPos, openPanel, closePanel] = useFloating();
  // #339: the combine-editor panel's target column + draft ({ selected source fields, layout, labels }).
  const [combineTarget, setCombineTarget] = React.useState(null);
  const [combineDraft, setCombineDraft] = React.useState(null);
  const combinePanelRef = React.useRef(null);
  // Move focus into the editor on open (else it falls to <body> when the ⋮ menu closes); closeCombineEditor
  // returns focus to the ⋮ trigger via restoreTriggerFocus.
  React.useEffect(() => {
    if (panel === "combine" && combinePanelRef.current) {
      const el = combinePanelRef.current.querySelector('[role="switch"], button, [tabindex]');
      (el || combinePanelRef.current).focus?.();
    }
  }, [panel]);
  const [rowMenu, setRowMenu] = React.useState(null);
  const [rowMenuPos, openRowMenu, closeRowMenu] = useFloating();
  const [exportOpen, setExportOpen] = React.useState(false);
  const [exportPos, openExport, closeExport] = useFloating();
  // ARIA menu focus management: remember the trigger so focus returns to it on close.
  const menuTriggerRef = React.useRef(null);
  const colMenuRef = React.useRef(null);
  const rowMenuRef = React.useRef(null);
  const exportMenuRef = React.useRef(null);
  // #327: refs to refocus the built-in search inputs after their clear ✕ empties them — the button
  // unmounts (rendered only while non-empty), which would otherwise drop keyboard focus to <body>.
  const quickSearchRef = React.useRef(null);
  const colSearchRef = React.useRef(null);
  // Move focus to the first item when a menu opens; restore to the trigger when it closes.
  function focusFirstItem(container) {
    if (!container) return;
    const first = container.querySelector('[role="menuitem"]:not([disabled])');
    if (first) first.focus();
  }
  function restoreTriggerFocus() {
    const t = menuTriggerRef.current; menuTriggerRef.current = null;
    if (t && document.contains(t)) t.focus();
  }
  // Roving ArrowUp/Down + Home/End inside an open menu; Tab/Escape close-and-restore is handled by the
  // shared outside-click/Escape effects plus onKeyDown below.
  function onMenuKeyDown(e, closeFn) {
    const container = e.currentTarget;
    const items = Array.from(container.querySelectorAll('[role="menuitem"]:not([disabled])'));
    if (!items.length) return;
    const idx = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); items[(idx + 1 + items.length) % items.length].focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); items[(idx - 1 + items.length) % items.length].focus(); }
    else if (e.key === "Home") { e.preventDefault(); items[0].focus(); }
    else if (e.key === "End") { e.preventDefault(); items[items.length - 1].focus(); }
    else if (e.key === "Tab") { e.preventDefault(); closeFn(); restoreTriggerFocus(); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeFn(); restoreTriggerFocus(); }
  }
  // After each menu opens (its container mounts), pull focus to the first item.
  React.useEffect(() => { if (colMenu) focusFirstItem(colMenuRef.current); }, [colMenu]);
  React.useEffect(() => { if (rowMenu) focusFirstItem(rowMenuRef.current); }, [rowMenu]);
  React.useEffect(() => { if (exportOpen) focusFirstItem(exportMenuRef.current); }, [exportOpen]);

  React.useEffect(() => {
    if (!colMenu && !panel && !rowMenu) return;
    const closeAll = () => { setColMenu(null); closeMenu(); setPanel(null); closePanel(); setRowMenu(null); closeRowMenu(); };
    const onDown = (e) => { if (!e.target.closest(".twc-dt__pop") && !e.target.closest(".twc-pop") && !e.target.closest(".twc-dt__menu-btn") && !e.target.closest(".twc-dt__tbtn") && !e.target.closest(".twc-dt__act")) closeAll(); };
    const onKey = (e) => { if (e.key === "Escape") closeAll(); };
    document.addEventListener("mousedown", onDown); document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [colMenu, panel, rowMenu]);

  // Dedicated outside-click for the export menu so it closes on ANY click outside it
  // (including other toolbar buttons like Filters).
  React.useEffect(() => {
    if (!exportOpen) return;
    const close = () => { setExportOpen(false); closeExport(); };
    const onDown = (e) => { if (!e.target.closest(".twc-dt__pop") && !e.target.closest(".twc-dt__export")) close(); };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("mousedown", onDown); document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [exportOpen]);

  const colByField = React.useMemo(() => Object.fromEntries(cols.map((c) => [c.field, c])), [cols]);
  // #367: the plain-text label for a field key — the column's colLabel, or the field itself when unknown.
  const fieldLabel = (f) => colLabel(colByField[f] || { field: f });
  // #339: a runtime combine's source columns are hidden and (for stack layout) its target wraps — both DERIVED
  // from userCombine, never stored in the hidden/wrapped sets. This auto-reference-counts (a source shared by
  // two combines stays hidden until both are removed), never touches a column's manual hide/wrap, and needs no
  // re-hide on restore. `effectiveHidden`/`effectiveWrapped` drive grid rendering; the manual sets stay the
  // user's own toggles.
  const combineSources = React.useMemo(() => {
    const s = new Set();
    for (const cfg of Object.values(userCombine)) (cfg && cfg.fields ? cfg.fields : []).slice(1).forEach((f) => s.add(f));
    return s;
  }, [userCombine]);
  const stackCombineTargets = React.useMemo(
    () => new Set(cols.filter((c) => { const cfg = combineCfg(userCombine[c.field] || c.combine); return cfg && cfg.layout === "stack"; }).map((c) => c.field)),
    [cols, userCombine],
  );
  const effectiveHidden = React.useMemo(() => (combineSources.size ? new Set([...hidden, ...combineSources]) : hidden), [hidden, combineSources]);
  const effectiveWrapped = React.useMemo(() => (stackCombineTargets.size ? new Set([...wrapped, ...stackCombineTargets]) : wrapped), [wrapped, stackCombineTargets]);
  // #429: memoized — a plain `.filter()` returned a fresh array every render, which re-memoized `ordered` and
  // thus handed `cellColIndex` (and every consumer of it — the active-cell reveal + jump effects) a new identity
  // each render. Stable inputs (`cols`, `effectiveHidden` are both memoized) keep it stable across unrelated renders.
  const visibleCols = React.useMemo(() => cols.filter((c) => !effectiveHidden.has(c.field)), [cols, effectiveHidden]);
  // #191: data-column field ids exposed to server mode for column projection. Exclude
  // synthetic/actions columns (e.g. the auto-added __pinactions__ gutter — it has a real
  // string field but no projectable data). Key the memo on CONTENT (a JSON string), not on
  // `cols` identity: an inline `columns={[...]}` prop gets a fresh identity on every parent
  // re-render, which would otherwise churn these arrays and spuriously re-fire onServerChange
  // (a regression) and onColumnVisibilityChange even when visibility never changed.
  const colFieldsKey = JSON.stringify(
    cols.filter((c) => typeof c.field === "string" && c.type !== "actions").map((c) => c.field),
  );
  const colFields = React.useMemo(() => JSON.parse(colFieldsKey), [colFieldsKey]);
  // Content key of the hidden set (sorted, strings only) so visibleColumns/hiddenColumns stay
  // identity-stable across a no-op `setHidden(new Set())` — e.g. clicking "Show all"/"Hide all"
  // when nothing actually changed — which would otherwise churn a fresh Set identity and
  // spuriously re-fire onServerChange / onColumnVisibilityChange.
  const hiddenKey = JSON.stringify([...hidden].filter((f) => typeof f === "string").sort());
  const visibleColumns = React.useMemo(() => {
    const h = new Set(JSON.parse(hiddenKey));
    return colFields.filter((f) => !h.has(f));
  }, [colFields, hiddenKey]);
  const hiddenColumns = React.useMemo(() => {
    const h = new Set(JSON.parse(hiddenKey));
    return colFields.filter((f) => h.has(f));
  }, [colFields, hiddenKey]);
  const ordered = React.useMemo(() => {
    const orderIdx = (f) => { const i = order.indexOf(f); return i === -1 ? 9999 : i; };
    const L = pins.left.map((f) => colByField[f]).filter((c) => c && !effectiveHidden.has(c.field));
    const R = pins.right.map((f) => colByField[f]).filter((c) => c && !effectiveHidden.has(c.field));
    const mid = visibleCols
      .filter((c) => !pins.left.includes(c.field) && !pins.right.includes(c.field))
      .sort((a, b) => orderIdx(a.field) - orderIdx(b.field));
    return [...L, ...mid, ...R];
  }, [pins, effectiveHidden, visibleCols, colByField, order]);

  // Leading sticky-left columns: the selection checkbox (44px) and the optional row-number column,
  // in that order. Pinned-left data columns start after both.
  const NUM_W = 56;
  // #261: the selection checkbox column also hosts the drag-reorder grip when `rowReorder` is on (both
  // land in this one leading cell). Widen it so grip + gap + checkbox fit — otherwise the cell's
  // `overflow: hidden` clips the checkbox. Keyed on the static `rowReorder` prop (not `canReorderRows`)
  // so the width — and every pinned-column offset derived from it — stays stable while sorting/grouping.
  const CHK_W = checkboxSelection ? (rowReorder ? 68 : 44) : 0;
  // #350: the optional leading expand/collapse column sits leftmost (before the checkbox). Its width folds
  // into numLeft/leadW so every downstream offset (checkbox x, rownum x, pinned-column offsets, min-width)
  // shifts automatically — the only hardcoded `insetInlineStart: 0` that must become `EXP_W` is the checkbox.
  const hasRowDetail = typeof renderRowDetail === "function";
  const hasRowTree = typeof getRowCanExpand === "function"; // #359
  const hasExpandCol = hasRowDetail || hasRowTree;   // #359: the leading chevron column serves both
  // #359: only a server row-tree needs the host to refetch children on expand — gate the query fold on it so a
  // renderRowDetail-only (#350) server grid keeps its v1.34 behaviour (no onServerChange re-fire on panel toggle).
  const treeExpandedKey = hasRowTree ? expandedKey : "";
  const EXP_W = hasExpandCol ? 44 : 0;
  const numLeft = EXP_W + CHK_W;                     // x of the row-number column (after expand + checkbox)
  const leadW = numLeft + (showRowNum ? NUM_W : 0);  // x where pinned-left data columns begin
  // #302: the sticky LAYOUT must be derived from the *visible* pinned columns, not the raw `pins`
  // arrays — a pinned-then-hidden column has no rendered cell but still lives in `pins`, so counting
  // it here reserved a phantom sticky slot (a "ghost" pinned column the body showed through) and put
  // the edge shadow on the wrong column. `pins` stays the raw persisted state (so un-hiding restores
  // the pin); only offset/edge/lead-gutter derivations skip hidden fields.
  const visLeft = React.useMemo(() => pins.left.filter((f) => colByField[f] && !effectiveHidden.has(f)), [pins.left, colByField, effectiveHidden]);
  const visRight = React.useMemo(() => pins.right.filter((f) => colByField[f] && !effectiveHidden.has(f)), [pins.right, colByField, effectiveHidden]);
  const stickyOf = (field) => {
    if (visLeft.includes(field)) {
      let off = leadW;
      for (const f of visLeft) { if (f === field) break; off += widthOf(colByField[f] || {}); }
      const isEdge = visLeft[visLeft.length - 1] === field;
      return { style: { insetInlineStart: off }, pin: "left", edge: isEdge ? "left" : undefined };
    }
    if (visRight.includes(field)) {
      let off = 0; const rev = [...visRight].reverse();
      for (const f of rev) { if (f === field) break; off += widthOf(colByField[f] || {}); }
      const isEdge = visRight[0] === field;
      return { style: { insetInlineEnd: off }, pin: "right", edge: isEdge ? "right" : undefined };
    }
    return {};
  };

  const processed = React.useMemo(() => {
    if (serverMode) {
      if (rowOrder) { const idx = new Map(rowOrder.map((k, i) => [k, i])); return [...rows].sort((a, b) => (idx.get(keyOf(a)) ?? 1e9) - (idx.get(keyOf(b)) ?? 1e9)); }
      return rows;   // server already returns the filtered/sorted page
    }
    let out = rows;
    if (quick.trim()) {
      const q = quick.trim().toLowerCase();
      // #215: restrict quick-search to `searchFields` (resolved via colByField so a hidden column
      // can still be searched explicitly); default to every visible column. #213: honour valueGetter.
      const searchCols = searchFields && searchFields.length
        ? searchFields.map((f) => colByField[f] || { field: f })
        : visibleCols;
      out = out.filter((r) => searchCols.some((c) => String(getColVal(c, r) ?? "").toLowerCase().includes(q)));
    }
    // #303: AND (default) narrows clause-by-clause; OR keeps a row that matches ANY clause. Resolve
    // each clause's column once; skip unknown fields. With no clauses, neither branch narrows.
    // #523: skip unknown fields AND fields whose column is not filterable, so a clause that
    // survived in state (or arrived via a controlled `filters` prop) cannot narrow the grid
    // invisibly - the Filters panel would not be able to show which column it names.
    // #596: drop THEN repair, so a dropped clause cannot change the meaning of the ones that remain.
    const activeF = dtDropClauses(filters, (f) => { const c = colByField[f.field]; return !!c && c.filterable !== false && !dtInert(f); }, filterLogic);
    // #593/#598: the SAME tree evaluator runDatatableQuery uses, so the client engine and the
    // standalone helper cannot drift (there is a parity test for exactly that).
    const pred = dtMakePredicate(activeF, filterLogic, (field) => colByField[field], (col, field, r) => getColVal(col, r));
    if (pred) out = out.filter(pred);
    if (sort) {
      const col = colByField[sort.field];
      out = [...out].sort(makeRowComparator(col, sort.dir, (r) => getColVal(col, r))); // #604
    }
    if (rowOrder && !sort) {
      const idx = new Map(rowOrder.map((k, i) => [k, i]));
      out = [...out].sort((a, b) => (idx.get(keyOf(a)) ?? 1e9) - (idx.get(keyOf(b)) ?? 1e9));
    }
    return out;
  }, [rows, quick, filters, filterLogic, sort, visibleCols, colByField, serverMode, rowOrder, searchFields]);

  const serverTotal = rowCount == null ? processed.length : rowCount;
  const totalRows = serverMode ? serverTotal : processed.length;
  // #621: in server mode WITHOUT `rowCount` the grid does not know the total - `serverTotal` falls back
  // to the rows it was handed, i.e. the current page. That fallback is right for the footer and the
  // pager (there is nothing better to show), but it cannot be `aria-rowcount`: the row index below is
  // now global, so on page 3 the indices would run 32-41 against a count of 11, and the spec requires
  // the index to be <= the count. `-1` is ARIA's own sentinel for "total unknown; do not count".
  //   `paginated &&` is the third term, and it is not belt-and-braces: with `pageSize={0}` server mode
  // means the host was asked for EVERY row (#620's contract, which `runDatatableQuery` honours by
  // returning the set unsliced), so `processed.length` IS the total and the index offset is 0 - the
  // overflow this sentinel exists to prevent cannot arise. Without the term the first version of #621
  // regressed that case from a correct `41` to `-1`, withholding a total it had: an adversarial review
  // caught it, and the invariant test that would have failed (`max(index) <= count` -> `41 <= -1`) had
  // no case for it because every "no pagination" fixture passed a `rowCount`.
  const rowTotalUnknown = serverMode && rowCount == null && paginated;
  const totalPages = paginated ? Math.max(1, Math.ceil(totalRows / sizeVal)) : 1;
  // #460: memoized. As a bare slice this was a new array identity on every render, which rippled
  // through leafRows -> keyIndex -> the effects keyed on them (see the reveal effect below).
  const paged = React.useMemo(
    () => (!paginated || serverMode ? processed : processed.slice(pageVal * sizeVal, pageVal * sizeVal + sizeVal)),
    [processed, paginated, serverMode, pageVal, sizeVal]
  );
  // #620 follow-up: `paginated &&`, mirroring the guard CardGrid grew in #613. With pagination off
  // `totalPages` is the constant 1, so ANY page the host passes (or a snapshot restores) is "past the
  // end" and this fired an unasked-for `onPageChange(0)` on mount - rewriting a URL-persisted page for
  // a grid that has no pages to clamp to. There is nothing to clamp when every row is on the one page.
  React.useEffect(() => { if (paginated && pageVal > totalPages - 1) commitPage(0); }, [totalPages, paginated]);

  // #359: client-mode lazy row-tree — when `getSubRows` is provided (and not serverMode), flatten each
  // expanded parent's children in AFTER it as first-class rows (same columns). Runs after pagination so
  // children don't consume the parent's page budget (a collapsed parent counts as one row). Children need
  // stable unique keys (via `rowKey`/`id`). In server mode the host returns children inline instead.
  const treeRows = React.useMemo(() => {
    if (serverMode || typeof getSubRows !== "function") return null;
    const out = [];
    const seen = new Set(); // #359 review: guard a cyclic/duplicate-key getSubRows from recursing forever
    const walk = (r, d) => {
      const key = keyOf(r);
      if (seen.has(key)) return;
      seen.add(key);
      out.push({ row: r, depth: d });
      if (expandedSet.has(key)) for (const c of (getSubRows(r) || [])) walk(c, d + 1);
    };
    for (const r of paged) walk(r, 0);
    return out;
  }, [serverMode, getSubRows, paged, expandedSet, keyOf]);
  const depthByKey = React.useMemo(() => {
    const m = new Map();
    if (treeRows) for (const t of treeRows) m.set(keyOf(t.row), t.depth);
    return m;
  }, [treeRows, keyOf]);
  // #359 review: a GLOBAL 0-based sequence over all processed rows (parents + expanded children), so client
  // row numbers + aria-rowindex stay unique/continuous across pages (the per-page leaf index duplicates them).
  const treeSeqByKey = React.useMemo(() => {
    if (!treeRows) return null;
    const m = new Map(); const seen = new Set(); let n = 0;
    const walk = (r) => { const key = keyOf(r); if (seen.has(key)) return; seen.add(key); m.set(key, n++); if (expandedSet.has(key)) for (const c of (getSubRows(r) || [])) walk(c); };
    for (const r of processed) walk(r);
    return m;
  }, [treeRows, processed, expandedSet, getSubRows, keyOf]);

  // ---- Row grouping ----
  // Groups the rendered page by one or more fields into collapsible group rows.
  // (Operates over the current page; disable pagination with pageSize={0} to group all client rows.)
  // #592: the fields the host has EXPLICITLY declared ungroupable. Read from the RAW `columns` and
  // `defaultColumn`, deliberately NOT from the merged `colByField[f].groupable`: the normalizer
  // materializes `groupable: false` onto every number column, so the merged value cannot tell "the
  // host forbade grouping here" from "nobody said, and numbers are not offered in the menu by
  // default". That conflation is why #589 declined this filter - applied to the merged value it
  // would silently un-group a plain `rowGrouping={["year"]}` on a numeric column, and the
  // documented defaultColumn lockdown recipe sets the flag false on EVERY column.
  // The distinction this keeps: an explicit `groupable: false` denies the capability; the number
  // default only withholds the menu item.
  const groupDenied = React.useMemo(() => {
    const has = (o, k) => o != null && Object.prototype.hasOwnProperty.call(o, k);
    const fallback = has(defaultColumn, "groupable") ? defaultColumn.groupable : undefined;
    const s = new Set();
    for (const c of columns) {
      if (!c || !c.field) continue;
      const declared = has(c, "groupable") ? c.groupable : fallback;
      if (declared === false) s.add(c.field);
    }
    return s;
  }, [columns, defaultColumn]);
  // #592: a grouping restored from a saved layout (or handed in by `rowGrouping`) must not be able to
  // put the grid in a state its own controls cannot reach. A denied column is absent from the column
  // menu, so there is no "Group by" item to toggle off and no chip in the group bar - meanwhile the
  // grid groups by a field the host said must not be grouped AND, because grouping and windowing are
  // mutually exclusive, `virtualized` is silently ignored for that one user.
  // #596: a stable fingerprint of which fields are filterable, for the server-query effect's deps.
  const filterableSig = React.useMemo(
    () => cols.filter((c) => c.field && c.filterable !== false).map((c) => c.field).join("\u0000"),
    [cols]
  );
  const activeGroupBy = React.useMemo(
    () => groupBy.filter((f) => colByField[f] && !groupDenied.has(f)),
    [groupBy, colByField, groupDenied]
  );
  if (process.env.NODE_ENV !== "production") {
    const dropped = groupBy.filter((f) => groupDenied.has(f));
    if (dropped.length) {
      warnOnce(
        "Datatable.groupby-denied",
        "Datatable: ignoring a grouping by " + dropped.join(", ") + " because "
        + (dropped.length > 1 ? "those columns are" : "that column is") + " declared groupable:false. "
        + "It most likely came from a restored `stateKey` snapshot written before the column was "
        + "locked down; it is dropped from the next snapshot this grid persists."
      );
    }
  }
  function subtotalText(rowsIn) {
    const parts = [];
    for (const c of ordered) {
      const agg = aggOf(c);
      if (!agg) continue;
      const v = computeAgg({ ...c, aggregation: agg }, rowsIn);
      if (v == null) continue;
      const disp = c.aggregationFormatter ? c.aggregationFormatter(v) : c.valueFormatter ? c.valueFormatter(v, null) : (typeof v === "number" ? v.toLocaleString() : v);
      parts.push(`${colLabel(c)} ${disp}`);
    }
    return parts;
  }
  function computeAgg(col, data) {
    const agg = col.aggregation; if (!agg) return null;
    const raw = data.map((r) => getColVal(col, r)).filter((v) => v != null && v !== "");
    if (typeof agg === "function") return agg(raw, data);
    if (agg === "count") return raw.length;
    const nums = raw.map(Number).filter((n) => !Number.isNaN(n));
    if (!nums.length) return null;
    if (agg === "sum") return nums.reduce((a, b) => a + b, 0);
    if (agg === "avg") return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 100) / 100;
    if (agg === "min") return Math.min(...nums);
    if (agg === "max") return Math.max(...nums);
    return null;
  }
  const displayItems = React.useMemo(() => {
    if (!activeGroupBy.length) return null;
    const build = (rowsIn, depth, prefix) => {
      if (depth >= activeGroupBy.length) return rowsIn.map((row) => ({ kind: "leaf", row }));
      const field = activeGroupBy[depth];
      const map = new Map();
      for (const r of rowsIn) { const gvv = getColVal(colByField[field], r); const v = gvv == null || gvv === "" ? "—" : gvv; if (!map.has(v)) map.set(v, []); map.get(v).push(r); }
      const items = [];
      for (const [value, rs] of map) {
        const key = `${prefix}/${field}:${value}`;
        const isCollapsed = collapsedSet.has(key);
        items.push({ kind: "group", key, field, value, depth, count: rs.length, rows: rs, collapsed: isCollapsed });
        if (!isCollapsed) items.push(...build(rs, depth + 1, key));
      }
      return items;
    };
    return build(paged, 0, "");
  }, [activeGroupBy, collapsedSet, paged, ordered, aggOn]);
  // #359: client tree flatten. #460: memoized - in group/tree mode the filter+map produced a fresh
  // array every render even though displayItems/treeRows were already memoized.
  const leafRows = React.useMemo(
    () => (displayItems ? displayItems.filter((i) => i.kind === "leaf").map((i) => i.row) : (treeRows ? treeRows.map((t) => t.row) : paged)),
    [displayItems, treeRows, paged]
  );
  // #621: the count has to cover what is actually RENDERED, so it is computed down here, below
  // `leafRows` - the first cut of this fix put it beside `rowTotalUnknown` 140 lines up, where naming
  // `leafRows` is a temporal-dead-zone throw on every render (a `const` dep read during render, the
  // same trap #620's `paginated` hoist hit).
  //   Two things it has to cover. (a) #252 documents a window where the rows outrun the total: in
  // server mode a page change briefly keeps the previous page's rows (a full `sizeVal`) while `pageVal`
  // has already jumped, and the footer carries a `Math.min(..., totalRows)` clamp for exactly that. The
  // row index cannot take the same clamp - clamping would repeat an index, and ARIA requires each to be
  // GREATER than the one before - so the count rises to meet it instead, which is a no-op outside the
  // transient (`offset + leafRows.length <= totalRows` whenever the rows match the page) and corrects
  // itself the moment the fetch lands. (b) the empty-state row below is a real row with
  // `aria-rowindex={2}`, so an empty grid declared `aria-rowcount="1"` next to a row calling itself
  // number 2 - the same index > count violation, in the one case that has no rows at all.
  //   `Number(...)` because `rowCount` is never coerced on the way in, and a host passing the string
  // "40" made this line concatenate to "401".
  const emptyRowShown = displayItems ? displayItems.length === 0 : paged.length === 0;
  // #633: every row kind whose ONE cell spans the whole grid and therefore claims aria-colindex={1}.
  // #626 carried the empty-state row alone; the group row and the detail panel are the same shape and
  // were missed, so adding their index without widening this term would reintroduce #626's own
  // index > count violation in a zero-column grid. Deliberately over-approximate on the last two - a
  // grid that CAN render one is counted as having a column even before it does - because the honest
  // count beside a full-width cell is 1 either way, which is the call #626 already made for the empty
  // row, and because whether `renderRowDetail` returns null for a given row is the host's to decide and
  // is not knowable here. `activeGroupBy`, not `rowGrouping`: the column menu's "Group by this column"
  // reaches grouping without the prop.
  const fullWidthCellShown = emptyRowShown || hasRowDetail || activeGroupBy.length > 0;
  const ariaRowTotal = Math.max(
    Number(totalRows) || 0,
    (paginated ? pageVal * sizeVal : 0) + leafRows.length,
    emptyRowShown ? 1 : 0
  );
  // #622: the body total, as ONE expression that aria-rowcount and the <tfoot> row's aria-rowindex
  // both read. Two copies of the same ternary is exactly how the footer could end up numbered BELOW
  // the row above it: 10 parents each with one child, pageSize={2} page={4}, expandedRowIds={[1,2,3]}
  // and one aggregated column gives leaf indices 13 and 14 while `ariaRowTotal` is 10, so a naive
  // `ariaRowTotal + 2` emits 12.
  //   #622 follow-up: the tree branch is a `Math.max` over the SAME three terms as `ariaRowTotal`, not the bare
  // `treeSeqByKey.size` this started as. The bare size reintroduced #621's own counterexample in the
  // one mode #621 never tested: `treeRows` is non-null for ANY `getSubRows` function, so an empty
  // result set - `rows={[]}`, data not yet arrived outside `loading`, or a quick-filter that matches
  // nothing, which any user can type into the grid's own search box - left `size === 0` and emitted
  // `aria-rowcount="1"` beside the empty-state row calling itself `aria-rowindex={2}`. That is the
  // index > count violation this whole thread is about, and the comment 12 lines up describes it
  // exactly. The `emptyRowShown` term is the one the flat branch already carried; the
  // `offset + leafRows.length` term bounds the grouped-tree path, where the index below stands the
  // global sequence down in favour of the DOM-order counter and `size` alone does not bound it.
  const ariaBodyTotal = treeSeqByKey
    ? Math.max(treeSeqByKey.size, (paginated ? pageVal * sizeVal : 0) + leafRows.length, emptyRowShown ? 1 : 0)
    : ariaRowTotal;
  // #393: controlled/uncontrolled toggle — always report via onCollapsedGroupsChange; only self-update when uncontrolled.
  // #393 (review): uncontrolled toggles use the functional updater so two synchronous toggles both apply
  // (a render-snapshot copy would coalesce to only the last). Controlled mode reports the next set + defers to the host.
  function toggleGroup(key) {
    if (collapsedControlled) { const n = new Set(collapsedSet); n.has(key) ? n.delete(key) : n.add(key); onCollapsedGroupsChange?.([...n]); return; }
    setInternalCollapsed((prev) => { const n = new Set(prev); n.has(key) ? n.delete(key) : n.add(key); onCollapsedGroupsChange?.([...n]); return n; });
  }
  function toggleGroupField(field) { setGroupBy((g) => (g.includes(field) ? g.filter((f) => f !== field) : [...g, field])); }

  // ---- Row pinning (sticky pinned rows above/below the scroll body) ----
  const pinSideOf = (key) => pinnedRows.top.includes(key) ? "top" : pinnedRows.bottom.includes(key) ? "bottom" : null;
  function pinRow(key, side) {
    setPinnedRows((p) => {
      const top = p.top.filter((k) => k !== key), bottom = p.bottom.filter((k) => k !== key);
      if (side === "top") top.push(key); else if (side === "bottom") bottom.push(key);
      return { top, bottom };
    });
  }
  React.useEffect(() => {
    if (!rowPinning) return;
    const measure = () => { if (theadRef.current) setHeadH(theadRef.current.offsetHeight || 41); };
    measure();
    const ro = window.ResizeObserver ? new ResizeObserver(measure) : null;
    if (ro && theadRef.current) ro.observe(theadRef.current);
    return () => ro && ro.disconnect();
  }, [rowPinning, density]);
  // Partition leaf rows: pinned rows render in sticky bands (only when not grouping).
  const canPinRows = rowPinning && !activeGroupBy.length;
  const pinnedTopRows = canPinRows ? pinnedRows.top.map((k) => leafRows.find((r, i) => keyOf(r, i) === k)).filter(Boolean) : [];
  const pinnedBottomRows = canPinRows ? pinnedRows.bottom.map((k) => leafRows.find((r, i) => keyOf(r, i) === k)).filter(Boolean) : [];
  const middleRows = canPinRows ? leafRows.filter((r, i) => !pinSideOf(keyOf(r, i))) : leafRows;
  const keyIndex = React.useMemo(() => { const m = new Map(); leafRows.forEach((r, i) => m.set(keyOf(r, i), i)); return m; }, [leafRows]);
  // Position of each key within middleRows — used by keyboard reorder to highlight the live target slot.
  const keyIndexMid = React.useMemo(() => { const m = new Map(); middleRows.forEach((r, i) => m.set(keyOf(r, keyIndex.get(keyOf(r)) ?? i), i)); return m; }, [middleRows, keyIndex]);
  // #317: resolve the anchor + active {key,field} endpoints to current row/col indices (so the rectangle
  // follows rows across sort/filter/paging) and return the covering rectangle, or null. If an endpoint is
  // gone (filtered out / off page), the range collapses to the surviving (active) cell.
  const cellColIndex = React.useCallback((field) => ordered.findIndex((c) => c.field === field), [ordered]);
  const cellRect = React.useMemo(() => {
    if (selectionMode !== "cell" || !activeCellVal) return null;
    const ar = keyIndex.get(activeCellVal.key), ac = cellColIndex(activeCellVal.field);
    if (ar == null || ac < 0) return null;
    const anchor = anchorCell || activeCellVal;
    const nr = keyIndex.get(anchor.key), nc = cellColIndex(anchor.field);
    const r0 = nr == null ? ar : Math.min(ar, nr), r1 = nr == null ? ar : Math.max(ar, nr);
    const c0 = nc < 0 ? ac : Math.min(ac, nc), c1 = nc < 0 ? ac : Math.max(ac, nc);
    return { r0, r1, c0, c1 };
  }, [selectionMode, activeCellVal, anchorCell, keyIndex, cellColIndex]);
  const activeCellId = React.useMemo(() => {
    if (selectionMode !== "cell" || !activeCellVal) return undefined;
    const ar = keyIndex.get(activeCellVal.key), ac = cellColIndex(activeCellVal.field);
    return ar == null || ac < 0 ? undefined : `${gridId}-${ar}-${ac}`;
  }, [selectionMode, activeCellVal, keyIndex, cellColIndex, gridId]);
  // Fire onCellSelectionChange (row-major {key,field}[]) whenever the rectangle actually changes.
  const onCellSelRef = React.useRef(onCellSelectionChange); onCellSelRef.current = onCellSelectionChange;
  const prevSelSigRef = React.useRef("");
  React.useEffect(() => {
    const cb = onCellSelRef.current; if (selectionMode !== "cell" || !cb) return;
    const cells = [];
    if (cellRect) for (let r = cellRect.r0; r <= cellRect.r1; r++) for (let c = cellRect.c0; c <= cellRect.c1; c++) { const row = leafRows[r], col = ordered[c]; if (row && col) cells.push({ key: keyOf(row, r), field: col.field }); }
    const sig = cells.map((x) => `${x.key}|${x.field}`).join(",");
    if (sig === prevSelSigRef.current) return;
    prevSelSigRef.current = sig;
    cb(cells);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cellRect, selectionMode, leafRows, ordered]);

  // ---- Row reordering (drag) + row resizing (drag bottom edge) ----
  const canReorderRows = rowReorder && !activeGroupBy.length && !sort;
  function onRowDrop(targetKey) {
    const fromKey = rowDrag.from;
    // Read the zone BEFORE clearing it. `rowDrag` is this render's value either way, but relying on
    // that while the line above resets the state is the kind of ordering nobody should have to check.
    const after = rowDrag.after, into = rowDrag.into;
    setRowDrag({ from: null, over: null, after: false, into: false });
    if (fromKey == null || fromKey === targetKey) return;
    const base = (rowOrder && rowOrder.length ? rowOrder.slice() : processed.map((r) => keyOf(r)));
    for (const r of processed) { const k = keyOf(r); if (!base.includes(k)) base.push(k); }
    const next = base.filter((k) => k !== fromKey);
    let idx = next.indexOf(targetKey);
    if (idx === -1) return;
    // "into" lands in the flat slot a FIRST CHILD occupies - immediately after its new parent. The
    // component has no idea what nesting means for this data; it reports `position` and the host
    // re-parents. That is the whole point of #583: the key array alone cannot say which happened,
    // because dropping onto a leaf and dropping just below it produce identical arrays.
    if (after || into) idx += 1;
    next.splice(idx, 0, fromKey);
    setRowOrder(next);
    onRowOrderChange?.(next, { moved: fromKey, over: targetKey, after: after || into, position: into ? "into" : after ? "after" : "before" });
  }
  // Both resize gestures attach window listeners for their duration. If the grid unmounts mid-drag
  // - a route change, a dialog closing - those listeners outlived it (measured: 1 pointermove added,
  // 0 removed). Each gesture parks its own detach here, and unmount runs whatever is live.
  // ---- One harness for every resize drag (#562, #565, #566) --------------------------------------
  //
  // 1.54.0 gave each drag its own pair of window listeners (pointermove + pointerup) and a SINGLE
  // cleanup slot. Three things were wrong, and the third was not cosmetic:
  //
  //   1. No pointercancel and no pointer capture, so a second finger, a long-press context menu, an
  //      OS interruption or an edge gesture ended the pointer without ending the gesture: onMove
  //      stayed attached and checked no button state, so the grip then followed a plain hover.
  //   2. Worse - the persist effect is GATED on the drag flags (that is what makes the store write
  //      happen once per gesture), and the flag was cleared only in onUp. One cancelled height drag
  //      therefore left `hResizing` true forever and the grid silently stopped persisting ANY state:
  //      column widths, order, visibility, pinning, filters, sort, density, grouping. It kept
  //      working and saved nothing until it was remounted, with onStateChange going quiet too.
  //   3. One `dragOffRef` slot for two grips that are both reachable in one grid: starting the
  //      second overwrote the first's cleanup closure without calling it, so those listeners
  //      outlived even the unmount cleanup the ref existed for.
  //
  // So: pointer capture is the end-of-gesture signal that cannot be missed - the spec fires
  // lostpointercapture on pointerup, on pointercancel AND on the element being removed - with
  // window listeners alongside it, because jsdom implements neither setPointerCapture nor
  // hasPointerCapture and a browser without capture still bubbles the events. Every exit path runs
  // ONE idempotent teardown that clears the flag, and every live drag is registered in a Set, so
  // unmount ends all of them and a second drag cannot orphan the first.
  const dragsRef = React.useRef(new Set());
  React.useEffect(() => () => { for (const stop of [...dragsRef.current]) stop(false); }, []);

  /**
   * Run one pointer drag. `onMove` is called with the latest event at most once per frame;
   * `onEnd(committed)` runs exactly once, with `false` when the gesture was cancelled or torn down.
   */
  function beginDrag(e, onMove, onEnd) {
    const el = e.currentTarget;
    const pointerId = e.pointerId;
    let done = false, frame = 0, pending = null;
    // #566: coalesce to one state update per FRAME. A pointer emits 60-120 events a second, and a
    // row height feeds the render of every row, every cell and every custom renderCell, so the row
    // drag was re-rendering the whole body that many times a second on a wide grid.
    const flush = () => { frame = 0; const ev = pending; pending = null; if (ev) onMove(ev); };
    const move = (ev) => { pending = ev; if (!frame) frame = requestAnimationFrame(flush); };
    const stop = (commit) => {
      if (done) return;
      done = true;
      if (frame) { cancelAnimationFrame(frame); frame = 0; }
      // A cancelled gesture is not a size the user chose, so its last pending move is dropped
      // rather than flushed.
      if (commit) flush(); else pending = null;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      el.removeEventListener("lostpointercapture", lost);
      try {
        if (el.hasPointerCapture && el.hasPointerCapture(pointerId)) el.releasePointerCapture(pointerId);
      } catch { /* already released, or never captured */ }
      dragsRef.current.delete(stop);
      onEnd(commit);
    };
    const up = () => stop(true);
    const cancel = () => stop(false);
    // Capture is lost on up and on cancel too, but `done` has already been set by then, so this
    // only fires on its own when the element goes away mid-drag.
    const lost = () => stop(true);
    dragsRef.current.add(stop);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    el.addEventListener("lostpointercapture", lost);
    try { if (el.setPointerCapture) el.setPointerCapture(pointerId); } catch { /* not supported */ }
    return stop;
  }

  function startRowResize(e, key, tr) {
    e.preventDefault(); e.stopPropagation();
    // #565: preventDefault suppresses the default focus, and 1.54.0 is what gave these grips a
    // keyboard contract - so without this, a user who has just dragged one is not standing on it:
    // the arrows they reach for next scroll the page, the aria-valuenow changing during the drag has
    // no audience, and the :focus-visible ring is unreachable from the gesture that most obviously
    // means "I am interacting with this".
    if (e.currentTarget.focus) e.currentTarget.focus();
    const perRow = rowResizeMode === "row";
    const startY = e.clientY;
    const orig = perRow ? rowHeights[key] : dragRowH;
    const startH = orig || tr?.offsetHeight || 44;
    let last = startH;
    const apply = (h) => { if (perRow) setRowHeights((m) => ({ ...m, [key]: h })); else setDragRowH(h); };
    setRowResizing(key);
    beginDrag(e, (ev) => {
      // #558: clamped to BOTH bounds. The drag was floored at 32 and uncapped, while applyState
      // clamped a restored height to [32, 2000] - so a height you could reach by dragging was one a
      // reload would then refuse to give back.
      last = clampNum(startH + (ev.clientY - startY), ROW_H_MIN, ROW_H_MAX);
      apply(last);
    }, (commit) => {
      setRowResizing(null);
      if (!commit) {
        // Restore exactly what was there, which for an un-dragged row is NOTHING - reverting to
        // `startH` would leave an explicit height where the density preset had been.
        if (perRow) setRowHeights((m) => { const n = { ...m }; if (orig == null) delete n[key]; else n[key] = orig; return n; });
        else setDragRowH(orig == null ? null : orig);
        return;
      }
      // #542: reported once per DRAG, not once per pointermove - a drag fires dozens, and a host
      // writing each one to a server or a profile would be writing the whole gesture.
      if (last !== startH) onRowResize?.(last, perRow ? key : null);
    });
  }
  // #558: keyboard stepping for the row handle, so row height is reachable without a pointer.
  // Arrows step finely, PageUp/PageDown coarsely, Home/End go to the bounds - the contract the issue
  // asked for, verbatim. Down grows the row, matching the drag. stopPropagation keeps the arrows away
  // from the grid's own cell navigation, and onGridKeyDown bails on this element besides.
  //
  // End was deliberately left unbound at first, on the argument that a 2000px row is not a useful
  // destination for one keystroke. That was the wrong call twice over: the issue asked for
  // "Home/End for the bounds" in those words, the sibling grid-height grip binds End, and - until the
  // guard in onGridKeyDown above - an unbound End did not do nothing, it ejected focus out of the
  // handle into a grid cell. Bound is better than absent, and Home undoes it in one keystroke.
  function onRowResizeKey(e, key, current) {
    // #572: the aria-label has always said "double-click to reset" and no key implemented one, so a
    // screen-reader user was told about a gesture they have no way to perform - on a grip whose whole
    // reason for existing is that the pointer gesture is not available to everyone.
    //
    // Enter / Space / Backspace, which is what the filter-panel field resizer (onFieldResizeKey) and
    // the batch-name resizer (onBeNameResizeKey) already bind, rather than a fourth convention. The
    // reset deliberately does NOT call markKbResize: a reset is one discrete action, not a run of
    // steps, so its store write should land immediately rather than 180ms later.
    if (e.key === "Enter" || e.key === " " || e.key === "Backspace") {
      e.preventDefault(); e.stopPropagation(); resetRowHeight(key); return;
    }
    let next = null;
    if (e.key === "ArrowDown") next = current + 8;
    else if (e.key === "ArrowUp") next = current - 8;
    else if (e.key === "PageDown") next = current + 32;
    else if (e.key === "PageUp") next = current - 32;
    else if (e.key === "Home") next = ROW_H_MIN;
    else if (e.key === "End") next = ROW_H_MAX;
    if (next == null) return;
    e.preventDefault(); e.stopPropagation();
    markKbResize(); // #566: one store write per run of keys, not one per keypress
    const h = clampNum(next, ROW_H_MIN, ROW_H_MAX);
    if (rowResizeMode === "row") setRowHeights((m) => ({ ...m, [key]: h }));
    else setDragRowH(h);
    // onRowResize still reports each completed change - a keystroke IS one - while the STORE write
    // is what coalesces. The two are different promises: this one is "what did the user choose",
    // the store's is "how often do we write it".
    if (h !== current) onRowResize?.(h, rowResizeMode === "row" ? key : null);
  }
  // #563: double-click resets, which is the discoverable way back and the gesture the column
  // resizer has always used for auto-fit. It also answers #567's worry about End landing on a
  // 2000px row: that is now one double-click from undone, not only one Home.
  //
  // It deliberately does NOT call onRowResize. That callback is typed `(height: number, key)`, and
  // widening it to `number | null` would fail to compile for any consumer under
  // strictFunctionTypes - so a reset is observable through onStateChange, where `rowHeight` simply
  // becomes absent, and `onHeightResize` (new in this release) takes `number | null` from birth.
  function resetRowHeight(key) {
    if (rowResizeMode === "row") setRowHeights((m) => { const n = { ...m }; delete n[key]; return n; });
    else setDragRowH(null);
  }
  function resetGridHeight() {
    storedHRef.current = null;
    setGridH(null);
    onHeightResize?.(null);
  }
  // #559: the grid-height drag. Same shape as startRowResize - the live value is local state for the
  // duration of the gesture, and the store is written once the state settles (by the persist effect,
  // which coalesces) rather than once per pointermove.
  function startHeightResize(e) {
    e.preventDefault(); e.stopPropagation();
    if (e.currentTarget.focus) e.currentTarget.focus(); // #565
    const startY = e.clientY;
    const orig = gridH;
    const startH = effHeight;
    let last = startH;
    setHResizing(true);
    beginDrag(e, (ev) => {
      last = clampNum(startH + (ev.clientY - startY), H_MIN, heightCeil);
      setGridH(last);
    }, (commit) => {
      setHResizing(false);
      if (!commit) { setGridH(orig == null ? null : orig); return; }
      if (last !== startH) { storedHRef.current = null; onHeightResize?.(last); }
    });
  }
  // Arrows step, PageUp/PageDown step coarsely, and here End IS a useful destination, unlike on a
  // row: the ceiling is the viewport, so "as tall as my screen" is one keystroke.
  function onHeightResizeKey(e) {
    if (e.key === "Enter" || e.key === " " || e.key === "Backspace") { // #572, as onRowResizeKey
      e.preventDefault(); e.stopPropagation(); resetGridHeight(); return;
    }
    let next = null;
    if (e.key === "ArrowDown") next = effHeight + 16;
    else if (e.key === "ArrowUp") next = effHeight - 16;
    else if (e.key === "PageDown") next = effHeight + 80;
    else if (e.key === "PageUp") next = effHeight - 80;
    else if (e.key === "Home") next = H_MIN;
    // #573: End resolves to the VIEWPORT, not the ceiling. Under the default ceiling those are the
    // same number, so this changes nothing for most grids - but with `heightMax={false}` the ceiling
    // is H_SANITY, and one End keystroke made the grid 10000px tall: nine and a half screens, which
    // is not what anybody means by End. The viewport is a destination ("as tall as my window"); the
    // sanity bound is a guard rail. Drag and the arrow keys are still free to go past it.
    //
    // aria-valuemax stays `heightCeil`, because it describes the control's RANGE, which really does
    // extend that far - End simply is not bound to the maximum here. That is the opposite call to the
    // one made for the ROW grip's End, and deliberately: a row has no natural destination to prefer
    // over its bound, whereas the window is this control's own default ceiling.
    else if (e.key === "End") next = Math.min(heightCeil, viewportCeil);
    if (next == null) return;
    e.preventDefault(); e.stopPropagation();
    markKbResize(); // #566
    const h = clampNum(next, H_MIN, heightCeil);
    storedHRef.current = null;
    setGridH(h);
    if (h !== effHeight) onHeightResize?.(h);
  }

  // Commit a keyboard reorder that moves `fromKey` to the slot occupied by `middleRows[targetIndex]`,
  // sharing the same persistence path as drag-drop (setRowOrder/onRowOrderChange). Targeting by the
  // neighbor's key (not a raw index) keeps it correct when pinned rows are interleaved.
  function commitRowMove(fromKey, targetIndex, into = false) {
    const targetRow = middleRows[Math.max(0, Math.min(targetIndex, middleRows.length - 1))];
    const targetKey = targetRow ? keyOf(targetRow, keyIndex.get(keyOf(targetRow)) ?? 0) : null;
    const base = (rowOrder && rowOrder.length ? rowOrder.slice() : processed.map((r) => keyOf(r)));
    for (const r of processed) { const k = keyOf(r); if (!base.includes(k)) base.push(k); }
    const fromIdx = base.indexOf(fromKey);
    if (fromIdx === -1) return;
    // Refuse a self-target, which onRowDrop has always done (`fromKey === targetKey`) and this path
    // never did. Without it, grabbing a row and dropping it on its own slot resolved targetKey to the
    // grabbed row, `base.indexOf(targetKey)` was -1 after the splice below, insertAt fell back to
    // base.length, and the row was silently relocated to the END of the order. #583 turned that from
    // a quiet array bug into a reported one: ctx came back with over === moved and position "into",
    // so a host doing reparent(ctx.moved, ctx.over) would make the row its own parent - a cycle.
    if (targetKey === fromKey) return;
    base.splice(fromIdx, 1);
    let insertAt = targetKey == null ? base.length : base.indexOf(targetKey);
    if (insertAt === -1) insertAt = base.length;
    // Moving down past the target lands after it; moving up lands before it. An "into" drop always
    // lands after the target, because that is the first-child slot.
    const fromMid = keyIndexMid.get(fromKey);
    const after = into || (fromMid != null && targetIndex > fromMid);
    if (after) insertAt += 1;
    base.splice(insertAt, 0, fromKey);
    setRowOrder(base);
    // #583: `moved` is the half that resolves the adjacent-swap ambiguity on its own - "the upper
    // moved down" and "the lower moved up" are one outcome for a flat list and two different trees
    // for a nested one. Hosts were reading it back out of the DOM for want of this argument.
    onRowOrderChange?.(base, { moved: fromKey, over: targetKey, after, position: into ? "into" : after ? "after" : "before" });
  }
  // Keyboard reorder on a row drag handle: Enter/Space grabs & drops, ArrowUp/Down move, Escape cancels.
  function onRowHandleKey(e, key, currentIdx, rowLabel) {
    const grabbed = rowGrab && rowGrab.key === key;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!grabbed) {
        setRowGrab({ key, index: currentIdx, into: false });
        setReorderMsg(`${rowLabel} grabbed, row ${currentIdx + 1} of ${middleRows.length}. Use the up and down arrow keys to move, ${rowDropInto ? "the right arrow key to drop inside a row, " : ""}Enter to drop, Escape to cancel.`);
      } else {
        rowFocusRef.current = key;
        commitRowMove(key, rowGrab.index, !!rowGrab.into);
        setReorderMsg(rowGrab.into
          ? `${rowLabel} dropped inside row ${rowGrab.index + 1} of ${middleRows.length}.`
          : `${rowLabel} dropped at row ${rowGrab.index + 1} of ${middleRows.length}.`);
        setRowGrab(null);
      }
    } else if (grabbed && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      const next = Math.max(0, Math.min(rowGrab.index + (e.key === "ArrowDown" ? 1 : -1), middleRows.length - 1));
      if (next !== rowGrab.index) { setRowGrab({ key, index: next, into: false }); setReorderMsg(`${rowLabel} moved to row ${next + 1} of ${middleRows.length}. Press Enter to drop.`); }
    } else if (grabbed && rowDropInto && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      // #583: the pointer gets a third drop zone, so the keyboard needs one too - a gesture only a
      // mouse can perform is exactly the fault #572 was about. Right nests, Left comes back out,
      // mirrored under RTL, which is the direction pair every tree widget uses for depth.
      //
      // Direction is read from the HANDLE. The component's shared isRtl() measures the filter
      // popover, which is never mounted during a row grab (opening it moves focus off the handle and
      // onBlur clears the grab), so using it here made the RTL branch dead code while the docs
      // claimed it worked - the same docs-vs-code fault as #570, one release later.
      e.preventDefault();
      const rtl = typeof getComputedStyle === "function"
        && getComputedStyle(e.currentTarget).direction === "rtl";
      const nest = rtl ? e.key === "ArrowLeft" : e.key === "ArrowRight";
      if (!!rowGrab.into === nest) return;
      // There has to be another row to nest INTO. On its own slot the target resolves to the grabbed
      // row itself, which commitRowMove now refuses - so refuse it here too, where it can be said.
      if (nest && rowGrab.index === keyIndexMid.get(key)) {
        setReorderMsg(`${rowLabel} cannot drop inside itself. Move it with the up and down arrow keys first.`);
        return;
      }
      setRowGrab({ key, index: rowGrab.index, into: nest });
      setReorderMsg(nest
        ? `${rowLabel} will drop inside row ${rowGrab.index + 1} of ${middleRows.length}. Press Enter to drop, or the left arrow key to go back to reordering.`
        : `${rowLabel} will drop between rows, at row ${rowGrab.index + 1} of ${middleRows.length}. Press Enter to drop.`);
    } else if (grabbed && e.key === "Escape") {
      e.preventDefault();
      rowFocusRef.current = key;
      setRowGrab(null);
      setReorderMsg("Reorder cancelled.");
    }
  }
  // Restore focus to a moved row's drag handle after a keyboard drop/cancel re-renders the rows.
  React.useEffect(() => {
    if (rowFocusRef.current == null) return;
    const key = rowFocusRef.current; rowFocusRef.current = null;
    const root = gridRef.current; if (!root) return;
    const sel = (typeof CSS !== "undefined" && CSS.escape) ? CSS.escape(String(key)) : String(key).replace(/[\\"]/g, '\\$&');
    const el = root.querySelector(`.twc-dt__row-handle[data-row-key="${sel}"]`);
    if (el) el.focus();
  });

  // ---- Row virtualization (opt-in) ----
  // Estimated fixed row height from density (overridable via rowHeight). Windowing only kicks in
  // when there's a fixed scroll viewport to measure against AND pagination is off, and never while
  // row grouping is active (group rows have variable structure) — see docs for the trade-off.
  // #542: a dragged shared height wins over the prop estimate - after the user has set a real
  // height, estimating from the density preset would window against a number that is simply wrong.
  const estRowH = dragRowH ?? rowHeight ?? (density === "compact" ? 36 : density === "comfortable" ? 56 : 44);
  // #589: windowing used to require pagination to be OFF. "A paginated slice is already small" holds
  // only for a SMALL pageSize - and a large pageSize is precisely how people say "never split this
  // list", which is not a preference for a tree, whose indent and connector glyphs only mean anything
  // in depth-first order. So the one prop that asks for windowing went unread on exactly the grids
  // that needed it most, with nothing to show for it but the render cost.
  // `pageSize` now means page size and `virtualized` means window, with no interaction to learn: the
  // window is computed over `middleRows`, which is ALREADY the current page's rows, so this windows
  // WITHIN the page and never renders a row the page does not contain.
  // Grouping still opts out (group rows have variable structure) and so does `loading` (the body holds
  // skeleton rows, not real ones).
  const virtualizing = virtualized && !activeGroupBy.length && !loading;
  // #589 (second ask): the filer lost windowing to a groupBy restored from saved state and had "no way
  // to see why". So say why. The issue asked instead that groupBy be filtered on `groupable`, which is
  // not safe: `groupable` defaults to FALSE for every number column (see the cols normalizer) and the
  // documented defaultColumn lockdown recipe sets it false on every column, so that filter would
  // silently stop grouping a `rowGrouping={["year"]}` grid and the locked-layout recipe alike. It is
  // also indistinguishable from an explicit opt-out, the default being materialized onto the column.
  // `groupable` gates the column MENU, which is what its own docs say it does.
  if (process.env.NODE_ENV !== "production" && virtualized && activeGroupBy.length) {
    warnOnce(
      "Datatable.virtualized-grouping",
      "Datatable: `virtualized` is inactive while rows are grouped (by " + activeGroupBy.join(", ")
      + ") because group rows have variable height. Clear the grouping - including any `grouping` in a "
      + "restored `stateKey` snapshot - to window the rows."
    );
  }
  // Measure the scroll viewport so the window matches what's actually visible.
  React.useEffect(() => {
    if (!virtualizing) return;
    const el = scrollRef.current; if (!el) return;
    const measure = () => setViewportH(el.clientHeight);
    measure();
    // #589: the scroll listener is attached only while windowing, so `scrollTop` state can still hold a
    // position from a PREVIOUS windowing session - a server page change, a loading flip, a group then
    // ungroup. The window is then computed for a place the DOM scroller is not at, and padTop pushes
    // every row past the viewport: a sticky header above 440px of nothing, with no empty-state message
    // because the page does have rows. Re-sync from the element rather than trusting the state.
    setScrollTop(el.scrollTop);
    const ro = window.ResizeObserver ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(el);
    return () => ro && ro.disconnect();
  }, [virtualizing, effHeight]);
  const onScrollVirtual = React.useCallback((e) => { setScrollTop(e.currentTarget.scrollTop); }, []);
  // Window the middle (non-pinned) rows. Pinned top/bottom rows always render (they're sticky).
  const vh = viewportH || (typeof effHeight === "number" ? effHeight : 440);
  // Variable-height windowing: cache each row's MEASURED height by its stable key — rows can differ
  // in height (tall renderCell content, wrapped text, a drag-resized row), so a single fixed height
  // would drift the scrollbar. Unmeasured rows fall back to estRowH until they scroll into view once.
  const rowHRef = React.useRef(new Map());
  const [measureTick, setMeasureTick] = React.useState(0);
  // Prefix-sum of row tops: offsets[i] = y of row i's top, offsets[total] = total height. Rebuilt only
  // when the row set or a measurement changes — NOT on every scroll.
  const offsets = React.useMemo(() => {
    if (!virtualizing) return null;
    const total = middleRows.length;
    const arr = new Float64Array(total + 1);
    for (let i = 0; i < total; i++) {
      const h = rowHRef.current.get(String(keyOf(middleRows[i]))) ?? estRowH;
      arr[i + 1] = arr[i] + h;
    }
    return arr;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [virtualizing, middleRows, estRowH, measureTick]);
  // The window = rows intersecting [scrollTop, scrollTop+vh], padded by `overscan` rows each side,
  // binary-searched against `offsets` so scrolling stays O(log n).
  const vWindow = React.useMemo(() => {
    if (!virtualizing || !offsets) return null;
    const total = middleRows.length;
    const totalH = offsets[total];
    const firstBottomBelow = (y) => { let lo = 0, hi = total; while (lo < hi) { const m = (lo + hi) >> 1; if (offsets[m + 1] <= y) lo = m + 1; else hi = m; } return lo; };
    const firstTopAtOrBelow = (y, from) => { let lo = from, hi = total; while (lo < hi) { const m = (lo + hi) >> 1; if (offsets[m] < y) lo = m + 1; else hi = m; } return lo; };
    let start = firstBottomBelow(scrollTop);
    let end = firstTopAtOrBelow(scrollTop + vh, start);
    start = Math.max(0, start - overscan);
    end = Math.min(total, end + overscan);
    if (start > end) start = end;
    return { start, end, padTop: offsets[start], padBottom: Math.max(0, totalH - offsets[end]) };
  }, [virtualizing, offsets, middleRows.length, vh, scrollTop, overscan]);
  // #589/#590: where a row sits in the windowed scroller, read through refs rather than captured in a
  // closure. A rAF retry loop has to see REFINED measurements as its estimated landing band mounts (a
  // stale closure pre-scrolls to the estimate, misses, and spins), and both the active-row reveal and
  // the keyboard's Ctrl+End need this from call sites that are not the effect below.
  const offsetsRef = React.useRef(offsets); offsetsRef.current = offsets;
  const midIndexRef = React.useRef(keyIndexMid); midIndexRef.current = keyIndexMid;
  // Scroll the grid's OWN viewport so the row with this key is in view, by position rather than by
  // element - under windowing the row is routinely not in the DOM at all. Returns false when the
  // position cannot be resolved, so a caller can fall back instead of silently doing nothing.
  // The index space matters: `offsets` is built over middleRows, which DROPS pinned rows, so the
  // lookup goes through keyIndexMid. A leafRows index (revealRowRi, focus.r) would land short by the
  // number of rows pinned above the target.
  const scrollRowKeyIntoView = (key, block) => {
    const sc = scrollRef.current, off = offsetsRef.current;
    if (!sc || !off) return false;
    const mi = midIndexRef.current.get(key);
    if (mi == null || off[mi] == null) return false;
    sc.scrollTop = Math.max(0, off[mi] - (block === "center" ? sc.clientHeight / 2 : headH));
    return true;
  };
  // After each render, measure the windowed rows; if a height changed, refine the cache and re-window.
  // Self-stabilizing: once a row is measured its height doesn't change from being measured again.
  React.useLayoutEffect(() => {
    if (!virtualizing) return;
    const el = scrollRef.current; if (!el) return;
    let changed = false;
    // #589: SUM every <tr> tagged with a key instead of keeping the last one. A renderRowDetail panel
    // is its own <tr> (a row-tree parent's children are real rows, but a detail panel is not), so with
    // one height per key the panel's height was missing from `offsets` entirely: expanding a row left
    // every spacer short, the scrollbar stopped agreeing with the content, and rows below jumped by the
    // panel's height. The panel now carries its row's data-vrow and the pair measures as one band.
    const measured = new Map();
    for (const tr of el.querySelectorAll("tr[data-vrow]")) {
      const key = tr.getAttribute("data-vrow");
      measured.set(key, (measured.get(key) || 0) + tr.offsetHeight);
    }
    for (const [key, h] of measured) {
      if (h > 0 && rowHRef.current.get(key) !== h) { rowHRef.current.set(key, h); changed = true; }
    }
    if (changed) setMeasureTick((t) => t + 1);
  });
  // #589: a page change starts at the top. Windowing within a page means the scroller keeps its offset
  // while the content under it was replaced wholesale, so without this, paging lands mid-page - or past
  // the end of a shorter page, where the browser clamps the element and the computed window no longer
  // agrees with the DOM. Skipped on the first run so a restored scroll position is not fought.
  const pageScrollSigRef = React.useRef(null);
  React.useEffect(() => {
    if (!virtualizing || !paginated) { pageScrollSigRef.current = null; return; }
    const sig = pageVal + ":" + sizeVal;
    if (pageScrollSigRef.current === sig) return;
    const first = pageScrollSigRef.current === null;
    pageScrollSigRef.current = sig;
    if (first) return;
    const el = scrollRef.current;
    if (el) el.scrollTop = 0;
    setScrollTop(0);
  }, [virtualizing, paginated, pageVal, sizeVal]);

  // Server-side: report state changes so the parent can fetch the right slice (debounced).
  const onServerChangeRef = React.useRef(onServerChange);
  onServerChangeRef.current = onServerChange;
  React.useEffect(() => {
    if (!serverMode) return;
    const t = setTimeout(() => {
      onServerChangeRef.current?.({
        // #620: `pageSize={0}` means "pagination off" everywhere else in this component - `paginated`
        // gates the slice, the pager and the footer's range text - but THIS query carried the coerced
        // `sizeVal`, a 10 the prop never asked for. So a server-mode grid told to show everything asked
        // its host for ten rows and then printed the full `rowCount` beside them. `sizeVal` itself has
        // to stay coerced (it is the divisor for `totalPages`), so the query reports the contract
        // instead, exactly as CardGrid does since #613.
        page: pageVal, pageSize: paginated ? sizeVal : 0, sort,
        // #523: do not ask the server to apply a clause the UI cannot show or remove.
        // #596: repaired the same way the engines do, so the server is asked the question the user
        // can still see rather than the narrower one the bare drop would have produced.
        // #598: ALWAYS the distributed flat form — groups are expanded to DNF here, so what reaches
        // the server is the OR-of-AND-runs it already understands. A host that never adopts groups
        // gets correct results the day one of its users makes one.
        filters: dtSerializeFilters(dtDropClauses(filters, (f) => { const c = colByField[f.field]; return !!c && c.filterable !== false && !dtInert(f); }, filterLogic), filterLogic),
        filterLogic, // #303: "and" (default) | "or" — the server groups its WHERE accordingly
        quickFilter: quick.trim(),
        visibleColumns, hiddenColumns,   // #191: server can project only the visible columns
        ...(hasRowTree ? { expanded: [...expandedSet] } : null), // #359: only a row-tree folds expanded parents in
      });
    }, 250);
    return () => clearTimeout(t);
    // #596: `filterableSig` is in here because locking a column down changes WHICH clauses this
    // payload carries without touching `filters` itself - so the effect did not re-run and a server-mode
    // grid kept asking the server to apply a clause the Filters panel had already dropped, which is the
    // very thing #523 set out to prevent. A joined string rather than `cols`/`colByField`, whose
    // identity churns every render and would re-notify the server constantly.
    // #620: `paginated` as well as `sizeVal`, because the two can move independently. Flipping the
    // prop 10 -> 0 leaves the coerced `sizeVal` at 10 (`internalRpp` keeps its value; the controlled
    // branch coerces 0 back to 10), so without this dep the effect would not re-run and the server
    // would keep being asked for ten rows after pagination was switched off.
    // NOTE: this directive covers the NEXT line only, so nothing may be inserted between it and the
    // dep array - a comment slipped in here once and silently disabled the suppression (#620 review).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverMode, pageVal, sizeVal, paginated, sort, filters, filterLogic, quick, visibleColumns, hiddenColumns, treeExpandedKey, filterableSig]);

  // #191: report column show/hide toggles from the built-in Columns menu so a consumer can
  // drive server-side column projection off the same control. Fires on change, not on mount.
  const onColVisRef = React.useRef(onColumnVisibilityChange);
  onColVisRef.current = onColumnVisibilityChange;
  // Fire on a real change only — never on mount. A VALUE guard (not a boolean "mounted" flag)
  // so React 18/19 StrictMode's mount→unmount→remount effect double-invoke can't slip a mount
  // call through: the second setup sees the same seeded key and skips.
  const lastVisibleKey = React.useRef(null);
  React.useEffect(() => {
    const key = JSON.stringify(visibleColumns);
    if (lastVisibleKey.current === null) { lastVisibleKey.current = key; return; } // seed on mount
    if (lastVisibleKey.current === key) return; // unchanged (StrictMode remount / no-op)
    lastVisibleKey.current = key;
    onColVisRef.current?.(visibleColumns);
  }, [visibleColumns]);

  function cycleSort(field) {
    setSort((s) => !s || s.field !== field ? { field, dir: "asc" } : s.dir === "asc" ? { field, dir: "desc" } : null);
  }
  function addFilter(field) {
    // #513: the condition row's column Select is offered only the FILTERABLE columns, so the seed
    // has to be one of those or `selected` is undefined and the row opens on its placeholder - a
    // blank state reachable no other way, which reads as a bug in the host app. Falling back to
    // cols[0] was wrong whenever the first column is filterable: false, which is a legitimate and
    // common shape (a computed column, derived from child rows rather than a field on the row,
    // is often the one a reader wants first because it says what the row is about).
    //
    // Resolved here rather than only at the "Add filter" button so the invariant holds for every
    // caller, including a field that exists but is not filterable.
    const col = seedFilterCol(field);
    if (!col) return;
    setFilters((f) => [...f, newClause(col)]);
  }
  // The column a new condition opens on, and the empty clause itself. Shared by every add path.
  function seedFilterCol(field) {
    const asked = colByField[field];
    return (asked && asked.filterable !== false ? asked : null) || filterableCols[0] || cols[0];
  }
  const newClause = (col) => ({ id: dtNewId(), field: col.field, op: opsFor(filterTypeOf(col))[0].value, value: "" });
  // #598: edit one node in place, by path.
  const setNode = (path, fn) => setFilters((arr) => dtMapAt(arr, path, fn));
  /**
   * #599: the per-row `+` — "Add another condition on this column" — appended a clause with no
   * `logic`, so it inherited the grid-wide default, and that default is "and". Clicking it on
   * `Name equals "alpha"` produced `Name equals alpha AND Name equals bravo`, which is
   * UNSATISFIABLE: one field cannot equal two values, so the grid emptied. On `contains` it was
   * satisfiable but asked for names containing BOTH substrings, when a second condition on one
   * column is overwhelmingly an alternative. The affordance built for this exact task produced a
   * broken condition by default.
   *
   * And the repair a user reached for — flipping the new row to `Or` — is the step that OPENS a
   * branch, silently regrouping everything added afterwards. So the button was also the most
   * natural path into #598's precedence trap: add a second name, flip it to Or, add a condition on
   * another column expecting it to apply to both names. It applied to one.
   *
   * Both halves are fixed by the same gesture: the pair goes into an OR BRACKET, in place. The
   * result is an alternative (never unsatisfiable), the bracket is on screen so nothing is implicit,
   * and a condition added afterwards lands OUTSIDE it — which is `(A or B) and C`, exactly what the
   * user who filed #598 was trying to write. Inside a group that already joins with `or` there is
   * nothing to bracket: the clause is simply inserted next to its sibling.
   */
  function addAlternative(path) {
    setFilters((arr) => {
      const node = dtNodeAt(arr, path);
      if (!node || dtIsGroup(node)) return arr;
      const col = seedFilterCol(node.field);
      if (!col) return arr;
      const clause = newClause(col);
      const parent = path.length > 1 ? dtNodeAt(arr, path.slice(0, -1)) : null;
      if (parent && parent.conjunction === "or") return dtInsertAt(arr, [...path.slice(0, -1), path[path.length - 1] + 1], clause);
      // Wrap in place. The node's `logic` joins it to its PREVIOUS sibling, so it belongs to the
      // position — it moves to the bracket, which now occupies it. `negate` stays on the clause.
      const { logic, ...inner } = node;
      return dtMapAt(arr, path, () => ({ id: dtNewId(), conjunction: "or", children: [inner, clause], logic }));
    });
  }
  /** #601: duplicate a condition. Distribution — the only way to write `(A or B) and C` before
   *  groups — meant typing the shared clause once per branch, and there was no way to copy a row.
   *  Still useful after groups for "same column, different value". */
  function duplicateNode(path) {
    setFilters((arr) => {
      const node = dtNodeAt(arr, path);
      if (!node) return arr;
      const copy = (n) => (dtIsGroup(n) ? { ...n, id: dtNewId(), children: n.children.map(copy) } : { ...n, id: dtNewId() });
      return dtInsertAt(arr, [...path.slice(0, -1), path[path.length - 1] + 1], copy(node));
    });
  }
  /** #598: a new bracket at the top level, seeded with one condition so it is never an empty box. */
  function addGroup() {
    const col = seedFilterCol();
    if (!col) return;
    setFilters((f) => [...f, { id: dtNewId(), conjunction: "or", children: [newClause(col)] }]);
  }
  function addInGroup(path) {
    const col = seedFilterCol();
    if (!col) return;
    setNode(path, (g) => ({ ...g, children: [...g.children, newClause(col)] }));
  }
  /** #601: move by path, announcing where it landed — the semantic consequence of a move is not
   *  otherwise perceivable, which is the whole reason reordering is not merely cosmetic here. */
  function moveNode(from, to) {
    setFilters((arr) => {
      const next = dtMoveNode(arr, from, to);
      if (next !== arr) setFMoveMsg(`Condition moved to position ${to[to.length - 1] + 1} of ${(to.length > 1 ? (dtNodeAt(next, to.slice(0, -1))?.children || []) : next).length}`);
      return next;
    });
  }
  function setPin(field, side) {
    setPins((p) => {
      const left = p.left.filter((f) => f !== field), right = p.right.filter((f) => f !== field);
      if (side === "left") left.push(field); else if (side === "right") right.unshift(field);
      return { left, right };
    });
  }
  function toggleHiddenField(field) {
    setHidden((h) => { const n = new Set(h); n.has(field) ? n.delete(field) : n.add(field); return n; });
  }
  // The visible, unpinned columns in current order — the movable "middle" band that the
  // drag-reorder path can rearrange (pinned/left/right + actions stay put). Shared by the
  // keyboard moveCol() below and the column menu's Move left/right enable gate.
  const movableMidFields = React.useMemo(
    () => ordered.filter((c) => !pins.left.includes(c.field) && !pins.right.includes(c.field) && c.reorderable !== false).map((c) => c.field),
    [ordered, pins]
  );
  // Keyboard alternative to drag-reorder: move a column one slot among the visible, unpinned
  // columns. Goes through the same `order` state the drag path mutates (no public callback exists
  // for columns) and announces via the shared aria-live region.
  function moveCol(field, dir) {
    const mid = movableMidFields;
    const i = mid.indexOf(field); const j = i + dir;
    if (i === -1 || j < 0 || j >= mid.length) return;
    const other = mid[j];
    setOrder((prev) => {
      const next = prev.filter((f) => f !== field);
      const b = next.indexOf(other);
      if (b === -1) return prev;
      next.splice(dir > 0 ? b + 1 : b, 0, field);
      return next;
    });
    const label = fieldLabel(field);
    setReorderMsg(`Moved ${label} ${dir < 0 ? "left" : "right"}.`);
  }

  // Distinct value options for "is any of" filters (column.valueOptions, else derived from rows).
  function optionsForField(field) {
    const col = colByField[field];
    if (col?.valueOptions) return col.valueOptions.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
    // #214: keep the filter VALUE raw (so testFilter still matches) but label it via valueFormatter
    // when present, so the isAnyOf dropdown reads like the cell. #213: derive via valueGetter.
    const seen = new Map();
    for (const r of rows) {
      const raw = getColVal(col, r);
      if (raw == null || raw === "") continue;
      const key = String(raw);
      if (seen.has(key)) continue;
      const label = col?.valueFormatter ? col.valueFormatter(raw, r) : key;
      seen.set(key, { value: key, label: typeof label === "string" || typeof label === "number" ? String(label) : key });
      if (seen.size > 80) break;
    }
    return [...seen.values()].sort((a, b) => String(a.label).localeCompare(String(b.label)));
  }

  // ---- Column resize (pointer drag on the right edge) ----
  // #567: the column resizer was the one of the three that had carried role="separator" longest and
  // ended up the least accessible of them - no aria-valuemax, no coarse step, no bounds keys - so it
  // now shares the row grip's harness and contract. It also shared #562's stuck-flag shape (its flag
  // only drives `data-resizing`, so the cost was cosmetic rather than a grid that stops saving) and
  // #565's missing focus.
  function startResize(e, field) {
    e.preventDefault(); e.stopPropagation();
    if (e.currentTarget.focus) e.currentTarget.focus(); // #565
    const startX = e.clientX; const startW = widthOf(colByField[field]);
    const orig = widths[field];
    setResizing(true);
    beginDrag(e, (ev) => {
      const w = clampNum(startW + (ev.clientX - startX), COL_W_MIN, colMaxOf(colByField[field]));
      setWidths((m) => ({ ...m, [field]: w }));
    }, (commit) => {
      setResizing(false);
      if (!commit) setWidths((m) => { const n = { ...m }; if (orig == null) delete n[field]; else n[field] = orig; return n; });
    });
  }

  // Excel-style auto-fit: double-clicking the resize handle sizes the column to the
  // widest content among the header and the currently-rendered body cells. Each cell's
  // content is cloned into an off-screen, unconstrained, nowrap node and measured, so it
  // works for text, numbers, badges, and avatars alike — and can shrink as well as grow.
  function autoFitColumn(field, thEl) {
    const ci = ordered.findIndex((x) => x.field === field);
    const table = thEl && thEl.closest("table");
    if (ci < 0 || !table) return;
    const cells = [thEl, ...table.querySelectorAll(`td[data-c="${ci}"]`)];
    const meas = document.createElement("div");
    meas.setAttribute("aria-hidden", "true");
    meas.style.cssText =
      "position:fixed;left:-9999px;top:-9999px;visibility:hidden;pointer-events:none;white-space:nowrap;display:inline-block;box-sizing:content-box;padding:0;";
    document.body.appendChild(meas);
    let content = 0, pad = 0;
    try {
      for (const cell of cells) {
        // measure the header's inner content (skip the resizer/absolute bits) and full td content
        const src = cell.tagName === "TH" ? (cell.querySelector(".twc-dt__th-inner") || cell) : cell;
        const cs = getComputedStyle(cell);
        meas.style.font = cs.font;
        meas.style.fontFamily = cs.fontFamily;
        meas.style.fontSize = cs.fontSize;
        meas.style.fontWeight = cs.fontWeight;
        meas.style.letterSpacing = cs.letterSpacing;
        meas.innerHTML = src.innerHTML;
        content = Math.max(content, meas.scrollWidth);
        pad = Math.max(pad, (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0));
      }
    } finally {
      meas.innerHTML = "";
      document.body.removeChild(meas);
    }
    const w = Math.min(640, Math.max(72, Math.ceil(content) + Math.ceil(pad) + 6));
    setWidths((m) => ({ ...m, [field]: w }));
  }

  // ---- Column reorder (HTML5 drag-and-drop on header label) ----
  function onColDrop(targetField) {
    const fromField = drag.from;
    setDrag({ from: null, over: null, after: false });
    if (!fromField || fromField === targetField) return;
    setOrder((prev) => {
      const next = prev.filter((f) => f !== fromField);
      let idx = next.indexOf(targetField);
      if (idx === -1) return prev;
      if (drag.after) idx += 1;
      next.splice(idx, 0, fromField);
      return next;
    });
  }

  // ---- Export (client mode: all filtered+sorted rows; server mode: loaded page) ----
  function exportData(format = "csv") {
    const expCols = ordered.filter((c) => c.type !== "actions");
    const source = serverMode ? paged : processed;
    const cellValue = (c, row) => c.exportValue ? c.exportValue(row[c.field], row) : getColVal(c, row);
    const fname = (ext) => `${exportFilename}.${ext}`;
    const download = (text, mime, ext) => {
      const blob = new Blob([text], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = fname(ext);
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    // Neutralize spreadsheet formula injection (CWE-1236): cells whose text starts with
    // = + - @ (after optional whitespace) would execute as formulas in Excel/Sheets, so
    // prefix them with a literal apostrophe. Real JS numbers can't carry a payload.
    const defang = (v, s) => (typeof v !== "number" && /^\s*[=+\-@]/.test(s) ? "'" + s : s);

    if (format === "excel") {
      // Real OOXML .xlsx, hand-built (no SheetJS) — see xlsxPackage above.
      // Strip XML-1.0-illegal control chars so the package never opens corrupt.
      const xesc = (s) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const cell = (ref, v) => {
        if (typeof v === "number" && Number.isFinite(v)) return `<c r="${ref}"><v>${v}</v></c>`;
        const s = defang(v, v == null ? "" : String(v)); // numbers can't carry a formula payload
        return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xesc(s)}</t></is></c>`;
      };
      const rowXml = (cells, r) => `<row r="${r}">${cells.map((v, ci) => cell(`${colLetter(ci)}${r}`, v)).join("")}</row>`;
      // <dimension> + <sheetViews> aren't strictly required (every reader auto-computes them) but
      // match what Excel itself emits, so stricter consumers never see a surprise. CT_Worksheet is
      // an ordered sequence: dimension, then sheetViews, then sheetData.
      const lastCell = `${expCols.length ? colLetter(expCols.length - 1) : "A"}${source.length + 1}`;
      const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        `<dimension ref="A1:${lastCell}"/>` +
        '<sheetViews><sheetView tabSelected="1" workbookViewId="0"/></sheetViews>' +
        "<sheetData>" +
        rowXml(expCols.map((c) => colLabel(c)), 1) +
        source.map((row, ri) => rowXml(expCols.map((c) => cellValue(c, row)), ri + 2)).join("") +
        "</sheetData></worksheet>";
      download(xlsxPackage(sheet), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "xlsx");
      return;
    }
    // csv (default)
    const escape = (v) => {
      const s = defang(v, v == null ? "" : String(v));
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const header = expCols.map((c) => escape(colLabel(c))).join(",");
    const lines = source.map((row) => expCols.map((c) => escape(cellValue(c, row))).join(","));
    const text = "\uFEFF" + [header, ...lines].join("\r\n");
    download(text, "text/csv;charset=utf-8;", "csv");
  }

  // ---- Aggregation / summary footer ----
  function aggregate(col) {
    const agg = aggOf(col);
    if (!agg) return null;
    if (aggregationValues && col.field in aggregationValues) {
      const pre = aggregationValues[col.field];
      // Per-function map { sum, avg, … } honors the user's chosen function; a scalar/node is used as-is.
      if (pre && typeof pre === "object" && !React.isValidElement(pre)) {
        if (typeof agg === "string" && agg in pre) return pre[agg];
      } else {
        return pre;
      }
    }
    const data = serverMode ? paged : processed;
    const raw = data.map((r) => getColVal(col, r)).filter((v) => v != null && v !== "");
    if (typeof agg === "function") return agg(raw, data);
    if (agg === "count") return raw.length;
    const nums = raw.map(Number).filter((n) => !Number.isNaN(n));
    if (!nums.length) return null;
    if (agg === "sum") return nums.reduce((a, b) => a + b, 0);
    if (agg === "avg") return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 100) / 100;
    if (agg === "min") return Math.min(...nums);
    if (agg === "max") return Math.max(...nums);
    return null;
  }
  const aggLabels = { sum: "Sum", avg: "Avg", min: "Min", max: "Max", count: "Count" };
  const hasAggregation = ordered.some((c) => aggOf(c));
  // #622: hoisted out of the <tfoot> render so the footer row's aria-rowindex and the grid's
  // aria-rowcount cannot disagree about whether that row exists. It renders at most once, always
  // last, which is what makes it safe to count (see docs/datatable.md - the group and detail rows are
  // deliberately NOT counted because their number varies with the page and with a disclosure gesture).
  const footerRowShown = hasAggregation && aggOn && !loading && paged.length > 0;

  // #598: every clause in the tree, not just the top-level branches — a column inside a bracket is
  // just as filtered, and the toolbar badge counts conditions, not branches.
  const flatClauses = React.useMemo(() => dtFlattenClauses(filters), [filters]);
  const filteredFields = new Set(flatClauses.map((f) => f.field));
  // #393: when grouping is active, select-all covers only the VISIBLE leaf rows (leafRows excludes rows inside
  // collapsed groups), so a bulk action can't silently include rows the user can't see.
  const selRows = activeGroupBy.length ? leafRows : paged;
  // #540: select-all covers only the rows that CAN be selected. Without this the header box took a
  // tombstone row along with the live ones and the toolbar count included it - so the one gesture
  // that is meant to mean "everything actionable here" was the one most likely to be wrong. When
  // nothing on the page is selectable the header box has nothing to do, and renders disabled.
  const selectableRows = React.useMemo(
    () => (unselectable ? selRows.filter((r) => !unselectable.has(keyOf(r))) : selRows),
    [selRows, unselectable, keyOf]);
  const allSel = selectableRows.length > 0 && selectableRows.every((r) => selected.has(keyOf(r)));
  const someSel = selectableRows.some((r) => selected.has(keyOf(r)));
  function toggleAll() {
    commitSelection((n) => {
      if (allSel) selectableRows.forEach((r) => n.delete(keyOf(r)));
      else selectableRows.forEach((r) => n.add(keyOf(r)));
      return n;
    });
  }
  function toggleRow(k) {
    // #540: the invariant lives HERE as well as on the checkbox. Both of today's callers are that
    // checkbox's own handlers and both are already gated, so this line is currently unreachable and
    // no test can isolate it - which is the point: it is where a third caller (a keyboard shortcut,
    // Space on a navigated cell) finds the rule instead of reintroducing the hole. The pruned view
    // above is the part that is load-bearing now, and it covers what no gesture guard can: a row
    // that becomes unselectable WHILE ticked.
    if (!canSelectRow(k)) return;
    commitSelection((n) => { n.has(k) ? n.delete(k) : n.add(k); return n; });
  }
  // #350: expand/collapse a row's detail panel. Always fires onExpandedRowsChange; writes internal state
  // only when uncontrolled (mirrors commitPage). `k` is the row's keyOf(...) key.
  function toggleRowDetail(k) {
    const n = new Set(expandedSet); n.has(k) ? n.delete(k) : n.add(k);
    onExpandedRowsChange?.([...n]);
    if (!expandControlled) setInternalExpanded(n);
  }

  // Click-to-select (row or cell mode). Ignores clicks on interactive cell content.
  function handleRowClick(e, k, row) {
    if (selectionMode === "none") return;
    if (e.target.closest("button, a, input, select, .twc-dt__check, .twc-dt__editor-wrap")) return;
    if (selectionMode === "row") {
      if (!activeRowControlled) setActiveRow(k); // #324: controlled → the host drives the highlight via activeRowId
      onRowClick?.(row, k);
      commitActiveCell(null); // #395: clear the active cell (internal + notify) when a row is picked
    }
  }
  function handleCellClick(e, k, row, col) {
    if (selectionMode !== "cell") return;
    if (e.target.closest("button, a, input, select, .twc-dt__check, .twc-dt__editor-wrap")) return;
    const next = { key: k, field: col.field };
    commitActiveCell(next);
    setActiveRow(k);
    // #317: Shift+Click extends the rectangle from the existing anchor; a plain click starts a new one.
    if (!(e.shiftKey && anchorCell)) setAnchorCell(next);
    onCellClick?.(row[col.field], row, col.field);
  }

  // ---- Keyboard grid navigation (roving tabindex over data cells) ----
  // #589: returns whether it actually landed. Under windowing the target cell may not be mounted, and
  // a silent no-op here is what made Ctrl+End do nothing on a windowed grid; focusCellWindowed uses the
  // result to pre-scroll and retry. Existing callers ignore the value.
  function focusCell(r, c, opts) {
    const el = gridRef.current?.querySelector(`.twc-dt__td[data-r="${r}"][data-c="${c}"]`);
    if (!el) return false;
    // #392: in widget mode, land on the cell's single interactive control (APG grid pattern) so Enter/Space
    // act on it. A cell with 0 or >1 widgets (or an explicit `{ cell: true }`) focuses the <td> itself.
    if (cellNavigation === "widget" && !(opts && opts.cell)) {
      const w = dtCellWidgets(el);
      if (w.length === 1) { w[0].focus(); return true; }
    }
    el.focus();
    return true;
  }
  // #589: focus a cell windowing may not have mounted yet — pre-scroll from the prefix-sum, then retry
  // across frames until it exists (capped, and re-scrolling each frame so refined measurements
  // converge). Without this every keyboard move that crosses the window edge silently did nothing;
  // Ctrl+End was the visible case, and it also left the grid body with no focused cell to Tab back into.
  function focusCellWindowed(r, c) {
    if (focusCell(r, c)) return;
    if (!virtualizing || leafRows[r] == null) return;
    const rk = keyOf(leafRows[r], r);
    if (!scrollRowKeyIntoView(rk, "nearest")) return;
    let tries = 0;
    const land = () => {
      if (focusCell(r, c) || tries >= 30) return;
      tries += 1;
      scrollRowKeyIntoView(rk, "nearest");
      requestAnimationFrame(land);
    };
    requestAnimationFrame(land);
  }
  // #392 (review): leave widget interaction mode when focus exits the interacting cell (e.g. Tab past its last
  // widget), so `interacting` can never get stuck swallowing grid keys.
  function onGridBlur(e) {
    if (!interacting) return;
    const nextTd = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(".twc-dt__td[data-r]");
    const stillInside = nextTd && +nextTd.getAttribute("data-r") === interacting.r && +nextTd.getAttribute("data-c") === interacting.c;
    if (!stillInside) setInteracting(null);
  }
  // #410: in widget mode a cell's single control may be a COLLAPSED popup trigger ([aria-haspopup], not open),
  // which opens on ArrowDown + preventDefault — so the #391 defaultPrevented guard would otherwise stop the grid
  // moving down. Run Up/Down FIRST in the capture phase (before the trigger's bubble handler) so the grid owns
  // row movement on a collapsed trigger; Enter/Space still open it, and once open the #391 guard lets it navigate.
  function onGridKeyDownCapture(e) {
    if (cellNavigation !== "widget") return;
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const trg = e.target.closest && e.target.closest("[aria-haspopup]");
    if (!trg || trg.getAttribute("aria-expanded") === "true") return;
    if (!e.target.closest(".twc-dt__td[data-r]")) return;
    onGridKeyDown(e); // full roving move + preventDefault; the trigger's bubble handler then sees defaultPrevented and bails
  }
  function onGridKeyDown(e) {
    // #343: never hijack keys (clipboard Ctrl/Cmd+C/X/V, Arrow/Home/End nav) from a focused editable
    // target inside a cell — e.g. an <input>/<select>/<textarea> in a custom renderCell. Mirrors the
    // editable-target guard in handleCellClick/handleRowClick so typing/selection there stays native.
    if (e.target.closest("input, textarea, select, [contenteditable='true']")) return;
    // #558 follow-up: the row-resize handle owns its own keys. It became focusable, and #557 moved it
    // out of the checkbox cell into a data cell - so `.twc-dt__td[data-r]` now matches events coming
    // from it. Measured consequences before this guard: End and ArrowLeft/Right drove cell navigation
    // and ejected focus OFF the handle into a cell, and Enter/Space fired onRowClick /
    // onCellSelectionChange (DT_CELL_WIDGET_SEL has no [role="separator"], so the onWidget bail-out
    // below did not cover it). The COLUMN resizer never had this problem only because it lives in a
    // <th>, which that selector cannot match.
    if (e.target.closest(".twc-dt__row-resizer")) return;
    if (editing) return;
    // #391: a child widget that owns a popup (an in-cell Menu/Select trigger) already handled this key —
    // `defaultPrevented` covers the keys it consumes (Arrow/Enter/Space), and an open trigger's
    // `aria-expanded="true"` covers the ones it does not (ArrowLeft/Right, Home, End). Without this the grid
    // also moves cell focus, stranding the open popup. The grid's own aria-expanded controls (column ⋮, export,
    // row-expand) live outside a data cell, so the td lookup below already skips them.
    if (e.defaultPrevented) return;
    if (e.target.closest('[aria-expanded="true"]')) return;
    const td = e.target.closest(".twc-dt__td[data-r]");
    if (!td) return;
    // #392: widget mode — while interacting inside a multi-widget cell, keys act natively (Tab moves within
    // the cell); Escape leaves interaction mode and returns focus to the cell.
    if (cellNavigation === "widget" && interacting) {
      if (e.key === "Escape") { e.preventDefault(); const ic = interacting; setInteracting(null); focusCell(ic.r, ic.c, { cell: true }); }
      return;
    }
    // #318: spreadsheet clipboard on the selection (Ctrl/Cmd + C/X/V) before nav keys.
    if (enableClipboard && selectionMode === "cell" && (e.ctrlKey || e.metaKey)) {
      const k = e.key.toLowerCase();
      if (k === "c") { e.preventDefault(); copySelection(false); return; }
      if (k === "x") { e.preventDefault(); copySelection(true); return; }
      // #380: only intercept + read via the async Clipboard API where it exists (secure context). Otherwise
      // DON'T preventDefault — let the native paste fire so onGridPaste can read e.clipboardData (works on
      // an insecure origin, where the old preventDefault-then-readText path silently reported "Nothing to paste").
      if (k === "v") { if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.readText) { e.preventDefault(); pasteSelection(); } return; }
    }
    let r = +td.getAttribute("data-r"), c = +td.getAttribute("data-c");
    const maxR = leafRows.length - 1, maxC = ordered.length - 1;
    let handled = true;
    // #422: an in-cell control (button/link/switch/checkbox/…) owns Enter/Space in EVERY mode — let it
    // activate natively rather than the grid selecting the row/cell or opening the editor (the mouse path
    // already guards this via handleRowClick/handleCellClick's closest(...) check). onWidget is false when the
    // <td> itself is focused, so #392's td-focused Enter/Space and widget interaction entry are unaffected.
    const onWidget = e.target !== td && !!e.target.closest(DT_CELL_WIDGET_SEL);
    if (onWidget && (e.key === "Enter" || e.key === " ")) return;
    // #392: widget-mode interaction entry — on a <td>-focused cell, Enter/F2 enters interaction mode for a
    // multi-widget cell, or activates the sole widget.
    if (cellNavigation === "widget" && !onWidget && (e.key === "F2" || e.key === "Enter")) {
      const ws = dtCellWidgets(td);
      if (ws.length > 1) { e.preventDefault(); setInteracting({ r, c }); ws[0].focus(); return; }
      if (ws.length === 1 && e.key === "Enter") { e.preventDefault(); ws[0].click(); return; }
    }
    switch (e.key) {
      case "ArrowDown": r = Math.min(r + 1, maxR); break;
      case "ArrowUp": r = Math.max(r - 1, 0); break;
      case "ArrowRight": c = Math.min(c + 1, maxC); break;
      case "ArrowLeft": c = Math.max(c - 1, 0); break;
      case "Home": c = e.ctrlKey ? (r = 0, 0) : 0; break;
      case "End": c = maxC; if (e.ctrlKey) r = maxR; break;
      case "Enter": case " ": {
        const col = ordered[c];
        if (col && isCellEditable(col, leafRows[r])) { e.preventDefault(); beginEdit(keyOf(leafRows[r], r), col, leafRows[r]); return; }
        if (selectionMode === "cell") { e.preventDefault(); handleCellClick({ target: td }, keyOf(leafRows[r], r), leafRows[r], ordered[c]); return; }
        if (selectionMode === "row") { e.preventDefault(); const rk = keyOf(leafRows[r], r); if (!activeRowControlled) setActiveRow(rk); onRowClick?.(leafRows[r], rk); return; }
        handled = false; break;
      }
      default: handled = false;
    }
    if (handled) {
      e.preventDefault(); setFocus({ r, c }); focusCellWindowed(r, c);
      // #317: keyboard nav moves the cell selection. Shift+Arrow/Home/End extends the rectangle from the
      // anchor (move the active corner only); a plain move starts a new single-cell selection (anchor = active).
      if (selectionMode === "cell") {
        const nk = keyOf(leafRows[r], r), col = ordered[c];
        if (col) { const nc = { key: nk, field: col.field }; commitActiveCell(nc); setActiveRow(nk); if (!e.shiftKey) setAnchorCell(nc); }
      }
    }
  }
  React.useEffect(() => { setFocus((f) => ({ r: Math.min(f.r, Math.max(0, leafRows.length - 1)), c: Math.min(f.c, Math.max(0, ordered.length - 1)) })); }, [leafRows.length, ordered.length, pageVal]);
  // #392: widget mode keeps the grid body a single Tab stop. renderCell content is host-supplied and can't take
  // a roving React tabIndex, so this is a DOM pass: every data-cell widget is set tabindex=-1 except the one in
  // the active cell (which becomes the roving 0); a cell with no widget lets its <td> carry the 0. No-op unless
  // widget mode is on (the default 'cell' path renders the roving tabIndex on the <td> and never runs this).
  React.useLayoutEffect(() => {
    if (cellNavigation !== "widget") return;
    const grid = gridRef.current;
    if (!grid) return;
    grid.querySelectorAll(".twc-dt__td[data-r]").forEach((td) => {
      const r = +td.getAttribute("data-r"), c = +td.getAttribute("data-c");
      const active = r === focus.r && c === focus.c;
      // In interaction mode the ACTIVE-multi-widget cell exposes ALL its widgets so Tab cycles among them.
      const interactingHere = interacting && interacting.r === r && interacting.c === c;
      const ws = td.querySelectorAll(DT_CELL_WIDGET_SEL);
      ws.forEach((w, i) => { if (w.getAttribute("aria-hidden") !== "true") w.tabIndex = interactingHere ? 0 : (active && i === 0 ? 0 : -1); });
      // A cell with no widget keeps the roving 0 on the <td> itself; otherwise the widget carries it.
      td.tabIndex = active && ws.length === 0 ? 0 : -1;
    });
    // `scrollTop` dep: a virtualized grid mounts new rows on scroll (leafRows is a stable ref), so re-run the
    // roving pass or scrolled-in widgets keep their default (tabbable) tabIndex — breaking the single-Tab-stop.
    // `loading` dep (#460 review): the SAME failure, via the loading pass. The skeleton <td>s carry no
    // data-r, so this pass matches nothing while loading; when it ends React mounts fresh <tr>s whose
    // widgets all carry their default (tabbable) tabIndex and whose <td>s all carry -1. Nothing else in
    // these deps moves - `leafRows` is memoized off unchanged rows since #460, which is exactly what
    // stopped this effect re-running on every render and made the gap reachable - so every action button
    // in every row became a Tab stop and a widget-less roving cell could not be tabbed to at all.
    // #392 (review 2): `vWindow` is memoized on [virtualizing, offsets, middleRows.length, vh,
    // scrollTop, overscan], so the MOUNTED row set moves on more than scrollTop alone. `measureTick`
    // (the post-paint real-row-height measurement, which widens the window on first paint) and
    // `viewportH` (a container resize) both change it, and neither was listed - so rows that mounted
    // for those reasons kept their default, tabbable widget tabIndex. `pinnedRows` remounts rows into
    // the pinned sections for the same reason.
  }, [cellNavigation, focus.r, focus.c, leafRows, ordered, pageVal, interacting, hidden, pins, scrollTop, loading, measureTick, viewportH, pinnedRows]);

  const selectedRows = React.useMemo(() => rows.filter((r, i) => selected.has(keyOf(r, i))), [rows, selected]);
  const selKeys = React.useMemo(() => [...selected], [selected]); // #322: stable keys array for predicates/callback
  // #322: report the checkbox row selection (keys + rows) when it changes — the row-mode analogue of
  // onCellSelectionChange, so a consumer can drive a batch action's disabled state itself.
  const onRowSelRef = React.useRef(onRowSelectionChange); onRowSelRef.current = onRowSelectionChange;
  const prevRowSelSigRef = React.useRef("");
  React.useEffect(() => {
    const cb = onRowSelRef.current; if (!cb) return;
    const sig = selKeys.join(",");
    if (sig === prevRowSelSigRef.current) return;
    prevRowSelSigRef.current = sig;
    cb(selKeys, selectedRows);
  }, [selKeys, selectedRows]);
  // #324: scroll the controlled active row into view when it changes (block: "nearest" → minimal scroll,
  // no page jump; instant, so no motion for reduced-motion users). Only when controlled + enabled + non-null.
  // #460: resolve the active row to an index at render scope and key the effect on that primitive -
  // the #429 fix, which had only been applied to the cell path. Keyed on the `keyIndex` Map identity
  // this effect re-ran on EVERY render (the Map was rebuilt each time), so any unrelated re-render -
  // an overflow tooltip opening, a parent state change - yanked a scrolled-away grid back to the
  // active row, and scrollIntoView walked up and scrolled the host page with it. The primitive still
  // changes when a server-mode page fetch mounts the row, which is what #395 needed.
  const revealRowRi = activeRowVal != null ? keyIndex.get(activeRowVal) : undefined;
  React.useEffect(() => {
    if (!activeRowControlled || !scrollActiveRowIntoView || activeRowId == null) return undefined;
    // #590: `data-active` is only rendered in row selection mode, so this reveal has always been inert
    // in the others. A cell-mode grid that passes activeRowId for its own bookkeeping must not start
    // scrolling itself now that the path no longer needs a mounted element to act on.
    if (selectionMode !== "row") return undefined;
    let raf = 0, tries = 0;
    const reveal = () => {
      const el = gridRef.current && gridRef.current.querySelector('.twc-dt__row[data-active="true"]');
      if (el) {
        // Mounted: still scrollIntoView. The cell path deliberately avoids it (#395, it scrolls the host
        // PAGE), but here that page scroll is the shipped behaviour of a prop defaulting to true - a grid
        // below the fold pulls the page to itself today - so changing it would be a silent regression for
        // every existing consumer. Only the unmounted branch below is new.
        if (el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
        return;
      }
      // #590: not in the DOM. Under windowing that is the ordinary case for a row the host just selected
      // from a canvas or an outline beside the grid, and the old lone querySelector found nothing and
      // gave up - so the reveal worked only while the list was short enough not to need windowing, and
      // failed silently on exactly the long lists that motivated turning it on. Resolve the position
      // from the `offsets` prefix-sum instead, re-scrolling each frame so refined measurements converge.
      if (!virtualizing || tries >= 30) return;
      tries += 1;
      if (scrollRowKeyIntoView(activeRowVal, "nearest")) raf = requestAnimationFrame(reveal);
    };
    reveal();
    // The rAF has to be cancelled, which this effect never had to do before: dragging a selection across
    // a host canvas would otherwise leave one live retry loop per row passed through, each still
    // scrolling the grid, and they would fight each other for up to 30 frames.
    return () => { if (raf) cancelAnimationFrame(raf); };
    // #460 (review): `loading` is a dep because the body renders SKELETON rows instead of the real
    // ones while it is true, so no [data-active] row exists to reveal. revealRowRi is derived from
    // keyIndex, which still holds the row, so it does not change when loading flips - without this
    // the reveal was lost for good after any load that happened while activeRowId was set. (Keying on
    // the Map identity used to mask that by re-running on every render.)
    // Keyed on primitives only (#460). NOTHING from the windowing state - scrollTop, vWindow,
    // measureTick - may join this list: the effect would re-run on every wheel tick and yank the
    // viewport back to the active row, leaving the grid unscrollable for as long as activeRowId is set.
    // The retry loop sees fresh measurements through the refs instead (#429's reason, same shape).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRowId, activeRowControlled, scrollActiveRowIntoView, revealRowRi, loading, selectionMode, virtualizing]);
  // #395: reveal the controlled active cell inside the grid's OWN scroller (never scrollIntoView, which would
  // scroll the page). Works in any selectionMode, on both axes, honours the sticky header + pinned columns,
  // and re-runs when rows change so a server-mode page fetch — or a virtualized row mounting — lands on it.
  // #421: resolve the reveal options to primitives at render scope, so the effect can key on them instead of the
  // `scrollActiveCellIntoView` object identity (an inline `{ block: "center" }` would otherwise re-reveal — pull
  // the grid back — on every unrelated host render).
  const revealOn = !!scrollActiveCellIntoView;
  const revealBlock = (scrollActiveCellIntoView && typeof scrollActiveCellIntoView === "object" && scrollActiveCellIntoView.block === "center") ? "center" : "nearest";
  const revealInline = (scrollActiveCellIntoView && typeof scrollActiveCellIntoView === "object" && scrollActiveCellIntoView.inline === "center") ? "center" : "nearest";
  // #429: resolve the target's row/column INDICES at render scope so the effect keys on those primitives instead
  // of the `keyIndex`/`cellColIndex` object identities. The reveal then fires once per (activeCell, position)
  // change — an unrelated host render, or a no-op refetch that leaves the row at the same ri/ci, no longer
  // re-reveals and scrolls the user back; a server-mode page landing (ri undefined→number) or a column reorder
  // (ci change) still re-reveals because the resolved index actually changes.
  const revealRi = activeCellVal ? keyIndex.get(activeCellVal.key) : undefined;
  const revealCi = activeCellVal ? cellColIndex(activeCellVal.field) : -1;
  // #429: the virtualized pre-scroll below reads `offsets`/`keyIndexMid` through refs (kept fresh every render)
  // rather than the effect deps — so its rAF retry loop CONVERGES on refined row measurements as the estimated
  // landing band mounts and re-measures (a stale closure would pre-scroll to the estimate, miss the target, and
  // spin forever), while the effect itself still keys only on the resolved-index primitives (no re-reveal on an
  // unrelated render / no-op refetch).
  // #589: these two moved up beside `offsets` itself (as offsetsRef / midIndexRef) so the row reveal
  // and the keyboard can share them. Same values, same freshness contract.
  React.useEffect(() => {
    if (!revealOn || !activeCellVal) return undefined;
    const block = revealBlock, inline = revealInline;
    const ri = revealRi, ci = revealCi;
    if (ri == null || ci < 0) return undefined;
    let raf = 0, tries = 0; // cap the pre-scroll retries so a target that never mounts can't spin the rAF forever
    const reveal = () => {
      const sc = scrollRef.current; if (!sc) return;
      const td = gridRef.current && gridRef.current.querySelector(`.twc-dt__td[data-r="${ri}"][data-c="${ci}"]`);
      if (td) {
        const scR = sc.getBoundingClientRect(), tR = td.getBoundingClientRect();
        if (block === "center") { const mid = (scR.top + headH + scR.bottom) / 2; sc.scrollTop += (tR.top + tR.height / 2) - mid; }
        else if (tR.top < scR.top + headH) sc.scrollTop -= (scR.top + headH - tR.top);
        else if (tR.bottom > scR.bottom) sc.scrollTop += (tR.bottom - scR.bottom);
        if (!td.getAttribute("data-pin")) { // a sticky pinned cell reports its stuck position — don't chase it
          let leftInset = 0, rightInset = 0;
          gridRef.current.querySelectorAll('thead .twc-dt__th[data-pin="left"]').forEach((th) => { leftInset += th.offsetWidth; });
          gridRef.current.querySelectorAll('thead .twc-dt__th[data-pin="right"]').forEach((th) => { rightInset += th.offsetWidth; });
          if (inline === "center") { const midX = (scR.left + leftInset + scR.right - rightInset) / 2; sc.scrollLeft += (tR.left + tR.width / 2) - midX; }
          else if (tR.left < scR.left + leftInset) sc.scrollLeft -= (scR.left + leftInset - tR.left);
          else if (tR.right > scR.right - rightInset) sc.scrollLeft += (tR.right - (scR.right - rightInset));
        }
      } else if (virtualizing && offsetsRef.current) { // target row not mounted yet — pre-scroll from the prefix-sum, then re-reveal
        const off = offsetsRef.current; // read fresh each retry so refined measurements converge
        const mi = midIndexRef.current.get(activeCellVal.key);
        if (mi != null && off[mi] != null && tries < 30) { tries += 1; sc.scrollTop = Math.max(0, off[mi] - (block === "center" ? sc.clientHeight / 2 : headH)); raf = requestAnimationFrame(reveal); }
      }
    };
    reveal();
    return () => { if (raf) cancelAnimationFrame(raf); };
    // #395/#421/#429: key on the activeCell + option + resolved-index PRIMITIVES (not the object identities) so a
    // controlled inline `activeCell={{…}}` / `scrollActiveCellIntoView={{…}}`, an unrelated parent render, or a
    // no-op refetch doesn't re-run — and re-center — the reveal. The virtualized pre-scroll reads offsets/keyIndexMid
    // through refs (above) so its retry loop still converges on fresh measurements without re-keying the effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    // #460 (review 2): `loading` for the same reason as the row reveal. While loading, the tbody holds
    // at most 8 skeleton rows, so the scroller's content height collapses and the browser clamps its
    // scrollTop to 0; when the real rows remount with an unchanged `rows` reference, nothing else in
    // these deps has moved (revealRi comes from keyIndex, virtualizing is false unless `virtualized`,
    // headH only changes under rowPinning), so the reveal never re-ran and the grid stayed at the top.
  }, [activeCellVal?.key, activeCellVal?.field, revealOn, revealBlock, revealInline, revealRi, revealCi, virtualizing, headH, loading]);
  // #421: a host-driven activeCell change (in any mode) collapses the selection to that cell and moves the roving
  // focus there, so a "jump to cell" doesn't extend a rectangle from the last-clicked anchor or leave arrow-nav
  // behind. Guarded by selfCellSigRef (don't clobber the grid's own click/arrow/Shift+Arrow updates) AND by
  // jumpAppliedRef so it applies ONCE per activeCell value — `keyIndex` is in the deps (server-mode retry while
  // the target row is unmounted) but its identity churns each render, and this effect setStates, so without the
  // applied-guard the setFocus re-render would re-run the effect forever. commitActiveCell clears the ref on each
  // grid move so a repeat host jump to a cell the grid has since left still re-applies.
  React.useEffect(() => {
    if (!activeCellControlled || !activeCellVal) { jumpAppliedRef.current = null; return; }
    const sig = activeCellVal.key + "\u0000" + activeCellVal.field;
    if (sig === selfCellSigRef.current || sig === jumpAppliedRef.current) return;
    const ri = keyIndex.get(activeCellVal.key), ci = cellColIndex(activeCellVal.field);
    if (ri == null || ci < 0) return; // not rendered yet (server mode) — retry when keyIndex updates
    jumpAppliedRef.current = sig;
    if (selectionMode === "cell") setAnchorCell(activeCellVal);
    setFocus({ r: ri, c: ci });
    const grid = gridRef.current; // only move DOM focus when the grid already has it (an external stepper button keeps focus)
    if (grid && grid.contains(document.activeElement) && grid !== document.activeElement) focusCell(ri, ci);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCellControlled, selectionMode, activeCellVal?.key, activeCellVal?.field, keyIndex, cellColIndex]);
  function clearSelection() { commitSelection(() => new Set()); }

  // ---- Inline editing ----
  const [editing, setEditing] = React.useState(null); // { key, field, value }
  // #390: a custom renderEditCell can stage its draft here (via the `setDraft` arg) so click-away commits it
  // spreadsheet-style, exactly like the built-in editor. Editors that never stage keep the old cancel-on-away.
  const stagedEditRef = React.useRef(null);
  // #396: fire an observability signal at every edit transition (imperative, not an effect — an effect on
  // `editing` can't tell a commit from a cancel). `editStoppedRef` guards against a double stop-signal when a
  // renderEditCell editor calls its cancel()/commit() and the same synchronous keydown also reaches the wrapper.
  const onEditingChangeRef = React.useRef(onEditingChange); onEditingChangeRef.current = onEditingChange;
  const editStoppedRef = React.useRef(false);
  // #236: a `renderEditCell` column is editable too (unless `editable: false`).
  // #424: column-level CAPABILITY test — a function `editable` counts as editable-capable here…
  const isColEditable = (c) => c.type !== "actions" && c.editable !== false && (c.editable === true || typeof c.editable === "function" || c.renderEditCell != null || editMode);
  // …and this per-cell gate additionally runs a function `editable(row, { field })`, so a column can be
  // editable only on the rows that satisfy a predicate (mirrors cellStyle/cellClassName). A false result
  // behaves exactly like editable:false for that cell (no editor on Enter/F2/double-click, skipped by paste/cut/batch).
  const isCellEditable = (c, row) => isColEditable(c) && (typeof c.editable !== "function" || !!c.editable(row, { field: c.field }));

  // #390/#394: the shared onRowUpdate + onRowsChange tail, so single-key, multi-key and clipboard writes agree.
  function applyRowUpdate(rowKey, updated, orig, field) {
    onRowUpdate?.(updated, orig, field);
    if (onRowsChange && rows.some((r, i) => keyOf(r, i) === rowKey)) {
      onRowsChange(rows.map((r, i) => (keyOf(r, i) === rowKey ? updated : r)));
    }
  }

  function beginEdit(rowK, col, row) {
    if (!isCellEditable(col, row)) return; // #424: catch-all per-row gate (covers Enter/F2/double-click)
    // #396: a double-click INSIDE an open editor bubbles to the cell's onDoubleClick — ignore it so we don't
    // re-fire onEditingChange("start") without a commit/cancel and reset the in-progress value to the row's.
    if (editing && editing.key === rowK && editing.field === col.field) return;
    stagedEditRef.current = null;
    editStoppedRef.current = false;
    setEditing({ key: rowK, field: col.field, value: row[col.field] ?? "" });
    onEditingChangeRef.current?.({ key: rowK, field: col.field }, "start");
  }
  function cancelEdit() { const cur = editing; stagedEditRef.current = null; setEditing(null); if (cur && !editStoppedRef.current) { editStoppedRef.current = true; onEditingChangeRef.current?.(null, "cancel"); } }
  // #390: `patch` (from commitPatch) writes several stored keys at once; otherwise the single `field` is written.
  function commitEdit(override, patch) {
    if (!editing) return;
    const cur = editing;
    const col = colByField[editing.field];
    // #359: resolve from leafRows (which includes tree children) so a client-tree child edit resolves and
    // fires onRowUpdate; the array-persist below can only carry top-level rows.
    const row = leafRows.find((r, i) => keyOf(r, i) === editing.key);
    stagedEditRef.current = null;
    setEditing(null);
    if (!editStoppedRef.current) { editStoppedRef.current = true; onEditingChangeRef.current?.(null, "commit"); } // #396: fire once, before the no-op early return, so every commit reports
    if (!row) return;
    if (patch) {
      // #390: multi-key edit — no-op only when every patched key is unchanged; else write the merged row.
      if (Object.keys(patch).every((k) => row[k] === patch[k])) return;
      applyRowUpdate(cur.key, { ...row, ...patch }, row, cur.field);
      return;
    }
    let next = override !== undefined ? override : editing.value;
    if (col?.type === "number") { next = next === "" ? null : Number(next); if (Number.isNaN(next)) next = null; }
    if (row[editing.field] === next) return;
    applyRowUpdate(cur.key, { ...row, [editing.field]: next }, row, cur.field);
  }
  function onEditKey(e) {
    if (e.key === "Enter") { e.preventDefault(); commitEdit(); }
    else if (e.key === "Escape") { e.preventDefault(); cancelEdit(); }
  }

  // ---- Batch edit: update one or more columns across all selected rows at once ----
  // #244: `batchEditFields` allow-lists which columns the built-in editor offers (independent of
  // `editable`, so trimming the editor never disables inline cell editing).
  const batchEditKey = batchEditFields ? batchEditFields.join("\u0000") : "";
  const batchEditableCols = React.useMemo(
    () => {
      const base = cols.filter((c) => c.type !== "actions" && (c.editable ?? (editMode && c.editable !== false)));
      return batchEditFields ? base.filter((c) => batchEditFields.includes(c.field)) : base;
    },
    [cols, editMode, batchEditKey], // eslint-disable-line react-hooks/exhaustive-deps
  );
  // #433: which selected rows the predicate can actually be tested against — the same universe `applyBatchEdit`
  // resolves. That is the union of the `rows` array (the whole dataset in client mode, the loaded page in server
  // mode) and `leafRows` (what is rendered, which adds client row-tree children); testing against only one of the
  // two would miss selected rows on another client page, or selected sub-rows. `hasUntestable` flags a selection
  // holding a key neither can resolve — a server-mode cross-page selection — which cannot be predicate-tested in
  // the browser at all.
  const batchSel = React.useMemo(() => {
    // `leafRows` is a fresh slice every render in the paginated path, so this memo effectively re-runs each time —
    // bail out before walking the dataset in the case that dominates (nothing selected), returning a stable value
    // so `batchEditableColsSel` below doesn't churn either.
    if (!selected.size) return EMPTY_BATCH_SEL;
    const testable = [], resolved = new Set();
    const take = (r, i) => { const k = keyOf(r, i); if (selected.has(k) && !resolved.has(k)) { resolved.add(k); testable.push(r); } };
    for (let i = 0; i < rows.length && resolved.size < selected.size; i++) take(rows[i], i);
    for (let i = 0; i < leafRows.length && resolved.size < selected.size; i++) take(leafRows[i], i);
    // Only a grid that can have rows it hasn't loaded gets the "can't test it here — the host enforces it
    // server-side" escape hatch. In client mode `rows` holds every page, so a key that resolves in neither array is
    // a STALE selection (a row the host removed, or a row-tree child whose parent was collapsed) with no server
    // behind it: treating that as untestable would silently disable the #428 guard and let a predicate-locked cell
    // be reported as safe to write.
    let hasUntestable = false;
    if (serverMode) for (const k of selected) if (!resolved.has(k)) { hasUntestable = true; break; }
    return { testable, hasUntestable };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, leafRows, selected, serverMode]);
  // #428: a per-row `editable` predicate column is offered to the batch editor only when at least one SELECTED
  // row passes it — a function is truthy, so `batchEditableCols` alone would list a clause that writes nothing.
  // Static (non-function) columns always qualify. Drives the "Add a column…" picker.
  // #433: ...but a SERVER-MODE selection holding rows on a page we haven't loaded admits the column unconditionally
  // (see `batchSel` — client mode never sets that flag). `applyBatchEdit` already forwards those keys for the host
  // to enforce server-side, so withholding the column made the picker's contents depend on which page happened to be
  // on screen — paging away silently dropped every function-`editable` column, and with it the ability to apply one.
  const batchEditableColsSel = React.useMemo(
    () => batchEditableCols.filter((c) => typeof c.editable !== "function" || batchSel.hasUntestable || batchSel.testable.some((r) => c.editable(r, { field: c.field }))),
    [batchEditableCols, batchSel],
  );
  // #249: the built-in editor is available on its own — it no longer needs a `batchActions` entry to exist.
  const hasBatchEditor = showBatchEdit && batchEditableCols.length > 0;
  const [batchEdit, setBatchEdit] = React.useState(null); // { fields: {field:true}, values: {field:val} }
  const [batchEditPos, openBatchEdit, closeBatchEdit] = useFloating();

  function openBatchEditor(el) {
    setBatchEdit({ fields: {}, values: {} });
    openBatchEdit(el, "left", 320);
  }
  // Outside-click / Escape closes the batch-edit panel.
  React.useEffect(() => {
    if (!batchEdit) return;
    const close = () => { setBatchEdit(null); closeBatchEdit(); };
    // #250: twico overlays (Select/Combobox listboxes) PORTAL to <body> as `.twc-pop`, a subtree disjoint
    // from this inline popover — exempt them or an option's bubbling mousedown dismisses the editor before
    // its onClick fires (the built-in "Add a column…" Select portals too, so the editor died on first use).
    // Mirrors the inline cell editor's guard.
    const onDown = (e) => { if (!e.target.closest(".twc-dt__pop") && !e.target.closest(".twc-dt__batch") && !e.target.closest(".twc-pop")) close(); };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("mousedown", onDown); document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [batchEdit]);
  // The editor targets the current selection, so if the selection empties (rows
  // deselected, cleared, or removed) while it's open, close it — never show
  // "Edit 0 selected rows" / "Apply to 0".
  React.useEffect(() => {
    if (batchEdit && selected.size === 0) { setBatchEdit(null); closeBatchEdit(); }
  }, [batchEdit, selected.size, closeBatchEdit]);

  function applyBatchEdit() {
    if (!batchEdit) return;
    // #428: build the patch from the selection-aware set so a picked-then-inapplicable predicate column (its
    // selected rows changed after it was added) is dropped from `patch` rather than shipped as a dead field.
    const active = batchEditableColsSel.filter((c) => batchEdit.fields[c.field]);
    if (!active.length) { setBatchEdit(null); closeBatchEdit(); return; }
    const patch = {};
    active.forEach((c) => {
      let v = batchEdit.values[c.field];
      if (c.type === "number" || c.type === "currency") { v = v === "" || v == null ? null : Number(v); if (Number.isNaN(v)) v = null; }
      patch[c.field] = v;
    });
    const selKeys = new Set(selected);
    const loadedSel = new Set(); // selected keys present on the currently loaded page
    const changedRows = []; // authoritative, per-cell: each row carries exactly the fields it may change
    const safeKeys = []; // #428: keys a `keys × patch` write can safely apply the WHOLE patch to (see below)
    // #432: the merge into `changedRows` loses the per-row SUBSET that was applied, and a row on which nothing
    // was editable appears in no list at all — so a host can neither do a cell-precise per-row write nor tell the
    // user how many of their selection were left alone. Both are already computed here; report them in `detail`.
    const rowPatches = []; // { key, patch } — aligned 1:1 with changedRows
    const skippedKeys = []; // selected + loaded, but NO picked column was editable → nothing written
    const nextAll = rows.map((r, i) => {
      const k = keyOf(r, i);
      if (!selKeys.has(k)) return r;
      loadedSel.add(k);
      // #424: a function `editable` column only writes the rows it permits; a static column applies to all.
      const rowPatch = {};
      let allEditable = true;
      for (const c of active) {
        if (typeof c.editable !== "function" || c.editable(r, { field: c.field })) rowPatch[c.field] = patch[c.field];
        else allEditable = false;
      }
      // #428: `patch` is column-uniform and `keys` is a flat list, so the (patch, keys) pair cannot express
      // per-cell gating for a MIXED batch (a row editable on one picked column but not another). To keep a
      // `keys × patch` write safe (never touching a locked cell), a loaded row is a safe key only when EVERY
      // picked column is editable on it; rows editable on only some columns are still reported fully — per cell —
      // through `changedRows` (which onRowsChange also gets). For a single picked column, or an all-static batch,
      // this equals "every changed key" (the common case, incl. the #428 repro).
      if (allEditable) safeKeys.push(k);
      if (!Object.keys(rowPatch).length) { skippedKeys.push(k); return r; }
      const updated = { ...r, ...rowPatch };
      changedRows.push(updated);
      rowPatches.push({ key: k, patch: rowPatch });
      return updated;
    });
    // #428: a selected key NOT on the loaded page can't be predicate-tested client-side, so it is kept (server-mode
    // cross-page: the host applies + enforces the predicate server-side).
    // #432: but a key the grid RENDERED while the top-level `rows` doesn't contain it — a client row-tree sub-row
    // (#359), which carries its own select checkbox — IS testable, and blindly trusting it would report a
    // predicate-locked cell as safe for a `keys × patch` write. Resolve those through keyIndex/leafRows and gate
    // them like a loaded row: only a fully-editable sub-row is a safe key; one nothing applies to is reported as
    // skipped. They stay out of changedRows/rowPatches — `onRowsChange` takes the top-level array and can't express
    // a nested child, so the grid can't apply them optimistically (same as an off-page key) and the 1:1 alignment
    // between rowPatches and changedRows holds.
    for (const k of selKeys) {
      if (loadedSel.has(k)) continue;
      const li = keyIndex.get(k);
      const sub = li == null ? null : leafRows[li];
      // #433: forward an unresolvable key only when the grid can actually HAVE unloaded rows. In server mode that
      // is a cross-page selection the host will apply + enforce. In client mode `rows` holds every page, so a key
      // resolving nowhere is a stale selection (row removed, or a row-tree child whose parent is collapsed) with no
      // server behind it — declaring it safe would hand a `keys × patch` host a predicate-locked cell to write.
      if (!sub) { if (serverMode) safeKeys.push(k); continue; }
      let allEditable = true, anyEditable = false;
      for (const c of active) {
        if (typeof c.editable !== "function" || c.editable(sub, { field: c.field })) anyEditable = true;
        else allEditable = false;
      }
      if (allEditable) safeKeys.push(k);
      if (!anyEditable) skippedKeys.push(k);
    }
    // #432: additive 4th arg — `rowPatches` (the exact per-row subset, before the merge into changedRows) and
    // `skippedKeys` (loaded selection that nothing applied to, so a host can report "Updated N · M skipped"
    // without shadowing the selection). Existing 3-arg handlers are unaffected.
    onBatchUpdate?.(changedRows, patch, safeKeys, { rowPatches, skippedKeys });
    onRowsChange?.(nextAll);
    setBatchEdit(null); closeBatchEdit();
  }

  // #318: spreadsheet clipboard (Ctrl/Cmd + C/X/V) on cells, gated by enableClipboard + selectionMode "cell".
  const [clipboardMsg, setClipboardMsg] = React.useState("");
  const clipboardRef = React.useRef(null); // last IN-APP copy: { tsv, colTypes } so paste can enforce source→target copyType
  // #320: visible feedback — a transient in-grid toast + a brief cell flash, on top of the SR-only aria-live.
  const [clipFx, setClipFx] = React.useState(null); // { msg, rect } | null
  const clipFxTimer = React.useRef(null);
  const onCellsCopyRef = React.useRef(onCellsCopy); onCellsCopyRef.current = onCellsCopy;
  const onCellsPasteRef = React.useRef(onCellsPaste); onCellsPasteRef.current = onCellsPaste;
  const onCellsCommitRef = React.useRef(onCellsCommit); onCellsCommitRef.current = onCellsCommit; // #394
  React.useEffect(() => () => { if (clipFxTimer.current) clearTimeout(clipFxTimer.current); }, []);
  const announceClip = (msg, rect) => {
    setClipboardMsg(msg);                    // aria-live (screen readers)
    setClipFx({ msg, rect: rect || null });  // visible toast + cell-flash
    if (clipFxTimer.current) clearTimeout(clipFxTimer.current);
    clipFxTimer.current = setTimeout(() => setClipFx(null), 1600);
  };
  // A column's opaque paste-compat token; defaults to a number-vs-text bucket by col.type.
  const copyTypeOf = (col) => (col && col.copyType != null ? col.copyType : (col && col.type === "number" ? "number" : "text"));
  const writeClipboard = (text) => {
    const execFallback = () => {
      if (typeof document === "undefined") return;
      const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.focus(); ta.select();
      // removeChild in `finally` so a throwing execCommand can't leak the hidden textarea into <body>.
      try { document.execCommand("copy"); } catch { /* ignore */ } finally { if (ta.parentNode) ta.parentNode.removeChild(ta); }
    };
    try {
      // writeText returns a Promise — a rejection (NotAllowedError) is ASYNC, so .catch() the fallback
      // (a bare try/catch would miss it and leave an unhandled rejection).
      if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).catch(execFallback);
    } catch { /* fall through to execCommand */ }
    execFallback();
    return Promise.resolve();
  };
  // Apply a Map<rowKey, {field: value}> in ONE pass → a single onRowsChange (never N), mirroring applyBatchEdit.
  // #394: when `onCellsCommit` is supplied and `meta` is passed, report the whole paste/cut as ONE grouped call
  // instead of looping onRowUpdate per cell — so a host persisting through onRowUpdate isn't hit with N writes.
  const writeCellPatches = (patchByKey, meta) => {
    if (!patchByKey.size) return 0;
    // #359: fire onRowUpdate for every patched row in the RENDERED leaf set (includes tree children).
    let count = 0;
    const grouped = onCellsCommitRef.current && meta ? [] : null;
    leafRows.forEach((r, i) => {
      const patch = patchByKey.get(keyOf(r, i)); if (!patch) return;
      const updated = { ...r, ...patch };
      if (grouped) grouped.push({ key: keyOf(r, i), row: updated, patch });
      else for (const f of Object.keys(patch)) onRowUpdate?.(updated, r, f);
      count++;
    });
    if (grouped && grouped.length) onCellsCommitRef.current(grouped, meta); // one call for the whole batch
    // The array persist (onRowsChange) can only carry top-level rows; children persist via onRowUpdate above.
    if (onRowsChange) {
      let anyTop = false;
      const nextAll = rows.map((r, i) => { const patch = patchByKey.get(keyOf(r, i)); if (!patch) return r; anyTop = true; return { ...r, ...patch }; });
      if (anyTop) onRowsChange(nextAll);
    }
    return count;
  };
  // Rectangle of the current selection (or the single active cell) as rows of {key,field,col,value}.
  const rectCells = () => {
    if (!cellRect) return null;
    const out = [];
    for (let r = cellRect.r0; r <= cellRect.r1; r++) { const row = leafRows[r]; if (!row) continue; const line = []; for (let c = cellRect.c0; c <= cellRect.c1; c++) { const col = ordered[c]; if (col) line.push({ key: keyOf(row, r), field: col.field, col, row, value: getColVal(col, row) }); } out.push(line); }
    return out.length ? out : null;
  };
  const copySelection = (cut) => {
    const grid = rectCells(); if (!grid) return;
    const tsv = grid.map((line) => line.map((cell) => (cell.value == null ? "" : String(cell.value))).join("\t")).join("\n");
    // Keep the raw value matrix too: an in-app paste uses it directly, so a cell containing a tab/newline
    // round-trips faithfully instead of being corrupted by re-parsing the TSV.
    clipboardRef.current = { tsv, colTypes: grid[0].map((cell) => copyTypeOf(cell.col)), matrix: grid.map((line) => line.map((cell) => cell.value)) };
    writeClipboard(tsv);
    const n = grid.reduce((a, line) => a + line.length, 0);
    onCellsCopyRef.current?.(grid.flatMap((line) => line.map((cell) => ({ key: cell.key, field: cell.field }))), { cut: !!cut }); // #320
    if (cut) {
      const patchByKey = new Map(); let clearable = 0;
      for (const line of grid) for (const cell of line) { if (!isCellEditable(cell.col, cell.row)) continue; clearable++; const p = patchByKey.get(cell.key) || {}; p[cell.field] = cell.col.type === "number" ? null : ""; patchByKey.set(cell.key, p); }
      writeCellPatches(patchByKey, { source: "cut" });
      announceClip(`Cut ${clearable} cell${clearable === 1 ? "" : "s"}${clearable < n ? `, ${n - clearable} read-only kept` : ""}`, cellRect);
    } else {
      announceClip(`Copied ${n} cell${n === 1 ? "" : "s"}`, cellRect);
    }
  };
  // Apply pasted TSV text to the cell rectangle. Shared by the async readText path (pasteSelection) and the
  // native `paste` event path (onGridPaste) so both write cells through exactly the same logic (#380).
  const applyPastedText = (text) => {
    if (text == null || !cellRect) return;
    // Enforce source→target copyType only for an IN-APP copy (same TSV we wrote); external pastes have no
    // source metadata, so they rely on the per-column number coercion below (a wrong-type text → null).
    const inApp = clipboardRef.current && clipboardRef.current.tsv === text ? clipboardRef.current : null;
    // In-app paste uses the stored value matrix (tab/newline-safe); external paste parses the TSV.
    let matrix;
    if (inApp) matrix = inApp.matrix;
    else { const lines = text.replace(/\r\n?/g, "\n").split("\n"); if (lines.length && lines[lines.length - 1] === "") lines.pop(); matrix = lines.map((line) => line.split("\t")); }
    const patchByKey = new Map(); let written = 0, skipped = 0;
    for (let i = 0; i < matrix.length; i++) {
      const rr = cellRect.r0 + i; const row = leafRows[rr]; if (!row) break;
      for (let j = 0; j < matrix[i].length; j++) {
        const cc = cellRect.c0 + j; const col = ordered[cc]; if (!col) break;
        if (!isCellEditable(col, row)) { skipped++; continue; } // #424: per-row editability
        if (inApp && inApp.colTypes[j] != null && inApp.colTypes[j] !== copyTypeOf(col)) { skipped++; continue; } // #318: format-restricted
        let v = matrix[i][j];
        if (col.type === "number") { v = v === "" ? null : Number(v); if (Number.isNaN(v)) v = null; }
        const k = keyOf(row, rr); const p = patchByKey.get(k) || {}; p[col.field] = v; patchByKey.set(k, p); written++;
      }
    }
    writeCellPatches(patchByKey, { source: "paste" });
    onCellsPasteRef.current?.({ written, skipped }); // #320
    const maxCols = matrix.reduce((a, m) => Math.max(a, m.length), 0);
    const pasteRect = written ? { r0: cellRect.r0, c0: cellRect.c0, r1: Math.min(cellRect.r0 + matrix.length - 1, leafRows.length - 1), c1: Math.min(cellRect.c0 + maxCols - 1, ordered.length - 1) } : null;
    announceClip(`Pasted ${written} cell${written === 1 ? "" : "s"}${skipped ? `, ${skipped} skipped (incompatible column)` : ""}`, pasteRect);
  };
  const pasteSelection = async () => {
    if (!cellRect) return;
    let text = null;
    try { if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.readText) text = await navigator.clipboard.readText(); } catch { setClipboardMsg("Paste unavailable — clipboard permission denied"); return; }
    if (text == null) { setClipboardMsg("Nothing to paste"); return; }
    applyPastedText(text);
  };
  // #380: native-paste fallback for insecure contexts. `navigator.clipboard` is [SecureContext], so on an
  // http:// origin that isn't localhost `readText()` is absent — but `ClipboardEvent.clipboardData` is NOT
  // gated and carries the data during a genuine paste gesture. Active ONLY when readText is unavailable; in a
  // secure context the Ctrl/Cmd+V keydown already handled it via readText (and preventDefault'd, so no native
  // paste event fires here → no double-paste).
  const onGridPaste = (e) => {
    // #343/#380: fully mirror onGridKeyDown's guards. (1) Don't hijack a paste into a focused cell editor (an
    // <input>/<textarea>/<select> in a custom renderCell, or the open inline editor) — it must land natively
    // there. (2) Only act when a DATA cell is the paste target — not a header sort button, expand toggle, drag
    // handle, or a control in a renderRowDetail panel — matching onGridKeyDown's `!td` bail, so a stale cellRect
    // can't be mutated by a paste fired while focus sits on some other in-grid control.
    if (e.target.closest("input, textarea, select, [contenteditable='true']") || editing) return;
    if (!e.target.closest(".twc-dt__td[data-r]")) return;
    if (!(enableClipboard && selectionMode === "cell") || !cellRect) return;
    if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.readText) return;
    const text = e.clipboardData ? e.clipboardData.getData("text/plain") : null;
    if (text == null || text === "") return;
    e.preventDefault();
    applyPastedText(text);
  };

  // Dismiss an active editor when clicking outside it (and outside any popover it spawned).
  React.useEffect(() => {
    if (!editing) return;
    const onDown = (e) => {
      if (e.target.closest(".twc-dt__editor-wrap") || e.target.closest(".twc-pop")) return;
      // #313: this capture-phase handler fires BEFORE the input's onBlur, so setEditing(null) here used
      // to pre-empt the blur→commit and silently discard a typed value on click-away. The DEFAULT editor
      // now COMMITS the pending value instead (spreadsheet-like). #390: a `renderEditCell` column that
      // STAGED a draft (via `setDraft`) commits it the same way; one that never staged keeps cancel-on-away.
      const col = colByField[editing.field];
      // #390/#413: commit the staged draft on click-away — a patch takes the multi-key commit path (no-op only
      // when every key is unchanged), a value the single-field path; an editor that never staged still cancels.
      if (col && col.renderEditCell) { const s = stagedEditRef.current; if (!s) cancelEdit(); else if (s.patch) commitEdit(undefined, s.patch); else commitEdit(s.value); }
      else commitEdit();
    };
    document.addEventListener("mousedown", onDown, true);
    return () => document.removeEventListener("mousedown", onDown, true);
    // #423: re-subscribe when the data changes too, so the click-away commit closes over the CURRENT rows —
    // a silent setDraft (no setEditing) otherwise leaves this handler on the beginEdit-time closure and would
    // write a staged value against a stale rows array (reverting concurrent updates) on click-away.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing, rows, leafRows]);

  function renderActions(col, row) {
    const items = (col.getActions ? col.getActions(row) : []) || [];
    const inline = items.filter((a) => !a.showInMenu);
    const pinItems = canPinRows ? (() => {
      const key = keyOf(row); const side = pinSideOf(key);
      return [
        { label: side === "top" ? "Unpin from top" : "Pin to top", icon: <Svg d={I.pinUp} />, showInMenu: true, onClick: () => pinRow(key, side === "top" ? null : "top") },
        { label: side === "bottom" ? "Unpin from bottom" : "Pin to bottom", icon: <Svg d={I.pinDown} />, showInMenu: true, onClick: () => pinRow(key, side === "bottom" ? null : "bottom") },
      ];
    })() : [];
    const menu = [...items.filter((a) => a.showInMenu), ...pinItems];
    return (
      <div className="twc-dt__actions" style={{ justifyContent: col.align === "right" ? "flex-end" : col.align === "center" ? "center" : "flex-start" }}>
        {inline.map((a, i) => {
          // #399: a navigation action renders as a real (scheme-sanitised) <a> so it can be middle-clicked,
          // opened in a new tab, or copied. onClick still runs for a plain left-click (client routers keep
          // working); modifier / middle clicks fall through to the browser. A disabled action shows its
          // `disabledReason` (when given) as the tooltip. Non-link actions keep the native <button>.
          const href = !a.disabled ? safeHref(a.href) : undefined;
          const tip = a.disabled && a.disabledReason != null ? a.disabledReason : a.label;
          // #419: a disabled action WITH a reason renders aria-disabled (not native disabled) so it stays in the
          // tab order and its Tooltip reason is keyboard-reachable; click + Enter/Space are still blocked.
          const soft = !!a.disabled && a.disabledReason != null;
          return (
            <Tooltip key={i} label={tip} placement="top">
              {href ? (
                <a className="twc-dt__act" data-danger={a.danger || undefined} aria-label={a.label}
                  href={href} target={a.target} rel={a.rel}
                  onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; e.stopPropagation(); a.onClick?.(row, e); }}>{a.icon}</a>
              ) : (
                <button type="button" className="twc-dt__act" data-danger={a.danger || undefined} aria-label={a.label}
                  disabled={a.disabled && !soft} aria-disabled={soft || undefined}
                  onClick={(e) => { e.stopPropagation(); if (a.disabled) return; a.onClick?.(row, e); }}>{a.icon}</button>
              )}
            </Tooltip>
          );
        })}
        {menu.length ? (
          <Tooltip label="More actions" placement="top">
            <button type="button" className="twc-dt__act" aria-label="More actions"
              aria-haspopup="menu" aria-expanded={(rowMenu && rowMenu.row === row) || undefined}
              onClick={(e) => { e.stopPropagation(); menuTriggerRef.current = e.currentTarget; setColMenu(null); closeMenu(); setPanel(null); closePanel(); setExportOpen(false); closeExport(); setRowMenu({ items: menu, row }); openRowMenu(e.currentTarget, "right", 200); }}>
              <Svg d={I.more} />
            </button>
          </Tooltip>
        ) : null}
      </div>
    );
  }

  const tableMinWidth = leadW + ordered.reduce((a, c) => a + widthOf(c), 0);
  const filterableCols = React.useMemo(() => cols.filter((c) => c.filterable), [cols]);
  // #386: ONE gate for the Columns / Filters toolbar buttons AND their column-menu (Hide / Filter) counterparts,
  // so an explicit show{Columns,Filters}={false} also drops the menu items — otherwise a menu Filter would push a
  // phantom filter with no panel to reach (and no button to anchor to), and a menu Hide would strand a column
  // with no Columns panel to restore it. Auto default: show only when the panel would have something to do.
  const columnsShown = showColumns !== undefined ? showColumns : (cols.some((c) => c.hideable) || rowNumbers);
  const filtersShown = showFilters !== undefined ? showFilters : filterableCols.length > 0;
  // #289: auto-fit the filter panel's column-field (and operator) Select widths to the widest label, so
  // header names no longer truncate at the old fixed 118px. Measure the widest OPTION (not the selected
  // value) → the width is stable across selection and identical across rows. Clamp to a cap derived from
  // the LIVE panel width so the value input keeps its 140px floor inside the panel; the CSS clamp()
  // cap is the hard backstop. Writes the -fit tier only (#292); a user drag's -usr tier wins over it.
  React.useEffect(() => {
    const el = filterPanelRef.current;
    if (panel !== "filters" || !el || typeof document === "undefined") return undefined;
    const measure = () => {
      if (!el.isConnected) return;
      const trigger = el.querySelector(".twc-sel__trigger");
      const cs = getComputedStyle(trigger || el);
      const ctx = (measureCanvas.current || (measureCanvas.current = document.createElement("canvas"))).getContext("2d");
      if (!ctx) return;
      ctx.font = cs.font || `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize}/${cs.lineHeight} ${cs.fontFamily}`;
      const pad = trigger ? (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0) : 24;
      const chrome = pad + 8 /*gap*/ + 16 /*chevron*/ + 4 /*slack*/;
      const widest = (labels) => labels.reduce((m, l) => Math.max(m, ctx.measureText(String(l)).width), 0);
      // #330: auto-fit the connective Select to its widest label, clamped to the same 84-180 range as the
      // CSS. The floor fits "And"/"Or"/"Where" at the default font but NOT "Where not", so the set is
      // measured rather than assumed; still grow-only like col/op (no post-measure shrink).
      const logicW = Math.min(180, Math.max(84, Math.ceil(widest(ALL_LOGIC_LABELS) + chrome)));
      const opW = Math.min(170, Math.max(118, Math.ceil(widest(ALL_OP_LABELS) + chrome)));
      // What is left for f-col once the rest of the row is paid for. The old budget was written against
      // a row that no longer exists: it assumed TWO actions and no drag handle (#601 added a duplicate
      // and a handle), counted five gaps where there are seven, and spent a flat 118 on the operator
      // instead of its own measured width. Running ~58px over, col auto-fit into space the row did not
      // have — and because .twc-dt__frow is flex-wrap (a deliberate safety net, #289), nothing clipped
      // to make it visible: the three actions silently dropped onto a line of their own.
      const ROW_CHROME = 18 /*drag handle*/ + 3 * 30 /*+, duplicate, remove*/ + 7 * 6 /*gaps*/ + 2 /*rounding*/;
      // Budget against the ROW's content box, not the panel's width: the panel carries padding of its
      // own, so spending the panel width here charged that padding to nobody and let col auto-fit ~14px
      // past what the row could actually hold. Take the NARROWEST row, because a row nested in a group
      // is indented and so has less to give than the panel suggests.
      let avail = null;
      for (const r of el.querySelectorAll(".twc-dt__frow")) {
        const rcs = getComputedStyle(r);
        const w = r.clientWidth - ((parseFloat(rcs.paddingLeft) || 0) + (parseFloat(rcs.paddingRight) || 0));
        if (w > 0) avail = avail == null ? w : Math.min(avail, w);
      }
      if (avail == null) avail = el.clientWidth - 22; // no rows yet (empty panel)
      const colCap = Math.max(118, Math.min(210, avail - logicW - opW - 140 /*f-val floor*/ - ROW_CHROME));
      const colW = Math.min(colCap, Math.max(118, Math.ceil(widest(filterableCols.map((c) => colLabel(c))) + chrome)));
      // #292: write the MEASURED tier only (-fit). A user drag writes -usr, which wins in the clamp()
      // cascade; this measurer never reads -usr, so a re-measure can't clobber a user width.
      if (Number.isFinite(logicW)) el.style.setProperty("--twc-dt-flogic-fit", `${logicW}px`);
      if (Number.isFinite(colW)) el.style.setProperty("--twc-dt-fcol-fit", `${colW}px`);
      if (Number.isFinite(opW)) el.style.setProperty("--twc-dt-fop-fit", `${opW}px`);
    };
    measure();
    document.fonts?.ready?.then?.(measure).catch?.(() => {}); // re-measure after webfont swap (FOUT)
    let ro;
    if (typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(measure); ro.observe(el); }
    return () => ro?.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panel, filterableCols, flatClauses.length]); // #598: conditions, incl. those inside brackets

  // #292: user-resizable filter panel + fields. Live drags write CSS vars imperatively (no re-render per
  // pointermove); the committed value lands in state (fWidths/fPanelSize, declared above) on pointerup →
  // inline-style var → onStateChange/localStorage. Field widths are panel-global; the grip drives two axes.
  const F_MIN = { col: 118, op: 118, val: 140, logic: 84 };
  const F_VAR = { col: "--twc-dt-fcol-usr", op: "--twc-dt-fop-usr", val: "--twc-dt-fval-usr", logic: "--twc-dt-flogic-usr" };
  const F_SEL = { col: ".twc-dt__f-col", op: ".twc-dt__f-op", val: ".twc-dt__f-val", logic: ".twc-dt__f-logic" };
  const F_LABEL = { col: "column", op: "operator", val: "value", logic: "connector" };
  const fMaxW = () => (typeof window === "undefined" ? 9999 : window.innerWidth - 32);
  const fMaxH = () => (typeof window === "undefined" ? 9999 : window.innerHeight - 32);
  // Live sibling widths from the DOM (NOT React state, which is undefined until a field is manually
  // resized — reading state on the first value drag would yield NaN and silently kill it).
  const fLiveW = (field) => { const p = filterPanelRef.current, el = p && p.querySelector(F_SEL[field]); return el ? el.getBoundingClientRect().width : F_MIN[field]; };
  const fCap = (field) => {
    if (field === "logic") return 180; // matches the CSS --twc-dt-flogic-cap default
    if (field === "col") return filterFieldMaxWidth || 360;
    if (field === "op") return filterFieldMaxWidth || 260;
    const p = filterPanelRef.current; if (!p) return 640; // value: fill the row minus siblings
    return clampNum(p.clientWidth - fLiveW("logic") - fLiveW("col") - fLiveW("op") - 30 - 30 /*add/remove*/ - 5 * 6 /*gaps*/ - 2 * 4 /*pad*/, F_MIN.val, 640);
  };
  const isRtl = () => { const p = filterPanelRef.current; return p ? getComputedStyle(p).direction === "rtl" : false; };
  const startFieldResize = (e, field) => {
    if (e.button != null && e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    const panel = filterPanelRef.current; if (!panel) return;
    const handle = e.currentTarget; const startX = e.clientX; const startW = fLiveW(field);
    const cap = fCap(field); const dir = isRtl() ? -1 : 1;
    handle.setAttribute("data-active", "true");
    if (field === "val") panel.setAttribute("data-val-fixed", ""); // flip flex→fixed for live feedback
    let last = startW;
    const onMove = (ev) => { last = clampNum(startW + (ev.clientX - startX) * dir, F_MIN[field], cap); panel.style.setProperty(F_VAR[field], `${last}px`); };
    const onUp = () => { setFWidths((m) => ({ ...m, [field]: last })); handle.removeAttribute("data-active"); window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); };
    window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp);
  };
  const onFieldResizeKey = (e, field) => {
    if (e.key === "Enter" || e.key === " " || e.key === "Backspace") { e.preventDefault(); e.stopPropagation(); resetFWidth(field); return; }
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault(); e.stopPropagation();
    const cur = fLiveW(field), cap = fCap(field), step = e.shiftKey ? 2 : 10, dir = isRtl() ? -1 : 1;
    let next = cur;
    if (e.key === "ArrowRight") next = cur + step * dir; else if (e.key === "ArrowLeft") next = cur - step * dir;
    else if (e.key === "Home") next = F_MIN[field]; else if (e.key === "End") next = cap;
    setFWidths((m) => ({ ...m, [field]: clampNum(next, F_MIN[field], cap) }));
  };
  const resetFWidth = (field) => {
    setFWidths((m) => { const n = { ...m }; delete n[field]; return n; });
    const p = filterPanelRef.current; if (p) { p.style.removeProperty(F_VAR[field]); if (field === "val") p.removeAttribute("data-val-fixed"); }
  };
  // #341: drag/keyboard-resize the batch-editor's column-name field (panel-global, persisted via
  // `batchNameW`), mirroring the filter fields — the fixed 108px label truncated long headers. Targets the
  // batch panel via `closest` (no dedicated ref); Enter/Backspace resets to the default width.
  const BE_NAME_MIN = 88, BE_NAME_MAX = 260;
  const startBeNameResize = (e) => {
    if (e.button != null && e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    const handle = e.currentTarget;
    const panel = handle.closest(".twc-dt__cfg"), nameEl = handle.closest(".twc-dt__be-name");
    if (!panel || !nameEl) return;
    const startX = e.clientX, startW = nameEl.getBoundingClientRect().width;
    const dir = getComputedStyle(panel).direction === "rtl" ? -1 : 1;
    handle.setAttribute("data-active", "true");
    let last = startW;
    const onMove = (ev) => { last = clampNum(startW + (ev.clientX - startX) * dir, BE_NAME_MIN, BE_NAME_MAX); panel.style.setProperty("--twc-dt-be-name-usr", `${last}px`); };
    const onUp = () => { setBatchNameW(last); handle.removeAttribute("data-active"); window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); };
    window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp);
  };
  const onBeNameResizeKey = (e) => {
    const panel = e.currentTarget.closest(".twc-dt__cfg");
    if (e.key === "Enter" || e.key === " " || e.key === "Backspace") { e.preventDefault(); e.stopPropagation(); setBatchNameW(null); if (panel) panel.style.removeProperty("--twc-dt-be-name-usr"); return; }
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault(); e.stopPropagation();
    const nameEl = e.currentTarget.closest(".twc-dt__be-name");
    const cur = nameEl ? nameEl.getBoundingClientRect().width : (batchNameW ?? 108);
    const dir = panel && getComputedStyle(panel).direction === "rtl" ? -1 : 1;
    const step = e.shiftKey ? 2 : 10;
    let next = cur;
    if (e.key === "ArrowRight") next = cur + step * dir; else if (e.key === "ArrowLeft") next = cur - step * dir;
    else if (e.key === "Home") next = BE_NAME_MIN; else if (e.key === "End") next = BE_NAME_MAX;
    setBatchNameW(clampNum(next, BE_NAME_MIN, BE_NAME_MAX));
  };
  const startPanelResize = (e) => {
    if (e.button != null && e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    const panel = filterPanelRef.current; if (!panel) return;
    const grip = e.currentTarget; const startX = e.clientX, startY = e.clientY;
    const r = panel.getBoundingClientRect(); const startW = r.width, startH = r.height; const dir = isRtl() ? -1 : 1;
    grip.setAttribute("data-active", "true"); panel.setAttribute("data-panel-sized", "");
    let lw = startW, lh = startH;
    const onMove = (ev) => {
      lw = clampNum(startW + (ev.clientX - startX) * dir, 220, fMaxW());
      lh = clampNum(startH + (ev.clientY - startY), 120, fMaxH());
      panel.style.setProperty("--twc-dt-panel-w", `${lw}px`); panel.style.setProperty("--twc-dt-panel-h", `${lh}px`);
    };
    const onUp = () => { setFPanelSize({ w: lw, h: lh }); grip.removeAttribute("data-active"); window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); };
    window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp);
  };
  const onPanelGripKey = (e) => {
    if (e.key === "Enter" || e.key === " " || e.key === "Backspace") { e.preventDefault(); resetPanelSize(); return; }
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const panel = filterPanelRef.current; if (!panel) return;
    const r = panel.getBoundingClientRect(); const step = e.shiftKey ? 4 : 20; const dir = isRtl() ? -1 : 1;
    let w = r.width, h = r.height;
    if (e.key === "ArrowRight") w += step * dir; else if (e.key === "ArrowLeft") w -= step * dir;
    else if (e.key === "ArrowDown") h += step; else if (e.key === "ArrowUp") h -= step;
    else if (e.key === "Home") { w = 220; h = 120; } else if (e.key === "End") { w = fMaxW(); h = fMaxH(); }
    setFPanelSize({ w: clampNum(w, 220, fMaxW()), h: clampNum(h, 120, fMaxH()) });
  };
  const resetPanelSize = () => {
    setFPanelSize(null);
    const p = filterPanelRef.current; if (p) { p.style.removeProperty("--twc-dt-panel-w"); p.style.removeProperty("--twc-dt-panel-h"); p.removeAttribute("data-panel-sized"); }
  };
  const resetFilterSizes = () => {
    setFWidths({}); setFPanelSize(null);
    const p = filterPanelRef.current;
    if (p) { ["--twc-dt-fcol-usr", "--twc-dt-fop-usr", "--twc-dt-fval-usr", "--twc-dt-flogic-usr", "--twc-dt-panel-w", "--twc-dt-panel-h"].forEach((v) => p.style.removeProperty(v)); p.removeAttribute("data-val-fixed"); p.removeAttribute("data-panel-sized"); }
  };
  const hasFilterSizeOverride = fWidths.col != null || fWidths.op != null || fWidths.val != null || fWidths.logic != null || fPanelSize != null;
  // #304: generic per-popover resize for the non-filter toolbar panels. A corner grip inside each
  // .twc-dt__pop drives its own panel via `closest` (no per-panel ref), commits { w, h } to popSizes
  // keyed by popover id, and persists via stateKey. Per-popover min width; shared max (viewport - 32).
  const POP_MIN_W = { columns: 240, agg: 240, pivot: 260, batchedit: 260 };
  const popMinW = (id) => POP_MIN_W[id] || 200;
  const clearPop = (id, node) => {
    if (node) { node.style.removeProperty("--twc-dt-pop-w"); node.style.removeProperty("--twc-dt-pop-h"); node.style.removeProperty("left"); node.removeAttribute("data-pop-sized"); }
    setPopSizes((s) => { if (!(id in s)) return s; const n = { ...s }; delete n[id]; return n; });
  };
  // #316: `side` is "end" (bottom-right grip, grows rightward, left edge pinned) or "start" (bottom-left
  // grip, grows leftward with the RIGHT edge pinned — for a right-anchored panel with no room to grow right).
  // The start grip also commits a `left` into popSizes so the shifted position survives React re-render.
  const startPopResize = (id, side) => (e) => {
    if (e.button != null && e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    const pop = e.currentTarget.closest(".twc-dt__pop"); if (!pop) return;
    const grip = e.currentTarget; const startX = e.clientX, startY = e.clientY;
    const r = pop.getBoundingClientRect(); const startW = r.width, startH = r.height, startLeft = r.left, startRight = r.right;
    const dir = typeof getComputedStyle !== "undefined" && getComputedStyle(pop).direction === "rtl" ? -1 : 1;
    const toStart = side === "start";
    // Seed the size vars to the current dimensions BEFORE flagging data-pop-sized, so the width-var
    // override never applies with an unset var (which would collapse the panel to auto for one frame).
    pop.style.setProperty("--twc-dt-pop-w", `${startW}px`); pop.style.setProperty("--twc-dt-pop-h", `${startH}px`);
    grip.setAttribute("data-active", "true"); pop.setAttribute("data-pop-sized", "");
    let lw = startW, lh = startH, ll = startLeft;
    const onMove = (ev) => {
      // start grip: pointer moving toward the start (left in LTR) widens the panel; keep the right edge fixed.
      const dw = toStart ? (startX - ev.clientX) * dir : (ev.clientX - startX) * dir;
      lw = clampNum(startW + dw, popMinW(id), fMaxW());
      lh = clampNum(startH + (ev.clientY - startY), 120, fMaxH());
      pop.style.setProperty("--twc-dt-pop-w", `${lw}px`); pop.style.setProperty("--twc-dt-pop-h", `${lh}px`);
      if (toStart) { ll = Math.max(8, startRight - lw); pop.style.left = `${ll}px`; }
    };
    // Preserve any existing entry (e.g. a prior start-grip `left`) so the end grip doesn't drop it and snap
    // the panel back to the trigger anchor; the start grip overrides `left` with its new value.
    const onUp = () => { setPopSizes((s) => ({ ...s, [id]: { ...(s[id] || {}), w: lw, h: lh, ...(toStart ? { left: ll } : {}) } })); grip.removeAttribute("data-active"); window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); };
    window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp);
  };
  const onPopGripKey = (id, side) => (e) => {
    if (e.key === "Enter" || e.key === " " || e.key === "Backspace") { e.preventDefault(); clearPop(id, e.currentTarget.closest(".twc-dt__pop")); return; }
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const pop = e.currentTarget.closest(".twc-dt__pop"); if (!pop) return;
    const r = pop.getBoundingClientRect(); const step = e.shiftKey ? 4 : 20; const dir = typeof getComputedStyle !== "undefined" && getComputedStyle(pop).direction === "rtl" ? -1 : 1;
    let w = r.width, h = r.height;
    if (e.key === "ArrowRight") w += step * dir; else if (e.key === "ArrowLeft") w -= step * dir;
    else if (e.key === "ArrowDown") h += step; else if (e.key === "ArrowUp") h -= step;
    else if (e.key === "Home") { w = popMinW(id); h = 120; } else if (e.key === "End") { w = fMaxW(); h = fMaxH(); }
    w = clampNum(w, popMinW(id), fMaxW()); h = clampNum(h, 120, fMaxH());
    // start grip keeps the right edge fixed: shift left by the width delta. End grip preserves any prior left.
    const left = side === "start" ? Math.max(8, r.right - w) : undefined;
    setPopSizes((s) => ({ ...s, [id]: { ...(s[id] || {}), w, h, ...(left != null ? { left } : {}) } }));
  };
  // Inline style vars applied to a resizable panel's root so a persisted/committed size (and the #316
  // left-grip shift) is honored on open. `left` overrides the trigger-anchored panelPos.left.
  const popStyle = (id) => {
    const s = popSizes[id]; if (!s) return null;
    const st = { "--twc-dt-pop-w": `${s.w}px`, "--twc-dt-pop-h": `${s.h}px` };
    if (s.left != null) st.left = `${s.left}px`;
    return st;
  };
  // Both corner grips (rendered only when resizablePopovers is on): end (grow right) + start (grow left).
  const popGrip = (id) => (resizablePopovers ? (
    <>
      <span className="twc-dt__pop-grip" data-side="end" role="slider" tabIndex={0}
        aria-label="Resize panel (Enter or double-click to reset)"
        aria-valuetext={popSizes[id] ? `Width ${Math.round(popSizes[id].w)} pixels, height ${Math.round(popSizes[id].h)} pixels` : "Default size"}
        onPointerDown={startPopResize(id, "end")} onKeyDown={onPopGripKey(id, "end")}
        onDoubleClick={(e) => { e.preventDefault(); clearPop(id, e.currentTarget.closest(".twc-dt__pop")); }} />
      <span className="twc-dt__pop-grip" data-side="start" role="slider" tabIndex={0}
        aria-label="Resize panel leftward (Enter or double-click to reset)"
        aria-valuetext={popSizes[id] ? `Width ${Math.round(popSizes[id].w)} pixels, height ${Math.round(popSizes[id].h)} pixels` : "Default size"}
        onPointerDown={startPopResize(id, "start")} onKeyDown={onPopGripKey(id, "start")}
        onDoubleClick={(e) => { e.preventDefault(); clearPop(id, e.currentTarget.closest(".twc-dt__pop")); }} />
    </>
  ) : null);
  // Panel-global field widths → the resize handle renders once (on the first row).
  // #598: `first` rather than a row index — with nesting, "the first condition row" is wherever the
  // depth-first walk reaches a clause first, not index 0 of the top-level array.
  const fieldHandle = (field, first) => (resizableFilters && first ? (
    <span className="twc-dt__f-rz" role="separator" aria-orientation="vertical" tabIndex={0}
      aria-label={`Resize ${F_LABEL[field]} field (Enter to reset)`}
      onPointerDown={(e) => startFieldResize(e, field)} onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => onFieldResizeKey(e, field)} />
  ) : null);

  // ── #598/#599/#600/#601: the condition builder ────────────────────────────────────────────────
  // One recursive renderer for the whole tree. Depth is a UI decision, not a protocol one (see
  // dtSerializeFilters), so nothing here caps nesting — brackets appear exactly where the user made
  // them, which is the entire point: the defect in #598 was that the structure was IMPLICIT.
  //
  // Every control has exactly ONE scope, which is what took the most deciding:
  //   · top level  — the node's own select writes BOTH how it joins the previous conditions and
  //                  whether it is negated, because both belong to that node.
  //   · in a group — ONE conjunction joins every child, so the connective a row shows IS the group's,
  //                  and the row's select writes both it and that child's negation.
  // That second case started out read-only (And/Except only, the conjunction edited solely in the group
  // header) to keep a control on row 2 from changing how rows 3+ combine. The reasoning did not survive
  // contact with a user: with no Or in the row where everyone looks for it, a bracket read as though it
  // could only ever be ANDed — removing the one thing bracketing exists to express. Inside a group there
  // is no precedence to rearrange silently: there is a single shared value, every sibling row renders it,
  // and editing it here updates all of them in the same frame. Airtable and Notion both work this way.
  // The group header stays as a second view of that value, and the only one when a group holds one child.
  const clauseText = (n) => {
    const col = colByField[n.field] || cols[0];
    const ops = opsFor(filterTypeOf(col));
    const o = ops.find((x) => x.value === n.op);
    const v = Array.isArray(n.value) ? n.value.join(", ") : n.value;
    const label = colLabel(col);
    return `${typeof label === "string" ? label : n.field} ${(o && o.label) || n.op}` +
      ((o && o.noInput) || v === "" || v == null ? "" : ` "${v}"`);
  };

  const fConnective = (n, path, i, parentConj) => {
    const neg = (v) => setNode(path, (x) => ({ ...x, negate: v === "not" ? true : undefined }));
    if (i === 0) {
      // #600: the first row rendered the literal "Where" — it had no connective, and Except is one —
      // so `NOT (name contains alpha)` as a SOLE condition was unexpressible. Without this, Except
      // can only ever subtract from something and the simplest exclusion ("just not these") stays
      // unreachable.
      return (
        <Select size="sm" portal aria-label={`Whether condition 1${parentConj ? " in this group" : ""} is negated`}
          value={n.negate ? "not" : "plain"}
          options={[{ value: "plain", label: "Where" }, { value: "not", label: "Where not" }]}
          onChange={neg} />
      );
    }
    if (parentConj) {
      return (
        <Select size="sm" portal aria-label={`How condition ${i + 1} joins the others in this group`}
          value={(n.negate ? "n" : "") + parentConj}
          options={[
            { value: "and", label: "And" }, { value: "or", label: "Or" },
            { value: "nand", label: "Except" }, { value: "nor", label: "Or not" },
          ]}
          onChange={(v) => setFilters((arr) => dtMapAt(
            dtMapAt(arr, path, (x) => ({ ...x, negate: v.startsWith("n") ? true : undefined })),
            path.slice(0, -1), (g) => ({ ...g, conjunction: v.endsWith("or") ? "or" : "and" })))} />
      );
    }
    // #598: the old name, "Combine condition N with the one above", described a left-to-right fold —
    // precisely the reading that is wrong, since `Or` opens a branch rather than folding into one.
    // This one asserts less and leaves the summary line as the authoritative statement.
    return (
      <Select size="sm" portal aria-label={`How condition ${i + 1} joins the previous ones`}
        value={(n.negate ? "n" : "") + dtLogicOf(n, filterLogic)}
        options={[
          { value: "and", label: "And" }, { value: "or", label: "Or" },
          { value: "nand", label: "Except" }, { value: "nor", label: "Or not" },
        ]}
        onChange={(v) => setNode(path, (x) => ({ ...x, logic: v.endsWith("or") ? "or" : "and", negate: v.startsWith("n") ? true : undefined }))} />
    );
  };

  // #601: the drag handle. A drag-only reorder is unreachable without a pointer, and the condition
  // builder is exactly the kind of dense form where that matters — so the handle is focusable and
  // Alt+↑/↓ (or plain ↑/↓ while it holds focus) moves the row, with the landing position announced,
  // since the semantic consequence of a move is not otherwise perceivable. Matches the treatment the
  // column and height grips got in 1.55–1.56.
  const fDragHandle = (path, i, count) => (
    <span className="twc-dt__fdrag" role="button" tabIndex={0} draggable
      aria-label={`Move condition ${i + 1} of ${count}`}
      onDragStart={(e) => { setFDrag({ from: path, over: null }); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", path.join(".")); }}
      onDragEnd={() => setFDrag(null)}
      onKeyDown={(e) => {
        if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
        const to = i + (e.key === "ArrowUp" ? -1 : 1);
        if (to < 0 || to >= count) return;
        e.preventDefault();
        moveNode(path, [...path.slice(0, -1), to]);
      }}>
      <Svg d={I.grip} />
    </span>
  );

  const fDropProps = (path) => (fDrag && fDrag.from ? {
    onDragOver: (e) => { e.preventDefault(); setFDrag((d) => (d && !dtSamePath(d.over || [], path) ? { ...d, over: path } : d)); },
    onDrop: (e) => { e.preventDefault(); moveNode(fDrag.from, path); setFDrag(null); },
    "data-fdrop": fDrag.over && dtSamePath(fDrag.over, path) ? "" : undefined,
  } : {});

  const renderFilterNodes = (nodes, base, parentConj, seq) => nodes.map((n, i) => {
    const path = [...base, i];
    if (dtIsGroup(n)) {
      const conj = n.conjunction === "or" ? "or" : "and";
      return (
        <div className="twc-dt__fgroup" key={n.id} data-neg={n.negate ? "" : undefined}>
          <div className="twc-dt__fgroup-head" {...fDropProps(path)}>
            {fDragHandle(path, i, nodes.length)}
            <div className="twc-dt__f-logic">{fConnective(n, path, i, parentConj)}</div>
            <span className="twc-dt__fgroup-match">
              Match
              <Select size="sm" portal aria-label={`How the conditions in group ${i + 1} are combined`}
                value={conj} options={[{ value: "and", label: "all" }, { value: "or", label: "any" }]}
                onChange={(v) => setNode(path, (x) => ({ ...x, conjunction: v }))} />
              of:
            </span>
            <button type="button" className="twc-dt__frm-x" aria-label="Duplicate group" title="Duplicate group"
              onClick={() => duplicateNode(path)}><Svg d={I.copy} /></button>
            <button type="button" className="twc-dt__frm-x" aria-label="Remove group" title="Remove group"
              onClick={() => setFilters((arr) => dtRemoveAt(arr, path))}><Svg d={I.x} /></button>
          </div>
          <div className="twc-dt__fgroup-body">
            {renderFilterNodes(n.children, path, conj, seq)}
            <button type="button" className="twc-dt__mi twc-dt__fgroup-add" disabled={filterableCols.length === 0}
              onClick={() => addInGroup(path)}><Svg d={I.plus} /> Add condition</button>
          </div>
        </div>
      );
    }
    const col = colByField[n.field] || cols[0];
    const ops = opsFor(filterTypeOf(col));
    const op = ops.find((o) => o.value === n.op) || ops[0];
    const first = seq.n++ === 0; // the resize handles live on the first CONDITION row, at any depth
    return (
      <div className="twc-dt__frow" key={n.id} data-neg={n.negate ? "" : undefined} {...fDropProps(path)}>
        {fDragHandle(path, i, nodes.length)}
        <div className="twc-dt__f-logic">
          {fConnective(n, path, i, parentConj)}
          {fieldHandle("logic", first)}
        </div>
        <div className="twc-dt__f-col">
          <Select size="sm" portal value={n.field} aria-label={`Column for condition ${i + 1}`}
            options={filterableCols.map((c) => ({ value: c.field, label: colLabel(c) }))}
            onChange={(v) => { const nc = colByField[v]; setNode(path, (x) => ({ ...x, field: v, op: opsFor(filterTypeOf(nc))[0].value, value: "" })); }} />
          {fieldHandle("col", first)}
        </div>
        <div className="twc-dt__f-op">
          <Select size="sm" portal value={n.op} aria-label={`Operator for condition ${i + 1}`}
            options={ops.map((o) => ({ value: o.value, label: o.label }))}
            onChange={(v) => setNode(path, (x) => {
              const nextMulti = isMultiOp(v); const wasArr = Array.isArray(x.value);
              return { ...x, op: v, value: nextMulti ? (wasArr ? x.value : []) : (wasArr ? "" : x.value) };
            })} />
          {fieldHandle("op", first)}
        </div>
        <div className="twc-dt__f-val">
          {op.noInput ? null : op.multi ? (
            col.loadValueOptions ? (
              <AsyncFilterValue col={col} value={n.value} onChange={(vals) => setNode(path, (x) => ({ ...x, value: vals }))} />
            ) : (
              <MultiSelect portal placeholder="Any of…" value={Array.isArray(n.value) ? n.value : []}
                options={optionsForField(n.field)}
                onChange={(vals) => setNode(path, (x) => ({ ...x, value: vals }))} />
            )
          ) : filterTypeOf(col) === "date" ? (
            /* #602: the calendar escapes this scroll box the same way the Selects do — DatePicker
               portals to <body> with fixed positioning. `editable` keeps the keyboard path: the
               trigger is a text input, so a date can be typed. */
            <DatePicker size="sm" editable clearable placeholder="Pick a date"
              value={dtIsoToDate(n.value)} onChange={(d) => setNode(path, (x) => ({ ...x, value: dtDateToIso(d) }))} />
          ) : (
            <Input size="sm" clearable type={filterTypeOf(col) === "number" ? "number" : "text"} placeholder="Value" value={n.value}
              onChange={(e) => setNode(path, (x) => ({ ...x, value: e.target.value }))} />
          )}
          {fieldHandle("val", first)}
        </div>
        {/* #303/#599: another condition on the SAME column — as an ALTERNATIVE, in a bracket. */}
        <button type="button" className="twc-dt__frm-x" aria-label={`Add an alternative condition on ${colLabel(col)}`}
          title="Add an alternative condition on this column" onClick={() => addAlternative(path)}><Svg d={I.plus} /></button>
        <button type="button" className="twc-dt__frm-x" aria-label="Duplicate condition" title="Duplicate condition"
          onClick={() => duplicateNode(path)}><Svg d={I.copy} /></button>
        <button type="button" className="twc-dt__frm-x" aria-label="Remove filter"
          onClick={() => setFilters((arr) => dtRemoveAt(arr, path))}><Svg d={I.x} /></button>
      </div>
    );
  });

  const orderIdxOf = (f) => { const i = order.indexOf(f); return i === -1 ? 9999 : i; };
  const shownColRows = cols
    .filter((c) => c.field !== "__pinactions__" && colLabel(c).toLowerCase().includes(colQuery.trim().toLowerCase()))
    .sort((a, b) => orderIdxOf(a.field) - orderIdxOf(b.field));
  // The row-number gutter gets its own show/hide row in the Columns panel when the feature is enabled.
  const rowNumMatch = rowNumbers && "row number".includes(colQuery.trim().toLowerCase());
  // Visible / total column counts shown in the Columns panel header (data columns only —
  // excludes the synthetic pinned-actions gutter).
  const manageableCols = cols.filter((c) => c.field !== "__pinactions__");
  const visibleColCount = manageableCols.filter((c) => !effectiveHidden.has(c.field)).length;
  const rppOptions = Array.from(new Set([...(pageSizeOptions || []), pageSize].filter((n) => n > 0))).sort((a, b) => a - b).map((n) => ({ value: String(n), label: String(n) }));

  // #626: the leading chrome columns, hoisted once and read by `totalCols`, `aria-colcount` and
  // every `aria-colindex` below. Before this, `totalCols` (which every colSpan uses) counted the
  // rowNumbers gutter while `aria-colcount` did not - so the component already treated the gutter as
  // a column of the table by its own reckoning, and only the ARIA count disagreed. `aria-colcount`
  // MUST "equal the number of columns in the full table", so that was the stronger half of the
  // violation; `aria-colindex` placement is only a SHOULD, and it sat on one of five kinds of cell.
  //   The gutter's CELLS stay `aria-hidden` - that is #620/#621's deliberate decision, on the ground
  // that `aria-rowindex` already carries each row's position, and un-hiding them would reintroduce
  // the "1 ... row 2 of 1000" duplication this grid removed. Its HEADER is indexed and counted,
  // because that header holds a focusable column-menu button: `aria-hidden` on it is
  // `aria-hidden-focus`, and `role="none"` is a critical `aria-required-children` (the menu button
  // re-parents into the header row, which may own only cells) - both measured, both out. So the
  // column with a header and no exposed cells is the residue of a forced choice, not an oversight.
  const colExp = hasExpandCol ? 1 : 0;
  const colChk = checkboxSelection ? 1 : 0;
  const colNum = showRowNum ? 1 : 0;
  const leadCols = colExp + colChk + colNum;
  const totalCols = ordered.length + leadCols;
  // A zero-column grid is the one state where the count and the empty-state cell's index could still
  // disagree: `columns={[]}` (the late-loading catalogue of #298) and the Columns panel's "Hide all"
  // both drive `totalCols` to 0, and the empty row's cell still has to render the message. It is one
  // real cell, so the honest count there is 1 - hence the `emptyRowShown` term, which is the same term
  // `ariaBodyTotal` already carries on the row axis. Its `colSpan` is clamped for the same reason:
  // `colSpan={0}` is invalid HTML (browsers clamp it to 1), and that part predates #626.
  function renderGroupRow(item) {
    const subs = aggOn ? subtotalText(item.rows) : [];
    // #387: renderGroupLabel replaces the default "<field>: <value> <count>" content; the chevron + toggle stay.
    const custom = renderGroupLabel ? renderGroupLabel({ field: item.field, value: item.value, count: item.count, rows: item.rows, collapsed: item.collapsed, toggle: () => toggleGroup(item.key) }) : null;
    return (
      <tr key={`g${item.key}`} className="twc-dt__group-row" role="row">
        {/* #633: the group row's one cell is the same shape as the empty-state cell #626 indexed - a
            role="gridcell" spanning the whole width - and it was missed. Without aria-colindex a
            gridcell inside a grid that publishes aria-colcount has no declared position at all, which
            is the column-axis half of #633. `Math.max(1, …)`: colSpan={0} is invalid HTML (browsers
            clamp it to 1) and a cell at index 1 inside a grid declaring 0 columns is the index > count
            violation #626 exists to prevent, so the clamp here and the aria-colcount term below are one
            fix in two places. */}
        <td className="twc-dt__group-cell" role="gridcell" aria-colindex={1} colSpan={Math.max(1, totalCols)} style={{ maxWidth: "none" }}>
          <button type="button" className="twc-dt__group-toggle" style={{ marginLeft: item.depth * 18 }}
            aria-expanded={!item.collapsed} onClick={() => toggleGroup(item.key)}>
            <span className="twc-dt__group-chev" data-open={!item.collapsed || undefined}><Svg d={I.chevDown} /></span>
            {renderGroupLabel ? custom : (
              <>
                <span className="twc-dt__group-name">{fieldLabel(item.field)}:</span>
                <span className="twc-dt__group-val">{String(item.value)}</span>
                <span className="twc-dt__group-count">{item.count}</span>
              </>
            )}
          </button>
          {subs.length ? <span className="twc-dt__group-sub">{subs.map((s, i) => <span key={i}>{s}</span>)}</span> : null}
        </td>
      </tr>
    );
  }
  // Focusable keyboard drag handle for a reorderable row (mirrors the Kanban grab pattern).
  // #540: one row's selection checkbox. Extracted because a disabled one carries three things the
  // inline version could not: aria-disabled, no handlers, and an optional reason Tooltip.
  //
  // The reason is the other half of the ask, by the same argument disabledReason (#479) makes for a
  // batch button: a disabled control with no reason is a control that looks broken. "Removed on 12
  // March; nothing left to act on" is a fact only the host has, it is PER ROW, and the label cannot
  // carry it. With a reason present the box stays in the tab order (aria-disabled, not an inert
  // span) so the Tooltip is keyboard-reachable; with none it is still aria-disabled, because the
  // affordance - greyed, not-allowed - has to be there either way.
  function rowCheckbox(k, sel, row, ri) {
    const can = canSelectRow(k);
    const box = (
      <span className="twc-dt__check" data-checked={sel || undefined}
        onClick={can ? () => toggleRow(k) : undefined}
        role="checkbox" aria-checked={sel} aria-label="Select row"
        aria-disabled={can ? undefined : true} tabIndex={0}
        onKeyDown={(e) => { if (!can) return; if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggleRow(k); } }}>
        <Svg d={I.check} />
      </span>
    );
    if (can || typeof rowSelectionDisabledReason !== "function") return box;
    const why = rowSelectionDisabledReason(row, ri);
    return why == null ? box : <Tooltip label={why} placement="top">{box}</Tooltip>;
  }

  // #558: the row-resize handle. It used to be a <span> with four props - className, a native
  // title, onPointerDown and a click guard - so row height was unreachable without a pointer, its
  // only affordance was a `title` (no reliable keyboard or touch path, and unstyleable), and
  // assistive tech could not report the current height even if something had been able to focus it.
  // For a setting whose whole purpose is legibility - making wrapped cells readable - that is the
  // wrong audience to exclude.
  //
  // This mirrors the COLUMN resizer rendered further down, which has carried role="separator" +
  // aria-value* + tabIndex + arrow keys since it landed. `title` stays beside `aria-label` for the
  // same reason it does there: it is the sighted mouse user's hint, and aria-label is what AT reads.
  //
  // ONE tab stop, not one per row, when the height is SHARED. In "all" mode every row's strip drives
  // the same number, so N focusable copies would be N identical stops in a grid body that
  // deliberately has one (the cells use a roving tabindex). The first row to render a strip takes it
  // - under virtualization that is the first row in the window, which is still exactly one - and the
  // rest keep the pointer gesture but stay out of the tab order. In "row" mode each strip drives a
  // different height, so every one is focusable, exactly like the column resizers.
  let rowTabTaken = false;
  function rowResizeHandle(k, h) {
    const perRow = rowResizeMode === "row";
    const hint = perRow ? "Drag to resize this row" : "Drag to resize every row";
    const focusable = perRow || !rowTabTaken;
    if (focusable) rowTabTaken = true;
    // The height to report and to step from. `h` is what the user has set; with nothing set yet
    // there is no height to read without measuring, so the density estimate stands in - which is
    // what the row is rendering at anyway.
    const now = h || estRowH;
    // Per ARIA 1.2, aria-valuenow/min/max on role="separator" are supported only when the separator
    // is FOCUSABLE - and in shared mode the other N-1 strips are duplicate affordances for one
    // control, so exposing each of them as a named separator reporting a value was both invalid and
    // noisy (N announced separators where there had been none). The duplicates stay pointer-
    // draggable and are hidden from assistive tech.
    const a11y = focusable
      ? {
        role: "separator", "aria-orientation": "horizontal", "aria-label": `${hint} (Enter or double-click to reset)`,
        "aria-valuenow": now, "aria-valuemin": ROW_H_MIN, "aria-valuemax": ROW_H_MAX,
      }
      : { "aria-hidden": "true" };
    // #567: no native `title`. It sat one line below the aria-label it duplicated word for word, so
    // assistive tech could announce the same string twice (aria-label names the control, a title
    // becomes its description), and a native tooltip is neither themeable nor reachable by keyboard
    // or touch. Dropping it on all three resizers leaves aria-label as the single source; the
    // trade-off is the loss of a hover hint for sighted mouse users, which a tooltip cannot replace
    // here because .twc-tooltip-wrap is inline-flex and collapses a full-width child.
    return (
      <span className="twc-dt__row-resizer" data-active={rowResizing === k || undefined}
        {...a11y}
        tabIndex={focusable ? 0 : -1}
        onDoubleClick={(e) => { e.preventDefault(); e.stopPropagation(); resetRowHeight(k); }}
        onPointerDown={(e) => startRowResize(e, k, e.currentTarget.closest("tr"))}
        onClick={(e) => e.stopPropagation()}
        // Step from the SAME source the drag starts from - a set height, else the row's measured
        // height, else the density estimate (startRowResize's `startH`). Reading only the estimate
        // made the keyboard disagree with the drag on any row that content had made taller, which is
        // this feature's own audience: wrapped cells.
        onKeyDown={(e) => onRowResizeKey(e, k, h || (e.currentTarget.closest("tr") || {}).offsetHeight || estRowH)} />
    );
  }

  function rowHandle(k, midIdx, row) {
    const grabbed = rowGrab && rowGrab.key === k;
    const label = String(row[ordered[0]?.field] ?? `Row ${(midIdx ?? 0) + 1}`);
    return (
      <button type="button" className="twc-dt__row-handle" data-row-key={k} data-grabbed={grabbed || undefined}
        aria-label={`Reorder ${label}`} aria-roledescription="Draggable row" aria-pressed={grabbed || undefined}
        title="Drag, or press Enter to reorder with the keyboard"
        onKeyDown={(e) => onRowHandleKey(e, k, midIdx ?? 0, label)}
        onClick={(e) => e.stopPropagation()}
        onBlur={() => { if (rowGrab && rowGrab.key === k) { setRowGrab(null); } }}>
        <Svg d={I.grip} aria-hidden="true" />
      </button>
    );
  }
  function renderLeaf(row, ri, pinSide, midIdx) {
    const k = keyOf(row, ri); const sel = selected.has(k);
    // #622 follow-up: ONE expression for the row's ordinal position, read by both `aria-rowindex`
    // below and the `rowNumbers` gutter further down. The #620 follow-up already had to drag those two
    // into agreement once; they drifted apart again the moment grouping entered the picture, because
    // each carried its own copy of the ternary.
    //   `!activeGroupBy.length` is the repair. `treeSeqByKey` is a GLOBAL sequence in DATA order over
    // `processed`, while the grouped branch renders in GROUP order, so reading it under grouping
    // emitted a permutation: 6 rows over 3 groups gave `aria-rowindex` 1,2,5,3,6,4,7 in DOM order and a
    // visible gutter reading 1,4,2,5,3,6. ARIA requires each index to be GREATER than the one before,
    // so a screen reader hearing "row 5 of 7" before "row 3 of 7" is a violation, not a cosmetic
    // ordering choice. Under grouping the per-page DOM counter (`++li` at the call site, which indexes
    // `leafRows` - itself built from `displayItems` in DOM order) is the only monotonic sequence
    // available, because grouping partitions the RENDERED PAGE and a global sequence over `processed`
    // cannot know the group order of rows on other pages. So the tree branch stands down for it.
    //   Nothing enforced this combination out of existence: `Datatable.d.ts` calls the row tree
    // unsupported with `rowGrouping`, but there is no warn and no guard, `groupable` defaults to true
    // for every non-number column, and the built-in column menu's "Group by this column" reaches it
    // with one click on any grid that merely passes `getSubRows`.
    //   `== null` rather than a bare `+ 2`: a key absent from the map used to emit `aria-rowindex="NaN"`.
    const seqBase = treeSeqByKey && !activeGroupBy.length
      ? treeSeqByKey.get(k)
      : (typeof ri === "number" ? (paginated ? pageVal * sizeVal : 0) + ri : undefined);
    // #350: compute the row's detail once — drives both the chevron-enable check and the panel body. Pinned
    // (sticky) rows never render a detail panel (a panel beneath a sticky row stacks oddly).
    const detail = hasRowDetail && !pinSide ? renderRowDetail(row) : null;
    // #359: a row is expandable via a detail panel (renderRowDetail) OR as a row-tree parent (getRowCanExpand).
    const canTreeExpand = hasRowTree && !pinSide && !!getRowCanExpand(row);
    const expandable = detail != null || canTreeExpand;
    const open = expandable && expandedSet.has(k);
    // #359: nesting depth for the tree indent — from getRowDepth (server) or the client splice map.
    const depth = getRowDepth ? (getRowDepth(row) || 0) : (depthByKey.get(k) || 0);
    const rowActive = selectionMode === "row" && activeRowVal === k;
    const stickyStyle = pinSide === "top" ? { position: "sticky", top: headH, zIndex: 5 } : pinSide === "bottom" ? { position: "sticky", bottom: 0, zIndex: 5 } : undefined;
    const h = rowResizeMode === "row" ? rowHeights[k] : (dragRowH == null ? undefined : dragRowH);
    // #556/#557: WHERE the resize strip mounts. It used to render inside the checkbox cell and
    // nowhere else, so on a grid without `checkboxSelection` it was not degraded - it was inert: no
    // handle, no way to set a height, nothing in the console, and the prop typechecks. For a
    // consumer standardising rowResize that is every read-only table, dashboard panel and dialog
    // grid, plus any USER whose permissions withhold selection on a grid that otherwise has it,
    // since checkboxSelection is commonly bound to a permission. Two things say oversight rather
    // than decision: rowReorder solves exactly this case 46 lines further down (its handle falls
    // back to the first data cell), and the CSS carried a rule for a non-pinned FIRST cell that the
    // one existing mount could never match.
    // It now mounts in the first cell that is NOT pinned - a pinned cell is position:sticky and
    // would become the containing block again, which is what made the strip 44px wide (#557) - and
    // with the row positioned instead (see the CSS) the strip spans the row's whole bottom edge. If
    // every column happens to be pinned there is no unpinned cell to use, so the first one takes it:
    // one cell wide, the pre-#557 geometry, rather than nothing at all.
    // Two kinds of cell establish a containing block of their own and so would take the strip's
    // width back off the row: a PINNED cell (position: sticky, CSS ~9239) and an EDITABLE one
    // (position: relative, so it can anchor its pencil edit-hint). The second was caught by the
    // docs-site interaction check and not by an isolated probe, because it needs editMode. So the
    // preference is ordered: an unpinned, non-editable cell first; failing that any unpinned cell;
    // failing that cell 0. Only a grid where EVERY unpinned column is editable lands on the
    // fallback, and there the strip spans its host cell from the row's leading edge rather than the
    // whole row - the cell must stay positioned for its own hint, so that one is by necessity.
    const resizeCi = (() => {
      if (!rowResizeMode || pinSide || !ordered.length) return -1;
      const unpinned = (c) => !stickyOf(c.field).pin;
      const best = ordered.findIndex((c) => unpinned(c) && !isCellEditable(c, row));
      if (best !== -1) return best;
      const next = ordered.findIndex(unpinned);
      return next !== -1 ? next : 0;
    })();
    // Last resort: with EVERY data column hidden there is no data cell to mount in, and moving the
    // handle out of the checkbox cell therefore took the count to zero where the old code always
    // rendered one - a regression against pre-#556 behaviour, reachable in two clicks via the
    // Columns panel's "Hide all". The checkbox cell takes it back in that one configuration; it is
    // sticky, so the strip is that cell's width, which is all the row has to offer anyway.
    const resizeInChk = !!rowResizeMode && !pinSide && resizeCi === -1 && checkboxSelection;
    // #481: a row-level style/class hook. Without it, marking a row by its state meant assigning
    // cellStyle to EVERY column - O(columns) for a row-level fact, with the consumer hand-composing
    // against whatever else already used cellStyle, and no fixed column list to decorate at all when
    // the columns come from a schema.
    const userRowStyle = getRowStyle ? getRowStyle(row, ri) : undefined;
    const userRowClass = getRowClassName ? getRowClassName(row, ri) : undefined;
    // Vertical alignment for this row, resolved once here; the per-column value (if any) still
    // takes precedence on its own cell - see dtValign at the cell render.
    const rowValign = getRowVerticalAlign ? getRowVerticalAlign(row, ri) : undefined;
    // A background belongs on the CELLS (see the --twc-dt-row-bg note in the CSS); everything else
    // stays on the <tr>. The component's own sticky/height declarations are applied last so a hook
    // cannot break row pinning or row resizing.
    //
    // The two background keys are REMOVED from what reaches the <tr>, not merely copied into the
    // custom property. A row box paints BELOW its cells, so a leftover background on the <tr> is a
    // second coat of the same colour under every cell: a translucent tint then composites with itself
    // (rgba(.2) renders at .36), and - worse - any state wash that is itself translucent stops
    // covering the tint, because what it composites over is no longer the plain surface. Dark mode's
    // --color-primary-subtle is 16% alpha, so a selected tinted row would have shown 84% tint and lost
    // its selection cue; and in diff mode the deliberately translucent [data-op] washes would no
    // longer match their opaque [data-pin] twins, re-opening the #242 seam at the frozen column.
    const { background: _rowBgShorthand, backgroundColor: _rowBgColor, ...restRowStyle } = userRowStyle || {};
    // Only a non-empty string can serve as the custom property's value; anything else is dropped
    // rather than left on the <tr>, so the row never double-paints whatever it was.
    const usable = (v) => (typeof v === "string" && v.trim() !== "" ? v : undefined);
    const rowBg = usable(_rowBgShorthand) ?? usable(_rowBgColor);
    const rowStyle = {
      ...restRowStyle,
      ...(rowBg != null ? { "--twc-dt-row-bg": rowBg } : {}),
      ...(stickyStyle || {}),
      ...(h ? { height: h } : {}),
    };
    const reorderable = canReorderRows && !pinSide;
    const grabbed = rowGrab && rowGrab.key === k;
    // The grabbed row's live target slot lights up the row currently occupying that index.
    const grabAtSlot = !!(rowGrab && !grabbed && midIdx != null && rowGrab.index === midIdx);
    const grabInto = grabAtSlot && !!rowGrab.into;
    const grabTarget = grabAtSlot && !grabInto
      ? (rowGrab.index >= keyIndexMid.get(rowGrab.key) ? "after" : "before") : undefined;
    return (
      <React.Fragment key={(pinSide ? "p-" : "") + k}>
      {/* #621: `paginated`, not `paginated && !serverMode`. `aria-rowcount` has always been global (it
          reads `rowCount`, the server's total), while this index dropped its page offset in server mode -
          so a server-mode page announced rows 2..N+1 against a count of 5,001, and a screen reader on
          page 301 heard "row 2 of 5,000" for every first row. The one number that was right, the
          `rowNumbers` gutter, is deliberately `aria-hidden` ON THE GROUND that this attribute carries
          the position. `pageVal * sizeVal` is exactly the offset the server was asked for, which is why
          the gutter has always used it; since the #620 follow-up the gutter reads the same expression,
          and since the #622 follow-up it reads the same VARIABLE (`seqBase`), so the two cannot drift
          apart a third time. `+ 2` because the header row is `aria-rowindex={1}` and ARIA counts it. */}
      <tr className={userRowClass ? `twc-dt__row ${userRowClass}` : "twc-dt__row"} role="row" aria-rowindex={seqBase == null ? undefined : seqBase + 2}
        aria-selected={(checkboxSelection ? sel : rowActive) || undefined}
        data-op={row.__diffop || undefined}
        data-selected={sel || undefined} data-active={rowActive || undefined}
        data-pinned-row={pinSide || undefined}
        data-reorderable={reorderable || undefined}
        data-row-dragging={rowDrag.from === k || undefined}
        data-row-grabbed={grabbed || undefined}
        data-row-grabtarget={grabTarget}
        /* No indicator on the row being dragged. dragover fires on the drag source too, and the
           pointer starts inside the source row's own middle band, so with rowDropInto the grabbed row
           painted a full-row "into" fill promising a nest that onRowDrop then refuses. The
           before/after cousins had the same hole, but they only ever drew a 3px edge line on an outer
           quarter; the new band is half the row and a fill, which made it impossible to miss. */
        data-row-dropbefore={(reorderable && rowDrag.over === k && rowDrag.from !== k && !rowDrag.after && !rowDrag.into) || undefined}
        data-row-dropafter={(reorderable && rowDrag.over === k && rowDrag.from !== k && rowDrag.after && !rowDrag.into) || undefined}
        data-row-dropinto={(reorderable && ((rowDrag.over === k && rowDrag.from !== k && rowDrag.into) || grabInto)) || undefined}
        data-vrow={virtualizing && midIdx != null ? String(k) : undefined}
        data-row-resizable={resizeCi >= 0 || resizeInChk ? "" : undefined}
        data-selectable={selectionMode !== "none" || undefined}
        style={Object.keys(rowStyle).length ? rowStyle : undefined}
        draggable={reorderable || undefined}
        onDragStart={reorderable ? (e) => { setRowDrag({ from: k, over: null, after: false, into: false }); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(k)); } : undefined}
        onDragOver={reorderable && rowDrag.from != null ? (e) => {
          e.preventDefault();
          const r = e.currentTarget.getBoundingClientRect();
          // #583: with rowDropInto the row splits 25 / 50 / 25 into before / into / after - the usual
          // tree split, and wide enough in the middle that "onto this row" is the easy gesture rather
          // than a sliver. Without the prop it stays the original midpoint test, unchanged.
          // A zero-height rect or an event with no coordinates (jsdom has no DragEvent, so the
          // synthetic one carries none) resolves to the first band rather than to NaN - relying on
          // NaN comparisons being false is not a decision, it is an accident that happens to work.
          const rel = r.height && Number.isFinite(e.clientY) ? (e.clientY - r.top) / r.height : 0;
          const into = rowDropInto && rel >= 0.25 && rel < 0.75;
          const after = into ? false : rel >= 0.5;
          setRowDrag((d) => (d.over === k && d.after === after && d.into === into ? d : { ...d, over: k, after, into }));
        } : undefined}
        onDrop={reorderable && rowDrag.from != null ? (e) => { e.preventDefault(); onRowDrop(k); } : undefined}
        onDragEnd={reorderable ? () => setRowDrag({ from: null, over: null, after: false, into: false }) : undefined}
        onClick={(e) => handleRowClick(e, k, row)}>
        {hasExpandCol ? (
          <td className="twc-dt__td twc-dt__expand-cell" role="gridcell" aria-colindex={1} data-pin="left" data-pin-edge={(checkboxSelection || showRowNum || visLeft.length) ? undefined : "left"} style={{ insetInlineStart: 0, width: EXP_W }}>
            {expandable ? (
              <button type="button" className="twc-dt__expand-btn" aria-expanded={open} aria-controls={open && detail != null ? `${gridId}-detail-${ri}` : undefined} aria-label={open ? "Collapse row" : "Expand row"} onClick={(e) => { e.stopPropagation(); toggleRowDetail(k); }}>
                <span className="twc-dt__expand-chev" data-open={open || undefined}><Svg d={I.chevDown} /></span>
              </button>
            ) : null}
          </td>
        ) : null}
        {checkboxSelection ? (
          <td className="twc-dt__td" role="gridcell" aria-colindex={1 + colExp} data-pin="left" data-pin-edge={(visLeft.length || showRowNum) ? undefined : "left"} style={{ insetInlineStart: EXP_W, width: CHK_W }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              {reorderable ? rowHandle(k, midIdx, row) : null}
              {rowCheckbox(k, sel, row, ri)}
            </span>
            {resizeInChk ? rowResizeHandle(k, h) : null}
          </td>
        ) : null}
        {showRowNum ? (
          <td className="twc-dt__td twc-dt__rownum" role="gridcell" aria-hidden="true" data-pin="left" data-pin-edge={visLeft.length ? undefined : "left"} style={{ insetInlineStart: numLeft, width: NUM_W }}>
            {/* #620 follow-up: `paginated`, not `paginated || serverMode`. The extra leg differed from
                `paginated` in exactly one state - serverMode with pagination OFF - and there it was
                compensation for the bug this issue fixed: the query used to carry `pageSize: sizeVal`,
                so a server honouring `{page: 3, pageSize: 10}` returned dataset rows 31-40 and the
                labels 31-40 matched. Now the query carries `pageSize: 0` (no limit) and the host - the
                library's own `runDatatableQuery` included - returns every row from offset 0, so the
                page offset numbered an unsliced set. `paginated` already covers the server-PAGED case. */}
            {seqBase == null ? "" : seqBase + 1}
          </td>
        ) : null}
        {ordered.map((c, ci) => {
          const st = stickyOf(c.field); const val = getColVal(c, row);
          const isActions = c.type === "actions";
          const editable = isCellEditable(c, row); // #424: per-row (drives the edit-hint, cursor + double-click)
          const isEditing = editing && editing.key === k && editing.field === c.field;
          const cellActive = selectionMode === "cell" && activeCellVal && activeCellVal.key === k && activeCellVal.field === c.field;
          // #317: is this cell inside the current selection rectangle? (single-cell selection is a 1×1 rect)
          const cellSelected = selectionMode === "cell" && cellRect && ri >= cellRect.r0 && ri <= cellRect.r1 && ci >= cellRect.c0 && ci <= cellRect.c1;
          const cellFlash = clipFx && clipFx.rect && ri >= clipFx.rect.r0 && ri <= clipFx.rect.r1 && ci >= clipFx.rect.c0 && ci <= clipFx.rect.c1; // #320 copy/paste flash
          const cellId = selectionMode === "cell" ? `${gridId}-${ri}-${ci}` : undefined;
          // #253/#265: the displayed value (formatted), exposed as `data-ovtext` so the shared overflow
          // Tooltip (see below) can reveal the full value when the cell is truncated — but only for a
          // plain string/number (a `renderCell` node, actions, or a mid-edit cell get none). Computed
          // once and reused by the default renderers below so `valueFormatter` isn't called twice.
          const display = c.valueFormatter ? c.valueFormatter(val, row) : val;
          const cellTitle = !isActions && !c.renderCell && !isEditing && (typeof display === "string" || typeof display === "number")
            ? String(display) : undefined;
          // #345: per-cell class/style hooks — colour the whole cell (.twc-dt__td, pinned cells included)
          // from the value/row, not just its content. Called (value, row) to match renderCell/valueFormatter.
          const cellClass = c.cellClassName ? c.cellClassName(val, row) : undefined;
          const cellSty = c.cellStyle ? c.cellStyle(val, row) : undefined;
          return (
            <td key={c.field} id={cellId} className={cellClass ? `twc-dt__td ${cellClass}` : "twc-dt__td"} role="gridcell" data-r={ri} data-c={ci} aria-colindex={ci + 1 + leadCols}
              tabIndex={cellNavigation === "widget" ? -1 : (focus.r === ri && focus.c === ci ? 0 : -1)}
              aria-selected={cellSelected || undefined}
              data-num={c.type === "number" || undefined} data-actions={isActions || undefined} data-align={c.align !== dtNaturalAlign(c) ? c.align : undefined}
              data-valign={c.verticalAlign ?? rowValign ?? verticalAlign}
              data-editable={editable && !isEditing || undefined} data-editing={isEditing || undefined}
              data-cell-active={cellActive || undefined} data-cell-selected={cellSelected || undefined} data-copied={cellFlash || undefined} data-wrap={effectiveWrapped.has(c.field) || undefined}
              data-pin={st.pin} data-pin-edge={st.edge}
              style={{ width: widthOf(c), ...cellSty, ...st.style, ...(st.pin ? { position: "sticky", zIndex: 2 } : null), ...(ci === 0 && depth ? { paddingInlineStart: `calc(12px + ${depth * 20}px)` } : null) }} data-ovtext={cellTitle}
              onClick={selectionMode === "cell" ? (e) => handleCellClick(e, k, row, c) : undefined}
              onFocus={() => setFocus((f) => (f.r === ri && f.c === ci ? f : { r: ri, c: ci }))}
              onDoubleClick={editable ? () => beginEdit(k, c, row) : undefined}>
              {!checkboxSelection && reorderable && ci === 0 && !isEditing ? (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, maxWidth: "100%" }}>
                  {rowHandle(k, midIdx, row)}
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                    {isActions ? renderActions(c, row) : c.renderCell ? c.renderCell(val, row) : display}
                  </span>
                </span>
              ) : isEditing ? (
                c.renderEditCell ? (
                  // #236: full escape hatch — the host drops in its own editor (searchable/creatable/
                  // async Combobox, …) and drives the lifecycle via commit/cancel. Wrapped in
                  // .twc-dt__editor-wrap so inline clicks (and any .twc-pop portal dropdown) don't
                  // trip the outside-click auto-cancel.
                  // #273/#412: the wrapper cancels on Escape so custom editors get it for free — but it IGNORES
                  // an Escape a nested control already handled (defaultPrevented), so closing a Select/Combobox/
                  // MultiSelect list inside the editor doesn't also cancel the edit (a second Escape, list now
                  // closed, then cancels — the WAI-ARIA two-step). A control can still stopPropagation to keep it.
                  <div className="twc-dt__editor-wrap"
                    onKeyDown={(e) => { if (e.key === "Escape" && !e.defaultPrevented) { e.stopPropagation(); cancelEdit(); } }}>
                    {c.renderEditCell({ value: editing.value, row, field: c.field, commit: (v) => commitEdit(v), cancel: cancelEdit,
                      // #413/#423: stage a value — or a patch with { patch: true } — for the click-away commit;
                      // { silent: true } stages into the ref WITHOUT re-rendering the grid (for an editor that
                      // renders from its own draft state, so per-keystroke staging isn't O(rows)).
                      setDraft: (next, opts) => { stagedEditRef.current = opts?.patch ? { patch: next } : { value: next }; if (!opts?.silent && !opts?.patch) setEditing((ed) => (ed ? { ...ed, value: next } : ed)); },
                      commitPatch: (patch) => commitEdit(undefined, patch) })}
                  </div>
                ) : (
                  <EditCell col={c} value={editing.value} options={c.valueOptions ? optionsForField(c.field) : null}
                    onChange={(v) => setEditing((e) => ({ ...e, value: v }))}
                    onCommit={() => commitEdit()} onCommitValue={(v) => commitEdit(v)} onCancel={cancelEdit} onKeyDown={onEditKey} />
                )
              ) : isActions ? renderActions(c, row) : c.renderCell ? c.renderCell(val, row) : display}
              {editable && !isEditing ? <span className="twc-dt__edit-hint" aria-hidden="true"><Svg d={I.pencil} /></span> : null}
              {ci === resizeCi ? rowResizeHandle(k, h) : null}
            </td>
          );
        })}
      </tr>
      {/* #359: only renderRowDetail rows get a full-width panel; a row-tree parent's children are real rows. */}
      {open && detail != null ? (
        <tr className="twc-dt__detail-row" role="row"
          /* #589: same data-vrow as the row above, so the measure pass counts the panel's height into
             that row's band and `offsets` stops under-measuring an expanded row. */
          data-vrow={virtualizing && midIdx != null ? String(k) : undefined}>
          {/* #633: aria-colindex, for the same reason as the group cell above. The colSpan clamp here is
              UNREACHABLE today and kept only so the two full-width cells read identically: `renderRowDetail`
              sets `hasRowDetail`, which sets `hasExpandCol`, which puts the chevron column in `leadCols`, so
              a grid that renders a detail row always has at least one column and `totalCols` is never 0.
              Pinned by the "a detail row rendered with no chevron column" guard in tests/issue-633.test.jsx, which is
              what should fail first if the chevron column ever becomes conditional - at which point this
              clamp stops being decoration and starts being the guard the group cell's already is. */}
          <td id={`${gridId}-detail-${ri}`} className="twc-dt__detail-cell" role="gridcell" aria-colindex={1} colSpan={Math.max(1, totalCols)} style={{ maxWidth: "none" }}>{detail}</td>
        </tr>
      ) : null}
      </React.Fragment>
    );
  }

  function renderPivot() {
    const rFields = pivotConfig.rows, cFields = pivotConfig.columns || [], values = pivotConfig.values;
    const rowKeyOf = (r) => rFields.map((f) => getColVal(colByField[f], r) ?? "—").join("  ·  ");
    const colPathOf = (r) => cFields.map((f) => String(getColVal(colByField[f], r) ?? "—"));
    const aggOf = (subset, v) => computeAgg({ ...colByField[v.field], field: v.field, aggregation: v.agg || "sum" }, subset || []);
    const fmt = (val, v) => { if (val == null) return "—"; const col = colByField[v.field]; const f = v.valueFormatter || col?.valueFormatter; return f ? f(val, null) : (typeof val === "number" ? val.toLocaleString() : val); };
    const vlabel = (v) => v.label || fieldLabel(v.field);
    const rowFieldLabel = rFields.map((f) => fieldLabel(f)).join(" / ");

    // Build the leaf column paths (ordered, distinct) and the per-level header spans.
    const leafPaths = [];
    const seen = new Set();
    for (const r of rows) {
      const path = colPathOf(r); const key = path.join("\u0000");
      if (!seen.has(key)) { seen.add(key); leafPaths.push(path); }
    }
    leafPaths.sort((a, b) => a.join("\u0000").localeCompare(b.join("\u0000")));
    // Header rows: one per column field. Each produces {label, span, key} cells by run-length on the path prefix.
    const headerLevels = cFields.map((_, lvl) => {
      const cells = []; let i = 0;
      while (i < leafPaths.length) {
        const label = leafPaths[i][lvl];
        const prefix = leafPaths[i].slice(0, lvl + 1).join("\u0000");
        let span = 0; let j = i;
        while (j < leafPaths.length && leafPaths[j].slice(0, lvl + 1).join("\u0000") === prefix) { span++; j++; }
        cells.push({ label, span: span * values.length, key: prefix });
        i = j;
      }
      return cells;
    });
    const leafKey = (path) => path.join("\u0000");
    const rowsForLeaf = (subset, path) => subset.filter((r) => leafKey(colPathOf(r)) === leafKey(path));

    const rowMap = new Map();
    for (const r of rows) { const rk = rowKeyOf(r); if (!rowMap.has(rk)) rowMap.set(rk, []); rowMap.get(rk).push(r); }
    const rowKeys = [...rowMap.keys()].sort((a, b) => String(a).localeCompare(String(b)));
    const totalHeaderRows = Math.max(cFields.length, 1) + 1; // column levels + the value-label row

    const ValueHead = ({ v, total }) => (
      <span className="twc-dt__pivot-vh">
        <span className="twc-dt__pivot-vh-label">{vlabel(v)}</span>
        <span className="twc-dt__pivot-vh-agg">{v.agg || "sum"}</span>
      </span>
    );

    return (
      <div className="twc-dt__scroll" style={{ maxHeight: effHeight }}>
        <table className="twc-dt__table twc-dt__pivot" role="grid" aria-label={(ariaLabelAttr || ariaLabel) + " (pivot)"}>
          <thead>
            {/* One row per column-grouping field (e.g. Year, then Month) */}
            {cFields.map((cf, lvl) => (
              <tr role="row" key={`lvl${lvl}`}>
                {lvl === 0 ? (
                  <th className="twc-dt__th twc-dt__pivot-corner" data-pin="left" data-pin-edge="left" style={{ insetInlineStart: 0 }} rowSpan={totalHeaderRows} scope="col">
                    <span className="twc-dt__pivot-corner-label">{rowFieldLabel}</span>
                  </th>
                ) : null}
                {headerLevels[lvl].map((cell) => (
                  <th key={cell.key} className="twc-dt__th twc-dt__pivot-colgroup" colSpan={cell.span} scope="colgroup">{cell.label}</th>
                ))}
                {lvl === 0 ? (
                  <th className="twc-dt__th twc-dt__pivot-total-h" colSpan={values.length} rowSpan={Math.max(cFields.length, 1)} scope="colgroup">Total</th>
                ) : null}
              </tr>
            ))}
            {/* Value-label row (field name + aggregation) */}
            <tr role="row">
              {leafPaths.map((path) => values.map((v, vi) => (
                <th key={leafKey(path) + v.field + (v.agg || "")} className="twc-dt__th twc-dt__pivot-vhcell" data-num="true" data-group-start={vi === 0 || undefined} scope="col"><ValueHead v={v} /></th>
              )))}
              {values.map((v, vi) => (
                <th key={"t" + v.field + (v.agg || "")} className="twc-dt__th twc-dt__pivot-vhcell twc-dt__pivot-total-h" data-num="true" data-group-start={vi === 0 || undefined} scope="col"><ValueHead v={v} total /></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rowKeys.map((rk, rIdx) => {
              const subset = rowMap.get(rk);
              return (
                <tr key={rk} className="twc-dt__row" role="row" data-zebra={rIdx % 2 === 1 || undefined}>
                  <th className="twc-dt__td twc-dt__pivot-rowhead" scope="row" data-pin="left" data-pin-edge="left" style={{ insetInlineStart: 0 }}>
                    {rk} <span className="twc-dt__pivot-rowcount">({subset.length})</span>
                  </th>
                  {leafPaths.map((path) => { const cell = rowsForLeaf(subset, path); return values.map((v, vi) => {
                    const val = cell.length ? aggOf(cell, v) : null;
                    return <td key={leafKey(path) + v.field} className="twc-dt__td twc-dt__pivot-cell" role="gridcell" data-num="true" data-group-start={vi === 0 || undefined} data-empty={val == null || undefined}>{fmt(val, v)}</td>;
                  }); })}
                  {values.map((v, vi) => <td key={"t" + v.field} className="twc-dt__td twc-dt__pivot-cell twc-dt__pivot-total" role="gridcell" data-num="true" data-group-start={vi === 0 || undefined}>{fmt(aggOf(subset, v), v)}</td>)}
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr role="row">
              <th className="twc-dt__pivot-rowhead twc-dt__pivot-grand" data-pin="left" data-pin-edge="left" style={{ insetInlineStart: 0 }} scope="row">Total</th>
              {leafPaths.map((path) => { const sub = rowsForLeaf(rows, path); return values.map((v, vi) => <td key={leafKey(path) + v.field} data-num="true" data-group-start={vi === 0 || undefined} className="twc-dt__pivot-cell twc-dt__pivot-grand">{fmt(sub.length ? aggOf(sub, v) : null, v)}</td>); })}
              {values.map((v, vi) => <td key={"t" + v.field} data-num="true" data-group-start={vi === 0 || undefined} className="twc-dt__pivot-cell twc-dt__pivot-grand twc-dt__pivot-total">{fmt(aggOf(rows, v), v)}</td>)}
            </tr>
          </tfoot>
        </table>
      </div>
    );
  }

  return (
    <div className={`twc-dt ${className}`} ref={rootRef} data-editing={editing ? "" : undefined} {...rest} data-density={density} data-resizing={resizing || undefined}>
      {__twcStyles}
      {/* PIVOT_RENDER_ANCHOR */}
      {/* Toolbar */}
      <div className="twc-dt__toolbar" data-compact={compact || undefined}>
        {/* #249: the built-in editor keeps the selection toolbar alive on its own — it used to require at
            least one `batchActions` entry, which made `showBatchEdit` silently inert (a host whose actions
            are permission-gated to [] lost batch edit entirely, and had to invent a dummy action). The
            `{n} selected` count + clear button are useful with the editor alone, so the toolbar is the unit.
            Identical for existing hosts: with a non-empty `batchActions` the condition is unchanged. */}
        {(batchActions.length || hasBatchEditor) && selected.size > 0 ? (
          <div className="twc-dt__batch">
            <button type="button" className="twc-dt__batch-x" onClick={clearSelection} aria-label="Clear selection"><Svg d={I.x} /></button>
            <span className="twc-dt__batch-count">{selected.size} selected</span>
            {/* #492: the count is not always the number that decides anything - a batch capped by total
                SIZE refuses on gigabytes, not on items - and there was nowhere to put the one that is.
                Hosts had to lift it into the main toolbar behind their own selected.length > 0 guard,
                which put it in a different row from the count it qualifies and made them mirror a
                selection the component already tracks. The function form is the point: with it the host
                supplies one pure function of (keys, rows) and keeps no state of its own. */}
            {selectionSummary != null ? (
              <span className="twc-dt__batch-summary">
                {typeof selectionSummary === "function" ? selectionSummary(selKeys, selectedRows) : selectionSummary}
              </span>
            ) : null}
            <div className="twc-dt__batch-actions">
              {hasBatchEditor ? (
                <button type="button" className="twc-dt__batch-btn" onClick={(e) => openBatchEditor(e.currentTarget)}>
                  <Svg d={I.pencil} />Edit
                </button>
              ) : null}
              {batchActions.map((a, i) => {
                // #322: `disabled` and `hidden` may be predicates evaluated against the current selection,
                // so an action that only applies to a subset of the selected rows can reflect that.
                const isHidden = typeof a.hidden === "function" ? a.hidden(selKeys, selectedRows) : !!a.hidden;
                if (isHidden) return null;
                const isDisabled = typeof a.disabled === "function" ? a.disabled(selKeys, selectedRows) : !!a.disabled;
                // #479: mirror the row-action contract (#399/#419) for the batch path. `disabledReason` may be
                // a predicate over the SELECTION, because that is where the answer lives - a batch is refused
                // for selection-dependent reasons ("that selection is 5.1 GB; the limit is 4 GB") that the
                // label cannot carry and the user cannot infer. A reason present means the button renders
                // aria-disabled rather than natively disabled, so it stays in the tab order and the Tooltip is
                // keyboard-reachable; with no reason the tooltip would only repeat the label, so the button
                // stays natively disabled and out of the tab order.
                const reason = isDisabled && a.disabledReason != null
                  ? (typeof a.disabledReason === "function" ? a.disabledReason(selKeys, selectedRows) : a.disabledReason)
                  : null;
                const soft = isDisabled && reason != null;
                const btn = (
                <button type="button" key={i} className="twc-dt__batch-btn" data-danger={a.danger || undefined}
                  disabled={isDisabled && !soft} aria-disabled={soft || undefined}
                  /* `anchorEl` is this very button, so an action can anchor a popover to it exactly like the
                     built-in batch editor does — without it a custom action could only open a centered modal. */
                  onClick={(e) => { if (isDisabled) return; a.onClick?.(selKeys, selectedRows, clearSelection, { anchorEl: e.currentTarget }); }}>
                  {a.icon}{a.label}
                </button>
                );
                return reason != null ? <Tooltip key={i} label={reason} placement="top">{btn}</Tooltip> : btn;
              })}
            </div>
          </div>
        ) : null}
        {isDiff && diff.showSummary !== false ? (
          <span className="twc-dt__diff-summary" aria-label="Diff summary">
            <Badge size="sm" variant="soft" tone="success">+{diffData.counts.added}</Badge>
            <Badge size="sm" variant="soft" tone="warning">~{diffData.counts.modified}</Badge>
            <Badge size="sm" variant="soft" tone="danger">−{diffData.counts.removed}</Badge>
            {diffData.counts.moved ? <Badge size="sm" variant="soft" tone="info">⇅{diffData.counts.moved}</Badge> : null}
          </span>
        ) : null}
        {isDiff && diff.showToggle !== false ? (
          <label className="twc-dt__diff-toggle">
            <input type="checkbox" checked={diffOnly} onChange={(e) => setDiffOnly(e.target.checked)} />
            {diff.toggleLabel != null ? diff.toggleLabel : "Only changed"}
          </label>
        ) : null}
        {/* #386: show Columns only when something is hideable (or the row-number column can be toggled); Filters
            only when a column is filterable. showColumns/showFilters force it on/off. An empty panel helps no one. */}
        {columnsShown ? (
        <button type="button" className="twc-dt__tbtn" data-tbtn="columns" data-active={panel === "columns" || undefined} data-tip="Show or hide columns"
          onClick={(e) => { if (panel === "columns") { setPanel(null); closePanel(); } else { setColQuery(""); setPanel("columns"); setColMenu(null); openPanel(e.currentTarget, "left", 268); } }}>
          <Svg d={I.columns} /><span className="twc-dt__tlabel">Columns</span>{hidden.size ? <span className="twc-dt__tbadge">{cols.length - hidden.size}</span> : null}
        </button>
        ) : null}
        {filtersShown ? (
        <button type="button" className="twc-dt__tbtn" data-tbtn="filters" data-active={panel === "filters" || undefined} data-tip="Filter rows"
          onClick={(e) => { if (panel === "filters") { setPanel(null); closePanel(); } else { setPanel("filters"); setColMenu(null); openPanel(e.currentTarget, "left", DT_FILTER_PANEL_W); } }}>
          <Svg d={I.filter} /><span className="twc-dt__tlabel">Filters</span>{flatClauses.length ? <span className="twc-dt__tbadge">{flatClauses.length}</span> : null}
        </button>
        ) : null}
        {showDensity ? (
          <button type="button" className="twc-dt__tbtn" data-tip="Change row density" onClick={() => setDensity((d) => d === "compact" ? "standard" : d === "standard" ? "comfortable" : "compact")}>
            <Svg d={I.density} /><span className="twc-dt__tlabel">{density[0].toUpperCase() + density.slice(1)}</span>
          </button>
        ) : null}
        {showAggregation ? (
          <button type="button" className="twc-dt__tbtn" data-active={panel === "agg" || aggOn || undefined} aria-haspopup="dialog" aria-expanded={panel === "agg"} data-tip="Configure aggregation"
            onClick={(e) => { if (panel === "agg") { setPanel(null); closePanel(); } else { setPanel("agg"); setColMenu(null); openPanel(e.currentTarget, "left", 300); } }}>
            <Svg d={I.sigma} /><span className="twc-dt__tlabel">Aggregation</span>{aggOn && hasAggregation ? <span className="twc-dt__tbadge">{ordered.filter((c) => aggOf(c)).length}</span> : null}
          </button>
        ) : null}
        {showPivot || pivotMode || pivot != null || pivotActive ? (
          <button type="button" className="twc-dt__tbtn" data-active={panel === "pivot" || pivotActive || undefined} aria-haspopup="dialog" aria-expanded={panel === "pivot"} data-tip="Configure pivot"
            onClick={(e) => { if (panel === "pivot") { setPanel(null); closePanel(); } else { setPanel("pivot"); setColMenu(null); openPanel(e.currentTarget, "left", 320); } }}>
            <Svg d={I.pivot} /><span className="twc-dt__tlabel">Pivot</span>{pivotActive ? <span className="twc-dt__tdot" aria-label="on" role="img" /> : null}
          </button>
        ) : null}
        {showExport ? (
          <span className="twc-dt__export">
            <button type="button" className="twc-dt__export-main" data-tip="Export to CSV" onClick={() => exportData("csv")} aria-label="Export to CSV">
              <Svg d={I.download} /><span className="twc-dt__tlabel">Export</span>
            </button>
            <button type="button" className="twc-dt__export-toggle" data-tip="More formats" aria-label="More export formats" aria-haspopup="menu" aria-expanded={exportOpen}
              onClick={(e) => { if (exportOpen) { setExportOpen(false); closeExport(); } else { menuTriggerRef.current = e.currentTarget; setColMenu(null); setPanel(null); setRowMenu(null); setExportOpen(true); openExport(e.currentTarget, "right", 180); } }}>
              <Svg d={I.chevronDown} />
            </button>
          </span>
        ) : null}
        {/* #286: slot for host controls (e.g. an "Add row" button). Placed AFTER the built-in
            Columns / Filters / Density / Aggregation / Pivot / Export cluster and BEFORE the search
            box, so the host's buttons read as an extension of the built-in ones rather than
            displacing them, and the search box keeps its position on the right.
            It sits before the search in the DOM rather than after it because `.twc-dt__search` is
            pushed right by `margin-inline-start: auto`: anything rendered after it would land on the
            far side of the box, and in `data-compact` mode the search flexes to fill the row, which
            would squeeze a trailing slot to nothing. Tab order follows the DOM, so this also keeps
            host controls reachable before the search field. */}
        {toolbarActions != null ? <div className="twc-dt__toolbar-actions">{toolbarActions}</div> : null}
        {searchable ? (
          <div className="twc-dt__search">
            <Svg d={I.search} />
            <input ref={quickSearchRef} placeholder="Search…" aria-label="Search rows" value={quick} onChange={(e) => commitQuick(e.target.value)} />
            {quick ? <button type="button" className="twc-dt__search-clear" aria-label="Clear search" onMouseDown={(e) => e.preventDefault()} onClick={() => { commitQuick(""); quickSearchRef.current?.focus(); }}><Svg d={I.x} /></button> : null}
          </div>
        ) : null}
      </div>

      {/* Active row-grouping chips */}
      {!pivotActive && activeGroupBy.length && showGroupBar ? (
        <div className="twc-dt__groupbar">
          <Svg d={I.group} />
          <span className="twc-dt__groupbar-label">Grouped by</span>
          {activeGroupBy.map((f) => (
            <span key={f} className="twc-dt__groupchip">
              {fieldLabel(f)}
              <button type="button" className="twc-dt__groupchip-x" aria-label={`Stop grouping by ${fieldLabel(f)}`} onClick={() => toggleGroupField(f)}><Svg d={I.x} /></button>
            </span>
          ))}
          <button type="button" className="twc-dt__groupbar-clear" onClick={() => setGroupBy([])}>Clear all</button>
        </div>
      ) : null}

      {/* Visually-hidden live region for keyboard-reorder announcements */}
      <div className="twc-dt__sr" role="status" aria-live="polite">{reorderMsg}</div>
      <div className="twc-dt__sr" role="status" aria-live="polite">{clipboardMsg}</div>
      {/* #320: visible (sighted-user) clipboard confirmation — the aria-live div above covers screen readers */}
      {clipFx ? <div className="twc-dt__clip-toast" aria-hidden="true">{clipFx.msg}</div> : null}

      {/* Grid */}
      {pivotActive ? renderPivot() : (
      <div className="twc-dt__scroll" style={{ maxHeight: effHeight }} ref={scrollRef} onScroll={virtualizing ? onScrollVirtual : undefined}
        onMouseOver={onOverflowOver} onMouseOut={onOverflowOut} onFocus={onOverflowFocus} onBlur={hideOverflowTip}>
        <table className="twc-dt__table" style={{ width: tableMinWidth, minWidth: "100%" }}
          ref={gridRef} role="grid" aria-label={ariaLabelAttr || ariaLabel}
          aria-rowcount={rowTotalUnknown ? -1 : ariaBodyTotal + 1 + (footerRowShown ? 1 : 0)} aria-colcount={Math.max(totalCols, fullWidthCellShown ? 1 : 0)}
          aria-multiselectable={selectionMode === "cell" || undefined} aria-activedescendant={activeCellId}
          aria-busy={loading || undefined} onKeyDown={onGridKeyDown} onKeyDownCapture={cellNavigation === "widget" ? onGridKeyDownCapture : undefined} onPaste={onGridPaste} onBlur={cellNavigation === "widget" ? onGridBlur : undefined}>
          <thead ref={theadRef}>
            <tr role="row" aria-rowindex={1}>
              {hasExpandCol ? (
                /* The name moved from aria-label into visually-hidden CONTENT. columnheader takes its
                   name from content, and an empty <th> is axe's empty-table-header however it is
                   labelled - the rule asks for text, not for a name. The select-all header next to it
                   was never flagged because its checkbox is content. */
                <th className="twc-dt__th twc-dt__expand-cell" role="columnheader" aria-colindex={1} data-pin="left" data-pin-edge={(checkboxSelection || showRowNum || visLeft.length) ? undefined : "left"} style={{ insetInlineStart: 0, width: EXP_W, minWidth: EXP_W }}><span className="twc-dt__sr">Expand</span></th>
              ) : null}
              {checkboxSelection ? (
                <th className="twc-dt__th" role="columnheader" aria-label="Select" aria-colindex={1 + colExp} data-pin="left" data-pin-edge={(visLeft.length || showRowNum) ? undefined : "left"} style={{ insetInlineStart: EXP_W, width: CHK_W, minWidth: CHK_W }}>
                  <div className="twc-dt__th-inner" style={{ justifyContent: "center", padding: 0 }}>
                    {/* #540: nothing selectable on this page -> nothing for select-all to do. */}
                    <span className="twc-dt__check" data-checked={allSel || undefined} data-indeterminate={(!allSel && someSel) || undefined}
                      onClick={selectableRows.length ? toggleAll : undefined}
                      role="checkbox" aria-checked={allSel ? true : someSel ? "mixed" : false} aria-label="Select all rows"
                      aria-disabled={selectableRows.length ? undefined : true} tabIndex={0}
                      onKeyDown={(e) => { if (!selectableRows.length) return; if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggleAll(); } }}>
                      <Svg d={allSel ? I.check : I.minus} />
                    </span>
                  </div>
                </th>
              ) : null}
              {showRowNum ? (
                <th className="twc-dt__th twc-dt__rownum" role="columnheader" aria-label="Row number" aria-colindex={1 + colExp + colChk} data-pin="left" data-pin-edge={visLeft.length ? undefined : "left"} style={{ insetInlineStart: numLeft, width: NUM_W, minWidth: NUM_W }}>
                  <div className="twc-dt__th-inner">
                    <span className="twc-dt__th-label" style={{ flex: "none", cursor: "default" }}>#</span>
                    <button type="button" className="twc-dt__menu-btn" aria-label="Row number column menu"
                      aria-haspopup="menu" aria-expanded={colMenu?.field === "__rownum__" || undefined}
                      onClick={(e) => { e.stopPropagation(); menuTriggerRef.current = e.currentTarget; setPanel(null); closePanel(); setRowMenu(null); closeRowMenu(); setExportOpen(false); closeExport(); setColMenu({ field: "__rownum__" }); openMenu(e.currentTarget, "right", 180); }}>
                      <Svg d={I.more} />
                    </button>
                  </div>
                </th>
              ) : null}
              {ordered.map((c, ci) => {
                const st = stickyOf(c.field);
                const sorted = sort && sort.field === c.field ? sort.dir : undefined;
                const w = widthOf(c);
                const reorderable = !disableColumnReorder && st.pin == null && c.type !== "actions" && c.reorderable !== false;
                const resizable = !disableColumnResize && c.resizable !== false;
                const hasMenu = !c.disableColumnMenu && (c.sortable || c.filterable || c.pinnable || c.hideable);
                return (
                  <th key={c.field} className="twc-dt__th" role="columnheader" scope="col" aria-colindex={ci + 1 + leadCols}
                    aria-sort={sorted ? (sorted === "asc" ? "ascending" : "descending") : (c.sortable ? "none" : undefined)}
                    data-num={c.type === "number" || undefined} data-actions-col={c.type === "actions" || undefined} data-align={(c.headerAlign ?? c.align) !== dtNaturalAlign(c) ? (c.headerAlign ?? c.align) : undefined}
                    data-sorted={sorted} data-pin={st.pin} data-pin-edge={st.edge}
                    data-dragging={drag.from === c.field || undefined}
                    data-dropbefore={(drag.over === c.field && !drag.after) || undefined}
                    data-dropafter={(drag.over === c.field && drag.after) || undefined}
                    style={{ width: w, minWidth: w, ...st.style }}
                    onDragOver={reorderable && drag.from ? (e) => { e.preventDefault(); const r = e.currentTarget.getBoundingClientRect(); const after = e.clientX > r.left + r.width / 2; setDrag((d) => (d.over === c.field && d.after === after ? d : { ...d, over: c.field, after })); } : undefined}
                    onDrop={reorderable && drag.from ? (e) => { e.preventDefault(); onColDrop(c.field); } : undefined}>
                    <div className="twc-dt__th-inner">
                      <span className="twc-dt__th-label"
                        role={c.sortable ? "button" : undefined} tabIndex={c.sortable ? 0 : undefined}
                        aria-label={c.sortable ? `${colLabel(c)}, sort` : undefined}
                        draggable={reorderable || undefined}
                        onDragStart={reorderable ? (e) => { setDrag({ from: c.field, over: null, after: false }); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", c.field); } : undefined}
                        onDragEnd={reorderable ? () => setDrag({ from: null, over: null, after: false }) : undefined}
                        onClick={() => c.sortable && cycleSort(c.field)}
                        onKeyDown={c.sortable ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); cycleSort(c.field); } } : undefined}>
                        {reorderable ? <span className="twc-dt__grip" aria-hidden="true"><Svg d={I.grip} /></span> : null}
                        {filteredFields.has(c.field) ? <span className="twc-dt__filterdot" /> : null}
                        {c.renderHeader ? c.renderHeader({ column: c }) : <span className="twc-dt__th-text" data-ovtext={typeof c.headerName === "string" ? c.headerName : undefined}>{c.headerName}</span>}
                        {c.sortable ? <span className="twc-dt__sort"><Svg d={I.arrow} /></span> : null}
                      </span>
                      {hasMenu ? (
                        <button type="button" className="twc-dt__menu-btn" aria-label="Column menu"
                          aria-haspopup="menu" aria-expanded={colMenu?.field === c.field || undefined}
                          onClick={(e) => { e.stopPropagation(); menuTriggerRef.current = e.currentTarget; setPanel(null); closePanel(); setRowMenu(null); closeRowMenu(); setExportOpen(false); closeExport(); setColMenu({ field: c.field }); openMenu(e.currentTarget, "right", 230); }}>
                          <Svg d={I.more} />
                        </button>
                      ) : null}
                    </div>
                    {/* #567: fixing the ROW resizer's keyboard in 1.54.0 left this one - the resizer
                        that had carried role="separator" longest - as the least accessible of the
                        three: no aria-valuemax (an open-ended range for assistive tech), no coarse
                        step, no bounds keys. It now has the same contract as the two newer grips. */}
                    {resizable ? <span className="twc-dt__resizer" data-active={resizing || undefined}
                      role="separator" aria-orientation="vertical" aria-label={`Resize ${colLabel(c)} column (double-click to fit content)`}
                      aria-valuenow={w} aria-valuemin={COL_W_MIN} aria-valuemax={colMaxOf(c)} tabIndex={0}
                      onPointerDown={(e) => startResize(e, c.field)} onClick={(e) => e.stopPropagation()}
                      onDoubleClick={(e) => { e.preventDefault(); e.stopPropagation(); autoFitColumn(c.field, e.currentTarget.closest("th")); }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault(); e.stopPropagation();
                          autoFitColumn(c.field, e.currentTarget.closest("th"));
                          return;
                        }
                        const max = colMaxOf(c);
                        const cur = () => widths[c.field] ?? intrinsicWidth(c);
                        let next = null;
                        if (e.key === "ArrowRight") next = cur() + 10;
                        else if (e.key === "ArrowLeft") next = cur() - 10;
                        else if (e.key === "PageUp") next = cur() + 40;
                        else if (e.key === "PageDown") next = cur() - 40;
                        else if (e.key === "Home") next = COL_W_MIN;
                        else if (e.key === "End") next = max;
                        if (next == null) return;
                        e.preventDefault(); e.stopPropagation();
                        markKbResize(); // #566
                        setWidths((m) => ({ ...m, [c.field]: clampNum(next, COL_W_MIN, max) }));
                      }} /> : null}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              // #622: aria-hidden, like the virtualization spacers below. A skeleton is a placeholder,
              // not a row: it has no index to carry and nothing to say, and the grid already announces
              // the state with aria-busy. Safe to hide because the shimmer cells hold only <span>s -
              // aria-hidden over a focusable descendant is axe's aria-hidden-focus, which is why the
              // group row (a toggle button) and the detail panel (host content) could NOT take the
              // same treatment. Measured with axe-core 4.14.1: clean here, flagged there.
              Array.from({ length: paginated ? Math.min(sizeVal, 8) : 8 }).map((_, ri) => (
                <tr key={ri} className="twc-dt__row" role="row" aria-hidden="true">
                  {hasExpandCol ? <td className="twc-dt__td twc-dt__expand-cell" role="gridcell" data-pin="left" style={{ insetInlineStart: 0, width: EXP_W }} /> : null}
                  {checkboxSelection ? <td className="twc-dt__td" role="gridcell" data-pin="left" style={{ insetInlineStart: EXP_W, width: CHK_W }}><span className="twc-dt__sk" aria-hidden="true" style={{ "--_w": "18px", height: 18, borderRadius: 4 }} /></td> : null}
                  {showRowNum ? <td className="twc-dt__td twc-dt__rownum" role="gridcell" aria-hidden="true" data-pin="left" style={{ insetInlineStart: numLeft, width: NUM_W }}><span className="twc-dt__sk" aria-hidden="true" style={{ "--_w": "16px", height: 14, borderRadius: 4 }} /></td> : null}
                  {ordered.map((c, ci) => {
                    const st = stickyOf(c.field);
                    return <td key={c.field} className="twc-dt__td" role="gridcell" data-num={c.type === "number" || undefined} data-pin={st.pin} data-pin-edge={st.edge} style={{ width: widthOf(c), ...st.style }}>
                      <span className="twc-dt__sk" aria-hidden="true" style={{ "--_w": `${45 + ((ri * 13 + ci * 29) % 45)}%` }} />
                    </td>;
                  })}
                </tr>
              ))
            ) : emptyRowShown ? (
              // #121: customizable, filter-aware empty state. #122: grid roles on the empty row.
              // #621: this row claims index 2, so `ariaRowTotal` has to count it - an empty grid used to
              // declare `aria-rowcount="1"` (the header alone) beside a row saying it was number 2, the
              // exact index > count violation this issue is about. It is modelled as a real row rather
              // than presentation, so the honest repair is to count it, not to strip its index.
              <tr role="row" aria-rowindex={2}><td className="twc-dt__td" role="gridcell" aria-colindex={1} colSpan={Math.max(1, totalCols)} style={{ maxWidth: "none" }}>
                <div className="twc-dt__empty">
                  {renderEmpty ? renderEmpty() : (emptyMessage ?? ((flatClauses.length > 0 || quick.trim() !== "") ? "No rows match your filters" : "No rows"))}
                </div>
              </td></tr>
            ) : displayItems ? (() => {
              let li = -1;
              return displayItems.map((item) => item.kind === "group" ? renderGroupRow(item) : renderLeaf(item.row, ++li));
            })() : (<>
              {pinnedTopRows.map((row) => renderLeaf(row, keyIndex.get(keyOf(row)), "top"))}
              {vWindow ? (<>
                {vWindow.padTop > 0 ? <tr aria-hidden="true" className="twc-dt__vspacer"><td colSpan={totalCols} style={{ height: vWindow.padTop, padding: 0, border: "none", maxWidth: "none" }} /></tr> : null}
                {middleRows.slice(vWindow.start, vWindow.end).map((row, i) => renderLeaf(row, keyIndex.get(keyOf(row)), undefined, vWindow.start + i))}
                {vWindow.padBottom > 0 ? <tr aria-hidden="true" className="twc-dt__vspacer"><td colSpan={totalCols} style={{ height: vWindow.padBottom, padding: 0, border: "none", maxWidth: "none" }} /></tr> : null}
              </>) : (
                middleRows.map((row, i) => renderLeaf(row, keyIndex.get(keyOf(row)), undefined, i))
              )}
              {pinnedBottomRows.map((row) => renderLeaf(row, keyIndex.get(keyOf(row)), "bottom"))}
            </>)}
          </tbody>
          {/* #622: the aggregation footer was the one role="row" that appeared in no prior audit of
              this grid, including the list the #621 commit wrote. It is indexed and counted now: it
              renders at most once, always last, in every mode, so giving it the slot after the last
              leaf disturbs nothing and keeps the index <= count invariant. `ariaBodyTotal`, not
              `ariaRowTotal` - see the counterexample at that declaration. */}
          {footerRowShown ? (
            <tfoot>
              <tr role="row" aria-rowindex={ariaBodyTotal + 2}>
                {hasExpandCol ? <td role="gridcell" aria-colindex={1} data-pin="left" data-pin-edge={(checkboxSelection || showRowNum || visLeft.length) ? undefined : "left"} style={{ insetInlineStart: 0, width: EXP_W }} /> : null}
                {checkboxSelection ? <td role="gridcell" aria-colindex={1 + colExp} data-pin="left" data-pin-edge={(visLeft.length || showRowNum) ? undefined : "left"} style={{ insetInlineStart: EXP_W, width: CHK_W }} /> : null}
                {showRowNum ? <td className="twc-dt__rownum" role="gridcell" aria-hidden="true" data-pin="left" data-pin-edge={visLeft.length ? undefined : "left"} style={{ insetInlineStart: numLeft, width: NUM_W }} /> : null}
                {ordered.map((c, ci) => {
                  const st = stickyOf(c.field);
                  const v = aggregate(c);
                  const display = v == null ? null : (c.aggregationFormatter ? c.aggregationFormatter(v) : c.valueFormatter ? c.valueFormatter(v, null) : (typeof v === "number" ? v.toLocaleString() : v));
                  return (
                    <td key={c.field} role="gridcell" aria-colindex={ci + 1 + leadCols} data-num={c.type === "number" || undefined} data-align={c.align !== dtNaturalAlign(c) ? c.align : undefined} data-pin={st.pin} data-pin-edge={st.edge} style={{ width: widthOf(c), ...st.style }}>
                      {v == null ? null : (<>
                        {typeof aggOf(c) === "string" ? <span className="twc-dt__agg-label">{aggLabels[aggOf(c)]}</span> : null}
                        <span className="twc-dt__agg-val">{display}</span>
                      </>)}
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
      )}
      {/* #559: the grid-height grip. Outside the scroll area so it does not scroll away with the
          rows, and after it so it reads as the bottom edge of the window it resizes. A full-width
          strip is the better hit target, which is why its hint is in aria-label rather than a
          Tooltip (.twc-tooltip-wrap is inline-flex and collapses a full-width child to its content
          width). It takes the COLUMN resizer's a11y contract, not the row handle's - see #558. */}
      {heightResize ? (
        <span className="twc-dt__hgrip" data-active={hResizing || undefined}
          role="separator" aria-orientation="horizontal"
          aria-label="Resize the table height (Enter or double-click to reset)"
          aria-valuenow={effHeight} aria-valuemin={H_MIN} aria-valuemax={heightCeil}
          tabIndex={0}
          onPointerDown={startHeightResize} onKeyDown={onHeightResizeKey}
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={(e) => { e.preventDefault(); e.stopPropagation(); resetGridHeight(); }} />
      ) : null}

      {/* #265: shared overflow tooltip (twico Tooltip, anchored mode) — full text of a truncated
          cell/header, only while one is hovered/focused and actually clipped. */}
      <Tooltip anchor={ovTip ? ovTip.anchor : null} open={!!ovTip} label={ovTip ? ovTip.text : null} placement="top" />

      {/* Footer with pagination */}
      {!pivotActive ? (
      <div className="twc-dt__footer">
        <div className="twc-dt__footer-row" data-bottom="true">
          <span className="twc-dt__status">
            {loading ? "Loading…" : (() => {
              const nf = (n) => n.toLocaleString();
              if (totalRows === 0) return "No rows";
              const shown = paged.length;
              // #252: clamp to totalRows. In server mode a page change briefly keeps the previous page's
              // `paged.length` (a full `sizeVal`) while `start` has already jumped to the last page, so
              // `end` would overshoot the total until the fetch resolves. Clamp `start` too for an over-far page.
              const start = paginated ? Math.min(pageVal * sizeVal + 1, totalRows) : 1;
              const end = paginated ? Math.min(start + shown - 1, totalRows) : shown;
              return (
                <>
                  {paginated
                    ? <>Showing <b>{nf(start)}–{nf(end)}</b> of <b>{nf(totalRows)}</b> {totalRows === 1 ? "row" : "rows"}</>
                    : <><b>{nf(totalRows)}</b> {totalRows === 1 ? "row" : "rows"}</>}
                  {selected.size ? <> · <b>{nf(selected.size)}</b> selected</> : null}
                </>
              );
            })()}
          </span>
          {paginated ? (
            <div className="twc-dt__rpp">
              {/* The caption is a <span>, not a <label>, so it named nothing: Select's trigger is a
                  <button role="combobox">, and combobox is NOT a name-from-content role, so the "10"
                  inside it is not a name either. Select's own placeholder fallback (#459) cannot help
                  here - the pager passes no placeholder, so the fallback resolves to undefined. Result:
                  a critical axe button-name on every paginated grid, measured with axe-core 4.14.1.
                  aria-labelledby rather than aria-label, so the visible text IS the accessible name and
                  the string lives in one place (WCAG 2.5.3 Label in Name). */}
              <span className="twc-dt__rpp-label" id={`${gridId}-rpp-label`}>Rows per page</span>
              <div style={{ width: 78 }}>
                <Select size="sm" portal searchable={false} aria-labelledby={`${gridId}-rpp-label`} value={String(sizeVal)} options={rppOptions} placement="top" onChange={(v) => commitPageSize(Number(v))} />
              </div>
            </div>
          ) : null}
        </div>
        {paginated ? (
          <div className="twc-dt__footer-row" data-pager="true">
            <Pagination size="sm" page={pageVal + 1} total={totalPages} boundaries={3} showPageJumper={showPageJumper && totalPages > 5} onChange={(p) => commitPage(p - 1)} />
          </div>
        ) : null}
      </div>
      ) : null}

      {/* Export options menu */}
      {exportOpen && exportPos ? (
        <div className="twc-dt__pop" role="menu" aria-label="Export format" ref={exportMenuRef}
          onKeyDown={(e) => onMenuKeyDown(e, () => { setExportOpen(false); closeExport(); })}
          style={{ top: exportPos.top, left: exportPos.left, width: exportPos.width, maxHeight: exportPos.maxHeight, overflowY: "auto" }}>
          <Caret pos={exportPos} />
          {[
            { fmt: "csv", label: "CSV (.csv)", icon: I.fileText },
            { fmt: "excel", label: "Excel (.xlsx)", icon: I.sheet },
          ].map((o) => (
            <button type="button" key={o.fmt} role="menuitem" className="twc-dt__mi" onClick={() => { exportData(o.fmt); setExportOpen(false); closeExport(); restoreTriggerFocus(); }}>
              <Svg d={o.icon} /> {o.label}
            </button>
          ))}
        </div>
      ) : null}

      {/* Batch edit panel — set columns across all selected rows */}
      {batchEdit && batchEditPos ? (() => {
        // #244: pick the columns to change (searchable), then set a value for each — instead of
        // pre-rendering a row per editable column (unusable at ~90). Picked fields keep insertion order.
        // #428: resolve against the selection-aware set so a picked predicate column drops out of the editor
        // (rather than lingering as a silent no-op clause) once the selection narrows to rows it can't edit.
        const pickedCols = Object.keys(batchEdit.fields)
          .filter((f) => batchEdit.fields[f])
          .map((f) => batchEditableColsSel.find((c) => c.field === f))
          .filter(Boolean);
        const unpicked = batchEditableColsSel.filter((c) => !batchEdit.fields[c.field]); // #428: only offer columns editable on ≥1 selected row
        const addField = (f) => { if (f) setBatchEdit((b) => ({ ...b, fields: { ...b.fields, [f]: true }, values: { ...b.values, [f]: b.values[f] ?? "" } })); };
        const removeField = (f) => setBatchEdit((b) => {
          const fields = { ...b.fields }; delete fields[f];
          const values = { ...b.values }; delete values[f];
          return { ...b, fields, values };
        });
        return (
          <div className="twc-dt__pop twc-dt__cfg" style={{ top: batchEditPos.top, left: batchEditPos.left, width: 320, "--twc-dt-be-name-usr": batchNameW != null ? `${batchNameW}px` : undefined, ...popStyle("batchedit") }} data-pop-sized={popSizes.batchedit ? "" : undefined}>
            <Caret pos={batchEditPos} />
            <div className="twc-dt__cfg-head">Edit {selected.size} selected {selected.size === 1 ? "row" : "rows"}</div>
            {unpicked.length ? (
              <div className="twc-dt__be-add">
                <Select size="sm" portal searchable placeholder="Add a column…" value=""
                  aria-label="Add a column to edit"
                  options={unpicked.map((c) => ({ value: c.field, label: colLabel(c) }))}
                  onChange={addField} />
              </div>
            ) : null}
            <div className="twc-dt__cfg-list">
              {pickedCols.length === 0 ? (
                // #428: when a predicate leaves no column editable for the current selection, say so instead of
                // inviting a pick that can't be made (the "Add a column…" picker is hidden when unpicked is empty).
                <div className="twc-dt__be-empty">{unpicked.length ? "Pick a column to set its value on all selected rows." : "No columns are editable for the current selection."}</div>
              ) : pickedCols.map((c, i) => {
                const opts = c.valueOptions ? c.valueOptions.map((o) => (typeof o === "string" ? { value: o, label: o } : o)) : null;
                return (
                  <div key={c.field} className="twc-dt__be-row">
                    <span className="twc-dt__be-name" title={colLabel(c)}>
                      <span className="twc-dt__be-name-txt">{colLabel(c)}</span>
                      {/* #341: drag/keyboard-resize the (panel-global) column-name field — handle on the first row only. */}
                      {resizableFilters && i === 0 ? (
                        <span className="twc-dt__f-rz" role="separator" aria-orientation="vertical" tabIndex={0}
                          aria-label="Resize column name field (Enter to reset)"
                          onPointerDown={startBeNameResize} onClick={(e) => e.stopPropagation()} onKeyDown={onBeNameResizeKey} />
                      ) : null}
                    </span>
                    <div className="twc-dt__be-ctl">
                      {/* #247: a column can supply the batch clause's control (a master-backed / async /
                          creatable combobox), mirroring `renderEditCell` for the inline editor. `commit`
                          only STAGES the draft — nothing is written until Apply — which is why this is a
                          separate hook from `renderEditCell` (no `row`, no `cancel`). */}
                      {c.renderBatchEditCell ? (
                        c.renderBatchEditCell({
                          value: batchEdit.values[c.field],
                          field: c.field,
                          commit: (v) => setBatchEdit((b) => ({ ...b, values: { ...b.values, [c.field]: v } })),
                        })
                      ) : opts ? (
                        <Select size="sm" portal searchable placeholder="New value…" value={batchEdit.values[c.field] ?? ""} options={opts}
                          onChange={(v) => setBatchEdit((b) => ({ ...b, values: { ...b.values, [c.field]: v } }))} />
                      ) : (
                        <Input size="sm" type={c.type === "number" || c.type === "currency" ? "number" : "text"} placeholder="New value…" value={batchEdit.values[c.field] ?? ""}
                          onChange={(e) => setBatchEdit((b) => ({ ...b, values: { ...b.values, [c.field]: e.target.value } }))} />
                      )}
                    </div>
                    <button type="button" className="twc-dt__be-x" aria-label={`Remove ${colLabel(c)}`} onClick={() => removeField(c.field)}><Svg d={I.x} /></button>
                  </div>
                );
              })}
            </div>
            <div className="twc-dt__cfg-foot">
              <button type="button" className="twc-dt__cfg-btn" onClick={() => { setBatchEdit(null); closeBatchEdit(); }}>Cancel</button>
              <button type="button" className="twc-dt__cfg-btn" data-primary="true" disabled={pickedCols.length === 0} onClick={applyBatchEdit}>Apply to {selected.size}</button>
            </div>
            {popGrip("batchedit")}
          </div>
        );
      })() : null}

      {/* Column header menu */}
      {colMenu && menuPos ? (
        <div className="twc-dt__pop" role="menu" aria-label="Column options" ref={colMenuRef}
          onKeyDown={(e) => onMenuKeyDown(e, () => { setColMenu(null); closeMenu(); })}
          style={{ top: menuPos.top, left: menuPos.left, width: menuPos.width, maxHeight: menuPos.maxHeight, overflowY: "auto" }}>
          <Caret pos={menuPos} />
          {colMenu.field === "__rownum__" ? (() => {
            const close = () => { setColMenu(null); closeMenu(); restoreTriggerFocus(); };
            return <button type="button" role="menuitem" className="twc-dt__mi" onClick={() => { setShowRowNum(false); close(); }}><Svg d={I.eyeOff} /> Hide column</button>;
          })() : (() => {
            const c = colByField[colMenu.field]; const close = () => { setColMenu(null); closeMenu(); restoreTriggerFocus(); };
            const hasTop = c.sortable || c.filterable;
            const hasBottom = c.pinnable || c.hideable;
            return (<>
              {c.sortable ? (<>
                <button type="button" role="menuitem" className="twc-dt__mi" data-active={sort?.field === c.field && sort.dir === "asc" || undefined} onClick={() => { setSort({ field: c.field, dir: "asc" }); close(); }}><Svg d={I.arrow} /> Sort ascending</button>
                <button type="button" role="menuitem" className="twc-dt__mi" data-active={sort?.field === c.field && sort.dir === "desc" || undefined} onClick={() => { setSort({ field: c.field, dir: "desc" }); close(); }}><Svg d={I.arrow} style={{ transform: "rotate(180deg)" }} /> Sort descending</button>
              </>) : null}
              {c.filterable && filtersShown ? <button type="button" role="menuitem" className="twc-dt__mi" onClick={(e) => { addFilter(c.field); setColMenu(null); closeMenu(); restoreTriggerFocus(); setPanel("filters"); /* #408: anchor to THIS table's own Filters button (rootRef-scoped, not a document-wide lookup that grabs the first grid's button); fall back to the ⋮ trigger when the toolbar is scrolled out of view so the panel always places. */ const filterBtn = rootRef.current?.querySelector('.twc-dt__toolbar [data-tbtn="filters"]'); openPanel(filterBtn ?? menuTriggerRef.current, "left", DT_FILTER_PANEL_W); }}><Svg d={I.filter} /> Filter</button> : null}
              {hasTop && hasBottom ? <div className="twc-dt__sep" /> : null}
              {c.groupable ? <button type="button" role="menuitem" className="twc-dt__mi" data-active={groupBy.includes(c.field) || undefined} onClick={() => { toggleGroupField(c.field); close(); }}><Svg d={I.group} /> {groupBy.includes(c.field) ? "Stop grouping" : "Group by this column"}</button> : null}
              {/* #339: build a combined column at runtime — fold other columns' data into this one. */}
              {columnCombining && c.type !== "actions" ? <button type="button" role="menuitem" className="twc-dt__mi" data-active={!!userCombine[c.field] || undefined} onClick={() => { const anchor = menuTriggerRef.current; setColMenu(null); closeMenu(); openCombineEditor(c.field); setPanel("combine"); openPanel(anchor, "right", 300); }}><Svg d={I.columns} /> {userCombine[c.field] ? "Edit combined column…" : "Combine columns…"}</button> : null}
              {/* #228: only when the column is actually movable — omit (not disable) for
                  reorderable:false, pinned, actions, or when there's nothing to reorder. */}
              {!disableColumnReorder && c.reorderable !== false && c.type !== "actions" && !pins.left.includes(c.field) && !pins.right.includes(c.field) && movableMidFields.length > 1 ? (() => {
                // Position within the movable middle band — same set the drag path can rearrange.
                const midIdx = movableMidFields.indexOf(c.field);
                const atFirst = midIdx === 0;
                const atLast = midIdx === movableMidFields.length - 1;
                return (<>
                  <button type="button" role="menuitem" className="twc-dt__mi" disabled={atFirst} aria-disabled={atFirst || undefined} onClick={() => { moveCol(c.field, -1); close(); }}><Svg d={I.arrow} style={{ transform: "rotate(-90deg)" }} /> Move left</button>
                  <button type="button" role="menuitem" className="twc-dt__mi" disabled={atLast} aria-disabled={atLast || undefined} onClick={() => { moveCol(c.field, 1); close(); }}><Svg d={I.arrow} style={{ transform: "rotate(90deg)" }} /> Move right</button>
                </>);
              })() : null}
              {c.pinnable ? (<>
                <button type="button" role="menuitem" className="twc-dt__mi" data-active={pins.left.includes(c.field) || undefined} onClick={() => { setPin(c.field, pins.left.includes(c.field) ? null : "left"); close(); }}><Svg d={I.pinL} /> {pins.left.includes(c.field) ? "Unpin" : "Pin to left"}</button>
                <button type="button" role="menuitem" className="twc-dt__mi" data-active={pins.right.includes(c.field) || undefined} onClick={() => { setPin(c.field, pins.right.includes(c.field) ? null : "right"); close(); }}><Svg d={I.pin} /> {pins.right.includes(c.field) ? "Unpin" : "Pin to right"}</button>
              </>) : null}
              {/* #227: `wrappable: false` removes just this item (e.g. a fixed single-token column). */}
              {c.type !== "actions" && c.wrappable !== false ? <button type="button" role="menuitem" className="twc-dt__mi" data-active={wrapped.has(c.field) || undefined} onClick={() => { toggleWrap(c.field); close(); }}><Svg d={I.wrap} /> {wrapped.has(c.field) ? "Unwrap text" : "Wrap text"}</button> : null}
              {c.hideable && columnsShown ? <button type="button" role="menuitem" className="twc-dt__mi" onClick={() => { setHidden((h) => new Set(h).add(c.field)); close(); }}><Svg d={I.eyeOff} /> Hide column</button> : null}
            </>);
          })()}
        </div>
      ) : null}

      {/* Row actions overflow menu */}
      {rowMenu && rowMenuPos ? (
        <div className="twc-dt__pop" role="menu" aria-label="Row actions" ref={rowMenuRef}
          onKeyDown={(e) => onMenuKeyDown(e, () => { setRowMenu(null); closeRowMenu(); })}
          style={{ top: rowMenuPos.top, left: rowMenuPos.left, width: rowMenuPos.width, maxHeight: rowMenuPos.maxHeight, overflowY: "auto" }}>
          <Caret pos={rowMenuPos} />
          {rowMenu.items.map((a, i) => {
            // #399: an overflow action with a (sanitised) href renders as <a role="menuitem"> like Menu's link
            // items — middle/modifier clicks open the browser, a plain click runs onClick and closes the menu.
            // A disabled action shows its `disabledReason` as an inline muted hint (reachable regardless of the
            // disabled-button pointer-events quirk).
            const href = !a.disabled ? safeHref(a.href) : undefined;
            const sty = a.danger ? { color: "var(--color-danger-subtle-fg)" } : undefined;
            const inner = (<>{a.icon || null}{a.label}{a.disabled && a.disabledReason != null ? <span className="twc-dt__mi-hint">{a.disabledReason}</span> : null}</>);
            const done = () => { setRowMenu(null); closeRowMenu(); restoreTriggerFocus(); };
            return href ? (
              <a key={i} role="menuitem" className="twc-dt__mi" href={href} target={a.target} rel={a.rel} style={sty}
                onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; a.onClick?.(rowMenu.row, e); done(); }}>
                {inner}
              </a>
            ) : (
              <button type="button" key={i} role="menuitem" className="twc-dt__mi" disabled={a.disabled} style={sty}
                onClick={(e) => { a.onClick?.(rowMenu.row, e); done(); }}>
                {inner}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Columns panel (searchable) */}
      {panel === "columns" && panelPos ? (
        <div className="twc-dt__pop twc-dt__cols" style={{ top: panelPos.top, left: panelPos.left, ...popStyle("columns") }} data-pop-sized={popSizes.columns ? "" : undefined} role="dialog" aria-label="Column settings">
          <div className="twc-dt__panel-head">
            <span className="twc-dt__panel-title">Columns <span className="twc-dt__panel-count" title={`${visibleColCount} of ${manageableCols.length} columns shown`}>{visibleColCount}/{manageableCols.length}</span></span>
            <div>
              <button type="button" className="twc-dt__link" onClick={() => setHidden(new Set())}>Show all</button>
              <button type="button" className="twc-dt__link" onClick={() => setHidden(new Set(cols.filter((c) => c.hideable).map((c) => c.field)))}>Hide all</button>
            </div>
          </div>
          <div className="twc-dt__col-search">
            <Svg d={I.search} />
            <input ref={colSearchRef} autoFocus placeholder="Find column…" aria-label="Find column" value={colQuery} onChange={(e) => setColQuery(e.target.value)} />
            {colQuery ? <button type="button" className="twc-dt__search-clear" aria-label="Clear column search" onMouseDown={(e) => e.preventDefault()} onClick={() => { setColQuery(""); colSearchRef.current?.focus(); }}><Svg d={I.x} /></button> : null}
          </div>
          <div className="twc-dt__col-list">
            {rowNumMatch ? (
              <div className="twc-dt__col-row" onClick={() => setShowRowNum((v) => !v)}>
                <span className="twc-dt__col-name">Row number</span>
                <span className="twc-dt__sw" data-on={showRowNum || undefined}
                  role="switch" aria-checked={showRowNum} aria-label="Row number column" tabIndex={0}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setShowRowNum((v) => !v); } }} />
              </div>
            ) : null}
            {shownColRows.length === 0 ? (rowNumMatch ? null : <div className="twc-dt__empty" style={{ padding: "18px 12px" }}>No columns found</div>) :
              shownColRows.map((c) => {
                const canDrag = !disableColumnReorder && c.reorderable !== false && !colQuery.trim();
                return (
                <div key={c.field} className="twc-dt__col-row"
                  data-dragging={drag.from === c.field || undefined}
                  data-dropbefore={(drag.over === c.field && !drag.after) || undefined}
                  data-dropafter={(drag.over === c.field && drag.after) || undefined}
                  draggable={canDrag || undefined}
                  onDragStart={canDrag ? (e) => { setDrag({ from: c.field, over: null, after: false }); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", c.field); } : undefined}
                  onDragEnd={canDrag ? () => setDrag({ from: null, over: null, after: false }) : undefined}
                  onDragOver={canDrag && drag.from ? (e) => { e.preventDefault(); const r = e.currentTarget.getBoundingClientRect(); const after = e.clientY > r.top + r.height / 2; setDrag((d) => (d.over === c.field && d.after === after ? d : { ...d, over: c.field, after })); } : undefined}
                  onDrop={canDrag && drag.from ? (e) => { e.preventDefault(); onColDrop(c.field); } : undefined}
                  onClick={() => c.hideable && !combineSources.has(c.field) && toggleHiddenField(c.field)}>
                  {canDrag ? <span className="twc-dt__col-grip" aria-hidden="true"><Svg d={I.grip} /></span> : null}
                  <span className="twc-dt__col-name">{colLabel(c)}{combineSources.has(c.field) ? <span className="twc-dt__col-combined"> · combined</span> : null}</span>
                  {c.pinnable && c.type !== "actions" ? (
                    // Pin from here too, so columns scrolled out of view (no reachable header ⋮) can still be pinned.
                    <span className="twc-dt__col-pins" draggable={false} onClick={(e) => e.stopPropagation()}>
                      <button type="button" className="twc-dt__col-pin" data-on={pins.left.includes(c.field) || undefined}
                        aria-pressed={pins.left.includes(c.field)} aria-label={`Pin ${colLabel(c)} to left`} title={pins.left.includes(c.field) ? "Unpin" : "Pin to left"}
                        onClick={() => setPin(c.field, pins.left.includes(c.field) ? null : "left")}><Svg d={I.pinL} /></button>
                      <button type="button" className="twc-dt__col-pin" data-on={pins.right.includes(c.field) || undefined}
                        aria-pressed={pins.right.includes(c.field)} aria-label={`Pin ${colLabel(c)} to right`} title={pins.right.includes(c.field) ? "Unpin" : "Pin to right"}
                        onClick={() => setPin(c.field, pins.right.includes(c.field) ? null : "right")}><Svg d={I.pin} /></button>
                    </span>
                  ) : null}
                  <span className="twc-dt__sw" data-on={!effectiveHidden.has(c.field) || undefined}
                    role="switch" aria-checked={!effectiveHidden.has(c.field)} aria-label={colLabel(c)}
                    aria-disabled={!c.hideable || combineSources.has(c.field) || undefined} tabIndex={c.hideable && !combineSources.has(c.field) ? 0 : -1}
                    onKeyDown={(e) => { if ((e.key === "Enter" || e.key === " ") && c.hideable && !combineSources.has(c.field)) { e.preventDefault(); toggleHiddenField(c.field); } }}
                    style={c.hideable && !combineSources.has(c.field) ? undefined : { opacity: 0.4 }} />
                </div>
              );
              })}
          </div>
          {popGrip("columns")}
        </div>
      ) : null}

      {/* #339: combine-columns editor — fold selected columns into `combineTarget`. */}
      {panel === "combine" && panelPos && combineTarget && combineDraft ? (() => {
        const target = colByField[combineTarget];
        const candidates = cols.filter((c) => c.field !== combineTarget && c.type !== "actions" && c.field !== "__pinactions__" && c.hideable !== false && !userCombine[c.field]);
        const toggle = (f) => setCombineDraft((d) => ({ ...d, selected: d.selected.includes(f) ? d.selected.filter((x) => x !== f) : [...d.selected, f] }));
        return (
          <div ref={combinePanelRef} tabIndex={-1} className="twc-dt__pop twc-dt__cols" style={{ top: panelPos.top, left: panelPos.left, ...popStyle("combine") }} data-pop-sized={popSizes.combine ? "" : undefined} role="dialog" aria-label={`Combine columns into ${target ? colLabel(target) : combineTarget}`}>
            <div className="twc-dt__panel-head">
              <span className="twc-dt__panel-title">Combine into “{target ? colLabel(target) : combineTarget}”</span>
            </div>
            <div className="twc-dt__combine-hint">Pick columns to merge into this one — their data shows in this cell and their own columns hide.</div>
            <div className="twc-dt__col-list">
              {candidates.length === 0 ? <div className="twc-dt__empty" style={{ padding: "18px 12px" }}>No other columns</div> :
                candidates.map((c) => {
                  const on = combineDraft.selected.includes(c.field);
                  return (
                    <div key={c.field} className="twc-dt__col-row" onClick={() => toggle(c.field)}>
                      <span className="twc-dt__col-name">{colLabel(c)}</span>
                      <span className="twc-dt__sw" data-on={on || undefined} role="switch" aria-checked={on} aria-label={colLabel(c)} tabIndex={0}
                        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(c.field); } }} />
                    </div>
                  );
                })}
            </div>
            <div className="twc-dt__combine-opts">
              <label className="twc-dt__combine-opt"><span>Layout</span>
                <Select size="sm" portal value={combineDraft.layout}
                  options={[{ value: "inline", label: "Inline" }, { value: "stack", label: "Stacked" }]}
                  onChange={(v) => setCombineDraft((d) => ({ ...d, layout: v }))} />
              </label>
              <div className="twc-dt__combine-opt" onClick={() => setCombineDraft((d) => ({ ...d, labels: !d.labels }))} style={{ cursor: "pointer" }}>
                <span>Show labels</span>
                <span className="twc-dt__sw" data-on={combineDraft.labels || undefined} role="switch" aria-checked={combineDraft.labels} aria-label="Show labels" tabIndex={0}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setCombineDraft((d) => ({ ...d, labels: !d.labels })); } }} />
              </div>
            </div>
            <div className="twc-dt__combine-foot">
              {userCombine[combineTarget] ? <button type="button" className="twc-dt__link" onClick={() => uncombine(combineTarget)}>Uncombine</button> : <span />}
              <button type="button" className="twc-dt__combine-apply" onClick={applyCombine}>Apply</button>
            </div>
          </div>
        );
      })() : null}

      {/* Aggregation config panel */}
      {panel === "agg" && panelPos ? (
        <div className="twc-dt__pop twc-dt__cfg" style={{ top: panelPos.top, left: panelPos.left, width: 300, ...popStyle("agg") }} data-pop-sized={popSizes.agg ? "" : undefined} role="dialog" aria-label="Aggregation settings">
          <div className="twc-dt__panel-head">
            <span className="twc-dt__panel-title">Aggregation</span>
            <button type="button" className="twc-dt__link" onClick={() => setAggConfig({})}>Clear</button>
          </div>
          <div className="twc-dt__cfg-toggle">
            <span>Show totals row</span>
            <span className="twc-dt__sw" data-on={aggOn || undefined} role="switch" aria-checked={aggOn} tabIndex={0}
              onClick={() => setAggOn((v) => !v)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setAggOn((v) => !v); } }} />
          </div>
          <div className="twc-dt__cfg-list">
            {ordered.filter((c) => c.type !== "actions" && typeof c.aggregation !== "function").map((c) => {
              const numeric = c.type === "number";
              const opts = numeric
                ? [{ value: "", label: "None" }, { value: "sum", label: "Sum" }, { value: "avg", label: "Avg" }, { value: "min", label: "Min" }, { value: "max", label: "Max" }, { value: "count", label: "Count" }]
                : [{ value: "", label: "None" }, { value: "count", label: "Count" }];
              return (
                <div className="twc-dt__cfg-row" key={c.field}>
                  <span className="twc-dt__cfg-name">{colLabel(c)}</span>
                  <div className="twc-dt__cfg-ctl">
                    <Select size="sm" value={aggConfig[c.field] || ""} options={opts} portal
                      onChange={(v) => { setAggConfig((m) => { const n = { ...m }; if (!v) delete n[c.field]; else n[c.field] = v; return n; }); if (v) setAggOn(true); }} />
                  </div>
                </div>
              );
            })}
          </div>
          {popGrip("agg")}
        </div>
      ) : null}

      {/* Pivot config panel */}
      {panel === "pivot" && panelPos ? (() => {
        const fieldOpts = ordered.filter((c) => c.type !== "actions").map((c) => ({ value: c.field, label: colLabel(c) }));
        const aggOpts = [{ value: "sum", label: "Sum" }, { value: "avg", label: "Avg" }, { value: "min", label: "Min" }, { value: "max", label: "Max" }, { value: "count", label: "Count" }];
        const valueFieldOpts = ordered.filter((c) => c.type !== "actions" && !pivotConfig.values.some((v) => v.field === c.field)).map((c) => ({ value: c.field, label: colLabel(c) }));
        return (
        <div className="twc-dt__pop twc-dt__cfg" style={{ top: panelPos.top, left: panelPos.left, width: 320, ...popStyle("pivot") }} data-pop-sized={popSizes.pivot ? "" : undefined} role="dialog" aria-label="Pivot settings">
          <div className="twc-dt__panel-head">
            <span className="twc-dt__panel-title">Pivot</span>
            <button type="button" className="twc-dt__link" onClick={() => { setPivotConfig({ rows: [], columns: [], values: [] }); setPivotOn(false); }}>Reset</button>
          </div>
          {/* #304: scroll body so a resized Pivot panel (no single list like col/cfg) flex-fills + scrolls */}
          <div className="twc-dt__pivot-body">
          <div className="twc-dt__cfg-toggle">
            <span>Pivot mode</span>
            <span className="twc-dt__sw" data-on={pivotOn || undefined} role="switch" aria-checked={pivotOn} tabIndex={0}
              onClick={() => setPivotOn((v) => !v)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setPivotOn((v) => !v); } }} />
          </div>
          {!pivotActive && pivotOn ? <div className="twc-dt__cfg-hint">Add at least one <b>Row</b> field and one <b>Value</b> to see the pivot.</div> : null}
          <div className="twc-dt__cfg-section">
            <span className="twc-dt__cfg-label">Rows</span>
            <MultiSelect portal placeholder="Add row fields…" value={pivotConfig.rows} options={fieldOpts}
              onChange={(vals) => { setPivotConfig((p) => ({ ...p, rows: vals })); if (vals.length) setPivotOn(true); }} />
          </div>
          <div className="twc-dt__cfg-section">
            <span className="twc-dt__cfg-label">Columns</span>
            <MultiSelect portal placeholder="Add column fields…" value={pivotConfig.columns} options={fieldOpts}
              onChange={(vals) => setPivotConfig((p) => ({ ...p, columns: vals }))} />
          </div>
          <div className="twc-dt__cfg-section">
            <span className="twc-dt__cfg-label">Values</span>
            {pivotConfig.values.map((v, i) => (
              <div className="twc-dt__cfg-row" key={v.field + i}>
                <span className="twc-dt__cfg-name">{fieldLabel(v.field)}</span>
                <div className="twc-dt__cfg-ctl">
                  <Select size="sm" value={v.agg || "sum"} options={aggOpts} portal
                    onChange={(a) => setPivotConfig((p) => ({ ...p, values: p.values.map((x, j) => (j === i ? { ...x, agg: a } : x)) }))} />
                </div>
                <button type="button" className="twc-dt__cfg-x" aria-label={`Remove ${fieldLabel(v.field)}`}
                  onClick={() => setPivotConfig((p) => ({ ...p, values: p.values.filter((_, j) => j !== i) }))}><Svg d={I.x} /></button>
              </div>
            ))}
            {valueFieldOpts.length ? (
              <div className="twc-dt__cfg-add">
                <Select size="sm" placeholder="Add value field…" value="" options={valueFieldOpts} portal searchable searchPlaceholder="Search fields…"
                  onChange={(f) => { if (f) { setPivotConfig((p) => (p.values.some((x) => x.field === f) ? p : { ...p, values: [...p.values, { field: f, agg: "sum" }] })); setPivotOn(true); } }} />
              </div>
            ) : null}
          </div>
          </div>
          {popGrip("pivot")}
        </div>
        );
      })() : null}

      {/* Filters panel (uses Select + Input components) */}
      {panel === "filters" && panelPos ? (
        <div ref={filterPanelRef} className="twc-dt__pop twc-dt__filters"
          style={{
            top: panelPos.top, left: panelPos.left,
            "--twc-dt-fcol-usr": fWidths.col != null ? `${fWidths.col}px` : undefined,
            "--twc-dt-fop-usr": fWidths.op != null ? `${fWidths.op}px` : undefined,
            "--twc-dt-fval-usr": fWidths.val != null ? `${fWidths.val}px` : undefined,
            "--twc-dt-flogic-usr": fWidths.logic != null ? `${fWidths.logic}px` : undefined,
            "--twc-dt-panel-w": fPanelSize?.w != null ? `${fPanelSize.w}px` : undefined,
            "--twc-dt-panel-h": fPanelSize?.h != null ? `${fPanelSize.h}px` : undefined,
            "--twc-dt-fcol-cap": filterFieldMaxWidth ? `${filterFieldMaxWidth}px` : undefined,
            "--twc-dt-fop-cap": filterFieldMaxWidth ? `${filterFieldMaxWidth}px` : undefined,
          }}
          data-val-fixed={fWidths.val != null ? "" : undefined}
          data-panel-sized={fPanelSize?.h != null ? "" : undefined}>
          <div className="twc-dt__panel-head">
            <span className="twc-dt__panel-title">Filters</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              {/* #330: the And/Or connective now lives inline on each filter row (MUI DataGrid-style), not here. */}
              {resizableFilters && hasFilterSizeOverride ? <button type="button" className="twc-dt__link" onClick={resetFilterSizes}>Reset sizes</button> : null}
              {filters.length ? <button type="button" className="twc-dt__link" onClick={() => setFilters([])}>Clear all</button> : null}
            </span>
          </div>
          <div className="twc-dt__frows">
          {/* #598: the resolved condition, spelled out. It lives INSIDE the scrolling rows region
              rather than in the foot so a long summary scrolls with the conditions instead of
              pushing "Add filter" and the resize grip out of reach. */}
          {filters.length === 0 ? null : (
            <p className="twc-dt__fsummary">
              <span className="twc-dt__fsummary-k">Matching rows:</span>{" "}
              <strong>{dtDescribe(filters, filterLogic, clauseText)}</strong>
            </p>
          )}
          {filters.length === 0 ? <div className="twc-dt__empty" style={{ padding: "16px 12px" }}>No filters applied</div>
            : renderFilterNodes(filters, [], null, { n: 0 })}
          <span aria-live="polite" className="twc-dt__sr">{fMoveMsg}</span>
          </div>
          <div className="twc-dt__f-add" style={{ padding: "6px 4px 2px" }}>
            {/* #599: the FOOT button is deliberately left alone — it adds a condition on a DIFFERENT
                column by default, where "and" is the right guess. It is the per-row + that had to
                change. */}
            <button type="button" className="twc-dt__mi" style={{ color: "var(--color-primary-subtle-fg)" }}
              disabled={filterableCols.length === 0}
              onClick={() => addFilter(filterableCols[0]?.field)}><Svg d={I.plus} style={{ color: "var(--color-primary-subtle-fg)" }} /> Add filter</button>
            {/* #598: a bracket. Seeded "any of" because that is the shape a flat list cannot express —
                an OR group joined to its siblings by And is `(A or B) and C`. */}
            <button type="button" className="twc-dt__mi" style={{ color: "var(--color-primary-subtle-fg)" }}
              disabled={filterableCols.length === 0} title="Add a bracketed group of conditions"
              onClick={addGroup}><Svg d={I.group} style={{ color: "var(--color-primary-subtle-fg)" }} /> Add group</button>
          </div>
          {resizableFilters ? (
            <span className="twc-dt__pop-grip" role="slider" tabIndex={0}
              aria-label="Resize filters panel (Enter to reset)"
              aria-valuetext={`Width ${Math.round(fPanelSize?.w ?? DT_FILTER_PANEL_W)} pixels, height ${fPanelSize?.h != null ? Math.round(fPanelSize.h) + " pixels" : "auto"}`}
              onPointerDown={startPanelResize} onKeyDown={onPanelGripKey}
              onDoubleClick={(e) => { e.preventDefault(); resetPanelSize(); }} />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
