import * as React from "react";

/**
 * Advanced data table (Material UI Data Grid Premium style): sortable, filterable
 * (per-column operators + quick search), hideable (with a searchable column list),
 * and pinnable (left/right, sticky) columns, drag-to-reorder and drag-to-resize
 * columns, a column-management + filter toolbar (with opt-in density / aggregation /
 * pivot / CSV-export tools), an optional aggregation/summary footer, optional
 * checkbox selection with a batch-action toolbar, an actions column (per-row icon buttons + overflow menu),
 * page-number pagination with a configurable rows-per-page selector, a skeleton
 * loading state, and an optional server-side mode (sort/filter/paginate on the
 * backend — only the current page is loaded). Filter controls and the pager are
 * built from the Twico Select, Input, and Pagination components.
 *
 * @startingPoint section="Data display" subtitle="MUI-style sortable/filterable/pinnable data table" viewport="900x460"
 */
/** Op counts returned to `DatatableDiff.onClassified` (and shown in the toolbar summary). */
export interface DiffSummary {
  added: number;
  removed: number;
  modified: number;
  moved: number;
  unchanged: number;
}

/** Diff payload for `Datatable`'s `diff` mode (#239). */
export interface DatatableDiff<T = any> {
  /** "before" rows (version A). */
  from: T[];
  /** "after" rows (version B). The table's own `rows` is ignored when `diff` is set. */
  to: T[];
  /** Stable business key to pair A↔B. Falls back to the table's `rowKey`, then `row.id`. */
  rowKey?: (row: T) => React.Key;
  /** Hide unchanged rows (initial state of the built-in toggle). @default true */
  onlyChanged?: boolean;
  /** Render the "only changed" toggle in the toolbar. @default true */
  showToggle?: boolean;
  /** Render the +added ~modified −removed (+ ⇅ moved) summary badges in the toolbar. @default true */
  showSummary?: boolean;
  /** Classify same-value, re-positioned rows as "moved" (LIS-minimal). @default true */
  moveDetection?: boolean;
  /** Global equality override; falls back to a column's `compare`, then `===`, then a JSON compare. */
  compare?: (a: any, b: any, field: string) => boolean;
  /** Label for the only-changed toggle. @default "Only changed" */
  toggleLabel?: React.ReactNode;
  /** Called after classification with the op counts (e.g. to drive an external summary). */
  onClassified?: (summary: DiffSummary) => void;
}

/** Fourth argument to `onBatchUpdate` (#432) — what the merge into `changedRows` would otherwise lose. */
export interface DatatableBatchUpdateDetail {
  /** The exact field subset applied to each row, **before** it was merged into the row. Aligned 1:1 with
   *  `changedRows`, so `rowPatches[i]` describes `changedRows[i]`. Use this for a cell-precise per-row write
   *  instead of diffing merged rows against their previous values (ambiguous when a row already held the value)
   *  or re-running every column's `editable` predicate. */
  rowPatches: Array<{ key: string | number; patch: Record<string, any> }>;
  /** Selected rows the grid rendered that nothing was written to — no picked column was editable on them.
   *  They appear in neither `changedRows` nor `selectedKeys`, so this is how you report an honest
   *  "Updated N rows · M skipped" without shadowing the selection. Excludes unloaded (cross-page) keys, which
   *  can't be predicate-tested client-side and stay in `selectedKeys`. Includes a selected client row-tree
   *  sub-row (`getSubRows`) that nothing applies to; note a sub-row is never in `changedRows`/`rowPatches`
   *  because `onRowsChange` takes the top-level array and cannot express a nested child. */
  skippedKeys: Array<string | number>;
}

export interface DatatableProps<T = any> extends Omit<React.HTMLAttributes<HTMLDivElement>, "rows"> {
  /** Column definitions. */
  columns: DatatableColumn<T>[];
  /** Row objects. In server mode, only the current page's rows. Optional (and ignored) when `diff` is set. */
  rows?: T[];
  /** Turn the grid into a two-dataset **diff** (#239). When set, the table pairs `diff.from`↔`diff.to`
   *  on a business key, classifies each row added/removed/modified/moved/unchanged, and renders modified
   *  cells as `before → after` — all through this same engine, so density, resize, pin, reorder, sort,
   *  filter, quick-search, grouping, export, virtualization, and pagination apply. A leading "Change"
   *  op-badge column is prepended, and a summary + only-changed toggle appear in the toolbar. `rows`,
   *  `serverMode`, `editMode`, `onRowUpdate`, and `onRowsChange` are ignored in diff mode. */
  diff?: DatatableDiff<T>;
  /** Show shimmering skeleton rows instead of data. @default false */
  loading?: boolean;
  /** Returns a stable key per row. `index` is the row's position in a pre-order walk of `rows`
   *  (and `getSubRows`, when given), supplied by the grid itself — **not** its position in the
   *  current page, sort or grouping, so a key built from it survives all of them (#630). Rows the
   *  walk never reaches get `-1`. A second parameter with a default value (`(r, i = 0) => …`)
   *  reports `length === 1` and is read as not using the index, so give it no default.
   *  @default (r,i) => r.id ?? i */
  rowKey?: (row: T, index: number) => string | number;
  /** Render a leading checkbox-selection column. @default false */
  checkboxSelection?: boolean;
  /**
   * Which rows may be selected (#540). A row returning `false` renders a **disabled** checkbox, is
   * skipped by the header's select-all, and never enters the selection that `batchActions`,
   * `selectionSummary` and `onRowSelectionChange` receive — so that selection is already true.
   *
   * `checkboxSelection` is one boolean for the whole grid, so a grid whose rows are **not uniformly
   * actionable** had no way to say so. A tombstone row — struck through, badged `Removed`, with its
   * `actionsColumn` actions correctly withheld — still got a checkbox identical to every other
   * row's, and the only place left to notice was each batch action, *after* the click. The repair
   * had to be written per action rather than per grid, had to re-derive eligibility from the `rows`
   * argument and join it to `keys` on an assumed `r.id`, and could not reach the checkbox at all:
   * the row still invited a selection that could do nothing, select-all still took it, and
   * "3 selected" could mean one deletable row.
   *
   * Guarded at the write as well as at the checkbox, so click-to-select and a keyboard Space reach
   * the same answer. A row that becomes unselectable **while ticked** is dropped from the reported
   * selection too; in `serverMode` an off-page key is absent from `rows`, so it cannot be judged
   * and is left alone rather than silently discarded.
   *
   * Governs `checkboxSelection` — the selection that `batchActions` act on. It does **not** gate the
   * `selectionMode="row"` highlight or `onRowClick`, which are a cursor rather than a selection and
   * feed nothing a batch action reads; withhold those with `actionsColumn`'s own predicates.
   *
   * MUI's DataGrid has carried this prop for years, which is some evidence it is the shape people
   * reach for. The signature here is `(row, index)` rather than MUI's params object, to match
   * `getRowStyle`, `getRowClassName` and `rowKey` in this component.
   */
  isRowSelectable?: (row: T, index: number) => boolean;
  /**
   * Why this row's checkbox is disabled — shown as its tooltip (#540). Only consulted for a row
   * `isRowSelectable` rejected; return `undefined` to show none.
   *
   * The same argument `disabledReason` (#479) makes for a batch button: a disabled control with no
   * reason is a control that looks broken. "Removed on 12 March; nothing left to act on" is a fact
   * only the host has, it is per row, and the label cannot carry it. The box stays in the tab order
   * either way (`aria-disabled`, not an inert span), so the tooltip is keyboard-reachable.
   */
  rowSelectionDisabledReason?: (row: T, index: number) => React.ReactNode;
  /** Render a leading auto-numbered row column (1, 2, 3…). The number reflects each row's position in
   *  the current sorted/filtered order and continues across pages (page 2 starts where page 1 ended;
   *  in server mode it uses the current page × pageSize). With `pageSize={0}` there are no pages, so
   *  it numbers the whole set from 1 — in server mode too, where the host has been asked for every row
   *  (#620). The cells are `aria-hidden`: `aria-rowindex` carries the position for assistive
   *  technology, and since #621 the two agree in every mode (`aria-rowindex === gutter + 1`, the
   *  header being row 1). Sits after the checkbox column, sticky-left.
   *  This prop is the initial state — when enabled, users can hide/show the column from the toolbar's
   *  **Columns** panel ("Row number"). @default false */
  rowNumbers?: boolean;
  /**
   * #481: style a whole row from its own state — the row-level counterpart to a column's `cellStyle`.
   * Without it, marking a row meant assigning `cellStyle` to **every** column: O(columns) for a
   * row-level fact, hand-composed against whatever else already used `cellStyle`, and with no fixed
   * column list to decorate at all when the columns come from a schema.
   *
   * Called `(row, index)`, the same shape as `rowKey`. **`index` is the row's 0-based position among
   * the rows currently rendered** — after sorting and filtering, and **within the current page**. It is
   * therefore *not* the number the `rowNumbers` column shows, which continues across pages; if you need
   * an absolute position, read it off `row` rather than from this argument.
   *
   * A `background` (or `backgroundColor`) is forwarded to the row's CELLS through the `--twc-dt-row-bg`
   * custom property, because `.twc-dt__td` paints an opaque surface of its own — without that it would
   * be invisible — and is **removed** from what reaches the `<tr>`, since a row box paints below its
   * cells and a leftover copy there would composite with the tint rather than hide behind it. Every
   * other declaration lands on the `<tr>`, except `border` (ignored on row boxes under
   * `border-collapse: separate`) and `backgroundImage` (painted under the cells' opaque surface) — both
   * need {@link getRowClassName} and a `… .twc-dt__td` rule. Sticky positioning and measured row height
   * are applied after yours, so a hook cannot break row pinning or row resizing.
   *
   * **Layering — one rule, not a bespoke order:** the row tint is the **bottom** layer above the
   * cell's plain surface, and **every** built-in state background covers it. The base `.twc-dt__td`
   * rule is the lowest-specificity background in the component, so hover, row selection,
   * `activeRowId`, a pinned row, a grabbed row, the diff add/remove/modify washes, cell
   * selection/active and inline editing all outrank it — and an inline per-cell `cellStyle` outranks
   * those. A row tint is a *data-derived* wash; nothing data-derived should be able to hide an
   * interaction state. So selection still reads on a tinted row, hover feedback is never lost, and a
   * per-cell state wins with nothing to compose on your side.
   *
   * Need a tint that survives hover? Use {@link getRowClassName} with a rule outranking `(0,3,0)` —
   * note `.twc-dt__row.my-row .twc-dt__td` is itself `(0,3,0)`, a tie decided by source order, so add
   * an element: `tr.twc-dt__row.my-row .twc-dt__td` is `(0,3,1)`, and `… .twc-dt__td[data-pin]` is
   * `(0,4,1)` for the pinned-column twins. You are then choosing to cover the hover cue on those rows.
   *
   * **Stripes:** there are none to layer against. Datatable does not zebra-stripe its data rows —
   * the only `data-zebra` rules in the component style the PIVOT grid's cells, and the hook does not
   * apply to pivot rows. So a row tint never has to compete with a stripe.
   *
   * **Which rows:** every data row. That includes rows pinned with the row ⋮ menu (the hook runs and
   * the class/non-background declarations apply, though the pinned-row highlight covers a background
   * tint for as long as the row is pinned, exactly like selection), and cells in a pinned COLUMN pick
   * the tint up, so a tinted row shows no hole where a frozen column scrolls over it. NOT group-header
   * rows or the pivot grid's aggregate rows: those have no `row` object to pass. Skeleton rows shown
   * while `loading` are untouched.
   */
  getRowStyle?: (row: T, index: number) => React.CSSProperties | undefined;
  /**
   * #481: a class on the row's `<tr>`, appended to `twc-dt__row` (never replacing it). Same
   * `(row, index)` signature as {@link getRowStyle}.
   *
   * **Which to reach for.** `getRowStyle` is the default: its *background* does not land inline on the
   * cells — it is routed through `--twc-dt-row-bg` and read by the `(0,1,0)` base rule, so it is the
   * **lowest** layer and every built-in state covers it, which is almost always what a row tint should
   * do. (Its *non-background* declarations — opacity, font-weight, text-decoration — are ordinary
   * inline styles on the `<tr>` and do win.) Reach for `getRowClassName` when you deliberately want the
   * tint to **outrank** those cues, since your own rule picks its specificity: beat `(0,3,0)`, e.g.
   * `tr.twc-dt__row.my-row .twc-dt__td`. You are then choosing to cover the hover cue on those rows.
   */
  getRowClassName?: (row: T, index: number) => string | undefined;
  /**
   * Default vertical alignment for every body cell, as `data-valign`. Only visible once rows vary
   * in height - a `wrapText` column, a multi-line `renderCell`, or a drag-resized row; with
   * single-line rows every value looks the same.
   *
   * **Precedence, lowest first: this → {@link getRowVerticalAlign} → the column's
   * `verticalAlign`.** It is resolved in one place and emitted as a single `data-valign` on the
   * cell, rather than as three competing CSS rules, so the order is readable in the code and an
   * unrelated stylesheet edit cannot reorder it.
   *
   * @default unset — cells keep the browser's `middle`, except `wrapText` cells, which sit `top`
   */
  verticalAlign?: "top" | "middle" | "bottom";
  /**
   * Vertical alignment for one row's cells, called `(row, index)` like {@link getRowStyle}. Return
   * `undefined` to leave a row on the table default.
   *
   * Overrides {@link verticalAlign} but **not** a column's own `verticalAlign`: an explicit column
   * value is a property of that column's content type and is almost always a deliberate exemption
   * (the actions column stays centred while the rest of the row moves). If you need a row to move
   * every cell, leave the columns' values unset.
   *
   * `index` is page-relative, the same as {@link getRowStyle}.
   */
  getRowVerticalAlign?: (row: T, index: number) => "top" | "middle" | "bottom" | undefined;
  /** Restrict the toolbar quick-search to these column `field`s (client mode); defaults to every
   *  visible column. Mirrors `runDatatableQuery`'s `options.searchFields`. */
  searchFields?: string[];
  /** Render the built-in toolbar quick-search box. Set `false` to externalize search — supply your
   *  own input wired to `quickFilter`/`onQuickFilterChange` (mirrors CardGrid). @default true */
  searchable?: boolean;
  /** Controlled quick-search string; pair with `onQuickFilterChange` to drive search from outside
   *  (the value still flows into client filtering and the `onServerChange` query). */
  quickFilter?: string;
  /** Fires with the new quick-search string as the user types (and when a host sets it). */
  onQuickFilterChange?: (value: string) => void;
  /** #330/#593: the **default** connective for filter clauses — `"and"` (all must match) or `"or"`
   *  (any). It applies to every clause that carries no `logic` of its own, and is included as
   *  `filterLogic` in the `onServerChange` query. Until #593 it was the only connective there was, so
   *  a grid could be all-AND or all-OR and nothing else; each clause may now override it (see
   *  `DatatableFilter.logic`), which is what makes a mixed condition expressible.
   *  Pass it to set that default; omit for uncontrolled (seeded by `defaultFilterLogic`). Since #593
   *  it is **input-only**: the Filters panel's connectors write the clause, not this prop, so nothing
   *  in the grid changes it and `onFilterLogicChange` never fires. A host sees connective edits in
   *  `filters`, via `onStateChange` / `onServerChange`. */
  filterLogic?: "and" | "or";
  /** #330: initial And/Or connective when `filterLogic` is uncontrolled. @default "and" */
  defaultFilterLogic?: "and" | "or";
  /** @deprecated Inert since #593, and nothing else fires it. The Filters panel's per-row connectors
   *  set that clause's own `logic` (read them from `filters` via `onStateChange`/`onServerChange`), and
   *  no other path in the grid changes the grid-wide default — `filterLogic` is now an input: the
   *  default connective for clauses that carry none. The prop is kept so existing code still compiles;
   *  it will simply never be called. */
  onFilterLogicChange?: (logic: "and" | "or") => void;
  /** Custom node rendered in a **leading slot** of the toolbar row, before the built-in Columns/Filters
   *  cluster (#286) — for host controls like an "Add row" button or bulk actions. Mirrors `CardGrid`'s
   *  `toolbar` prop, so no internal-class/absolute-position hacks are needed. */
  toolbarActions?: React.ReactNode;
  /** Let the user drag-resize the **Filters** popover and its column/operator/value fields (#292), on top
   *  of the #289 auto-fit (a dragged width overrides the measured one; reset returns to it). Widths + panel
   *  size persist via `stateKey` and are keyboard-accessible. Set `false` to disable the handles/grip
   *  (fields still auto-fit). @default true */
  resizableFilters?: boolean;
  /** #304: extend the drag-resize grip to the other toolbar popovers too — Columns, Aggregation, Pivot,
   *  and Batch-edit — each with a corner grip + keyboard resize (Arrows, Home/End, Enter/double-click to
   *  reset). Independent of `resizableFilters` (which controls the Filters panel): each defaults `true` and
   *  can be turned off on its own. Each popover's size persists independently via `stateKey` (`popoverSizes`).
   *  Great for a wide grid whose Columns list is otherwise capped. Set `false` to opt a grid out. @default true */
  resizablePopovers?: boolean;
  /** Raise the drag cap for the filter panel's column/operator fields, in px (default col 360 / op 260) —
   *  the #289-deferred "optional prop to raise the cap". Only affects `resizableFilters`. */
  filterFieldMaxWidth?: number;
  /**
   * Actions shown in the toolbar when one or more rows are selected (requires
   * `checkboxSelection`). Each handler receives the selected keys, the resolved
   * selected row objects, and a `clearSelection()` callback.
   *
   * Server-mode caveat: the resolved `selectedRows` argument can only include rows
   * on the currently loaded page (the table never holds off-page rows). For
   * cross-page selections, use the complete `selectedKeys` array and re-fetch the
   * full row objects server-side rather than relying on `selectedRows`.
   */
  batchActions?: DatatableBatchAction<T>[];
  /**
   * #492: extra node in the **selection** toolbar, rendered beside the "N selected" count and before
   * the batch actions — for the number the count does not carry.
   *
   * The count is not always what decides anything. A batch capped by total **size** refuses on
   * gigabytes, not on items: "12 selected" is not the number the user needs, "12 selected · 2.4 GB"
   * is. Before this there was nowhere to put it, so hosts lifted it into the main toolbar behind
   * their own `selected.length > 0` guard — putting it in a different row from the count it
   * qualifies, and re-deriving a selection this component already tracks.
   *
   * Prefer the **function form**: it receives the same `(keys, rows)` the batch actions get, so the
   * host supplies one pure function and keeps no selection state of its own. (With `retainSelectedRows`
   * the off-page rows resolve too; without it only the rows currently rendered do.) Pass a plain
   * node when the summary does not depend on the selection.
   *
   * Complements `disabledReason` (#479), which explains the refusal once a cap is exceeded: this is
   * the running total *before* that point, which is what lets someone stop at the right number
   * instead of discovering the cap by hitting it.
   */
  selectionSummary?: React.ReactNode | ((keys: Array<string | number>, rows: T[]) => React.ReactNode);
  /** #322: fired when the checkbox row selection changes — `(keys, rows)`. The row-mode analogue of
   *  `onCellSelectionChange`, so a consumer can track the selection and drive a batch action's own
   *  `disabled`/`hidden` (which also accept predicates). */
  onRowSelectionChange?: (keys: Array<string | number>, rows: T[]) => void;
  /**
   * The selected row keys. Uncontrolled when omitted, **controlled** when passed — the same split
   * `page`/`onPageChange` already has (#541).
   *
   * Without it a host could only *clear* the selection, and only from inside a batch action's
   * `onClick`: every write was a user gesture, so an ordinary host-driven `rows` refresh left ticked
   * keys with no row left to untick them from. The toolbar then said "3 selected" with two rows on
   * screen, a `disabled` predicate testing `keys.length` against a cap counted three, and `onClick`
   * was handed three. `onRowSelectionChange` does not close that: it is an **output**, and it is
   * guarded on a keys-only signature, so it does not even re-fire when `rows` is replaced.
   *
   * Controlled, the host prunes the keys itself against whatever it knows, and the selection becomes
   * inspectable without mirroring it. `onRowSelectionChange` keeps firing as the observation hook it
   * has always been.
   */
  selectedKeys?: Array<string | number>;
  /** Fired from the gesture that changes the selection, with the complete next key list (#541). Pair
   *  it with `selectedKeys` to control the selection; on its own it is a write-time alternative to
   *  `onRowSelectionChange`'s effect-time report. */
  onSelectionChange?: (keys: Array<string | number>) => void;
  /** Row height preset. With `showDensity`, the toolbar density button cycles it locally; changing this prop re-applies it. @default "comfortable" */
  density?: "compact" | "standard" | "comfortable";
  /**
   * Rows per page. 0 disables pagination — every row renders, the pager and the footer's
   * `from–to` range go away, and in `serverMode` the emitted `DatatableQuery.pageSize` is `0`
   * too (#620; read it as *no limit*, not as `LIMIT 0`). Uncontrolled by default (changing the
   * prop re-applies it and resets to the first page); becomes **controlled** when
   * `onPageSizeChange` is supplied. @default 10
   */
  pageSize?: number;
  /** Options shown in the rows-per-page selector. @default [5, 10, 25, 50] */
  pageSizeOptions?: number[];
  /** Controlled current page (0-based). When set, the table renders this page and reports changes via `onPageChange` instead of managing its own. */
  page?: number;
  /** Fires with the next 0-based page on user pagination (and when a page-size/query change resets to page 0).
   *  Required to control `page`. Never fires to clamp a page while `pageSize={0}` — with pagination off
   *  there is one page and nothing to clamp to, so a host passing `page={3}` alongside it keeps the value
   *  it passed instead of having a URL-persisted page rewritten on mount (#620; CardGrid's #613 guard). */
  onPageChange?: (page: number) => void;
  /** Fires with the next rows-per-page when the user picks one; supplying it makes `pageSize` controlled. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Max height of the scroll area in px (header/footer stay fixed) — a grid with less content than
   *  this is shorter than it. With `heightResize` it is also the **starting** value the user drags
   *  from, rather than a ceiling on the drag. @default 440 */
  height?: number;
  /**
   * #559: let the user drag the grid's own height, from a grip on the bottom edge of the scroll
   * area. Persisted as `DatatableState.height`. @default false
   *
   * Column widths were a user resize that persisted and row height became one in 1.52
   * (`DatatableState.rowHeight`); the grid's height was neither — a developer constant with no
   * affordance and no state field, although it is the one of the three that decides **how many rows
   * a reader sees at once**, and a 13" laptop and a 27" monitor got the same 440px window onto the
   * same data. Row height is not a substitute: shortening rows to fit more of them in trades
   * legibility for quantity, the opposite trade from "make the window taller".
   *
   * `height` stays the **starting** value rather than a cap on the drag, so existing call sites render
   * unchanged until someone drags. The ceiling is viewport-relative (95% of the window, re-measured on
   * resize) because a flat pixel ceiling goes stale on another screen; the floor is 160px. The grip
   * takes the **column** resizer's accessibility contract — `role="separator"`,
   * `aria-valuenow`/`min`/`max`, `tabIndex`, Arrow keys for a fine step, PageUp/PageDown for a coarse
   * one, `Home` for the floor, and `Enter`/`Space`/`Backspace` to reset — the same three reset keys the
   * filter-panel and batch-name resizers bind (#572; before that the grip's label advertised a reset
   * no key performed).
   *
   * `End` resolves to the **viewport**, not to the ceiling (#573). Under the default ceiling those are
   * the same number; with `heightMax={false}` they are not, and End used to mean the 10000px sanity
   * bound — nine screens, which is nobody's idea of a destination. `aria-valuemax` still reports the
   * ceiling, because it describes the range the control really has; End is simply not bound to the
   * maximum here. The drag and the arrow keys still go all the way up.
   *
   * The store is written **once per gesture** — on pointerup for a drag, and once a run of keystrokes
   * goes idle (#566). The live value drives the render; `onStateChange` and the `stateKey` write are
   * suppressed until it settles. The same gate covers #542's row height and a column resize — both
   * the drag and the keyboard path of each. 1.55.0 shipped this sentence while the column **drag**
   * alone was still writing once per `pointermove`, which #570 fixed; the keyboard paths were always
   * covered.
   *
   * Two further guarantees, both added by the review of that fix:
   * - a snapshot **identical** to the last one written is not re-emitted. Gating on a flag makes the
   *   flag's own true-to-false toggle a change, so a bare click on a resizer used to emit an unchanged
   *   snapshot. Deduping makes "whenever the view state changes" literally true.
   * - a keyboard gesture still inside its idle window when the grid **unmounts** is flushed rather
   *   than discarded (#571), so `onStateChange` can fire once from the unmount cleanup. A drag
   *   interrupted by unmount still aborts, per the paragraph below.
   *
   * A cancelled gesture (`pointercancel` — a second finger, a long-press menu, an OS interruption)
   * **aborts** rather than commits: the height reverts, because a cancelled drag is not a size the
   * user chose (#562). Double-click the grip to reset to the `height` prop (#563).
   */
  heightResize?: boolean;
  /**
   * #568: the ceiling a `heightResize` drag may reach.
   *
   * - omitted — **the default**: viewport-relative, 95% of `window.innerHeight`, re-measured on resize.
   * - a number — an explicit ceiling in px (itself clamped to `[160, 10000]`).
   * - `false` — no ceiling beyond the absolute sanity bound, so a reader can size a grid past the
   *   window.
   *
   * The viewport cap is the right **default**: a grid taller than the window pushes its own pager and
   * grip below the fold, which is a real trap. But it is a judgement about layout, and that belongs to
   * the application — "a long grid inside a scrolling page" is a legitimate shape, where the reader
   * scrolls the page instead of the grid, which is exactly what they asked for by dragging past the
   * viewport. A host could not work around it either, because the clamp applies to the **render** and
   * not only to the gesture, so feeding a larger number through `initialState.height` did not help.
   *
   * The 160px **floor** and the absolute `[160, 10000]` sanity bound on a restored value are kept
   * whatever you pass: a grid dragged to nothing has no grip left to grab, and a corrupt preference
   * must not be able to hand the grid an absurd height. If you do allow an over-tall grid, the
   * recovery paths matter more than the cap did — `Home` on the grip returns to the floor, `End` goes
   * to the window rather than to the ceiling (#573), `Enter`/`Space`/`Backspace` or a double-click
   * resets to the `height` prop, and the grip stays directly below the grid so it is always findable
   * by scrolling.
   */
  heightMax?: number | false;
  /**
   * #563: fired once per completed height gesture with the new height in px, and with **`null`** when
   * the user resets it (double-click the grip) — `null` meaning "the `height` prop decides again".
   *
   * Symmetric with `onRowResize`, and not needed to persist anything: `onStateChange` already carries
   * `DatatableState.height`. It exists because a host otherwise had to diff `onStateChange` to notice
   * a drag, and because there was no signal at all for a reset.
   */
  onHeightResize?: (height: number | null) => void;
  /**
   * Enable server-side data. When true, the table does NOT sort/filter/paginate
   * the `rows` you pass (they are treated as the already-fetched current page);
   * instead it calls `onServerChange` whenever the query changes so you can fetch
   * the right slice. Provide `rowCount` for correct page counts. @default false
   */
  serverMode?: boolean;
  /** Total row count on the server (required for pagination in server mode). Omitting it in
   *  `serverMode` **while paginated** means the grid genuinely does not know the total, so it reports
   *  `aria-rowcount="-1"` — ARIA's sentinel for an unknown total — rather than the current page's
   *  length, which a global `aria-rowindex` would exceed (#621). With `pageSize={0}` the host was asked
   *  for every row, so the rows in hand are the total and it is reported as such, `rowCount` or not.
   *  `rowCount={0}` is a *known* total. A numeric string is coerced before use. */
  rowCount?: number;
  /** Server-mode callback fired (debounced) whenever the query changes. The query now
   *  includes `visibleColumns`/`hiddenColumns` so you can project only the shown columns. */
  onServerChange?: (state: DatatableQuery) => void;
  /** Fired when the built-in Columns menu shows/hides a column, with the currently visible
   *  column `field`s (in column order). Lets a server-mode grid drive column projection from
   *  the built-in menu instead of a duplicate control. Not fired on initial mount. */
  onColumnVisibilityChange?: (visible: string[]) => void;
  /** Show the Export toolbar button (split button: click = CSV, chevron = format menu). @default false */
  showExport?: boolean;
  /** Show the row-density toolbar button (cycles compact / standard / comfortable). The `density` prop
   *  still sets the row height even when this button is hidden. @default false */
  showDensity?: boolean;
  /** Show the Pivot toolbar button. Also shown automatically when `pivot` or `pivotMode` is set. @default false */
  showPivot?: boolean;
  /** Show the **Columns** toolbar button (the show/hide picker). Omit for the smart default — shown only when a
   *  column is `hideable` or `rowNumbers` is on (else the picker would be empty). `true`/`false` forces it. */
  showColumns?: boolean;
  /** Show the **Filters** toolbar button (the filter builder). Omit for the smart default — shown only when a
   *  column is `filterable` (else the builder would be empty). `true`/`false` forces it. */
  showFilters?: boolean;
  /** Filename (without extension) for exports (CSV / Excel). @default "export" */
  exportFilename?: string;
  /** Server-mode precomputed aggregation. Per field, either a scalar/node (used as-is) or a per-function map
   *  `{ sum, avg, min, max, count }` so the footer honors whichever function the user picks in the panel. */
  aggregationValues?: Record<string, React.ReactNode | Partial<Record<"sum" | "avg" | "min" | "max" | "count", React.ReactNode>>> | null;
  /** Disable column reordering. When enabled (the default), columns can be reordered by dragging
   *  the header label, or via the header column menu's "Move left" / "Move right" items (a keyboard-
   *  accessible alternative; the move is announced through a visually-hidden live region). Both paths
   *  rearrange only the movable, unpinned columns and leave pinned/actions columns in place.
   *  @default false */
  disableColumnReorder?: boolean;
  /** #403: table-level column defaults, shallow-merged **under** each column definition before
   *  normalisation (built-in defaults < `defaultColumn` < the column). A per-column value always wins.
   *  Set shared flags once instead of repeating them — e.g. a fixed-layout grid:
   *  `defaultColumn={{ sortable: false, filterable: false, hideable: false, pinnable: false, groupable: false,
   *  resizable: false, reorderable: false, wrappable: false, disableColumnMenu: true }}`. Like TanStack Table's
   *  `defaultColumn` / AG Grid's `defaultColDef`. The smart Columns/Filters toolbar buttons follow it too. @default undefined */
  defaultColumn?: Partial<DatatableColumn<T>>;
  /** Message rendered when there are no rows (filter-aware default: "No rows match your filters" when a filter/quick-search is active, else "No rows"). */
  emptyMessage?: React.ReactNode;
  /** Render a custom empty state inside the table body (e.g. the shipped `<EmptyState/>`). Overrides `emptyMessage`. */
  renderEmpty?: () => React.ReactNode;
  /** Disable column resizing. When enabled (the default off), drag a header's right edge to resize a
   *  column, or **double-click** that edge to auto-fit the column to its widest visible content
   *  (header + rendered cells), Excel-style. @default false */
  disableColumnResize?: boolean;
  /** #339: let end-users build their own combined columns at runtime. Adds a **"Combine columns…"** item to
   *  each column's ⋮ menu that opens an editor to fold other columns' data into that column (they show in its
   *  cell and their own columns hide); layout (inline/stacked) + labels are configurable, and "Uncombine"
   *  restores them. The result is like a declarative `column.combine` and persists via `stateKey` — except a
   *  runtime combine also applies the source-join value + render over a target's own `valueGetter`/`renderCell`
   *  (so a synthetic getter-backed column can still be a target), which a declarative `combine` defers to (#369).
   *  @default false */
  columnCombining?: boolean;
  /** Make all columns editable by default (double-click a cell to edit; per-column `editable` overrides). @default false */
  editMode?: boolean;
  /** Called when a cell edit is committed: (updatedRow, originalRow, field). */
  onRowUpdate?: (updatedRow: T, originalRow: T, field: string) => void;
  /** Controlled-rows callback: receives the full next rows array after an edit (client mode). */
  onRowsChange?: (rows: T[]) => void;
  /** Fired when the built-in batch editor applies columns across selected rows:
   *  `(changedRows, patch, selectedKeys, detail)`. The selection-toolbar "Edit" button appears
   *  automatically when there are editable columns.
   *  - `changedRows` is **authoritative**: each row carries exactly the fields it may change
   *    (a per-row `editable` predicate (#424/#428) is applied per cell). Persist these for a
   *    complete, cell-precise write of the loaded page.
   *  - `patch` is the column-uniform union of the picked field values.
   *  - `selectedKeys` are the keys a `keys × patch` write can safely apply the **whole** patch
   *    to — loaded rows on which **every** picked column is editable (so it never touches a
   *    locked cell), plus any selected key on an **unloaded** page (which can't be predicate-
   *    tested client-side — you apply and enforce the predicate server-side). For a mixed
   *    batch where a row is editable on only some picked columns, that row is in `changedRows`
   *    but not `selectedKeys`; use `changedRows` for the exact per-cell result.
   *  - `detail` (#432) carries what the merge would otherwise lose: `rowPatches` — the exact
   *    field subset applied to each row, aligned 1:1 with `changedRows` (for a cell-precise
   *    per-row write, with no need to diff against previous values or re-run the predicates) —
   *    and `skippedKeys`, the loaded selected rows nothing applied to, so you can honestly
   *    report "Updated N · M skipped" without shadowing the selection. */
  onBatchUpdate?: (
    changedRows: T[],
    patch: Record<string, any>,
    selectedKeys: Array<string | number>,
    detail: DatatableBatchUpdateDetail,
  ) => void;
  /** Render the built-in "Edit" button in the selection toolbar (the batch editor). Set `false` to
   *  suppress it and ship your own batch-edit action via `batchActions` — otherwise you'd get two
   *  "Edit" buttons. @default true */
  showBatchEdit?: boolean;
  /** Allow-list the column `field`s the built-in batch editor offers. Defaults to every editable
   *  column. Use it to trim a wide grid's editor **without** touching `editable` (which would also
   *  disable inline cell editing). */
  batchEditFields?: string[];
  /** Persist the full view state (filters, sort, quick-search, page, page size, column order / widths /
   *  visibility / pinning, density) to `localStorage` under this key, and restore it on mount (#259).
   *  SSR-safe: storage is never read during render — the server and first client render start from the
   *  defaults, then the saved state is applied in a mount effect (so hydration never mismatches). Unknown
   *  columns in a saved snapshot are ignored, so a later column change won't break restore. */
  stateKey?: string;
  /** Seed the view state on first mount (used only when `stateKey` has nothing stored yet). A partial
   *  `DatatableState` — omitted keys keep their defaults. */
  initialState?: Partial<DatatableState>;
  /** Fired whenever the view state changes, with the complete `DatatableState`. Use it to persist the
   *  state yourself (URL query, server, …) instead of — or in addition to — `stateKey`. Not fired on
   *  the initial mount for the default state; fires once after a `stateKey`/`initialState` restore. */
  onStateChange?: (state: DatatableState) => void;
  /** Show a "Go to" page jumper in the footer when there are more than 5 pages. @default true */
  showPageJumper?: boolean;
  /** Click-to-select mode: "row" highlights the clicked row, "cell" enables spreadsheet-like cell selection.
   *  In "cell" mode the grid supports keyboard navigation and **rectangular range selection** (#317):
   *  Shift+Click / Shift+Arrow extend a range from an anchor; selected cells expose `aria-selected` and the
   *  grid is `aria-multiselectable` with `aria-activedescendant` on the active cell. @default "none" */
  selectionMode?: "none" | "row" | "cell";
  /** #392: keyboard cell-navigation model (WAI-ARIA APG grid pattern), independent of `selectionMode`.
   *  - `"cell"` (default): arrow keys move focus to the `<td>`; today's behaviour, unchanged.
   *  - `"widget"`: when a data cell holds exactly **one** interactive control (a toggle button, link, chip,
   *    switch or checkbox), arrow keys focus that control so **Enter/Space** act on it, and the grid body
   *    becomes a **single Tab stop** (every other in-cell control is `tabindex=-1`) instead of one stop per
   *    control. A cell with several controls enters an interaction mode on **Enter/F2** (Tab moves within the
   *    cell, **Escape** returns to the cell). Text inputs/selects (editing) and checkbox-selection / row-expand
   *    controls are unaffected. @default "cell" */
  cellNavigation?: "cell" | "widget";
  /** Fired when a row is clicked in "row" selection mode: (row, key). */
  onRowClick?: (row: T, key: string | number) => void;
  /** #324: controlled highlighted row key for `selectionMode="row"`. When provided, the grid highlights THIS
   *  row (not its internal state) and reports clicks via `onRowClick` so you update the prop — the same
   *  controlled/uncontrolled split as `page`. Pass `null` to clear. Lets an external selection (a graph, a
   *  master/detail pane) drive the row highlight, with scroll-into-view. */
  activeRowId?: string | number | null;
  /** #324: scroll the controlled active row into view when `activeRowId` changes. Takes effect only in
   *  `selectionMode="row"`, the one mode that marks a row active. #590: it now works on a `virtualized`
   *  grid, where the target is routinely not in the DOM at all - the position is resolved from the
   *  measured row offsets and retried across frames until the row mounts. A row that IS mounted is
   *  still revealed with `scrollIntoView`, so a grid below the fold keeps pulling the page to itself.
   *  @default true */
  scrollActiveRowIntoView?: boolean;
  /** #395: controlled active cell ({ key, field } | null), independent of `selectionMode`. In "cell" mode it
   *  drives the highlight; in any mode it is the target for `scrollActiveCellIntoView`. Pass `null` to clear.
   *  Lets a host step through specific cells (next changed cell, next validation error, find-in-grid). */
  activeCell?: { key: string | number; field: string } | null;
  /** #395: reveal the `activeCell` inside the grid's own scroller (both axes, honouring the sticky header and
   *  pinned columns; never scrolls the page). Re-applied when `rows` change, so a server-mode page switch or a
   *  virtualized mount lands on the cell. Pass an object to center it. @default false */
  scrollActiveCellIntoView?: boolean | { block?: "nearest" | "center"; inline?: "nearest" | "center" };
  /** Fired when a cell is clicked in "cell" selection mode: (value, row, field). */
  onCellClick?: (value: any, row: T, field: string) => void;
  /** Fired when the active cell changes: ({ key, field } | null). */
  onActiveCellChange?: (cell: { key: string | number; field: string } | null) => void;
  /** #396: fired at every inline-edit transition so a host can, for example, stand down its own keyboard
   *  shortcuts while a cell is being edited. `reason` is `"start"` (an editor opened), `"commit"` (it closed
   *  saving — fired even when the value was unchanged) or `"cancel"` (it closed discarding). The grid root
   *  also carries a `data-editing` attribute while any editor is open. */
  onEditingChange?: (cell: { key: string | number; field: string } | null, reason: "start" | "commit" | "cancel") => void;
  /** #317: fired when the rectangular cell selection changes ("cell" mode) — every cell inside the
   *  anchor→focus rectangle, in row-major order. Empty array when the selection clears. */
  onCellSelectionChange?: (cells: Array<{ key: string | number; field: string }>) => void;
  /** #318: enable spreadsheet clipboard on cells ("cell" mode): Ctrl/Cmd+C copies the active cell/range as
   *  TSV, Ctrl/Cmd+X cuts (copy then clear), Ctrl/Cmd+V pastes onto the target rectangle from the active
   *  cell. Paste is format-restricted by column `copyType` (incompatible cells are skipped). It commits
   *  through `onRowsChange` in one change and, per cell, through `onRowUpdate` (once per changed field) —
   *  unless `onCellsCommit` is supplied, which reports the whole paste/cut as a single grouped call instead.
   *  Outcomes are announced via `aria-live`.
   *  Copy/cut/paste also show a brief **visible** in-grid confirmation toast + a flash on the affected cells
   *  (#320), so sighted users get feedback too. @default false */
  enableClipboard?: boolean;
  /** #320: fired on a clipboard copy/cut with the copied cells (row-major `{key,field}[]`) and `{ cut }`.
   *  Use it to surface your own toast / integrate an app notification system. */
  onCellsCopy?: (cells: Array<{ key: string | number; field: string }>, meta: { cut: boolean }) => void;
  /** #320: fired after a clipboard paste with the outcome — `written` cells committed, `skipped` cells
   *  rejected (read-only or incompatible `copyType`). */
  onCellsPaste?: (result: { written: number; skipped: number }) => void;
  /** #394: when supplied, a paste or cut reports the whole change as ONE call — the grouped patches per row
   *  (`key`, the updated `row`, and its `patch`) plus `meta.source` — instead of firing `onRowUpdate` once per
   *  cell (which bursts N writes through a rate-limited API). `onRowsChange` is unaffected. The clipboard
   *  counterpart of `onBatchUpdate`. */
  onCellsCommit?: (changes: Array<{ key: string | number; row: T; patch: Partial<T> }>, meta: { source: "paste" | "cut" }) => void;
  /** Show the **Aggregation** toolbar button and start with the totals row on. From that panel the user
   *  toggles totals and picks columns + functions (a column's `aggregation` prop seeds the initial choice);
   *  changing the prop re-applies it. When false (the default) the Aggregation button is hidden. @default false */
  showAggregation?: boolean;
  /** Accessible label for the grid (role="grid"). A standard `aria-label` prop takes precedence. @default "Data table" */
  ariaLabel?: string;
  /** Row-grouping fields (collapsible groups with subtotals). Changing the prop re-applies it; users can
   *  also group via a column's ⋮ menu. @default []
   *
   *  **Accessibility contract for the group row, stated so an audit tool's report can be read against it
   *  (#633).** A group row is a `role="row"` holding one `role="gridcell"` that spans the grid; the cell
   *  carries `aria-colindex={1}`, and the row carries **no `aria-rowindex`** — *deliberately*, and it is
   *  not counted in `aria-rowcount` either. Both halves of that are decisions, not oversights:
   *  - It cannot be hidden. `aria-hidden` over the group's expand/collapse toggle is axe's
   *    `aria-hidden-focus`, and `role="presentation"`/`role="none"` on the row re-parents that toggle into
   *    the rowgroup, which is a *critical* `aria-required-children` violation. Both measured with axe-core.
   *  - It cannot be indexed *exactly*. Groups are built from the current **page** (`displayItems` is derived
   *    from `paged`), so the number of group rows on earlier pages is unknown — in `serverMode` those rows
   *    were never fetched at all. A per-page index would therefore repeat a number across pages: four rows
   *    in two groups at `pageSize={2}` puts index 4 on the second leaf of page 1 *and* on the group row of
   *    page 2. The leaf index is a global, exact data position today and #621/#622 are what made it one.
   *  So a reader positions a group row by DOM order while the leaves around it carry explicit indices. That
   *  mixture is a real cost, taken knowingly: `aria-rowindex` on the leaves is exact and global, and the
   *  alternative to keeping it is making every leaf's index page-local. If you need one numbering scheme
   *  throughout, the pivot view declares no counts at all and so indexes nothing. See docs/datatable.md. */
  rowGrouping?: string[];
  /** Show the "Grouped by …" bar above the header (with the per-field chips + Clear all). Set `false` for a
   *  screen whose layout **is** the grouping — the bar's remove/clear controls would otherwise let the user
   *  dismantle a grouping they can't restore. Grouping still applies; only the bar is hidden. @default true */
  showGroupBar?: boolean;
  /** #387: custom content for a group header row (the chevron + collapse/expand toggle are kept). Return the
   *  node to render in place of the default `"<field>: <value>  <count>"` — e.g. a section title + a summary.
   *  `rows` is the group's rows; `count` is their number; `collapsed` is its current state and `toggle()`
   *  flips it. Return `null` to render an empty label (matching `renderCell`/`renderHeader`). The content sits
   *  **inside** the group's toggle button, so keep it non-interactive — a nested button/link would be invalid
   *  HTML and its clicks would also toggle the group. */
  renderGroupLabel?: (group: { field: string; value: unknown; count: number; rows: T[]; collapsed: boolean; toggle: () => void }) => React.ReactNode;
  /** #393: which groups are collapsed, as internal group-path keys (`"/status:open"`, nested
   *  `"/status:open/owner:ann"`). Controlled — pair with `onCollapsedGroupsChange`; omit for uncontrolled. */
  collapsedGroups?: string[];
  /** #393: initial collapsed groups for the uncontrolled case (ignored when `collapsedGroups` is set). @default [] */
  defaultCollapsedGroups?: string[];
  /** #393: fired when the user collapses/expands a group, with the next array of collapsed group keys. Also
   *  the way to persist collapse state outside `stateKey`. */
  onCollapsedGroupsChange?: (keys: string[]) => void;
  /** Enable row pinning — adds "Pin to top/bottom" to each row's actions menu; pinned rows stay sticky above/below the scroll body. @default false */
  rowPinning?: boolean;
  /** Enable reorder of rows: the whole row is mouse-draggable, and a focusable drag handle supports
   *  keyboard reorder (Enter/Space grabs, ArrowUp/ArrowDown move, Enter/Space drops, Escape cancels;
   *  changes are announced via a visually-hidden live region). Persists via `onRowOrderChange`.
   *  Disabled while sorting or grouping. @default false */
  rowReorder?: boolean;
  /**
   * #583: add a third drop zone to `rowReorder` — the middle of a row, meaning "inside this one"
   * rather than "at this boundary". Off by default, and a no-op without `rowReorder`.
   *
   * With it on, a row splits **25 / 50 / 25** into before / into / after: the usual tree split, with a
   * middle band wide enough that "drop it on that row" is the easy gesture rather than a sliver. The
   * into band paints a fill rather than an edge line, because the gesture means inside, not between.
   * Keyboard: in grab mode the **right** arrow nests and the **left** arrow comes back out (mirrored
   * under RTL), announced through the same live region as the up/down moves.
   *
   * The component only **reports** the zone, through `RowOrderContext.position`; it has no model of
   * hierarchy. An `"into"` drop places the row in the flat slot a first child occupies — immediately
   * after its new parent — and the host decides what nesting means for its data.
   *
   * A row can never be dropped **inside itself**: on the keyboard the nest key is refused while the
   * target slot is the grabbed row's own (with a live-region message saying so), and the commit path
   * refuses a self-target outright. Without that, `ctx` came back with `over === moved` and a host
   * doing `reparent(ctx.moved, ctx.over)` would have made the row its own parent. @default false
   */
  rowDropInto?: boolean;
  /**
   * Enable drag-to-resize row height (handle on the row's bottom edge). @default false
   *
   * `true` resizes **every** row to the dragged height, which persists through `DatatableState`
   * (`rowHeight`) like every other user resize. `"row"` resizes only the dragged row and keeps a
   * per-row map, which persists only with `persistRowHeights`.
   *
   * The shared height is the default because of what the two can promise. Column widths are safe to
   * persist because `field` is a bounded, stable set — a table has a dozen columns and the same
   * dozen tomorrow. Row keys are neither: on a server-paged table a key is a record id, so a per-row
   * map grows an entry for every row anyone has ever dragged, with no bound, and for a host
   * persisting `onStateChange` to a user profile rather than to `localStorage` that blob is written
   * to a server on every change.
   *
   * A shared height is also the one that answers a question per-row heights cannot: a row dragged
   * taller on page 1 says nothing about page 2, so per-row heights reset every time you move — the
   * same complaint as losing them on reload, one page at a time. "Make the rows taller so I can read
   * the wrapped cells" is usually what the drag means, and one number is bounded, stable, survives
   * paging, and applies to rows the user has never scrolled to. It is `density` with a continuous
   * scale instead of three presets.
   *
   * Note the change in 1.52: `rowResize` was per-row in 1.51.x, where it landed. `rowResize="row"`
   * is that behaviour, unchanged and still unpersisted unless you ask for it.
   *
   * The grip's keyboard contract: Arrows step, PageUp/PageDown step coarsely, `Home`/`End` go to the
   * bounds, and `Enter`/`Space`/`Backspace` reset (#572 — the label had advertised a reset that only
   * a double-click performed).
   */
  rowResize?: boolean | "row" | "all";
  /** Persist the per-row height map (`DatatableState.rowHeights`) when `rowResize="row"`. Off by
   *  default: the map is keyed by row key, so it is unbounded in a way `columnWidths` is not — one
   *  entry for every row anyone has ever dragged. Ignored for a shared height, which always
   *  persists. @default false */
  persistRowHeights?: boolean;
  /** Fired once per completed drag with the new height in px, and the row key in `"row"` mode (`null`
   *  for a shared height). Once per **drag**, not once per `pointermove` — a drag fires dozens, and a
   *  host writing each one to a server would be writing the whole gesture. Not needed to persist the
   *  height; `onStateChange` already carries it. */
  onRowResize?: (height: number, key: string | number | null) => void;
  /** Called with the new array of row keys after a drag-reorder. In `serverMode` the drag order is
   *  an optimistic overlay: persist the keys, then hand back a new `rows` prop — the overlay clears on
   *  any `rows` change, so a rejected reorder reverts (reload the authoritative order) and a
   *  server-corrected order reflects, both without remounting. */
  onRowOrderChange?: (keys: Array<string | number>, ctx?: RowOrderContext) => void;
  /** Initial pivot model (seeds the toolbar **Pivot** panel, which the user can edit live): aggregate `values` across `rows` (row groups) × `columns` (nested column groups). */
  pivot?: {
    rows: string[];
    columns?: string[];
    values: Array<{ field: string; agg?: "sum" | "avg" | "min" | "max" | "count"; label?: string; valueFormatter?: (v: any) => React.ReactNode }>;
  } | null;
  /** Start in pivot view. @default false */
  pivotMode?: boolean;
  /**
   * Opt into row virtualization (windowing): render only the rows near the viewport for large
   * datasets. #589: **independent of pagination** - a paginated grid windows WITHIN its current page,
   * so `pageSize` means page size and this means window, with no interaction to learn. It used to
   * require `pageSize={0}`, which bit hardest on the grids that needed it most: a very large
   * `pageSize` is how people say "never split this list", and the prop was then silently unread.
   * Still ignored while row **grouping** is active, because group rows have variable structure - that
   * combination warns in development rather than failing quietly. Pair with a fixed
   * `height` so there is a scroll viewport to window against. **Rows may differ in height** — tall
   * `renderCell` content, `wrapText` columns, or a drag-resized row all work: each rendered row is
   * measured and cached by key, so the scrollbar and spacing stay accurate. Selection and inline
   * edit keep working because they key off the row id, not its rendered index. @default false
   */
  virtualized?: boolean;
  /** Extra rows rendered above and below the visible window (smoother fast scrolling) when `virtualized`. @default 8 */
  overscan?: number;
  /** Estimated row height in px, used only for rows not yet measured (they refine to their real height once scrolled into view). Defaults to the density preset (compact 36 / standard 44 / comfortable 56). Set this to your typical row height for the best first-paint estimate. */
  rowHeight?: number;
  /** #350 (first pass): expandable/collapsible rows. Return the detail panel to render below `row` when it is
   *  expanded, or `null`/`undefined` to make that row non-expandable (no chevron). Supplying this function
   *  enables a leading chevron column and a full-width detail `<tr>` under each expanded row. Not yet
   *  supported with `virtualized` (the detail row's height isn't measured by the windowing math).
   *
   *  **Accessibility contract for the detail row (#633).** It is a `role="row"` holding one
   *  `role="gridcell"` that spans the grid; the cell carries `aria-colindex={1}`, and the row carries **no
   *  `aria-rowindex`** — deliberately — and is not counted in `aria-rowcount`. The panel holds arbitrary
   *  host content, so `aria-hidden` on it is `aria-hidden-focus` the moment you put a control inside, and
   *  `role="presentation"` on the row re-parents that content into the rowgroup: a *critical*
   *  `aria-required-children` violation (measured with axe-core). Indexing it is the part that looks free
   *  and is not — a detail row sits *between* two leaves whose indices are consecutive integers, so there
   *  is no number for it to take. Giving it one renumbers every row below it, which means a leaf's
   *  `aria-rowindex` would change when an unrelated row above it is expanded, and the index would stop
   *  being the global data position that #621/#622 made it. The panel is reachable either way: it follows
   *  its row in DOM order, its cell is indexed, and the toggle that opened it carries `aria-expanded`.
   *  See docs/datatable.md. */
  renderRowDetail?: (row: T) => React.ReactNode;
  /** Controlled set of expanded row keys (values from `rowKey`). Omit for uncontrolled (internal) expansion. */
  expandedRowIds?: Array<string | number>;
  /** Fires with the next full array of expanded row keys whenever a row is expanded or collapsed.
   *  Shared by `renderRowDetail` (#350) and the row-tree (#359). */
  onExpandedRowsChange?: (ids: Array<string | number>) => void;
  /** #359 (server-mode lazy row-tree): draw the same leading chevron on a parent DATA row (independent of
   *  `renderRowDetail`). Expanding reveals CHILD data rows in the SAME columns rather than a detail panel.
   *  In **server mode** the grid does not fetch children — the expanded key set is folded into the
   *  `onServerChange` query (`expanded`), so the host returns the parent + its children inline (and sets
   *  `rowCount` to the flattened visible count; a collapsed parent counts as one row). Uses the shared
   *  `expandedRowIds`/`onExpandedRowsChange`. Tree rows need stable unique keys (via `rowKey`/`id`). Carries
   *  the #350 limits: not yet supported with `virtualized`, pivot, or `rowGrouping`, and no chevron on a
   *  pinned (sticky) row. */
  getRowCanExpand?: (row: T) => boolean;
  /** #359: 0-based nesting depth, used only for the tree indent on the first data cell (0 = top-level parent).
   *  In server mode supply it from the host-flattened rows; in client mode it's derived from the `getSubRows`
   *  splice when omitted. @default 0 */
  getRowDepth?: (row: T) => number;
  /** #359 (client mode): children for an expanded parent, spliced in as first-class rows (same columns)
   *  immediately after it. Ignored in `serverMode` (the host returns children inline). Children are rendered
   *  after pagination, so they don't consume the parent's page budget and aren't independently sorted/filtered. */
  getSubRows?: (row: T) => T[];
}

/** String-column filter operators (Datatable server mode). */
export type DatatableStringOp = "contains" | "equals" | "startsWith" | "endsWith" | "isEmpty" | "isNotEmpty" | "isAnyOf";
/** Number-column filter operators. #603: `isEmpty`/`isNotEmpty` are offered here too — blankness is
 *  a question about the cell, not about the type, and before 1.60 declaring `filterType: "number"`
 *  silently removed the only way to ask it.
 *
 *  **Server note.** Both carry `value: ""`. A numeric filter path that parses `value` *before* it
 *  dispatches on `op` will fail that parse, and a forgiving one then drops the predicate and returns
 *  every row — a filter that reads as "nothing is missing". Dispatch on `op` first. */
export type DatatableNumberOp = "=" | "!=" | ">" | ">=" | "<" | "<=" | "isAnyOf" | "isEmpty" | "isNotEmpty";
/** #602: date-column filter operators. The ordered five are the SAME wire values the number type
 *  uses, relabelled — `>` reads "after", `<` "before", `=` "on", `>=` "on or after", `<=` "on or
 *  before" — so a server already dispatching on them needs no new arm, and a host that was
 *  hand-building `op: ">="` clauses to work around the missing date type keeps working.
 *
 *  The value is a `YYYY-MM-DD` string and the comparison is by calendar day. */
export type DatatableDateOp = ">" | "<" | "=" | ">=" | "<=" | "isEmpty" | "isNotEmpty";
/** Any Datatable filter operator. */
export type DatatableFilterOp = DatatableStringOp | DatatableNumberOp | DatatableDateOp;
/** #593: the connective joining a clause to the PREVIOUS one, ignored on the first clause. Omitted,
 *  the clause takes the grid's `filterLogic`, so an existing grid, saved layout or `onServerChange`
 *  payload is unchanged. Clauses are evaluated left to right with **AND binding tighter than OR** —
 *  the ordinary precedence of every language and every spreadsheet — so
 *  `name~A · and type=C · or name~B · and type=C` means `(A and C) or (B and C)`. That shape is the
 *  reason the field exists: a single grid-wide connective can only express `A and B and C` or
 *  `A or B or C`, and "a name containing A or B, all of type C" is neither. #598 adds brackets on
 *  top of this, for the shapes precedence alone cannot reach - see `DatatableFilterGroup`.
 *  #596: because the connective describes the join to the clause *before* it, dropping a clause also
 *  drops the connective that opened its branch — so wherever the grid drops one (a `filterable: false`
 *  column, per #523) the next clause inherits it, unless that clause already opened a branch of its own
 *  with an `or`. Without that, `A or (B and C)` would collapse to `A and C` when B is dropped: a
 *  different and narrower question, with nothing on screen to explain the missing rows.
 *
 *  #598: on a **group**, the same field joins that whole bracket to its previous sibling. Inside a
 *  group there is no per-child connective — the group's `conjunction` joins all of its children. */
export type DatatableFilterConnective = { logic?: "and" | "or" };
/**
 * #600: exclude rather than include. `negate` sits on the NODE, not on the connective — **Except**
 * is the UI label for `and` + negated, and `Or not` falls out of the same field for free.
 *
 * Modelling it as a third `logic` value would work for a flat list and stop composing the moment a
 * GROUP needs negating, which is where most of the value is: excluding a whole bracketed set in one
 * gesture is what brackets are for.
 *
 * **Server note — the trap.** `NOT (name ILIKE '%alpha%')` is `NULL` when `name` is `NULL`, and
 * `NULL` is not true, so the row is dropped. The same goes for `NOT IN`. A user writing "except name
 * contains alpha" means to *keep* rows with no name — they plainly do not contain alpha — so the
 * negated predicate wants to be `(expr IS NULL OR NOT (<predicate>))`, not a bare `NOT`. The symptom
 * (rows quietly missing from an exclusion) is hard to attribute, and every host gets it wrong
 * independently. twico's own engines follow that rule, with one exception: an `isAnyOf` list that
 * explicitly names the empty value excludes blanks, because that is what the user asked for.
 */
export type DatatableFilterNegation = { negate?: boolean };
/** A single active filter clause — the value shape is discriminated by `op`. This is what the
 *  **wire** carries: `onServerChange`'s `query.filters` is always a flat array of these, groups
 *  distributed away (see `DatatableFilterGroup`). */
export type DatatableFilter = (
  | { field: string; op: "isAnyOf"; value: string[] }
  | { field: string; op: "isEmpty" | "isNotEmpty"; value?: undefined }
  | { field: string; op: Exclude<DatatableFilterOp, "isAnyOf" | "isEmpty" | "isNotEmpty">; value: string }
) & DatatableFilterConnective & DatatableFilterNegation;
/**
 * #598: a bracketed set of conditions joined by one connective, which then joins *its* siblings as
 * a unit. This is what makes `(A or B) and C` writable.
 *
 * Before groups the only route was **distributing** it to `(A and C) or (B and C)`. That works, and
 * it is what the flat list silently requires, but as *the* answer it is weak: the shared clause is
 * duplicated into every branch, so editing the condition means editing it in N places; it scales as
 * the product of the branches; it is **not reversible**, since nothing records that the user meant
 * one group, so the panel can never show the structure back; and nobody derives it unprompted —
 * expecting users to hand-convert to disjunctive normal form is not a UI.
 *
 * A group names how **all** its direct children join (`conjunction`), so inside a bracket there is
 * no precedence left to get wrong. Recursive, so nesting is not capped by the type.
 *
 * **The wire stays flat.** `onServerChange` / `query.filters` is **always** the distributed form —
 * exactly what every server already understands. Making the wire a tree would mean a host that had
 * not adopted it failed silently in the *dangerous* direction: a group arriving where a clause is
 * expected unmarshals to an empty field, the predicate drops, the branch becomes always-true, and
 * the server returns MORE rows than asked for, with no error anywhere. Negation is pushed to the
 * leaves first (De Morgan), so the flat wire only ever carries `negate` on a clause, never on a
 * group. Distribution happens inside twico, at serialization — a host that never adopts anything
 * gets correct results the day one of its users makes a group.
 */
export interface DatatableFilterGroup extends DatatableFilterConnective, DatatableFilterNegation {
  /** How **all** of this group's direct children join. @default "and" */
  conjunction: "and" | "or";
  /** The bracketed conditions. A group with none is ignored entirely rather than treated as true —
   *  a true branch OR-ed into the condition would widen it to every row. */
  children: DatatableFilterNode[];
}
/** A node in the condition tree: a clause, or a bracketed group of nodes. */
export type DatatableFilterNode = DatatableFilter | DatatableFilterGroup;

/** Query state reported by a server-mode Datatable. */
export interface DatatableQuery {
  /** Zero-based page index. */
  page: number;
  /** Current rows per page — **`0` when pagination is off** (`pageSize={0}`). Treat `0` as *no
   *  limit*, not as *fetch nothing*: a literal `LIMIT :pageSize` would return an empty page.
   *  Before #620 this reported the coerced `10` while the grid rendered unpaginated, so a
   *  server-mode grid asked for ten rows and then printed the full `rowCount` beside them.
   *  Matches `CardGridQuery.pageSize`. */
  pageSize: number;
  /** Active sort, or null. */
  sort: { field: string; dir: "asc" | "desc" } | null;
  /**
   * Active column filters. String columns emit contains/equals/startsWith/endsWith/isAnyOf/isEmpty/isNotEmpty;
   * number columns emit =, !=, >, >=, <, <=; date columns (#602) emit the same ordered operators with a
   * `YYYY-MM-DD` value. `value` is a `string[]` for `isAnyOf` and omitted for `isEmpty`/`isNotEmpty`.
   *
   * **Always FLAT**, even when the user has built groups: #598's brackets are distributed to
   * disjunctive normal form before they reach here, so this stays the OR-of-AND-runs a server
   * already handles, and `negate` only ever appears on a clause. A host needs no migration and no
   * version negotiation — the structure the user drew lives in `DatatableState.filters` instead.
   *
   * A clause the user has not finished (a column and an operator, but no value yet) is omitted
   * rather than sent, so the client and a host's own engine cannot disagree about a row that is not
   * a condition yet.
   */
  filters: DatatableFilter[];
  /** #303: the DEFAULT connective for `filters` — `"and"` (all must match, default) or `"or"` (any).
   *  Omitted is treated as `"and"` for back-compat. #593: a clause may carry its own `logic`, so build
   *  the WHERE by OR-ing consecutive AND-runs rather than applying one operator to everything — a
   *  server that ignores the per-clause field silently returns the AND-only result instead of
   *  erroring, which is the failure mode most likely to ship unnoticed. */
  filterLogic?: "and" | "or";
  /** Quick-search text. */
  quickFilter: string;
  /** `field`s of the columns currently shown (in column order) — the built-in Columns menu
   *  is the source of truth. Use it to fetch/project only the visible columns server-side.
   *  Always populated by the grid in `onServerChange`; optional so a hand-built query passed
   *  to `runDatatableQuery` (which ignores it) need not supply it.
   *
   *  **Don't project purely by this list if any column has a per-row `editable` predicate (#436).** Such a
   *  predicate runs client-side against the row object you sent, and usually reads a *different* field from the
   *  one it gates. Drop that source field from the payload and it reads `undefined`, which typically evaluates
   *  truthy — so the rule silently stops holding and the column becomes editable on every row. Always include the
   *  fields your predicates read, whatever the user has hidden. (Hiding the gated column too does not help: a
   *  hidden column is still offered by the batch editor and still written.) */
  visibleColumns?: string[];
  /** `field`s of the columns currently hidden via the Columns menu. Always populated in
   *  `onServerChange`; optional for the same reason as `visibleColumns`. */
  hiddenColumns?: string[];
  /** #359 (server-mode lazy row-tree): keys of the currently-expanded parent rows. Always populated in
   *  `onServerChange` when `getRowCanExpand` is used — the host fetches those parents' children and returns
   *  them inline (a collapsed parent is one row). Optional on a hand-built query. */
  expanded?: Array<string | number>;
}

/**
 * The complete, serializable view state of a `Datatable` (#259) — everything the user can adjust
 * from the toolbar and column headers. Persisted by `stateKey`, seeded by `initialState`, and
 * reported by `onStateChange`. Every field is optional in `initialState`/a stored snapshot: unknown
 * columns are dropped and missing keys fall back to the table's defaults, so a snapshot survives a
 * schema change. `columnVisibility` lists only hidden columns (`{ field: false }`; absent = visible);
 * `columnPinning` lists only pinned columns (`{ field: "left" | "right" }`).
 */
export interface DatatableState {
  /** Active per-column filters, **as a tree** (without the internal row id).
   *
   *  #598: this is the one place the structure the user drew survives — a group records that they
   *  meant one bracket, which a distributed condition cannot. A plain flat array is still valid, so
   *  existing saved layouts need no migration, and a host that only persists this value needs no
   *  change at all. The flat, distributed form is what `DatatableQuery.filters` carries. */
  filters: DatatableFilterNode[];
  /** #303: filter connective for the whole set — `"and"` (default) or `"or"`. Absent = `"and"`. */
  filterLogic?: "and" | "or";
  /** Active sort, or null. */
  sort: { field: string; dir: "asc" | "desc" } | null;
  /** Quick-search text. */
  quickFilter: string;
  /** Zero-based current page. */
  page: number;
  /** Rows per page — `0` when pagination is off, mirroring `DatatableQuery.pageSize` (#620).
   *  Restoring a snapshot that carries `0` leaves the live `pageSize` prop in charge of whether
   *  the grid paginates, and seeds the internal rows-per-page with the `10` default. */
  pageSize: number;
  /** Column `field`s in their current left-to-right order. */
  columnOrder: string[];
  /** User-resized column widths in px, keyed by `field`. */
  columnWidths: Record<string, number>;
  /** Hidden columns, keyed by `field` (`false` = hidden; a visible column is simply absent). */
  columnVisibility: Record<string, boolean>;
  /** Pinned columns, keyed by `field`. */
  columnPinning: Record<string, "left" | "right">;
  /** Row-density preset. */
  density: "compact" | "standard" | "comfortable";
  /** #292: user-resized Filters popover size (px). Absent until the user drags the panel grip. */
  filterPanelSize?: { w?: number; h?: number };
  /** #292: user-resized Filters field widths (px, panel-global — not per data column). Absent until dragged.
   *  `logic` is the #330 And/Or connector field. */
  filterFieldWidths?: { col?: number; op?: number; val?: number; logic?: number };
  /** #304: user-resized sizes of the other toolbar popovers (Columns/Aggregation/Pivot/Batch-edit),
   *  keyed by popover id → `{ w, h }` in px. Absent until a popover is dragged with `resizablePopovers`. */
  popoverSizes?: Record<string, { w?: number; h?: number }>;
  /** #339: runtime user-defined combined columns (from `columnCombining`), keyed by target field →
   *  `{ fields:[target, ...sources], layout, separator, labels }`. Absent until the user combines columns. */
  columnCombine?: Record<string, { fields: string[]; layout?: "inline" | "stack"; separator?: string; labels?: boolean }>;
  /** #341: user-resized width (px) of the batch-editor's column-name field. Absent until the user drags it. */
  batchNameWidth?: number;
  /** #393: active grouping fields (from the column ⋮ "Group by" items). Absent when nothing is grouped. */
  grouping?: string[];
  /** #393: collapsed group keys (internal group-path strings). Absent when every group is expanded. */
  collapsedGroups?: string[];
  /** #542: user-dragged row height in px, applied to **every** row (`rowResize`). Absent until the
   *  user drags a row's bottom edge. One bounded number, so it always round-trips — this is the key
   *  that made row height the last user resize to survive a reload. Distinct from the `rowHeight`
   *  *prop*, which is only the virtualizer's estimate for unmeasured rows; the relationship is the
   *  same as between the `density` prop and `density` here. */
  rowHeight?: number;
  /** #542: user-dragged per-row heights in px, keyed by `rowKey` (`rowResize="row"`). Present only
   *  with `persistRowHeights`, because unlike `columnWidths` this map is unbounded — a row key is a
   *  record id, so it grows one entry per row anyone has ever dragged. */
  rowHeights?: Record<string, number>;
  /** #559: user-dragged height of the scroll area in px (`heightResize`). Absent until the user
   *  drags the grip. One bounded number, so it round-trips with no opt-in — the argument
   *  `rowHeight` makes for preferring that over an unbounded map applies here too, only more
   *  simply: there is exactly one. Clamped to `[160, 10000]` on restore and then to `heightMax` on
   *  render, so a snapshot written on a large monitor does not render off the bottom of a laptop —
   *  the stored number is left alone, so it un-clamps again on the large screen.
   *
   *  **Applied only when `heightResize` is on** (#564). A grid with the prop off used to adopt a
   *  stored height anyway, so turning the feature off did not turn it off: a stale preference
   *  silently overrode the developer's `height` with no grip left to change it. The value is still
   *  kept and still round-trips, so switching the prop back on restores it. `rowHeights` already had
   *  this shape of gate via `persistRowHeights`; this was the field without one.
   *
   *  An explicit `null` **clears** it, back to the `height` prop — the only value that means "the
   *  prop decides" (#563). The same holds for `rowHeight` and the density preset. Any other
   *  non-numeric value is ignored rather than read as a reset, so a corrupt preference cannot wipe a
   *  deliberate height. */
  height?: number;
}

export interface DatatableColumn<T = any> {
  /** Row object key (also the default sort/filter/search/group/export key). **Must be unique within
   *  `columns`** — it is the column's identity for width, visibility, order, pinning and persisted `stateKey`
   *  state (a duplicate `field` makes two columns share that state and logs a dev warning). To show one row
   *  key in two columns, give the second its own `field` and read the value with `valueGetter`. */
  field: string;
  /** Derive the column's value from the whole row (nested/computed) — drives sort, filter,
   *  quick-search, grouping, aggregation, the default cell render, and export. Falls back to
   *  `row[field]` when omitted. Inline edits still write to the raw `field`. */
  valueGetter?: (row: T) => unknown;
  /** #338: merge several other columns' values into this one column — a convenience layer over
   *  `valueGetter`. Give the source `fields` (or the shorthand `combine: ["a", "b"]`); Twico auto-derives
   *  the combined value — so sort, filter, quick-search, grouping, aggregation, and export all operate on
   *  it — and the cell render. `layout: "inline"` (default) joins the values with `separator` (default
   *  `" · "`) on one line; `"stack"` puts each on its own line and auto-wraps the row. `labels` prefixes
   *  each value with its source column's header. Note the split: the derived **value** used for
   *  sort/filter/quick-search/grouping/aggregation/export is the raw source values joined by `separator`
   *  (label-prefixed when `labels`), while the **cell render** additionally applies each source column's
   *  `valueFormatter`. The combined value is synthetic, so the column is display-only (never inline-editable).
   *  Supplying your own `valueGetter` and/or `renderCell` overrides the derived one(s) independently —
   *  override `valueGetter` alone and the cell shows that value (not the source-join). **This precedence is
   *  for a *declarative* `combine` only.** A *runtime* combine the user builds via `columnCombining` (the ⋮ →
   *  "Combine columns…" editor) is an explicit action, so it applies the source-join value + render even when
   *  the target column has its own `valueGetter`/`renderCell` — a synthetic getter-backed column can still be
   *  a combine target (#369). Uncombining restores the column's own value/render. */
  combine?: string[] | { fields: string[]; layout?: "inline" | "stack"; separator?: string; labels?: boolean };
  /** Header label. @default field ("Actions" for actions columns) */
  headerName?: string;
  /** #367: fully custom column-header renderer — the header analogue of `renderCell`, mirroring MUI
   *  DataGrid's `renderHeader`. Receives the resolved column and returns the node rendered inside the
   *  header cell (e.g. a label + a trailing (i) `Tooltip`) in place of `headerName`. `headerName` stays
   *  the plain-text label used for quick-search, the Columns menu, CSV/Excel export, aggregation, and the
   *  a11y sort/resize labels, so a custom header never breaks those string consumers — keep it set to that
   *  label. (A non-string `headerName` also no longer throws in the Columns menu.) */
  renderHeader?: (args: { column: DatatableColumn<T> }) => React.ReactNode;
  /** Data type. "actions" renders per-row action buttons via getActions. @default "string" */
  type?: "string" | "number" | "actions";
  /** Filter operators + value comparison for this column, **decoupled from the edit `type`** (#270).
   *  A `"number"` column edits by coercing its commit with `Number()`, which would wipe a custom value
   *  (e.g. a value+unit measurement edited via `renderEditCell`) — so such a column must edit as
   *  `type: "string"`, yet may still want **numeric** filter operators (`=` `≠` `>` `≥` `<` `≤`).
   *  Set `filterType: "number"` to offer them (provide a `valueGetter` returning the numeric value so
   *  the comparison is numeric). Falls back to `type`. Sorting uses `sortType` (#604). @default type
   *
   *  #602: `"date"` offers the ordered date operators — **after · before · on · on or after · on or
   *  before · is empty · is not empty** — and renders a `DatePicker` for the value. Before 1.60 a
   *  date column was a string column, so `"after 1 March"` was unexpressible in any Datatable.
   *
   *  The value travels as a plain `YYYY-MM-DD` string (JSON-safe, persisted under `stateKey`), built
   *  from local parts so it means the same day for every reader. Comparison is by **calendar day**,
   *  using the lenient parser documented on `sortType` — ISO, `MM/DD/YYYY` and `M/D/YYYY` can all
   *  appear in one column. An empty or unparseable **cell** fails an ordered comparison (a row with
   *  no date is not after 1 March); `is empty` is how you ask for blanks. An unparseable **filter
   *  value** — the state a half-filled row is in — narrows nothing.
   *
   *  Set `sortType: "date"` alongside it to order the column chronologically too; the two share one
   *  day key, so filter and sort always agree. There is deliberately no `between` operator: `on or
   *  after` AND `on or before` is two rows and needs no new wire shape (see `DatatableFilter`). */
  filterType?: "string" | "number" | "date";
  /** Column width: a px number, or `"auto"` to size to the header's intrinsic width (chrome + label) so a short column fits without truncating or wasting the 160px default. @default 160 (120 for actions) */
  width?: number | "auto";
  /** Lower bound (px) for the resolved width, incl. `"auto"` and user resizes. */
  minWidth?: number;
  /** Upper bound (px) for the resolved width; `minWidth` wins if they conflict. */
  maxWidth?: number;
  /** Horizontal alignment of the column's body cells and footer (and the actions column's button
   *  justification), emitted as `data-align` like the `Table` component. Use `"center"` for status icons,
   *  toggles or short counts. @default "right" for number/actions columns, else "left" */
  align?: "left" | "center" | "right";
  /** Header-cell alignment, when it should differ from the body `align`. @default the column's `align` */
  headerAlign?: "left" | "center" | "right";
  /**
   * Vertical alignment of this column's body cells, as `data-valign`. The transpose of `align`:
   * `align` decides where content sits across the column's width, this decides where it sits down
   * the row's height. Only visible once rows vary in height - a `wrapText` column, a multi-line
   * `renderCell`, or a drag-resized row.
   *
   * **Wins over the row and table values.** A per-column setting is a statement about this column's
   * content type - an actions column or a status badge that should stay centred however tall the
   * row gets - so it survives a row-level or table-wide sweep. To move a whole row including this
   * column, leave the column's value unset.
   *
   * @default `"top"` for `wrapText` columns, otherwise the table's `verticalAlign`
   */
  verticalAlign?: "top" | "middle" | "bottom";
  /** Allow sorting this column. @default true */
  sortable?: boolean;
  /**
   * #604: how this column's values are ORDERED, decoupled from the edit `type` exactly as
   * `filterType` decouples the filter operators.
   *
   * Without it a column has only two behaviours — numeric subtraction when `type` is `"number"`,
   * `String#localeCompare` otherwise — so a date held as text sorts by month, then day, then year,
   * and a number held as text sorts `10, 100, 9`. Both look right: monotonic, stable, sort arrow
   * showing. `type: "number"` is not the fix, because it also coerces on commit (`Number()`), which
   * a column deliberately holding the source bytes (`"2.00"`, `"1,000"`) cannot accept — and on a
   * date column it coerces to `NaN`.
   *
   * `"date"` parses leniently: ISO `YYYY-MM-DD`, `MM/DD/YYYY` and unpadded `M/D/YYYY` can all appear
   * in one column (they do, when different writers fill it) and all order correctly. It compares by
   * calendar DAY, reading a string's literal parts — so `02/30` sits between `02/28` and `03/01`
   * rather than rolling over to 2 March as `new Date` would — and reading a `Date` or epoch number
   * in the viewer's zone. The `date` filter operators (#602) use the same key, so a grid's filter
   * and its sort always agree about which day a value is on. A value it cannot parse sorts LAST in
   * both directions, alongside `null`.
   *
   * Falls back to `type`. Deliberately NOT to `filterType`: #270's `filterType: "number"` is for
   * columns whose text is not a number (`"10 mm"`), where numeric sort would be worse than lexical.
   *
   * @default type
   */
  sortType?: "string" | "number" | "date";
  /**
   * #604: order this column with your own comparator, for anything a built-in type will never
   * cover — a version string, a priority enum with a meaningful order, a locale-specific collation.
   * Wins over `sortType`.
   *
   * **Ascending-normalised**: return `< 0` when `a` comes first. The grid applies direction itself,
   * so never read it here. Applied identically by the grid's own sort, `runDatatableQuery`, and
   * `<Table>`.
   *
   * `null`/`undefined` values never reach it — they are ordered first, and sort LAST in both
   * directions (see `sortType`).
   */
  sortComparator?: (a: any, b: any, rowA: T, rowB: T) => number;
  /** Allow filtering this column. @default true */
  filterable?: boolean;
  /** Allow hiding this column. @default true */
  hideable?: boolean;
  /** Allow pinning this column. @default true */
  pinnable?: boolean;
  /** Allow grouping rows by this column. Setting it **explicitly** to `false` denies the capability:
   *  the ⋮ menu drops its "Group by" item, and #592 makes `rowGrouping` and a restored `stateKey`
   *  snapshot drop the field too, rather than grouping by a column the host has locked down — which
   *  also silently disabled `virtualized`, since grouping and windowing are mutually exclusive, with
   *  no chip and no menu item left to clear it.
   *  The **default** is a different thing and is not a denial: it is `false` for every number column
   *  (and for actions), which only withholds the menu item, so an explicit `rowGrouping={["year"]}` on
   *  a numeric column still groups. #589 declined to filter on the merged value for exactly that
   *  reason; #592 reads the raw `columns`/`defaultColumn` so the two cases stay distinguishable.
   *  @default true for non-number, non-actions columns */
  groupable?: boolean;
  /** Pin this column on first render. */
  pinned?: "left" | "right";
  /** Allow drag-to-resize of this column. @default true */
  resizable?: boolean;
  /** Allow drag / menu / keyboard reorder of this column (independent of the table-wide `disableColumnReorder`). @default true */
  reorderable?: boolean;
  /** Offer the "Wrap text" / "Unwrap text" item in the ⋮ menu. Set `false` for a fixed single-token column (e.g. an ordinal) whose menu should show only Sort + Hide. @default true */
  wrappable?: boolean;
  /** Summary-footer aggregation: a preset, or a function over the column's values. */
  aggregation?: "sum" | "avg" | "min" | "max" | "count" | ((values: any[], rows: T[]) => React.ReactNode);
  /** Format an aggregation result for the footer (falls back to valueFormatter). */
  aggregationFormatter?: (value: any) => React.ReactNode;
  /** Map a row to its exported CSV value (defaults to the raw field value). */
  exportValue?: (value: any, row: T) => string | number;
  /** Make this column's cells editable (double-click to edit). Overrides the grid `editMode`. #424: pass a
   *  predicate `(row, { field }) => boolean` to make it editable only on the rows that satisfy it (like
   *  `cellStyle`/`cellClassName`). A `false` result behaves exactly like `editable: false` for that cell — no
   *  editor on double-click/Enter/F2, and the cell is skipped by paste, cut and the batch editor.
   *
   *  **With server-side column projection (#436):** the predicate runs against the row object the grid holds, so
   *  every field it *reads* must survive projection. A predicate typically gates one column from another
   *  (`{ field: "B", editable: (row) => !isLocked(row.A) }`); if you project by `visibleColumns` and `A` is not
   *  sent, `row.A` is `undefined` and the predicate usually evaluates truthy — i.e. **editable on every row**.
   *  Keep the fields a predicate reads in the payload unconditionally, regardless of visibility.
   *
   *  Note hiding the gated column does **not** protect it: a hidden column is still offered by the batch editor
   *  (its list comes from all `columns`, not the visible ones) and is still written. That is deliberate — batch
   *  -setting a column you keep off-screen is a supported use — so the projection is the thing to get right. */
  editable?: boolean | ((row: T, ctx: { field: string }) => boolean);
  /** Editor type. "select" (or any column with `valueOptions`) renders a dropdown; else a text/number input by column type. */
  editType?: "text" | "number" | "select";
  /** Full escape hatch for the inline cell editor — render your own control (a searchable / creatable /
   *  async `Combobox`, a `MasterCombobox`, …) for a value backed by a large, extensible vocabulary.
   *  Providing it makes the column editable (unless `editable: false`) and takes precedence over the
   *  built-in select/text editor. Call `commit(nextValue)` to save (fires `onRowUpdate`/`onRowsChange`)
   *  or `cancel()` to discard. Twico overlay dropdowns (portaled as `.twc-pop`) are exempt from the
   *  cell's outside-click auto-cancel, so a Combobox popover works inside the cell. **Escape cancels**
   *  the edit automatically — but #412: the wrapper IGNORES an Escape a nested control already handled
   *  (`defaultPrevented`), so a twico Select/Combobox/MultiSelect closing its list inside the editor doesn't
   *  cancel the whole edit (a second Escape does). A custom control can still `stopPropagation` to keep Escape.
   *  #390: call `setDraft(next)` as the user types to STAGE a value — click-away then commits the staged
   *  draft spreadsheet-style (like the built-in editor) instead of discarding it; an editor that never stages
   *  keeps the cancel-on-click-away behaviour. #413: pass `{ patch: true }` to stage a multi-key PATCH for
   *  click-away (same no-op rule as `commitPatch`); #423: pass `{ silent: true }` to stage WITHOUT re-rendering
   *  the grid (for an editor that renders from its own draft state — avoids per-keystroke lag on large pages).
   *  Call `commitPatch(patch)` to write several stored keys at once
   *  (a quantity + its unit shown as one column) — it writes `{ ...row, ...patch }` and no-ops only when every
   *  patched key is unchanged. */
  renderEditCell?: (args: { value: any; row: T; field: string; commit: (nextValue: any) => void; cancel: () => void; setDraft: (next: any, opts?: { patch?: boolean; silent?: boolean }) => void; commitPatch: (patch: Partial<T>) => void }) => React.ReactNode;
  /** Custom control for this column's clause in the **batch** editor (#247) — the counterpart of
   *  `renderEditCell` for the "Edit N selected rows" popover. Use it when the value is backed by a large,
   *  async, creatable vocabulary that `valueOptions` (a static array) can't express; without it such a
   *  column degrades to a plain text input in batch even though it has a rich inline editor.
   *  Takes precedence over `valueOptions`. It is a **separate** hook from `renderEditCell` because a batch
   *  clause has no single `row` and no `cancel`, and its `commit(nextValue)` only **stages** the draft —
   *  nothing is written until the user hits **Apply** (which then fires `onBatchUpdate`). */
  renderBatchEditCell?: (args: { value: any; field: string; commit: (nextValue: any) => void }) => React.ReactNode;
  /** Hide the column header ⋮ menu. @default false */
  disableColumnMenu?: boolean;
  /** Start with this column's cell text wrapped onto multiple lines (the row grows down) instead of
   *  clipped to one line. Users can also toggle it live from the column ⋮ menu ("Wrap text"). @default false */
  wrapText?: boolean;
  /** Distinct values for the "is any of" multi-value filter (recommended in server mode). */
  valueOptions?: Array<string | { value: string; label: string }>;
  /** Async loader for the "is any of" filter's options — searchable/lazy server-backed values (for a
   *  large reference/master list). Called with the type-ahead query (debounced; `""` primes the list)
   *  and takes precedence over `valueOptions` for the filter picker, which then loads server-side
   *  (no local filtering) with a loading state. */
  loadValueOptions?: (query: string) => Promise<Array<string | { value: string; label: string }>>;
  /** Format the raw value to a string/number for display. */
  valueFormatter?: (value: any, row: T) => React.ReactNode;
  /** #318: opaque copy/paste compatibility token for the cell clipboard (`enableClipboard`). On an in-app
   *  paste, a source cell is written to a target only when the two columns' `copyType` match — so e.g. a
   *  "part-name" value never lands in a "measurement" column. Falls back to a number-vs-text bucket derived
   *  from `type` when omitted. Examples: "text", "number", "part-name", "master:suppliers". */
  copyType?: string;
  /** Fully custom cell renderer (badges, avatars, etc.). */
  renderCell?: (value: any, row: T) => React.ReactNode;
  /** #345: per-cell class hook — return a class name applied to the whole cell (`.twc-dt__td`, pinned cells
   *  included), not just its content. Use for value/row-based tinting (e.g. a "changed" cell) via your own
   *  stylesheet, without coupling to the internal class name. Because it participates in the CSS cascade, a
   *  `cellClassName` tint co-exists with the built-in hover/selection/diff backgrounds (a plain class may even
   *  lose to them by specificity — use a more specific selector, or `cellStyle`, to always win). Prefer this
   *  over `cellStyle` when those state cues must stay visible on a tinted cell. Called `(value, row)` to match
   *  `renderCell`/`valueFormatter`. */
  cellClassName?: (value: any, row: T) => string | undefined;
  /** #345: per-cell inline-style hook — return a style object applied to the whole cell (`.twc-dt__td`,
   *  pinned cells included). The simplest way to tint an entire cell from the value/row with no stylesheet.
   *  Pin positioning **and** stickiness are always preserved (don't set `position`/`inset-*`). Two caveats,
   *  because an inline style wins over every built-in background: (1) on a **pinned** column the background
   *  must be **opaque** — a translucent value lets the cells scrolling underneath the sticky cell bleed
   *  through; composite over the surface, e.g. `color-mix(in srgb, var(--color-danger) 14%, var(--color-surface))`
   *  rather than `…, transparent`. (2) it also overrides the hover / range-selection / edit-mode / diff
   *  backgrounds on that cell — use `cellClassName` instead if those cues must remain visible. Called
   *  `(value, row)` to match `renderCell`/`valueFormatter`. */
  cellStyle?: (value: any, row: T) => React.CSSProperties | undefined;
  /** Diff-mode (#239) per-column equality override — return true when the two values are equal.
   *  Precedence: column.compare → diff.compare → valueGetter/=== → JSON compare. */
  compare?: (a: any, b: any) => boolean;
  /** For type:"actions" — returns the row's action items. */
  getActions?: (row: T) => DatatableRowAction<T>[];
}

/** A per-row action in an actions column. */
export interface DatatableRowAction<T = any> {
  /** Icon node (rendered as an icon button, or leading icon in the overflow menu). */
  icon?: React.ReactNode;
  /** Accessible label / tooltip / menu text. */
  label: string;
  /** Click handler, receives the row and the click event. Still runs for a plain left-click when `href` is set
   *  (so client-side routing keeps working); #419: call `e.preventDefault()` there to suppress the native
   *  navigation before you route (otherwise the browser also follows `href` → a full page load). Modifier and
   *  middle clicks fall through to the browser. */
  onClick?: (row: T, e: React.MouseEvent) => void;
  /** #399: render this action as a link (`<a>`) — middle-click, open-in-new-tab and copy-address all work.
   *  The URL is scheme-sanitised (`javascript:`/`data:`/`vbscript:` are dropped). A `disabled` action never
   *  emits an href. */
  href?: string;
  /** Anchor `target` for the `href` link (e.g. `"_blank"`). */
  target?: string;
  /** Anchor `rel` for the `href` link (pair `rel="noopener noreferrer"` with `target="_blank"`). */
  rel?: string;
  /** Place in the ⋮ overflow menu instead of inline. @default false */
  showInMenu?: boolean;
  /** Render in danger color. */
  danger?: boolean;
  disabled?: boolean;
  /** #399: shown when `disabled` — as the tooltip for an inline action and as an inline hint in the ⋮ menu.
   *  #419: when set, the inline action renders `aria-disabled` (not native `disabled`) so it stays focusable and
   *  the reason is reachable by hover AND keyboard; click and Enter/Space stay blocked. The menu hint is always
   *  reachable. */
  disabledReason?: React.ReactNode;
}

/** Extra context handed to a batch action's `onClick`. */
/**
 * #583: what a reorder actually was, passed as `onRowOrderChange`'s second argument.
 *
 * The key array alone is lossy for nested data. Dropping a row **onto** a leaf and dropping it
 * **between** that leaf and the next produce a byte-identical array, while the two outcomes the user
 * wanted sit at opposite ends of that gap's legal depth range. An adjacent swap is similarly both
 * "the upper moved down" and "the lower moved up" — one outcome for a flat list, two different trees
 * for a nested one. Hosts were recovering `moved` by reading the DOM (`onDragStartCapture`, or the
 * `data-row-grabbed` attribute for the keyboard path) for want of this argument.
 *
 * Additive: the parameter is optional, so existing one-argument handlers are unaffected.
 */
export interface RowOrderContext {
  /** The key of the row the user actually moved. Resolves the adjacent-swap ambiguity on its own. */
  moved: string | number;
  /** The key of the row it was dropped on or beside, or `null` if there was no target row. */
  over: string | number | null;
  /** Whether it landed after `over` in the flat array. `true` for an `"into"` drop, whose flat slot is the first-child one. */
  after: boolean;
  /**
   * Which band of `over` the gesture ended in. `"into"` only ever appears when `rowDropInto` is set;
   * without it the zone is the original midpoint test and this is `"before"` or `"after"`.
   *
   * The component does not know what nesting means for your data — it reports where the pointer (or
   * the keyboard target) was, and the host re-parents.
   */
  position: "before" | "into" | "after";
}
export interface DatatableBatchActionContext {
  /** The selection-toolbar button that was clicked. Anchor a popover/panel to it — the same thing the
   *  built-in batch editor does with its own button. */
  anchorEl: HTMLElement;
}

/** A batch action shown in the selection toolbar. */
export interface DatatableBatchAction<T = any> {
  /** Button label. */
  label: string;
  /** Leading icon node. */
  icon?: React.ReactNode;
  /** Handler: (selectedKeys, selectedRows, clearSelection, ctx).
   *  `ctx.anchorEl` is the toolbar button that was clicked, so a custom action can anchor a popover to it
   *  rather than being limited to a centered modal — matching the built-in batch editor and Filters panel. */
  onClick?: (
    keys: Array<string | number>,
    rows: T[],
    clearSelection: () => void,
    ctx: DatatableBatchActionContext,
  ) => void;
  /** Render in danger color. */
  danger?: boolean;
  /** #322: disable the action — a static boolean, or a predicate evaluated against the current selection so
   *  an action that only applies to a subset of the selected rows can grey out when it doesn't apply. */
  disabled?: boolean | ((keys: Array<string | number>, rows: T[]) => boolean);
  /** #322: hide the action entirely when the predicate returns true (e.g. `(_, rows) => rows.every(r => r.isGroup)`
   *  drops "Mark as new thread" when only group rows are selected). A static `true` always hides it. */
  hidden?: boolean | ((keys: Array<string | number>, rows: T[]) => boolean);
  /** #479: why the action is disabled, shown as the button's tooltip — the batch mirror of the row-action
   *  `disabledReason` (#399/#419). It may be a **predicate over the selection**, because that is where the
   *  answer usually lives: a batch is refused for selection-dependent reasons ("that selection is 5.1 GB; the
   *  limit is 4 GB", "at most 50 items per batch") that the label cannot carry and the user cannot infer from
   *  a greyed-out button.
   *
   *  When a reason is present the button renders `aria-disabled` rather than native `disabled`, so it stays in
   *  the tab order and the reason is reachable by hover AND keyboard; click and Enter/Space stay blocked. With
   *  no reason the tooltip would only repeat the label, so the button stays natively disabled and out of the
   *  tab order — the same rule as the row-action path. There is deliberately no `hiddenReason`: a hidden
   *  action explains nothing. */
  disabledReason?:
    | React.ReactNode
    | ((keys: Array<string | number>, rows: T[]) => React.ReactNode);
}

export function Datatable<T = any>(props: DatatableProps<T>): React.JSX.Element;

/**
 * Apply a `DatatableQuery` (the object a `serverMode` grid passes to
 * `onServerChange`) to a plain array of rows — quick search, per-column filters,
 * sort, and paging — with the same operator semantics the grid uses in client
 * mode. Use it to back a `serverMode` Datatable from any data source (or a fake
 * backend in tests) and get identical results. Pass `columns` so number columns
 * sort/compare numerically and quick-search scans the intended fields.
 *
 * @returns `rows` (the current page), `total` (filtered count, for `rowCount`),
 *  and `filtered` (the full filtered+sorted set before paging — handy for
 *  computing server-side aggregation totals).
 */
export function runDatatableQuery<T = any>(
  rows: T[],
  query: DatatableQuery,
  options?: { columns?: DatatableColumn<T>[]; searchFields?: string[] }
): { rows: T[]; total: number; filtered: T[] };
