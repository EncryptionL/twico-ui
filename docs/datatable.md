# Datatable — advanced features

Developer notes for the larger, opt-in capabilities of `components/data-display/Datatable.jsx`.
Everything here is **additive**: with the relevant prop off, the table renders exactly as before.

> **1.39 additions** (all additive; details + rationale in [qa-notes/Datatable.md](./qa-notes/Datatable.md)):
> - **Columns:** `align`/`headerAlign` now do `left`/`center`/`right` for cells + headers (#397); `defaultColumn`
>   sets table-level column defaults (#403); a duplicate `field` warns in dev (#404); `renderHeader` starts from
>   neutral type + non-sortable headers lose the pointer cursor (#400). Row actions gain `href`/`target`/`rel`
>   (link actions) + `disabledReason` (#399).
> - **Editing / clipboard:** `renderEditCell` gains `setDraft` (commit-on-click-away) + `commitPatch`
>   (multi-key writes) (#390); `onCellsCommit` batches a paste/cut into one call (#394); `onEditingChange` +
>   a `data-editing` root attribute report editor open/close (#396).
> - **Keyboard:** in-cell Menu/Select keys no longer leak to grid nav (#391); opt-in `cellNavigation="widget"`
>   (WAI-ARIA grid pattern) (#392).
> - **Grouping / scroll:** controlled `collapsedGroups` (+ `defaultCollapsedGroups`/`onCollapsedGroupsChange`,
>   persisted in `DatatableState`; `renderGroupLabel` also gets `{ collapsed, toggle }`); select-all skips
>   collapsed rows (#393); controlled `activeCell` + `scrollActiveCellIntoView` reveal any cell in-scroller (#395).
> - **Fix:** the column-menu "Filter" anchor is scoped to this table (#408, a #386 regression).

> **1.40 follow-ups** (refinements to the 1.39 work; details in [qa-notes/Datatable.md](./qa-notes/Datatable.md)):
> `editable` accepts a per-row predicate `(row, { field }) => boolean` (#424); `renderEditCell`'s `setDraft`
> gains `{ patch }` (stage a multi-key edit for click-away, #413) and `{ silent }` (stage without re-rendering
> the grid — per-keystroke perf, #423); the editor no longer cancels on an Escape a nested dropdown consumed
> (#412); row-action `onClick` receives `(row, e)` so a link can `preventDefault` the native load, and a disabled
> inline action is keyboard-reachable (#419). Keyboard: Enter/Space activate a focused in-cell control in every
> mode (#422), `cellNavigation="widget"` ArrowUp/Down walks past collapsed popup triggers (#410), and a
> controlled `activeCell` jump collapses the selection + moves focus (#421).

> **Card layouts:** [`CardGrid`](../components/data-display/CardGrid.jsx) (#204, see
> [qa-notes/CardGrid.md](./qa-notes/CardGrid.md)) is the **card analogue** of Datatable's `serverMode`.
> It reuses `runDatatableQuery` and emits the **same** query shape (`{ page, pageSize, sort, filters,
> quickFilter }`), so a page can toggle table ⇄ card views on one query model. Since #478 that parity
> extends to **selection**: `checkboxSelection`, `batchActions` and `onRowSelectionChange` are the same
> props with the same behaviour, so the two views share a selection model as well as a query model.
> Three things differ because a card is not a row — the grid draws the checkbox as an overlay (a
> `renderCard` body owns its own click target), a selected card gets a ring rather than a tint (most of
> a card is an image), and `retainSelectedRows` can carry off-page row objects, which Datatable
> deliberately does not do. See [qa-notes/CardGrid.md](./qa-notes/CardGrid.md).

## Toolbar tools are opt-in; default density is comfortable

The quick **Search** shows by default (`searchable`). **Columns** and **Filters** show on a smart default
(#386): Columns only when a column is `hideable` (or `rowNumbers` is on — its toggle lives in that panel),
Filters only when a column is `filterable` — so a fixed-column grid doesn't get buttons that open empty
panels. Force either with `showColumns` / `showFilters` (`true`/`false`); the gate also governs the matching
column-⋮-menu **Hide column** / **Filter** items, so forcing a button off never strands a hidden column or a
phantom filter. The four heavier tools are **off by default** and each has a `show*` flag (a developer opts in):

| Tool | Prop | Default | Notes |
| --- | --- | --- | --- |
| Columns button | `showColumns` | auto | Shown when a column is `hideable` or `rowNumbers` is on; `true`/`false` forces it. |
| Filters button | `showFilters` | auto | Shown when a column is `filterable`; `true`/`false` forces it. |
| Density button | `showDensity` | `false` | The `density` prop still sets the row height when the button is hidden. |
| Aggregation button | `showAggregation` | `false` | When on, also starts with the totals row shown. |
| Pivot button | `showPivot` | `false` | Also appears automatically when a `pivot` model or `pivotMode` is supplied. |
| Export button | `showExport` | `false` | CSV split button + format menu. |

Row grouping (#387): the **"Grouped by"** bar shows by default; set `showGroupBar={false}` for a screen whose
layout *is* the grouping (the bar's remove/clear controls would otherwise let a user dismantle a grouping they
can't restore). `renderGroupLabel({ field, value, count, rows })` replaces the group header row's content
(the chevron + toggle are kept; return non-interactive content).

The default **`density` is `"comfortable"`** (was `"standard"`).

The **Columns** panel header shows a live **`visible/total`** count of the data columns (excludes the
synthetic pinned-actions gutter) so you can see how many columns the grid has at a glance.

## Server mode + `runDatatableQuery`

With `serverMode`, the grid does **not** sort/filter/paginate the `rows` you pass (they're the
already-fetched current page). It calls `onServerChange(query)` — `{ page, pageSize, sort, filters,
quickFilter, visibleColumns, hiddenColumns }` (the `DatatableQuery` type) — whenever the query
changes, debounced; you fetch the matching slice and feed back `rows` + `rowCount` (+ optional
`aggregationValues`, `loading`).

**Column visibility for server-side projection (#191).** The query carries `visibleColumns` /
`hiddenColumns` (column `field`s; the built-in **Columns** menu is the single source of truth), so a
wide table (e.g. a 90-column JSONB-backed grid) can send a `columns=` param and **project only the
shown columns** server-side, shrinking the payload — no need for a second, duplicate column picker.
Toggling a column in the Columns menu re-fires `onServerChange` (its effect deps now include the
visible/hidden sets). For a change-only signal there is also **`onColumnVisibilityChange(visible)`**,
fired with the visible `field`s whenever the menu toggles a column (**not** on mount) — a small effect
keyed on the memoized visible-column list, guarded by a first-render ref so the initial state doesn't
fire it.

> **Projection vs. a per-row `editable` predicate (#436).** If any column uses
> `editable: (row, { field }) => boolean`, the predicate runs **client-side against the row object you sent**,
> so every field it *reads* must survive the projection. The trap is that a predicate usually gates one column
> from **another**:
>
> ```ts
> { field: "B", editable: (row) => !isLocked(row.A) }   // B's rule is read from A
> ```
>
> Project by `visibleColumns` alone, hide **A**, and `row.A` is `undefined` on every row — `isLocked(undefined)`
> is falsy, so the rule inverts and **B becomes editable everywhere**. Hiding **B** as well (the instinctive
> "protect it" move) does **not** help: the batch editor builds its list from all `columns`, not the visible
> ones, so a hidden column is still offered in "Add a column…" and still written — and Apply then reports those
> rows in `selectedKeys`.
>
> That's deliberate — batch-setting a column you keep off-screen is a supported use — so the fix belongs in the
> projection: **always include the fields your predicates read, regardless of visibility.** Every step here is
> locally reasonable, which is exactly why it's hard to spot: nothing connects "I hid a column" to "a rule
> stopped holding".

To make a backend (or a fake one, or a test) return **exactly** what client mode would, the package
exports **`runDatatableQuery(rows, query, { columns })`** — it applies the same quick-search, filter
operators (`testFilter`), sort, and paging the grid uses internally, and returns `{ rows, total,
filtered }` (`filtered` is the full pre-paging set, e.g. for computing aggregation totals). This is
the one piece of server-side glue that would otherwise force consumers to re-implement the grid's
operator semantics by hand, so it lives **in the library**, not in the docs — the docs just call it.
The exported function reuses the component's own `testFilter`, so the two can never drift.

### `pageSize={0}` emits `pageSize: 0` — *no limit*, not `LIMIT 0` (#620)

`pageSize={0}` has always meant "pagination off": `const paginated = pageSize > 0`
(`Datatable.jsx:2049`) gates the row slice, the pager and the footer's `from–to` range. Until #620 the
**query did not say so**. `sizeVal` — the internal rows-per-page — coerces a 0 back to `10`, because it
is the divisor in `Math.ceil(totalRows / sizeVal)` and the multiplier in the footer's range arithmetic,
where a 0 is a division by zero. Both outbound payloads carried that coerced value:

```js
// before #620
onServerChange({ page: pageVal, pageSize: sizeVal, … })   // 10, from a prop that said 0
```

So a server-mode grid told to show everything asked its host for **ten rows** — and then, because
`paginated` was false, the footer took its no-range branch and printed the full `rowCount` beside them:

```jsx
<Datatable serverMode rowCount={5000} pageSize={0} rows={tenRowsTheServerSent} … />
// footer: "5,000 rows"      body: 10 rows      pager: none
```

No error, no warning, nothing to reach the other 4,990 with. Both payloads now report the contract:

```js
pageSize: paginated ? sizeVal : 0     // the server query AND the state snapshot
```

which is what `CardGrid` has emitted since #613, so one `onServerChange` adapter shared across both
components sees one shape again. `runDatatableQuery` already read `0` as every row
(`const page = pageSize > 0 ? out.slice(…) : out`), so piping the payload straight into it now returns
the grid the prop asked for.

**`paginated` is in both effects' dep arrays, and that is not boilerplate.** Flipping the prop
`10 → 0` at runtime leaves `sizeVal` at `10` on *both* paths — uncontrolled keeps `internalRpp`, and the
controlled branch coerces the 0 straight back — so `sizeVal` never changes and, without the extra dep,
neither effect re-runs: the server would go on being asked for ten rows after pagination was switched
off. Adding the dep is what made `paginated` move from where `totalPages` is computed up beside
`sizeVal`; a dep array is evaluated **during render**, so naming it from an effect **above** its old
declaration threw `Cannot access 'paginated' before initialization`. Only one of the two effects was
above it — measured in `bfb4844`, the persist effect's dep array sat at line 2466 and the declaration at
2843, 377 lines below it, while the server-query effect's dep array was at 3557 and never had a problem.
(The ~800 figure in the source comment at `Datatable.jsx:2045` is a different measurement: the distance
the declaration MOVED, 2843 → 2049.) It derives from the `pageSize` prop alone, so there was never
anything for it to wait on.

**Two things the fix broke, caught by an adversarial review and fixed with it.**

*The row-number gutter numbered an unsliced set.* Its offset read
`paginated || serverMode ? pageVal * sizeVal : 0`. That extra leg differs from `paginated` in exactly
one state — server mode with pagination **off** — and there it was *compensation for this very bug*:
the old query carried `pageSize: sizeVal`, so a server honouring `{page: 3, pageSize: 10}` returned
dataset rows 31–40 and the labels 31–40 matched. Once the query carries `pageSize: 0`, the host (the
library's own `runDatatableQuery` included) returns every row from offset 0 while the labels were still
shifted by `page × size`:

```jsx
// a grid restored from a snapshot holding { page: 3, pageSize: 25 }
<Datatable serverMode rowNumbers pageSize={0} stateKey="grid" rowCount={40} … />
// 40 rows rendered, numbered 76-115, under a correct "40 rows" footer
```

Reduced to `paginated ? pageVal * sizeVal : 0` (the `twc-dt__rownum` cell, `Datatable.jsx:5500`), which already covered the
server-**paged** case on its own. This is the shape of regression a correct fix can only create by
being correct: nothing was wrong with the untouched line until the payload beside it stopped lying.

*The page clamp had no `paginated` guard.* With pagination off `totalPages` is the constant `1`, so
**any** page the host passes — or a snapshot restores — looks past the end, and the grid fired an
unasked-for `onPageChange(0)` on mount, rewriting a URL-persisted page for a grid that has no pages to
clamp to. This was pre-existing and is precisely what CardGrid grew `paginated &&` for in #613, so the
two agree again (the `totalPages` clamp effect, `Datatable.jsx:2874`). `paginated` is in that effect's deps too, and it is not
decorative: with **fewer rows than one page**, turning pagination on moves `totalPages` 1 → 1, so a
`[totalPages]`-only dep array never re-runs and a genuinely out-of-range page is never clamped.

**Migration — the one shape that breaks.** An adapter that interpolates the field literally:

```js
`SELECT … LIMIT ${query.pageSize} OFFSET ${query.page * query.pageSize}`   // 0 -> fetches nothing
```

was being saved by the coerced `10` and now receives `0`. Guard it:

```js
const limit = query.pageSize || undefined;   // 0 = no limit
```

This shipped as a `fix:`, not a major: the documented contract always read "0 disables pagination", the
only hosts affected are those pairing `serverMode` with `pageSize={0}` — a combination the docs steer
away from anyway, since asking a server for every row is the thing `serverMode` exists to avoid (the
windowing guidance pairs `pageSize={0}` with `virtualized`, a client-side pattern) — and a host that had
already worked around the old behaviour keyed off its own knowledge of the prop it passed, not off the
literal `10` arriving back.

**Every write works in server mode too.** `editable` columns, the batch editor, `checkboxSelection`
batch actions, and a per-row `actions` column are all independent of `serverMode`. The grid never
mutates your `rows`; it only reports intent — `onRowUpdate(updatedRow, …)`,
`onBatchUpdate(changedRows, patch, selectedKeys, detail)`, a `batchActions` handler `(keys, rows, clear)`, and
an actions column's `getActions(row)` `onClick`. In server mode you handle each by writing to your
backend and re-fetching the current page (re-run the last `onServerChange` query). The docs-site
"Server-side data" variation demonstrates the full set against a simulated 300-row `DB`: inline edit,
batch-update a column across the selection, batch-delete the selection, **and** single-row delete from
the row's ⋮ menu — each mutates `DB` and re-issues the last query. The one caveat: a batch op only
affects rows the grid currently has (the loaded page), since `changedRows`/selected rows are resolved
from the current `rows`; selection does not span pages in server mode.

## Value derivation, search scope & filter labels

- **`column.valueGetter(row)` (#213)** derives a column's value from the whole row (nested or
  computed) and drives **everything** — sort, per-column filter, quick-search, grouping, aggregation,
  the default cell render, and export — through one internal `getColVal(col, row)` helper (which falls
  back to `row[field]`, so a plain column is byte-identical). Inline **edits still write the raw
  `field`** (the getter is derivation-only). `runDatatableQuery` honours it too when you pass
  `{ columns }`.
- **`searchFields` (#215)** restricts the toolbar quick-search to specific column `field`s in **client**
  mode (default: every visible column), mirroring `runDatatableQuery`'s `options.searchFields`. A listed
  **hidden** column is still searched (resolved by field, not visibility).
- **Filter-option labels (#214)** — the auto-built **"is any of"** dropdown now labels each option via
  the column's `valueFormatter` (a boolean column reads `Yes`/`No`, an enum reads its label) while still
  **filtering on the raw value**. A `renderCell`-only column (no `valueFormatter`) shows the raw value —
  supply `valueOptions` for a custom list.
- **Async filter options (#232)** — for a column backed by a large **reference/master** list (suppliers,
  colors, materials…), static `valueOptions` means loading every value upfront, and in `serverMode` the
  page-derived fallback is incomplete. Instead give the column a **`loadValueOptions(query) => Promise<…>`**
  server loader: the **"is any of"** picker becomes a searchable/lazy `MultiSelect` — it reuses the
  MultiSelect async surface (`onInputChange` + `filter={false}` + `loading`) added in #208. The internal
  `AsyncFilterValue` primes the list with `loadValueOptions("")` on mount, **debounces** type-ahead by
  250 ms, drops stale responses (a request-id guard), and keeps already-selected values labelled even when
  they fall outside the current result page. It takes precedence over `valueOptions` for the filter picker;
  results are used as-is (no local re-filtering). Values are still stored raw, so `runDatatableQuery`
  / a backend filter on `{ field, op: "isAnyOf", value }` is unchanged.
- **Externalized quick-search (#235)** — the toolbar quick-search is now optional and controllable, mirroring
  `CardGrid`. `searchable={false}` drops the built-in box; `quickFilter` + `onQuickFilterChange` make the
  value controlled, so a host can render its own `<Input type="search">` and still drive client filtering
  **and** the `onServerChange` query (`quickFilter` in the emitted query). Useful when the built-in box
  doesn't fit a host's layout (or to work around a host-CSS clash). Uncontrolled unless `quickFilter` is set.
- **`toolbarActions` (#286)** injects a host node into a `.twc-dt__toolbar-actions` inline-flex cluster — for
  controls like an "Add row" button or bulk actions — mirroring `CardGrid`'s `toolbar` prop. Previously hosts
  had to pad the internal `.twc-dt__toolbar` class and absolutely position a button over it; this removes that
  hack. The slot renders only when the prop is passed.

  **Placement:** *after* the built-in cluster (Columns, Filters, Density, Aggregation, Pivot, Export) and
  *before* the search box. Host controls therefore read as an extension of the built-in ones rather than
  displacing them, and the search keeps the right-hand edge. It is before the search in the DOM rather than
  after it because `.twc-dt__search` is pushed right by `margin-inline-start: auto`: anything rendered after
  it would land on the far side of the box, and under `data-density`-driven `data-compact` the search flexes
  to fill the row and would squeeze a trailing slot to nothing. Tab order follows the DOM, so host controls
  also stay reachable before the search field. (It used to be the *leading* slot, before Columns/Filters.)
- **`selectionSummary` (#492)** puts a host node in the **selection** toolbar, beside the "N selected" count
  and before the batch actions — for the number the count does not carry. A batch capped by total *size*
  refuses on gigabytes, not on items, so "12 selected" is not the number that decides anything and
  "12 selected · 2.4 GB" is. Without the slot a host had to lift that total into the **main** toolbar behind
  its own `selected.length > 0` guard: a different row from the count it qualifies, and it forced the host to
  mirror a selection the component already tracks. Takes a node, or a function
  `(keys, rows) => ReactNode` — prefer the function, which receives exactly what the batch actions receive,
  so the host supplies one pure function and keeps no selection state. (`retainSelectedRows` makes the
  off-page rows resolve too; without it only the rendered page's rows do.) `CardGrid` takes the same prop with
  the same contract. It complements `disabledReason` (#479), which explains the *refusal* once a cap is
  exceeded: this is the running total **before** that point, which is what lets someone stop at the right
  number instead of discovering the cap by hitting it.
- **Alignment — horizontal is a column property, vertical has three levels.** `column.align`
  (`"left" | "center" | "right"`, with `column.headerAlign` when the header should differ) has always
  decided where content sits across a column's width; number and actions columns default to `right`.
  Its transpose is **vertical** alignment — where content sits down the row's height — which only
  becomes visible once rows vary in height: a `wrapText` column, a multi-line `renderCell`, or a
  drag-resized row.

  Three levels, **resolved lowest-first: `verticalAlign` (table) → `getRowVerticalAlign(row, index)`
  → `column.verticalAlign`.**

  ```jsx
  <Datatable
    verticalAlign="top"                                   // every cell, unless overridden
    getRowVerticalAlign={(r) => r.expanded ? "top" : undefined}   // one row; undefined falls through
    columns={[
      { field: "notes", wrapText: true },
      { field: "actions", type: "actions", verticalAlign: "middle" },  // stays centred regardless
    ]}
  />
  ```

  **Why the column wins over the row:** a per-column value is a statement about that column's
  *content type* — an actions column or a status badge that should stay centred however tall the row
  gets — so it survives a row-wide sweep. To move every cell in a row, leave the columns' values
  unset. Both orders have a surprising case; this one makes the common exemption work.

  It is resolved **in JavaScript** and emitted as a single `data-valign` on the `<td>`, not as three
  competing CSS rules. Three selectors racing on specificity would be reorderable by an unrelated
  stylesheet edit while the precedence tests still passed; one resolved attribute cannot be.
  `tests/datatable-vertical-align.test.jsx` asserts the chain and that no row- or table-level
  `data-valign` selector exists.

  This also closes a quiet inconsistency: `wrapText` cells were hard-coded to `vertical-align: top`
  while their neighbours kept the browser's `middle`, so a row mixing a wrapped column with normal
  ones was already misaligned with no way to say otherwise. That top is now only the *default* for
  wrapped cells — an explicit `verticalAlign` at any level is more specific and wins.
- **`column.filterType` (#270)** decouples a column's **filter** operators + value comparison from its edit
  `type`. A value+unit measurement (e.g. `"0.5 MM"`, edited via a custom `renderEditCell`) must edit as
  `type: "string"` — a `type: "number"` column coerces its inline-edit commit with `Number()`, which turns
  the pair into `NaN → null` and wipes the cell. But such a column can still present **numeric** operators
  (`= ≠ > ≥ < ≤`, is empty / is not empty) with `filterType: "number"`. A module-level `filterTypeOf(col)`
  (`col.filterType ?? type`) drives `opsFor` (the operator set), the filter value input type, and
  `testFilter`'s comparison — in the filter builder, the client filter, **and** `runDatatableQuery`, so
  server-mode parity holds. **Sort still uses the edit `type`.** Numeric comparison flows through
  `getColVal`, so pair `filterType: "number"` with a `valueGetter` returning the numeric part.
- **Filter-builder column dropdown (#269)** — the field `Select` (and every Select) sets a native `title`
  on each string option, so a long `headerName` clipped by the option's ellipsis is discoverable on hover
  (a Tooltip per option is impractical in a portaled, virtualized listbox).
- **Filter field auto-fit (#289)** — the filter panel's column-field and operator `Select`s were fixed at
  118px and truncated real `headerName`s/operators on first open. They now **auto-fit the widest label**: a
  mount effect measures the widest *option* with a reused canvas (the live sm-trigger font), writes
  `--twc-dt-fcol-w` / `--twc-dt-fop-w` on the panel, and clamps (col `118..210`, op `118..170`). Measuring
  the widest option (not the selected value) keeps the width **stable across selection** and **identical
  across rows**. The 210px cap is derived from the live panel width (a `ResizeObserver` re-measures on the
  responsive `calc(100vw - 32px)` cap) so the value input keeps its `min-width:140px` inside the 580px
  panel; the CSS `max-width` is the hard backstop and `.twc-dt__frow` wraps as a safety net. Re-measures
  after `document.fonts.ready`. This is the default-visible fix; #269's native-`title` reveal remains for
  the residual beyond-cap case.
- **Resizable Filters popover + fields (#292)** — the manual-override follow-up to #289 (`resizableFilters`,
  default on). A user drags the panel (bottom-inline-end grip, both axes) and the column/operator/value fields
  (per-field handles). It **coexists with #289 by a pure-CSS two-tier cascade**, no JS coordination flag:
  `width: clamp(min, var(--twc-dt-fcol-usr, var(--twc-dt-fcol-fit, 118px)), var(--twc-dt-fcol-cap, 360px))` —
  the #289 measurer writes only `-fit`, a drag writes only `-usr` (which wins), and **reset = remove `-usr`**
  so auto-fit instantly re-wins; neither writer reads the other, so a re-measure can never clobber a user
  width. The value field's first drag flips `flex:1`→fixed (`data-val-fixed`); its cap is read from **live DOM
  widths** (`getBoundingClientRect`), never React state, which is `undefined` on the first drag and would
  `NaN` the arithmetic. Pinning a height stamps `data-panel-sized` → the rows list scrolls and Add-filter
  stays sticky (safe because the filter Selects portal to `<body>`; an inline menu would clip). Live drags
  write CSS vars imperatively (no re-render per move); the committed width lands in state on pointerup/
  keystroke → `onStateChange`/`localStorage`. Persisted as `filterPanelSize` / `filterFieldWidths` on
  `DatatableState` (viewport-re-clamped on restore). Keyboard: Arrow (Shift = fine), Home/End, Enter/Space/
  Backspace = reset; the panel grip's `aria-valuetext` announces both axes; a "Reset sizes" header action
  clears everything. `filterFieldMaxWidth` raises the field cap. Non-breaking: styles are injected, so the
  `-w`→`-fit` var rename is invisible; old state blobs open at 580 + auto-fit.

## Custom column header — `renderHeader` (#367)

`headerName` is a plain-text `string` (label, search key, export/aggregation label, a11y). To render a
**custom header** — e.g. a label with a trailing (i) `Tooltip` explaining a non-obvious column — use
`DatatableColumn.renderHeader`, the header analogue of `renderCell` (mirrors MUI DataGrid's `renderHeader`):

```tsx
{
  field: "seats",
  headerName: "Seats",            // stays the search / Columns-menu / export / a11y label
  type: "number",
  sortable: false,                // header hosts a focusable Tooltip trigger — don't nest it in the sort button
  renderHeader: ({ column }) => (  // rendered in the header cell in place of headerName
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      {column.headerName}
      <Tooltip label="Paid seats included in the plan. Overages bill monthly." placement="bottom">
        <span tabIndex={0} aria-label="About Seats" style={{ cursor: "help" }}>ⓘ</span>
      </Tooltip>
    </span>
  ),
}
```

- Keep `headerName` set to the plain-text label — a single `colLabel(c)` helper (`typeof c.headerName ===
  "string" ? c.headerName : field`) backs every **string consumer**: the **Columns menu** filter, the
  Columns/Filters/Pivot pickers' Select/MultiSelect option labels, CSV/Excel export headers, aggregation
  subtotals, `autoWidth`, and the sort/resize + switch/pin `aria-label`s. So a non-string `headerName` degrades
  to the field label there instead of crashing or emitting `"[object Object]"`. (Quick-search filters cell
  **values**, not `headerName`, so it is unaffected either way.)
- **If the header is interactive** (a `Tooltip` trigger, a button, a link), set `sortable: false` on that
  column. A sortable header's label is itself a `role="button"` (click = sort) that renders `renderHeader` as
  its child, so a focusable/clickable node inside it nests interactives (WCAG 4.1.2) and its clicks bubble up to
  toggle sort. (Alternatively `stopPropagation` on the affordance and keep it outside the button hit-area.)
- `autoWidth` (`width: "auto"`) estimates the column width from the **string label** length, not the rendered
  node — a `renderHeader` column that needs more room should set a fixed `width` or rely on double-click
  auto-fit rather than `"auto"`.
- The header `Tooltip` portals to `document.body` (fixed positioning), so it's never clipped by the header's
  overflow. Use `placement="bottom"` — a top-edge trigger's tooltip should open downward (Tooltip doesn't
  auto-flip).
- **Regression note:** a non-string `headerName` (a `ReactNode`) used to throw `TypeError:
  c.headerName.toLowerCase is not a function` in the Columns menu **and** the Columns/Filters/Pivot pickers; via
  `colLabel` every such string consumer now degrades to the field label instead of crashing. Prefer
  `renderHeader` (+ a string `headerName`) over stuffing a node into `headerName`.

## Custom inline cell editor — `renderEditCell` (#236)

The built-in editor covers a text/number input and a static-`valueOptions` `<select>`. For a cell backed by a
large, **extensible vocabulary** (master data — supplier, color, material…) you need search / create-in-place /
async loading. `DatatableColumn.renderEditCell` is a full escape hatch:

```tsx
{
  field: "supplier", headerName: "Supplier",
  renderEditCell: ({ value, row, field, commit, cancel }) => (
    <MasterCombobox                    // your own searchable + creatable + debounced control
      autoFocus defaultValue={value}
      onSelect={commit}                // commit(nextValue) → fires onRowUpdate / onRowsChange
      onCreate={(text) => commit(text)}
      onCancel={cancel}
    />
  ),
}
```

- Providing `renderEditCell` **makes the column editable** (double-click to edit) unless `editable: false`;
  it takes precedence over the built-in `editType`/`valueOptions` editor.
- `commit(nextValue)` saves through the normal path (`onRowUpdate(updated, prev, field)` /
  `onRowsChange`); `cancel()` discards. The editor is wrapped in `.twc-dt__editor-wrap`, and twico overlay
  dropdowns portal as **`.twc-pop`** — both are exempt from the cell's outside-click auto-cancel, so a
  `Combobox`/`Select`/`MultiSelect` popover works **inside** the cell without dismissing the editor.
- Pairs with the filter-side `loadValueOptions` (#232): the same master vocabulary can back both the
  column **filter** and the cell **editor**.

## Diff mode — `diff` (#239)

`DiffTable` (#205) was functionally right but rendered its own bare `<table>`, so it had none of
Datatable's polish — modified rows ballooned (`before → after` cells `flex-wrap`ped, top-aligned), with
no density, resize, pin, sort, filter, virtualization, or grouping. **#239 re-homes the diff feature on
the Datatable engine.** Set the additive `diff` prop and the grid pairs `diff.from`↔`diff.to`, classifies
each row, and renders modified cells as `before → after` — **through the same render path**, so density,
resize, pin, reorder, sort, filter, quick-search, grouping, export, virtualization, and pagination all
apply for free.

```tsx
<Datatable
  columns={columns}
  density="compact" showDensity showExport virtualized height={560}
  diff={{ from, to, rowKey: (r) => r.sku, onlyChanged: true }}
/>
```

**How it works.** `diff` is implemented as a **transform at the top of the component**: `columns`/`rows`
are shadowed by effective versions — `classifyDiff` (the shared `components/_diff.js`) pairs and
classifies, then the effective `rows` are the classified rows (base = `to ?? from`, filtered by the
only-changed toggle, carrying `__diffMeta`) keyed by the business key, and the effective `columns` are the
user columns wrapped with a diff-aware `renderCell` plus a **prepended, left-pinned "Change" op-badge
column**. Everything downstream (the entire existing engine) then operates on the transformed data, which
is why every feature is inherited without touching those code paths. A **toolbar summary** (`+N ~M −K` and
`⇅ moved`) and an **only-changed toggle** are injected; rows are tinted by op (`data-op` on the `<tr>`).

- **Modified cells are single-line/clipped by default** (the `.twc-dt__diff-change` span is
  `inline-flex` with no wrap, clipped by the cell's own overflow) — no more tall ragged rows. Turn on a
  column's **wrap-text** (menu or `wrapText`) to wrap; widen with resize; freeze with pin.
- **Per-field modified detection:** a row is `modified` only if ≥1 column's value differs; only those
  cells show `before → after`. Equality precedence: `column.compare` → `diff.compare` → `valueGetter`/`===`
  → JSON compare. **`moveDetection`** (LIS-minimal, default on) flags same-value repositioned rows as `moved`.
- **`DatatableDiff`** props: `from`, `to`, `rowKey` (falls back to the table `rowKey`, then `row.id`),
  `onlyChanged` (default true), `showToggle`, `showSummary`, `moveDetection`, `compare`, `toggleLabel`,
  `onClassified(summary)`. `DatatableColumn` gains an optional `compare?: (a, b) => boolean`.
- **Ignored in diff mode:** `rows`, `serverMode`, `editMode`, `onRowUpdate`, `onRowsChange` (`rows` is now
  optional on `DatatableProps` — required only when `diff` is unset).
- **`DiffTable` is kept, API unchanged** (#205 signature), now a thin wrapper that delegates to
  `<Datatable diff={…} />` (mapping `DiffTableColumn` → `DatatableColumn`; a non-string `headerName`
  falls back to `field`, and its single-arg `rowKey` is forwarded as `diff.rowKey`). Existing `DiffTable`
  callers change nothing and get the better layout automatically.

## Row-level styling hooks — `getRowStyle` / `getRowClassName` (#481)

#345 gave a **column** `cellStyle`/`cellClassName`. There was no **row** equivalent, so tinting a row by
its own state meant assigning `cellStyle` to *every* column: O(columns) of boilerplate for a row-level
fact, hand-composed against whatever else already used `cellStyle`, and with no fixed column list to
decorate at all when the columns come from a schema. The alternative — hanging CSS off `.twc-dt__row` /
`.twc-dt__td` from outside — reaches into exactly the internals a component library exists to hide.

```jsx
getRowStyle?:     (row: T, index: number) => React.CSSProperties | undefined
getRowClassName?: (row: T, index: number) => string | undefined
```

Both are called with `(row, index)`, the same shape as `rowKey`, from the single data-row render path
(`renderLeaf` in `Datatable.jsx`) — so pinned, middle and virtualized rows are all covered by one call site.

**`index` is page-relative.** It is the row's 0-based position among the rows currently rendered — after
sorting and filtering, and within the current page (it comes from `keyIndex`, built over `leafRows`, which
derives from `paged`). It is deliberately *not* the number the `rowNumbers` column shows, which continues
across pages and in server mode is computed from `page × pageSize`. If you need an absolute position, read
it off the `row` rather than from this argument.

### The `--twc-dt-row-bg` channel — why a background cannot just go on the `<tr>`

`.twc-dt__td` paints an **opaque** `--color-surface` of its own (it has to: sticky cells scroll over other
rows, and the #242 defect was exactly a translucent one letting them bleed through). A `background` set on
the `<tr>` therefore sits *behind* every cell and is never seen — which would make the single commonest use
of a row-style hook silently do nothing.

So the row render pulls `background` / `backgroundColor` out of whatever `getRowStyle` returned and
re-publishes it as a custom property on the `<tr>`:

```css
.twc-dt__td { … background: var(--twc-dt-row-bg, var(--color-surface)); }
```

Every cell inherits the property from its row and paints the tint itself. Pinned cells inherit it too, so a
tinted row develops no hole where a frozen column scrolls over it. Every **other** declaration the hook
returns (opacity, font-weight, text-decoration…) stays on the `<tr>` as an ordinary inline style — and the
two background keys are **removed** from it rather than copied, because a row box paints *below* its cells
and a second coat there would composite with the tint instead of being hidden by it.

Two declarations cannot work from a `<tr>` here, whatever you pass:

- **`border`** — the grid is `border-collapse: separate`, and in the separated-borders model user agents
  ignore borders on row boxes. Nothing renders, in every browser, with no warning.
- **`backgroundImage`** — only `background` and `backgroundColor` are routed into `--twc-dt-row-bg`, and a
  row's image layer paints under the cells' opaque surface.

Both need `getRowClassName` and a rule targeting `… .twc-dt__td` instead. (`outline` and `boxShadow` *do*
work from the `<tr>`, if a border is what you were after.)

Keep the value **opaque** (`color-mix(… , var(--color-surface))`, not a bare `rgb(… / .12)`) for the same
reason `cellStyle` must on a pinned column.

### Layering — decided, not incidental

**One rule: the row tint is the bottom layer above the cell's plain surface, and every built-in state
background covers it.** Not a bespoke per-state ordering — it falls out of the base rule being the
lowest-specificity background in the component, which is deliberate:

| specificity | background | covers the tint |
| --- | --- | --- |
| inline | the column's `cellStyle` | yes |
| `(0,4,0)` | the pinned-**column** twins of the row states — `[data-pinned-row] > .twc-dt__td[data-pin]`, `[data-op=…] > .twc-dt__td[data-pin]`, `[data-active="true"] .twc-dt__td[data-pin]` | yes |
| `(0,3,0)` | `.twc-dt__row:hover .twc-dt__td` | yes |
| `(0,3,0)` | `[data-selected="true"]`, `[data-active="true"]` (`activeRowId`) | yes |
| `(0,3,0)` | `[data-pinned-row]`, `[data-row-grabbed]` | yes |
| `(0,3,0)` | the diff washes — `[data-op="added" \| "removed" \| "modified"]` | yes |
| `(0,2,0)` | `.twc-dt__td[data-cell-selected]`, `[data-cell-active]`, `[data-editing]` | yes |
| **`(0,1,0)`** | **`.twc-dt__td` — `var(--twc-dt-row-bg, var(--color-surface))`** | **the tint itself** |

(Those figures are not reasoned out once and left to rot: `tests/datatable-row-tint-layering.test.js`
re-derives them from the component's own stylesheet and fails if the base rule stops being the lowest,
if any state rule drops to its level, or if the numbers quoted here go stale.)

The principle behind it: a row tint is a **data-derived** wash, and nothing data-derived should be able to
hide an **interaction** state. So a selected tinted row still reads as selected; hover feedback is never
lost on precisely the rows a user is most likely to point at; a pinned or grabbed row still looks pinned or
grabbed; and a `cellStyle` wins over the row tint **with the consumer composing nothing** — the per-cell
value is an inline style on the `<td>`, while the tint only reaches that cell through a custom property the
stylesheet reads.

Two consequences worth stating plainly:

- **A row pinned with the row ⋮ menu loses its background tint while pinned** — `[data-pinned-row]` paints
  `--color-primary-subtle` over it, exactly as selection does. The hook still runs for that row and its
  class and non-background declarations still apply.
- **If you want a tint that survives hover**, use `getRowClassName` with a rule that outranks `(0,3,0)`.
  Note that the obvious `.twc-dt__row.my-row .twc-dt__td` is itself `(0,3,0)` — a *tie*, decided by
  source order, which is not something to rely on. Add an element to break it:

  ```css
  tr.twc-dt__row.my-row .twc-dt__td            { background: … }  /* (0,3,1) — beats hover/selection  */
  tr.twc-dt__row.my-row .twc-dt__td[data-pin]  { background: … }  /* (0,4,1) — and the pinned-column
                                                                     twins, needed in diff mode too  */
  ```

  You are then choosing to cover the hover cue on those rows — a legitimate choice, just not the default.

Separately, **the component's own declarations are applied last** in the composed style object — sticky
positioning for a pinned row, and the measured row height — so a hook cannot unstick a pinned row or fight
a resize, whatever it returns.

**Stripes:** the issue asked where the tint sits relative to them, and the honest answer is that there is
nothing to sit against — Datatable does **not** zebra-stripe its data rows. The only `data-zebra` rules in
the component target the **pivot** grid's cells (`.twc-dt__pivot-rowhead` / `-cell` / `-total`), and the
hook is not applied to pivot rows. So a row tint never competes with a stripe.

### Which rows

**Every data row, pinned ones included** — a pinned row is still a row. **Not** group-header rows and
**not** the pivot grid's aggregate rows: neither has a `row` object to pass, and inventing one would hand
the consumer a shape that is not in `T`. Skeleton rows during `loading` are likewise untouched.

### `getRowStyle` vs `getRowClassName`

It is tempting to reason "inline wins, so `getRowStyle` is the heavy hammer". For a **background** that is
backwards, and worth being explicit about:

- **`getRowStyle` is the default.** Its background never lands inline on a cell — it travels through
  `--twc-dt-row-bg` and is read by the `(0,1,0)` base rule, so it is the **lowest** layer and every
  built-in state covers it. That is what a row tint should almost always do. Its *non-background*
  declarations (opacity, font-weight, text-decoration) are ordinary inline styles on the `<tr>` and do
  win outright.
- **`getRowClassName` is the escape hatch**, for when you deliberately want the tint to **outrank** the
  hover/selection cues — your own rule picks its specificity (see the recipe above). The class is
  **appended** to `twc-dt__row`, never replaces it.

So: tint under the cues → `getRowStyle`. Tint over them → `getRowClassName`. The reverse of what "inline
wins" would suggest, because the background is deliberately routed out of the inline style.

10 tests in `tests/datatable-row-style-hook.test.jsx`; site variation "Row-level tint — getRowStyle /
getRowClassName" in `DatatableVariations.jsx`.


## Controlled pagination (#45)

Page and page size are **uncontrolled by default** but can be driven externally, following the
project's hand-rolled controlled/uncontrolled rule — **no `useControllableState` import**:

- `page` (0-based) + `onPageChange` — when `page` is passed the grid renders that page and never
  advances its own state; every pager interaction just calls `onPageChange(next)`. The parent owns it.
- `onPageSizeChange` — supplying it makes `pageSize` **controlled** (the rows-per-page Select reports
  the pick via the callback and holds its displayed value until the prop updates).

Internally: `pageVal = pageControlled ? page : internalPage` (same for `sizeVal`), and a single
`commitPage(next)` / `commitPageSize(next)` helper always fires the callback and only calls the
internal setter when uncontrolled. Every read of the page/size (the `paged` slice, the totalPages
clamp, `aria-rowindex`, the row-number offset, the footer "Showing X–Y", and the `onServerChange`
payload) reads `pageVal`/`sizeVal`, so controlled and uncontrolled stay in lockstep. The controlled
`filters` shape stays **id-less** — identical to what `onServerChange` emits — so the two round-trip.

A non-breaking bonus: an **uncontrolled** `pageSize` prop change now re-applies and resets to page 0
(mirroring the density / aggregation sync effects), fixing the prior one-time-seed inconsistency.

Sort / filter / quick-filter control was scoped as a follow-up (the same `commit`-helper pattern would
route `cycleSort` / filter mutations / `setQuick` through controlled boundaries).

## View-state persistence — `stateKey` / `initialState` / `onStateChange` (#259)

Remember the user's view across reloads. The three props persist and restore the **whole** view state —
`{ filters, sort, quickFilter, page, pageSize, columnOrder, columnWidths, columnVisibility, columnPinning,
density }` plus the additive, optional `filterPanelSize`, `filterFieldWidths`, `popoverSizes`,
`columnCombine`, `batchNameWidth`, `grouping`, `collapsedGroups`, `rowHeight` and `rowHeights`
(the exported `DatatableState` type):

- **`stateKey`** — a `localStorage` key. On mount the saved snapshot is read and applied; on every change
  it's written back.
- **`initialState`** — a `Partial<DatatableState>` used to **seed** the view, but only when `stateKey` has
  nothing stored yet (so a returning user's saved state wins over the seed).
- **`onStateChange(state)`** — fires with the complete `DatatableState` on every change, for persisting the
  state yourself (URL query, a server preferences row). Works with or without `stateKey`.

**SSR-safe by construction.** Storage is never read during render. The server and the first client render
start from the component's defaults (or `initialState`, which is a prop, so it's identical on both sides), and
the stored snapshot is applied in a **mount effect** — hydration can't mismatch. `columnVisibility` lists only
hidden columns (`{ field: false }`; absent = visible) and `columnPinning` only pinned ones, so the serialized
shape is compact and diff-friendly.

**Effect ordering is load-bearing.** Two effects cooperate:

1. The **persist** effect is declared *before* the **restore** effect. On mount it therefore runs first, sees
   `stateReadyRef.current === false`, and bails — so the default state is **not** written over the saved one.
   Restore then applies the snapshot and flips the ref; the next render re-runs persist, which writes/reports
   the now-restored state (`onStateChange` fires exactly once for a restore). With no `stateKey`/`initialState`
   the restore effect still flips the ref, so `onStateChange` fires normally on the first real user change.
2. Restore uses the **raw** setters (`setInternalPage`, `setInternalQuick`, …), not the `commit*` helpers, so
   restoring filters doesn't reset the restored page to 0.

**The prop-sync effects had to skip their mount run.** The density and `pageSize` "live-sync" effects
(`setDensity(densityProp)` / `setInternalPage(0)`) fire on mount with `[densityProp]` / `[pageSize]` deps.
Because each state already **initializes** to its prop, that mount run was always a redundant reset — but it
also ran *after* the restore effect and clobbered the restored `density`/`page`. Both now skip their first run
via a `…SyncedRef`, keeping their documented "re-apply on prop **change**" behavior (the `#45` pageSize-reset
test still passes) without fighting restore. The column-order reconcile effect needed no change: it uses a
functional `setOrder(prev => …)` updater that preserves whatever restore set.

**Robust to schema drift.** `applyState` sanitizes every field against the current columns: unknown filter /
sort / width / visibility / pinning / order entries are dropped, and the cleaned state is written back to
storage (a snapshot self-heals after a column change). A column **added in code** lands at its
**code-defined position** — not appended at the end (#284) — via the shared `mergeColOrder(saved, propFields)`
reconciler (used on restore **and** on runtime `columns`-prop changes): still-present columns keep their saved
order, a new column is inserted right after the nearest preceding prop column already placed, and removed
columns drop out. So replacing one leading column with two new ones keeps the trailing audit columns after
them, instead of stranding the new columns at the end. A corrupt/unreadable `localStorage` value is caught
and ignored (falls back to `initialState`).

**Controlled props still win.** Restore only touches the *uncontrolled* view — a `page`, `pageSize`, or
`quickFilter` you drive from props is left alone (persist those yourself). Sort/filter/quick control remain the
follow-up noted above; this feature persists their *internal* state, which is orthogonal.

### Row height (#542)

Every user-performed resize in the grid round-trips through `DatatableState` — `columnWidths`,
`filterPanelSize`, `filterFieldWidths`, `popoverSizes`, `batchNameWidth` — except, until #542, the one
`rowResize` produces. That height lived in a map that never left the component, with no `onRowResize` to
observe it either, so the two halves of one gesture behaved differently: resize a **column** and the width
comes back after a reload; resize a **row** and it does not.

What to persist is the real question, and it is not symmetric with columns. `field` is a bounded, stable set
— a table has a dozen columns and the same dozen tomorrow. A row key is a record id, so a per-row map grows
one entry for every row anyone has ever dragged, with no bound; and for a host persisting `onStateChange` to
a user profile rather than to `localStorage`, that blob is written to a server on every change.

So the default is **one height for every row**:

| `rowResize` | the drag moves | persisted as |
| --- | --- | --- |
| `false` / absent | — | — |
| `true` | every row | `rowHeight`, always |
| `"row"` | the dragged row | `rowHeights`, only with `persistRowHeights` |

One number is bounded, stable, survives paging, and applies to rows the user has never scrolled to — and it
answers what neither a capped nor an opt-in per-row map can: a row dragged taller on page 1 says nothing
about page 2, so per-row heights reset every time you page, which is the reload complaint one page at a time.
It is `density` with a continuous scale instead of three presets.

`rowResize={true}` was per-row in 1.51.x, where `rowResize` landed. `rowResize="row"` is that behaviour,
unchanged, and still unpersisted unless you ask for it.

Two details:

- `DatatableState.rowHeight` is **not** the `rowHeight` prop. The prop is the virtualizer's *estimate* for
  rows it has not measured; the state key is the height the user dragged. The relationship is the one
  `density` already has — prop asks, state records — and the prop still forces no height on anything.
- A dragged height feeds that estimate (`estRowH`), or windowing keeps measuring against the density preset
  after the user has set a real height.

`onRowResize(height, key)` fires once per completed **drag**, not once per `pointermove`; `key` is `null` for
a shared height. It is not needed to persist anything — `onStateChange` already carries it. A restored height
is clamped to `[32, 2000]`, so a hand-authored `initialState` or a corrupted snapshot cannot make one row
taller than the grid. Since #558 the **drag** clamps to the same pair: it used to be floored at 32 and
uncapped, so a height you could reach by dragging was one a reload would then refuse to give back.

### Where the row handle mounts, and how wide it is (#556, #557)

`rowResize` landed with **one** render site for its handle, inside the **checkbox cell**. Two defects followed
from that, and both read to a user as "the handle doesn't work".

**Without `checkboxSelection` there was no handle at all** (#556). Not degraded — inert. No element, no way to
set a height, nothing in the console, and the prop typechecks, so the only way to find it was to wonder why
nothing had changed. For a consumer standardising `rowResize` across an app that is every read-only table,
dashboard panel and dialog grid — 21 of 24, in the report — plus any **user** whose permissions withhold
selection on a grid that otherwise has it, since `checkboxSelection` is commonly bound to a permission.

Two things made it an oversight rather than a decision:

- **`rowReorder` already solved this exact case** 46 lines further down: its handle falls back into the first
  data cell when there is no checkbox cell, so `rowHandle` had three render sites where the resizer had one.
- **A CSS rule existed only to support the mount that was missing.**
  `.twc-dt__row > .twc-dt__td:first-child:not([data-pin]) { position: relative }` prepares a **non-pinned
  first cell** to be the containing block for an absolutely positioned child — but the checkbox cell always
  carries `data-pin="left"`, so the selector could never match the one mount there was. It was dead as shipped.

**And where it did mount, the strip was 44px wide, not the row's** (#557). The CSS asks for a full-row strip
(`position: absolute; left: 0; right: 0; bottom: -3px`), but `left`/`right` resolve against the nearest
**positioned** ancestor, and a pinned cell is `position: sticky`:

```css
.twc-dt__th[data-pin], .twc-dt__td[data-pin] { position: sticky; z-index: 2; }
```

So the grabbable area was `CHK_W × 7px` — 44×7, or 68×7 with `rowReorder` — in each row's bottom-**left**
corner, with the hover bar drawn under the checkbox. Aim anywhere else along the bottom edge, which is what
`cursor: row-resize` invites, and nothing happens.

**Both are one fix.** The handle now mounts **once per row, in the first cell that is not pinned**, and the
**row** is the containing block:

```css
.twc-dt__row[data-row-resizable] { position: relative; }
```

`data-row-resizable` is set only on rows that actually render a handle, so a grid without `rowResize` changes
no positioning at all.

**Which cell hosts it is an ordered preference**, because two kinds of cell establish a containing block of
their own:

| cell | why it is positioned |
| --- | --- |
| `[data-pin]` | `position: sticky` — it is a frozen column |
| `[data-editable="true"]` | `position: relative` — it anchors its pencil edit-hint |

So: the first **unpinned, non-editable** cell; failing that, any unpinned cell; failing that, cell 0. Only a
grid where *every* unpinned column is editable reaches the fallback, and there the strip spans its host cell
from the row's leading edge rather than the whole row — that cell has to stay positioned for its own hint, so
it is a necessity rather than a choice, and it is still far from the 44px bottom-left corner.

And if there are **no data cells at all** — every column hidden, which the Columns panel's "Hide all" reaches
in two clicks — the checkbox cell takes the handle back. Moving the mount out of it had taken that case from
one handle to *none*, a regression against the pre-#556 behaviour, because the checkbox cell always rendered.
With no checkbox column either there is genuinely nowhere to put it and the count is zero.

> The **editable** half of that was found by the docs-site interaction check, not by a unit test or an
> isolated probe, because it needs `editMode` — which the page's "All props" variation has and a hand-built
> probe did not. It is now pinned by two tests in `tests/issues-556-559-resize.test.jsx`, both verified by
> injection.

#### The rule is `position: relative; z-index: 0`, and the `z-index` is not cosmetic

The issue asked for "a check against the sticky/pinned cells **and the `z-index: 6` stacking**". The first pass
did the first half and reported the risk cleared. The second half was a real bug, and here is the mechanism:

a positioned box with `z-index: auto` creates **no stacking context**. Before the fix the strip lived inside
`.twc-dt__td[data-pin]`, which is `position: sticky` and therefore always *is* a stacking context — that is
what had been trapping its `z-index: 6`. Moving it into a static cell under a `z-index: auto` row let the 6
escape and outrank the sticky header (`.twc-dt__th`, 3; `[data-pin]`, 5) and the sticky `tfoot` (3, 4).

Measured in Chromium over a 301-offset scroll sweep on a 4-column, 40-row grid:

| | header hit-tests taken by the strip | scroll offsets affected | footer probes taken |
| --- | --- | --- | --- |
| `position: relative` alone | 372 / 3612 | 31 | 35 / 301 |
| `position: relative; z-index: 0` | **0** | **0** | **0** |

At `scrollTop=74` the header's sort control was simply unreachable. `z-index: 0` gives the row a stacking
context that confines the 6 inside it, and the strip keeps its full-row width (818px of an 818px row).

It fixed a second thing for free. The strip's `bottom: -3px` overhang had started capturing **the top 3px of
every row** once the strip spanned the full width — hit-testing a row's top edge returned the *previous* row's
resizer, so cell click-to-select and double-click-to-edit were lost along that whole band. With each resizable
row its own stacking context at the same level, row N+1 paints over row N's overhang: the same probe returns
`cell` at +0/+1/+2px.

The rest of the Chromium check: the strip spans the full row width from offset 0, the bottom edge is grabbable
away from the left corner, and a pinned column still reports `position: sticky` and **holds its x while the
grid scrolls horizontally**.

No jsdom test can see any of this, so `tests/issues-556-559-resize.test.jsx` asserts the **CSS text** carries
both declarations. Deleting either one left every DOM assertion green. jsdom has no layout, so
`tests/issues-556-559-resize.test.jsx` asserts the structural half — the handle exists without
`checkboxSelection`, one per row, never inside a `[data-pin]` or `[data-editable]` cell, and the row is
marked — and the geometry is a browser check.

### The row handle is keyboard-reachable (#558)

The two resizers in this component had very different contracts. The **column** resizer has carried
`role="separator"`, `aria-orientation`, `aria-label`, `aria-valuenow`/`aria-valuemin`, `tabIndex` and
Arrow-key stepping since it landed. The **row** resizer had four props: a class, a native `title`,
`onPointerDown` and a click guard. So:

- **Row height was unreachable without a pointer.** Nothing focused it and no key changed it — for a setting
  whose whole purpose is legibility, making wrapped cells readable, that is the wrong audience to exclude.
- **Its only affordance was a native `title`**, which has no reliable keyboard or touch path and cannot be
  styled or themed. The column resizer puts the equivalent hint in `aria-label`.
- `aria-valuenow`/`aria-valuemin` were absent, so assistive tech could not report the height even if
  something had been able to focus it.

It now mirrors the column resizer: `role="separator"`, `aria-orientation="horizontal"`, the hint in
`aria-label` (and still in `title`, for the sighted mouse user, exactly as the column resizer does),
`aria-valuenow` / `aria-valuemin` / `aria-valuemax`, `tabIndex`, and keys:

| key | step |
| --- | --- |
| `ArrowDown` / `ArrowUp` | ±8px (down grows the row, matching the drag) |
| `PageDown` / `PageUp` | ±32px |
| `Home` / `End` | the bounds, 32px and 2000px |

`End` was left unbound at first, on the argument that a 2000px row is not a useful destination for one
keystroke. That was wrong twice over: the issue asked for "Home/End for the bounds" in those words, the sibling
grid-height grip binds `End`, and — because the strip now lives inside a `.twc-dt__td[data-r]` — an *unbound*
`End` did not do nothing, it **ejected focus out of the handle into a grid cell**. See the next paragraph.
Bound is better than absent, and `Home` undoes it in one keystroke.

A keystroke fires `onRowResize` and persists, so it is as durable as a completed drag. It also steps from the
same value the drag starts from — a set height, else the row's *measured* height, else the density estimate —
so the keyboard and the pointer agree on a row that content has made taller, which is this feature's own
audience.

**The grid must not take the handle's keys.** Making the strip focusable *and* moving it into a data cell meant
`onGridKeyDown`'s own guard, `e.target.closest(".twc-dt__td[data-r]")`, started matching events from the
handle: `ArrowLeft`/`ArrowRight`/`End` drove cell navigation and moved focus off it, and `Enter`/`Space` fired
`onRowClick` / `onCellSelectionChange` (`DT_CELL_WIDGET_SEL` carries no `[role="separator"]`, so the
`onWidget` bail-out never covered it). The column resizer escapes all of this only because it lives in a
`<th>`, which that selector cannot match. `onGridKeyDown` now returns early for `.twc-dt__row-resizer`.

**Only the focusable strip is exposed to assistive tech.** Per ARIA 1.2, `aria-valuenow`/`min`/`max` on
`role="separator"` are supported only when the separator is focusable, and in shared mode the other N−1 strips
are duplicate affordances for one control — exposing each as a named separator reporting a value was both
invalid and noisy. The duplicates keep the pointer gesture and carry `aria-hidden`. In `"row"` mode every strip
is focusable, so every one is exposed.

**One tab stop, not one per row, when the height is shared.** With `rowResize={true}` every row's strip drives
the same number, so N focusable copies would be N identical tab stops in a grid body that deliberately has one
(the cells use a roving `tabIndex`). The first row to render a strip takes the stop — under virtualization that
is the first row in the window, which is still exactly one — and the rest keep the pointer gesture but stay out
of the tab order. With `rowResize="row"` each strip drives a different height, so every one is focusable, just
like the column resizers.

## The grid's own height — `heightResize` (#559)

Column widths were a user resize that persisted (`DatatableState.columnWidths`). Row height became one in 1.52
(`DatatableState.rowHeight`, #542). The grid's own height was **neither** — a developer constant with no
affordance and no state field:

```ts
/** Max height of the scroll area in px (header/footer stay fixed). @default 440 */
height?: number;
```

That one number decides **how many rows a reader sees at once**, which is the dimension people actually
complain about, and it was the only one of the three they could not change. A 13" laptop and a 27" monitor got
the same 440px window onto the same data, and a developer picking the number had to pick it for both. Row
height is not a substitute: shortening rows to fit more of them in trades legibility for quantity, the opposite
trade from "make the window taller".

`heightResize` adds a drag grip on the bottom edge of the scroll area, and `DatatableState.height` carries the
result. Symmetric with the other two, and deliberately so:

- **`height` stays the *starting* value, not a cap**, so every existing call site renders unchanged until
  someone drags.
- **One bounded number**, so it round-trips with no opt-in. The argument `rowHeight`'s doc comment makes for
  preferring that over an unbounded map applies here too, only more simply: there is exactly one.
- **The ceiling is viewport-relative** — 95% of `window.innerHeight`, re-measured on resize — because a flat
  pixel ceiling goes stale on another screen, and a table taller than the window is not a useful thing to be
  able to drag to. The floor is 160px.
- **The ceiling is never read during render.** `window` does not exist on the server, and an `aria-valuemax`
  that differs between the server and the first client render is a hydration mismatch. It starts at the static
  bound and an effect refines it after mount.

A restored height is clamped twice, and the two clamps answer different questions. `applyState` clamps to the
**static** `[160, 2000]`, because it runs in a mount effect before the viewport has been measured; the render
clamps to the **viewport**. So a snapshot written on a 27" monitor renders at the laptop's ceiling but is
**stored as written**, and un-clamps again on the big screen. A non-numeric `height` in a snapshot is ignored
rather than applied.

The grip takes the **column** resizer's accessibility contract, not the row handle's — `role="separator"`,
`aria-orientation="horizontal"`, `aria-valuenow`/`min`/`max`, `tabIndex`, Arrows (±16), PageUp/PageDown (±80)
and **`Home`/`End` for the bounds**, since here "as tall as my screen" is a destination worth one keystroke.

Two implementation notes:

- The grip is a **full-width strip**, which is the better hit target — and that is why its hint is in
  `aria-label` rather than a `Tooltip`: `.twc-tooltip-wrap` is `display: inline-flex` and collapses a
  full-width child to its content width. The visible grip is a centred bar so the affordance still reads as a
  handle.
- **The store is written once per gesture, on pointerup.** This was claimed before it was true: `gridH` is a
  dependency of the persist effect, so a 200px drag emitted a full `serializeState` + `JSON.stringify` +
  `localStorage.setItem` + `onStateChange` *per `pointermove`* — measured at 5 moves → 5 calls — while the
  source comment asserted the opposite as a design decision. The persist effect now skips while a resize is
  live and runs exactly once when the flag clears. The same gate fixed **#542's row height**, which had the
  same per-move storm: `onRowResize` had always fired once per drag, but `onStateChange` had not.

There *is* an `onHeightResize` callback now — see below. The first pass argued that `onStateChange` already
carried the number and one fewer prop was worth something; what that missed is that a host then has to **diff**
`onStateChange` to notice a drag, and that there was no signal at all for a reset.

## The resize follow-ups (#562 – #568)

1.54.0 shipped the three resize grips with one shared gesture model, and seven issues came straight back at it.
Five were defects in that model, one was an accessibility debt it exposed, and one was a judgement that turned
out not to be the library's to make.

### #562 — a cancelled drag wedged the grid, not just the handle

Each drag registered exactly two window listeners, `pointermove` and `pointerup`, and cleared its state flag
only in the `pointerup` path. There was no `pointercancel`, no pointer capture, and no `lostpointercapture`.
`touch-action: none` stops the browser's own scroll/zoom gesture from taking over; it does **not** stop a
`pointercancel`, which a second finger, a long-press context menu, an OS-level interruption or an edge gesture
all produce.

The visible half was a stuck handle: `onMove` stayed attached and checked no button state, so the grip then
followed a plain hover. **The half that mattered was invisible.** The persist effect is gated on those flags —
that is the mechanism that makes the store write happen once per gesture (#559) — so one cancelled height drag
left `hResizing` true, and the effect returned early for every state change that followed: column widths,
order, visibility, pinning, filters, sort, density, grouping. The grid kept working and saved nothing, with
`onStateChange` going quiet too, and a host persisting to a server had no way to notice.

The window of loss ended at the next `pointerup` anywhere in the document, not at remount: the stale
`pointerup` listener was never removed, so the next click or tap ran it and cleared the flag. That is narrower
than it first looks, and worse where it bites — what falls in the gap is every change made *without* an
intervening pointer release: the keyboard paths, and anything a host drives programmatically. Measured against
the published packages with a real CDP `touchCancel` and a keyboard-only column resize — the keyboard route
matters, because any *click* would itself run that stale listener and hide the wedge — on 1.54.0 the same four
keypresses emitted four `onStateChange` calls before the cancelled drag and **zero** after it, recovering only
once a pointerup landed; on 1.55.0 they persist either side of the cancel.

That is the cost of gating persistence on a flag, and it is why the fix is a single harness rather than three
hand-rolled gesture loops:

- **Pointer capture** is the end-of-gesture signal that cannot be missed: the spec fires
  `lostpointercapture` on `pointerup`, on `pointercancel` **and** on the element being removed. Window
  listeners stay alongside it, because a synthetic pointer has none (jsdom implements neither
  `setPointerCapture` nor `hasPointerCapture`, and that fallback is the path its tests take).
- **One idempotent teardown** runs on every exit path and always clears the flag.
- **`pointercancel` aborts rather than commits** — it reverts to the value the gesture started from, because
  a cancelled drag is not a size the user chose. For a row that means restoring *nothing* where nothing was
  set: reverting to the measured start height would leave an explicit height where the density preset had been.
- **Every live drag is registered in a `Set`.** 1.54.0 kept a single `dragOffRef`, so starting the second of
  two grips — both reachable in one grid, so ordinary use — overwrote the first's cleanup closure without
  calling it, and those listeners outlived even the unmount the ref existed for.

Verified in Chromium with a real mouse, since jsdom cannot take capture at all: `gotpointercapture` fires with
the live pointer id, `hasPointerCapture` is true mid-drag and false after, and after a dispatched
`pointercancel` the grid still writes state on the next unrelated change.

### #563 / #564 — a dragged height you could not reset, applied when the feature was off

`setGridH` was called from three places and `applyState` assigned only on a number, so `gridH` could never
return to `null` — and `null` is the only value that means "use the `height` prop". A host's **Reset layout**
control was therefore a no-op for this one field.

Three things close it:

| | |
| --- | --- |
| `applyState` | an explicit `null` (or a key present and `undefined`) **clears**. Any *other* non-numeric value is still ignored rather than read as a reset, so a corrupt preference cannot wipe a deliberate height. |
| `onHeightResize?: (h: number \| null) => void` | symmetric with `onRowResize`, and `null` reports the reset |
| double-click | resets the height grip to the `height` prop, and a row grip to the density preset — the gesture the column resizer has always used for auto-fit |

The row grip's double-click deliberately does **not** call `onRowResize`: that callback is typed
`(height: number, key)`, and widening it to `number | null` fails to compile for any consumer under
`strictFunctionTypes`. A row reset is observable through `onStateChange`, where `rowHeight` becomes absent.

And a stored `DatatableState.height` is now **applied only when `heightResize` is on** (#564). It used to
apply regardless, so turning the feature off did not turn it off: a stale preference silently overrode the
developer's `height`, with no grip left to change it and nothing in the code to explain it. The value is still
kept and still round-trips, so switching the prop back on gets the user's size back. `rowHeights` already had
exactly this shape of gate via `persistRowHeights`; `height` was the field without one.

> Two honest notes on coverage. The `applyState` **gate** is redundant with the effect that un-applies a
> height when the prop goes false — removing the gate alone changes nothing observable — and it earns its
> place only by avoiding the render in between, where a stored 1900 would paint once at full size on a small
> screen. And `rowHeight`'s clearing semantics have **no reachable runtime path**: the row grip needs columns
> to exist, and once columns exist the late restore has already run, so `applyState` can never meet a live
> grid with a dragged row height. Both were found by injecting the bug and watching nothing fail.

### #565 — a drag left you standing somewhere else

All three grips open with `preventDefault()` on `pointerdown`, which is right — it stops text selection and
the native drag — but it also suppresses the default focus. 1.54.0 is what gave these grips a keyboard
contract, so the consequence was specific and new: a user who had just dragged one was not *on* it. The arrows
they reached for next scrolled the page, the `aria-valuenow` changing during the drag had no audience, and the
`:focus-visible` ring was unreachable from the gesture that most obviously means "I am using this". One line,
in three places: `e.currentTarget.focus()`.

### #566 — one render per frame, one write per gesture

Two uneven halves of the same feature.

The **row drag** called `setRowHeights`/`setDragRowH` on every `pointermove`. A pointer emits 60–120 events a
second and a row height feeds the render of every row, every cell and every custom `renderCell`, so a drag on a
wide grid re-rendered the whole body that often. Both drags now coalesce to one state update per
`requestAnimationFrame`: the live value sits in a closure, one frame is scheduled, and any pending frame is
dropped on teardown. A test fires five moves and counts renders — one burst, one render.

The **keyboard** bypassed the persist gate entirely, because `onRowResizeKey` and `onHeightResizeKey` never
touched the drag flags. Every keydown — including every auto-repeat of a held Arrow — wrote the whole state and
called `onStateChange`; two seconds of held ArrowDown was ~60 writes, which is precisely the host the row-height
docs single out as the reason to prefer one bounded number. A run of resize keystrokes is now one gesture,
cleared by a **180 ms idle timer rather than by `keyup`**: `keyup` never arrives if focus moves mid-hold, and a
flag that gates persistence must not be able to stick — that is #562, and this must not reintroduce it one axis
over.

### #567 — the column resizer had become the least accessible of the three

Fixing the row resizer in 1.54.0 left the resizer that had carried `role="separator"` longest behind it:

| | column (before) | column (now) | row grip | height grip |
| --- | --- | --- | --- | --- |
| `aria-valuemax` | **absent** | ✓ | ✓ | ✓ |
| PageUp / PageDown | **absent** | ±40 | ±32 | ±80 |
| Home / End | **absent** | ✓ | ✓ | ✓ |
| native `title` | yes | **dropped** | **dropped** | **dropped** |

A `separator` with `valuenow` and `valuemin` but no `valuemax` hands assistive tech an open-ended range.
Column widths genuinely had no ceiling, which is why it could not report one; there is now a `COL_W_MAX` of
2000, and a per-column `maxWidth` wins when it is tighter.

The `title` is gone from all three. It sat one line below the `aria-label` it duplicated word for word, so
assistive tech could announce the same string twice — `aria-label` names the control and a `title` becomes its
*description* — and a native tooltip is neither themeable nor reachable by keyboard or touch. The trade-off is
a lost hover hint for sighted mouse users, which a `Tooltip` cannot replace here because `.twc-tooltip-wrap` is
`inline-flex` and collapses a full-width child; the labels now end in "(double-click to reset)" so the gesture
is at least discoverable to anyone who reads them.

`End` on the row grip still goes to `ROW_H_MAX`. The issue is right that 2000px is not a *useful* row, but a
`separator`'s `End` means `aria-valuemax`, and splitting them would lie to assistive tech about the range. The
worry it raises — one keystroke making every row 2000px tall, recoverable only with `Home` — is answered by
the double-click reset above instead.

### #568 — the ceiling is the application's call

`heightResize` capped the drag at 95% of the window with no way out. That cap is the right **default**: a grid
taller than the window pushes its own pager and grip below the fold, which is a real trap. But it is a
judgement about layout, and some applications have the opposite requirement — "a long grid inside a scrolling
page", where the reader scrolls the page instead of the grid, which is exactly what they asked for by dragging
past the viewport.

A host could not work around it, either, because the clamp applies to the **render** and not only to the
gesture, so feeding a larger number through `initialState.height` did not help. The only route left was to turn
the feature off and re-implement it — re-adding the code 1.54.0 had just let a consumer delete.

```tsx
<Datatable heightResize />                    {/* default: 95% of the window */}
<Datatable heightResize heightMax={1400} />   {/* an explicit ceiling */}
<Datatable heightResize heightMax={false} />  {/* no ceiling beyond the sanity bound */}
```

Kept whatever you pass: the **160px floor**, because a grid dragged to nothing has no grip left to grab, and an
absolute `[160, 10000]` **sanity bound** on a restored value, so a corrupt preference cannot hand the grid an
absurd height. That bound was `[160, 2000]` in 1.54.0, where 2000 doubled as "about two viewports" — too low
once the viewport ceiling is optional.

## The resize follow-ups, second round (#570 - #573)

Four gaps left by 1.55.0's own fixes. Three of them are the same shape: a promise written down in one
place and implemented in another.

### #570 - the gate covered every gesture except the commonest one

1.55.0 made the resize store write **once per gesture** instead of once per `pointermove`, and the
`heightResize` TSDoc said the gate covered "#542's row height and a column resize". The code covered the
column resize on its **keyboard** path only. The gate read

```js
if (hResizing || rowResizing != null || kbResizing) return undefined;
```

and a column **drag** sets a fourth flag, `resizing`, which appeared nowhere in that condition. So the one
gesture left out was the one most users perform: every grid with resizable columns has it, where the row
and height grips are opt-in. A host persisting `onStateChange` to a server - the case the `rowResize` docs
single out as the reason to prefer one bounded number - got one write attempt per frame for the duration
of a column drag, with the docs telling it that could not happen.

One of the two had to change and the docs were the better claim, so `resizing` joined the gate. Note where
it is now **declared**: up beside the other resize state, not at the column-resize section where it is
used. The persist effect lists it as a dependency, dependency arrays are evaluated during *render*, and a
`const` declared further down put every `Datatable` render into a temporal-dead-zone `ReferenceError` -
which is exactly how `kbResizing` had to be placed in 1.55.0, for exactly the same reason.

### #571 - the keyboard path discarded its last gesture

The keyboard commit is debounced so a held arrow writes once when the run goes idle (#566). The unmount
cleanup **cleared** that timer without running it, so a height or width set by the keyboard was lost if the
grid unmounted inside the window - a route change, a closing dialog. The pointer path was never exposed to
it, because `pointerup` commits immediately.

So it was specifically the path that exists for people who cannot drag that silently dropped its work,
which is the wrong way round for an accessibility affordance. The cleanup now **flushes** instead of
cancelling. The writer lives in a ref reassigned on every render, because `serializeState` has to read the
state as of the final render rather than mount's, and the same factored-out `writeStore` serves the persist
effect so there is not a second copy of the write to drift.

Two things the tests pin that are easy to get wrong in the other direction: an unmount with **nothing**
pending must not write at all, and a run that has already settled must not be written twice.

### #572 - both grips advertised a reset they did not implement

The row grip and the grid-height grip each carried **"(double-click to reset)"** in their `aria-label`, and
neither key handler implemented one. `resetRowHeight` and `resetGridHeight` were each called from exactly
one site and both were `onDoubleClick`. A screen-reader user was told about a gesture they have no way to
perform, on the two controls that were given a keyboard contract precisely so they would not need a
pointer.

The library already had the pattern three times over - the column resizer (`Enter`/`Space` to auto-fit),
the filter-panel field resizer and the batch-name resizer (`Enter`/`Space`/`Backspace` to reset) - so both
grips now bind the same three keys rather than inventing a fourth convention. The labels changed too, to
the phrasing the panel resizer already used: **"(Enter or double-click to reset)"**. Saying only
"double-click" would have left the label honest about the pointer and silent about the key.

The reset deliberately does **not** call `markKbResize`: a reset is one discrete action, not a run of
steps, so its store write should land immediately rather than 180ms later.

### #573 - End was the bound, not a destination

`End` on the height grip resolved to `heightCeil`. With `heightMax={false}` that is `H_SANITY` = **10000**,
so one keystroke made the grid 10,000px tall - about nine and a half screens. Recoverable, but not
plausibly what anyone means by End, and under the default ceiling the same key does something genuinely
useful: "as tall as my window".

It now resolves to `Math.min(heightCeil, viewportCeil)`. Under the default ceiling those are the same
number, so nothing changes for most grids; for a numeric `heightMax` below the viewport, nothing changes
either. The drag and the arrow keys still go all the way up - End simply stopped being the only way to
reach somewhere nobody wanted to be.

`aria-valuemax` still reports `heightCeil`, because it describes the **range** the control really has. That
leaves End not bound to the maximum, which is the opposite call to the one taken for the **row** grip,
where End remains `ROW_H_MAX`. The distinction is whether there is a better destination to prefer: a row
has none, while the window is this control's own default ceiling, and with `heightMax={false}` the number
End used to reach is a sanity guard rather than a design choice.

The issue also flagged a second half, and was right that the two had to be decided **together**: the
viewport-measure effect is gated on `heightResize` alone, so with any `heightMax` set it did a `setVhCap`
and a re-render per window-resize event for a value the ternary then discarded. Gating it on
`heightMax === undefined` would have been correct *before* this change. It is wrong *after* it: End now
reads `viewportCeil` for every value of `heightMax`, so the measurement is load-bearing again and the guard
would have broken End in exactly the `heightMax={false}` case the issue was about. It stays ungated, with a
comment saying why, and a test resizes the window to prove the dependency is real.

## What a reorder actually was - `onRowOrderChange`'s second argument (#583)

`onRowOrderChange(keys)` received the resulting flat key order and nothing else. For nested data that is
**lossy**, in two ways that compound.

Dropping a row **onto** a leaf and dropping it **between** that leaf and the next produce a byte-identical
key array, while the two outcomes the user wanted sit at opposite ends of that gap's legal depth range. And
an adjacent swap is equally "the upper moved down" and "the lower moved up" - one outcome for a flat list,
two different trees for a nested one. Hosts were recovering the grabbed row by reaching into the DOM
(`onDragStartCapture` for the mouse, the `data-row-grabbed` attribute for the keyboard) for something the
component already knew.

**(a) The context.** Both commit paths - the pointer drop and the keyboard drop - now pass a second
argument:

```ts
onRowOrderChange?: (keys: Array<string | number>, ctx?: RowOrderContext) => void
```

```ts
interface RowOrderContext {
  moved: string | number;                          // the row the user actually moved
  over: string | number | null;                    // the row it was dropped on or beside
  after: boolean;                                  // whether it landed after `over` in the flat array
  position: "before" | "into" | "after";           // which band of `over` the gesture ended in
}
```

`moved` alone resolves the adjacent-swap ambiguity and removes the DOM reach-around. The parameter is
optional, so existing one-argument handlers are unaffected - though note that a test asserting exact call
arguments does see the change, which is how `tests/datatable-roworder-reset.test.jsx` earned its update.

**(b) The third drop zone - `rowDropInto`.** Opt-in, and a no-op without `rowReorder`. With it on, a row
splits **25 / 50 / 25** into before / into / after: the usual tree split, with a middle band wide enough
that "drop it on that row" is the easy gesture rather than a sliver. The into band paints a **fill** rather
than an edge line, because the gesture means inside, not between.

The component has no model of hierarchy and does not acquire one. It **reports** the zone through
`position`, and an `"into"` drop places the row in the flat slot a first child occupies - immediately after
its new parent. What nesting means for the data is the host's to decide.

The keyboard equivalent was the part the issue called "more design than code", and it is a proposal rather
than a settled convention: in grab mode the **right** arrow nests and the **left** arrow comes back out,
mirrored under RTL, announced through the same live region as the up/down moves, and the grab announcement
names the key only when the prop is on. Right-for-depth is what tree widgets use. It is implemented rather
than deferred because shipping the pointer half alone would have been #572's fault all over again - a
gesture only a mouse can perform - and because the prop is opt-in, so the shape can change without
breaking anyone.

One implementation note. jsdom implements no `DragEvent`, so `fireEvent.dragOver` silently drops
`clientX`/`clientY` and every drop lands in the first band; the zone tests dispatch a real `MouseEvent`
typed `"dragover"`, which does reach React with its coordinates. The component also stopped relying on that
accident: a rect with no height, or an event with no coordinates, resolves to the first band explicitly
rather than through `NaN` comparisons happening to be false.

### What the review of all this caught

The seven fixes above went in as one commit and were then re-reviewed adversarially, one agent per
issue plus a cross-cutting critic. Four real defects came back, none of which any guard in the repo
would have caught. They are recorded here because three of them are the same mistake in different
clothes: **a promise written in one place and not kept in another** - which is exactly what #570 was.

- **A row could be dropped inside itself.** `onRowDrop` has always refused `fromKey === targetKey`;
  `commitRowMove` never did. Grabbing a row and dropping it on its own slot resolved the target to the
  grabbed row, `indexOf` returned -1 after the splice, `insertAt` fell back to `base.length`, and the
  row was silently relocated to the **end** of the order. That array bug predates #583; what #583 did
  was make it *reportable* - `ctx` came back with `over === moved` and `position: "into"`, so a host
  doing `reparent(ctx.moved, ctx.over)` would build a cycle. Both paths now refuse it, and on the
  keyboard the nest key is refused at the point where a reason can be announced.

- **The documented RTL mirroring of the nest gesture was dead code.** It called the component's shared
  `isRtl()`, which measures the *filter popover* - never mounted during a row grab, since opening it
  moves focus off the handle and `onBlur` clears the grab. So `ArrowRight` nested under `dir="rtl"`
  too, while the d.ts and this file said otherwise. Direction is now read from the handle itself.

- **The drop indicator painted on the row being dragged.** `dragover` fires on the drag source, and
  the pointer starts inside the source row's own middle band, so the grabbed row drew a full-row
  "into" fill promising a nest that `onRowDrop` then refuses. The `before`/`after` cousins had the
  same missing `rowDrag.from !== k` guard, but they only ever drew a 3px edge line on an outer
  quarter; at half a row and a fill it became impossible to miss. All three are guarded now.

- **Adding `resizing` to the gate made the gate itself a change.** A flag's true-to-false toggle is a
  dependency change, so a bare *click* on a column resizer - and the two clicks preceding a
  double-click auto-fit - re-ran the persist effect and emitted a snapshot identical to the previous
  one: three writes where 1.55.0 produced one. For the server-persisting host #570 was filed for that
  is the wrong direction. `writeStore` now skips a snapshot identical to the last one written, which
  also makes `onStateChange`'s own wording ("whenever the view state changes") true rather than
  approximate.

Two smaller ones from the same pass: the #571 pending flag no longer piggybacks on `kbTimerRef`, which
the timer callback zeroes *before* React commits, leaving a sub-millisecond window where "pending"
read false while the write was still outstanding; and `tests/types/polymorphic.tsx` - the compile-only
fixture `npm run typecheck` runs - had never named Badge or Tag, so #574's entire type surface could
have been arbitrarily wrong with every check in the repo green.

## Row selection the host can correct — `isRowSelectable` / `selectedKeys` (#540, #541)

`checkboxSelection` was one boolean for the whole grid and the selection was internal-only. Two separate
holes followed, and both only showed up after a click.

**`isRowSelectable(row, index)`** — a grid whose rows are not uniformly actionable can now say so. A row
returning `false` renders a disabled checkbox, is skipped by select-all, and never enters the selection that
`batchActions`, `selectionSummary` and `onRowSelectionChange` receive. Before it, a tombstone row with its
per-row actions correctly withheld still got an identical checkbox, and the repair had to be written into
every batch action, re-deriving eligibility from the `rows` argument and joining it to `keys` on an assumed
`r.id` — per action rather than per grid, and unable to reach the checkbox at all, so "3 selected" could mean
one deletable row.

Pair it with **`rowSelectionDisabledReason(row, index)`** for the checkbox's own tooltip, by the same
argument `disabledReason` (#479) makes for a batch button. The box is rendered rather than removed (an absent
box in one cell of a checkbox column reads as a rendering fault) and is `aria-disabled` rather than natively
disabled, so it stays in the tab order and the reason is keyboard-reachable.

A row that becomes unselectable **while ticked** is dropped from the reported selection too — no gesture
guard can cover that, because the row was legitimately selectable when it was ticked. In `serverMode` an
off-page key is absent from `rows`, so it is left alone rather than silently discarded.

**`selectedKeys` + `onSelectionChange`** — the same uncontrolled/controlled split `page`/`onPageChange` has.
Without it a host could only *clear* the selection, and only from inside a batch action's `onClick`: every
write was a user gesture, so an ordinary host-driven `rows` refresh left ticked keys with no row to untick
them from. `onRowSelectionChange` cannot close that — it is an output, and it is guarded on a keys-only
signature, so it does not even re-fire when `rows` is replaced. It keeps firing as the observation hook it
has always been; `onSelectionChange` is the write-time report.

`CardGrid` has the same `selectedKeys`/`onSelectionChange` pair (#541), and additionally refreshes a
`retainSelectedRows` row object whenever its key reappears on a rendered page — it used to be written at
toggle time and never refreshed, so a still-selected key resolved to the object it had before the host's
update. **`isRowSelectable` and `rowSelectionDisabledReason` reached `CardGrid` in #582**, with the same
signatures and the same semantics: guarded at the write as well as at the control, select-all measured
against the selectable rows only, and a row that becomes unselectable while ticked dropped from the
report (except in `serverMode`, where an off-page key is absent from `rows` and cannot be judged). The
asymmetry was a trap in its own right — a reader who knew the prop from `Datatable` reached for it on
`CardGrid`, got a type error, and the fix they then reached for was a silent re-implementation beside the
grid rather than a prop. `CardGrid` additionally passes `selectable` and `disabledReason` as part of
`renderCard`'s third argument, so a host drawing its own control is handed the verdict instead of holding
a fourth copy of the predicate.

## Row virtualization (windowing)

Opt in with `virtualized` to render only the rows near the viewport for large client datasets.

```jsx
<Datatable columns={cols} rows={bigRows} pageSize={0} height={520} virtualized />
```

How it works:

- **Gate.** Windowing is active when `virtualized` is true, row grouping is **not** active, and the
  table is not in `loading`/skeleton state. Row grouping and virtualization are mutually exclusive by
  design — group/subtotal rows interleave with leaf rows and don't fit the flat windowed list (this is
  structural, not a row-height limit) — and that combination now emits a dev warning naming the
  grouping, rather than silently rendering every row.
- **Pagination is not part of the gate (#589).** It used to be: windowing required `pageSize={0}`.
  The reasoning was that "a paginated slice is already small", which holds for a small page size and
  fails for the case people actually hit — a very large `pageSize` is how you say *"never split this
  list"*, which for a tree is not a preference at all, since the indent and connector glyphs only
  mean anything in stored depth-first order. So the one prop that asks for windowing went unread on
  exactly the grids that needed it most: the filer measured **4,691 ms of Rendering against 11 ms of
  Scripting** on two grids laying out ~15,000 `<td>` inside their 440px scroll windows.
  A paginated grid now windows **within its current page**. That needed no new windowing maths:
  `middleRows` — what `offsets` is built over — has always been the current page's rows, so the window
  simply never contains a row the page does not. `pageSize` means page size, `virtualized` means
  window, and the two no longer interact.
- **An expanded `renderRowDetail` panel counts toward its row's height (#589).** The panel is its own
  `<tr>`, so when the measure pass kept one height per key it recorded the panel's height *instead of*
  the row's and `offsets` under-measured the pair. Expanding a row then left every spacer short, the
  scrollbar stopped agreeing with the content, and a reveal past the expanded row landed hundreds of
  pixels high. The panel now carries its row's `data-vrow` and the measure pass **sums** every `<tr>`
  tagged with a key, so the row and its panel measure as one band.
- **Variable row heights are supported.** Rows do **not** have to be uniform — tall `renderCell`
  content, `wrapText` columns, and drag-resized rows all work. After each render a `useLayoutEffect`
  measures every windowed row (`tr[data-vrow]`, by `offsetHeight`) and caches its height in a `Map`
  keyed by the row's **stable key** (`keyOf`). A `Float64Array` prefix-sum of those heights
  (`offsets[i]` = the y of row *i*'s top) gives exact cumulative offsets; it is rebuilt only when the
  row set or a measurement changes, never on scroll.
- **Estimated row height** (`rowHeight`, default the density preset `compact 36 / standard 44 /
  comfortable 56`) is now only the placeholder for rows **not yet measured** — they refine to their
  real height the first time they scroll into view. It no longer has to match the rendered height for
  the scrollbar to be correct; a good estimate just reduces first-paint jitter.
- **The window** is computed from the scroll container's `scrollTop` (tracked via `onScroll`) and the
  measured viewport height (a `ResizeObserver` on the `.twc-dt__scroll` element), then **binary-searched
  against `offsets`** (O(log n) per scroll) for the rows intersecting `[scrollTop, scrollTop + vh]`.
  Rows `[start - overscan, end + overscan]` of the **middle** (non-pinned) rows render; a top spacer
  `<tr>` of `height = offsets[start]` and a bottom spacer of `totalHeight - offsets[end]` keep the
  scrollbar exact.
- **Pinned rows** (`rowPinning`) always render in their sticky bands — only the scrollable middle band
  is windowed. The sticky header cooperates because it lives outside the windowed `<tbody>` rows.
- **Selection & inline edit keep working** because they key off the row **id** (`rowKey`), not the
  rendered index — a windowed-out row that's selected stays selected when it scrolls back in.

Props: `virtualized` (`false`), `overscan` (`8`), `rowHeight` (density default).

Known trade-off: roving-tabindex grid keyboard nav (`ArrowUp`/`Down` between cells) can only reach the
rows currently in the window; this is the standard virtualization compromise.

## Expandable / collapsible rows — `renderRowDetail` (#350, first pass)

Give each row an expand/collapse chevron that reveals a **full-width detail panel** beneath it. Supply
`renderRowDetail(row) => React.ReactNode`; returning `null`/`undefined` makes that specific row
non-expandable (no chevron). Presence of the function enables a **leading chevron column** (leftmost, sticky,
`EXP_W` = 44px, folded into `numLeft`/`leadW` so every downstream offset — checkbox `x`, row-number `x`,
pinned-column offsets, min-width — shifts automatically) plus a `.twc-dt__detail-row` `<tr>` whose single
`<td colSpan={totalCols}>` holds the panel.

- **State.** Uncontrolled by default (internal `Set` of `keyOf` keys). Pass `expandedRowIds` (a controlled
  array of keys) to control it; `onExpandedRowsChange(ids)` fires the next full key array on every toggle
  (always, controlled or not) — mirroring the `activeRowId` / `page` controlled pattern.
- **Interaction.** The toggle is a real `<button>` (with `e.stopPropagation()`), so `handleRowClick`/
  `handleCellClick`/`onGridKeyDown`'s existing `closest("button, …")` guards already keep it from
  selecting/editing the row. `aria-expanded` + `aria-controls` wire the toggle to the panel; the detail `<td>`
  carries **no** `data-r`/`data-c`, so roving grid keyboard nav skips it and the leaf row-index model is
  unchanged. `totalCols`, `aria-colcount`, and per-cell `aria-colindex` each gain `+ (hasRowDetail ? 1 : 0)` — since #626 all three read one hoisted set of lead-column counters, so they cannot gain it separately.
- **First-pass limits (to revise later).** Not wired into **virtualization** (the detail row's height isn't
  measured by the windowing math → scroll drift when `virtualized`); excluded from **pivot** mode; a **pinned
  (sticky) row** shows no panel (`!pinSide`) though it still renders the empty chevron cell for alignment; and
  expansion is **not** persisted via `stateKey`. Grouping works (detail row lives inside the row's Fragment).

Props: `renderRowDetail`, `expandedRowIds`, `onExpandedRowsChange`. Tests: `tests/datatable-row-detail.test.jsx`.
Site: DatatableVariations "Expandable / collapsible rows".

## Server-mode lazy row-tree — `getRowCanExpand` (#359)

Where `renderRowDetail` (#350) reveals a bespoke full-width **panel**, a row-tree reveals **child data rows in
the same columns** (their own editable/mappable/pinnable/selectable cells align with the parent). It **reuses
the whole #350 chevron machinery** — the same leading sticky chevron column, `expandedRowIds`/
`onExpandedRowsChange`, and internal expanded `Set`; when `getRowCanExpand` is absent nothing changes.

- **`getRowCanExpand(row) => boolean`** draws the chevron on a parent **data** row (independent of
  `renderRowDetail`). A row is expandable if `renderRowDetail(row) != null` **or** `getRowCanExpand(row)`;
  a row-tree parent renders **no** detail `<tr>` — its children are real rows.
- **Server mode (the primary case).** The grid never fetches children. The expanded key set is folded into the
  `onServerChange` query as **`expanded`** (a `DatatableQuery` field), so toggling a parent re-emits the query
  (debounced) and the host returns the parent + its children **inline** in `rows` — flattened, each carrying
  its depth. The host owns paging: set **`rowCount` to the flattened visible count** (a collapsed parent is one
  row). Selection/inline-edit of children is the host's concern (the grid iterates the page's top-level rows).
- **Client mode.** **`getSubRows(row) => T[]`** supplies children directly; the grid splices them in as
  first-class rows immediately after an expanded parent. They're spliced **after** pagination (so they don't
  consume the parent's page budget) and are therefore **not** independently sorted/filtered — parent order
  governs, matching MUI tree data.
- **`getRowDepth(row) => number`** (server) or the client splice sets the nesting depth; the **first data
  cell** is indented `depth × 20px` so nested rows read as a tree.
- **Key stability:** tree rows need stable unique keys (`rowKey`/`id`) — a child reusing an id collides in the
  expanded/selected sets. **Limits (shared with #350):** not yet supported with `virtualized`, `rowGrouping`,
  or pivot; no chevron on a pinned (sticky) row.

Props: `getRowCanExpand`, `getRowDepth`, `getSubRows` (+ shared `expandedRowIds`/`onExpandedRowsChange`);
`DatatableQuery.expanded`. Tests: `tests/datatable-row-tree.test.jsx`. Site: DatatableVariations
"Lazy row-tree (expandable parent rows)".

## Keyboard row reorder

`rowReorder` already made the whole row mouse-draggable. It now also renders a **focusable drag handle**
(grip icon, in the checkbox cell, or before the first cell when there's no checkbox column) for a
fully keyboard-driven reorder, mirroring the Kanban grab pattern:

- **Enter / Space** on the handle *grabs* the row (visually marked, `aria-pressed`).
- **ArrowUp / ArrowDown** move the grabbed row among the other rows.
- **Enter / Space** *drops* it, committing through the same `setRowOrder` / `onRowOrderChange` path as
  drag-drop. **Escape** cancels. Focus is restored to the moved row's handle.
- Every step is announced through a visually-hidden `role="status" aria-live="polite"` region
  (`.twc-dt__sr`).

When the grip lands **in the checkbox cell** (i.e. `checkboxSelection` is also on), that one leading
pinned cell now has to hold grip + gap + checkbox. Its width comes from a single `CHK_W` constant
(`checkboxSelection ? (rowReorder ? 68 : 44) : 0`) used at every leading-cell site — header select-all,
body, skeleton, empty — **and** as `numLeft`/`leadW`, so the row-number column and every pinned-column
offset shift with it and stay aligned. `CHK_W` keys off the static `rowReorder` prop (not the runtime
`canReorderRows`), so the column width doesn't jump when sorting/grouping temporarily hides the grip
(#261 — without the widening, the cell's `overflow: hidden` clipped the checkbox).

The `grab`/`grabbing` cursor is scoped to the **grip handle** (`.twc-dt__row-handle`), not the whole row
(#263). The `<tr>` stays `draggable`, so a mouse drag from anywhere on the row still reorders it — but only
the handle presents the grab affordance, so hovering a normal data cell keeps the default cursor rather than
reading as draggable.

Like drag reorder, it's disabled while sorting or grouping (`canReorderRows`).

### Row pinning needs a row ⋮ menu to host its items

"Pin to top" / "Pin to bottom" are injected into a row's **actions overflow (⋮) menu** by
`renderActions` (`canPinRows` appends them to whatever `getActions` returns). That menu only exists on
an `actions`-type column — so a table with `rowPinning` but **no** actions column had no ⋮ menu and the
pin items were unreachable. The `cols` memo now appends a minimal trailing actions column
(`field: "__pinactions__"`, header **"Actions"** to match an explicit actions column,
`getActions: () => []`) when `rowPinning` is on and the consumer didn't supply one; with `canPinRows`
the pin items make its menu non-empty, so every row gets a ⋮ → Pin to top/bottom. The synthetic column
is excluded from the Columns panel and skipped when an actions column already exists (no duplicate).

## Keyboard column reorder

Columns have long been reorderable by dragging the header label (HTML5 drag, gated on
`!disableColumnReorder` and only for unpinned, non-`actions` columns). The header **column menu**
(the `⋮` button → `.twc-dt__pop` `role="menu"`) now also exposes a keyboard-accessible path with two
items:

- **Move left** / **Move right** — shift the column one slot earlier/later among the *movable middle*
  columns (the visible, unpinned, non-`actions` band — the exact set the drag path rearranges).
- They go through the same internal `order` state (`setOrder`) the drag handler mutates via the shared
  `moveCol(field, dir)` helper. Column order is internal-only — there is **no** `onColumnOrderChange`
  prop to reuse (unlike rows' `onRowOrderChange`), so nothing else needs wiring.
- The items only render when reordering is enabled and the column is in the movable band (same gate as
  the draggable header). **Move left** is `disabled` on the first movable column and **Move right** on
  the last, so a column can never move into a pinned band. Disabled items are skipped by the menu's
  roving focus (`[role="menuitem"]:not([disabled])`).
- Choosing an item closes the menu (like every other column-menu action) and announces
  `"Moved <column> left/right."` through the same visually-hidden `.twc-dt__sr` live region used by row
  reorder.

No new public prop: this reuses `disableColumnReorder` and the existing reorder state.

The `grab`/`grabbing` cursor is scoped to the header **grip** (`.twc-dt__grip`), not the whole header
label (#267, the column analog of #263). The label keeps its `cursor: pointer` (it's the sort click
target) and stays `draggable`, so a mouse drag from anywhere on the header still reorders the column —
but only the grip presents the grab affordance, so a plain hover to read the label, sort, or open the
⋮ menu keeps the normal cursor instead of reading as draggable.

## Column sizing & narrow columns (#227 / #228 / #229)

A small, fixed column — a row-number/ordinal, a status dot, a tiny badge — was awkward: the only
widths were hard-coded px (truncates the header if too small) or the wasteful 160px default, and its
header ⋮ menu always offered **Wrap text** plus two dead **Move** entries. Three column-level knobs fix this:

- **`width: "auto"`** (`DatatableColumn.width` is now `number | "auto"`). "auto" resolves to the header's
  **intrinsic** width — `AUTO_CHROME` (74px: th padding + the sort icon + the menu button, reserved even
  when hidden) plus `≈8px × label length` — so a 2-char "No" header lands at ~90px and never ellipsizes.
  It's a deterministic, SSR-safe estimate (no layout measurement); **double-click the resize grip** still
  does a pixel-exact content fit (`autoFitColumn`, which measures the real cells).
- **`minWidth` / `maxWidth`** (px) clamp the resolved width — the auto estimate, an explicit px `width`,
  **and** a user drag/keyboard resize all pass through `clampWidth` (min wins over max, floor 40px). This
  is centralized in `widthOf` / `intrinsicWidth`; the resize handlers base off `intrinsicWidth(c)` so an
  `"auto"` column resizes from its computed width (previously `"auto" + delta` → `NaN`).
- **`wrappable: false`** (#227) removes just the **Wrap text / Unwrap text** item from the ⋮ menu, matching
  the existing `groupable` / `pinnable` / `reorderable` per-column gates. Combined with those, a column can
  expose **only Sort + Hide**.
- **#228 (bug):** the **Move left / Move right** items now also check `c.reorderable !== false` **and**
  `movableMidFields.length > 1`, so a non-reorderable (or otherwise non-movable) column **omits** them
  entirely instead of rendering them greyed/disabled — consistent with how Group/Pin/Hide behave.

```tsx
{ field: "seq", headerName: "No", width: "auto", minWidth: 88,
  groupable: false, pinnable: false, reorderable: false, wrappable: false } // menu: only Sort + Hide
```

## A disabled row action still lit up on hover (#650 guard)

Both of the action button's hover rules — `.twc-dt__act:hover` and the danger variant
`.twc-dt__act[data-danger="true"]:hover` — painted over the disabled look with no exclusion, so a refused
action invited a click. The button marks itself with `aria-disabled` rather than the native attribute (it
stays focusable so its label is reachable), and `[aria-disabled="true"]` is what the dimming keys on, so
both rules now carry `:not([aria-disabled="true"])`. Neither was reported: they came out of the
barrel-wide sweep in `tests/attribute-ownership.test.jsx`, which reads every `(class, attribute)` pair the
component CSS selects on and asks whether each hover rule excludes the disabled one.
See [attribute-ownership.md](./attribute-ownership.md).

## ARIA menu semantics for the floating menus

The three `.twc-dt__pop` menus — **column-header menu**, **row-actions overflow menu**, and the
**export-format menu** — are now proper ARIA menus:

- Container has `role="menu"`; each `.twc-dt__mi` item has `role="menuitem"`.
- On open, focus moves to the first item; on close (item chosen, Escape, or Tab), focus returns to the
  trigger.
- **ArrowUp / ArrowDown** rove between items (wrapping), **Home / End** jump to first/last,
  **Escape** closes.
- Each trigger (column ⋮ button, row "More actions", export chevron) advertises `aria-haspopup="menu"`
  and reflects `aria-expanded`.

These are presentation/a11y-only changes — click behavior and the existing outside-click/Escape
dismissal are unchanged.

### Mutual exclusion between overlays

The grid has several independent floating overlays — the **column-header menu**, the **row-actions
overflow menu**, the **filters panel**, and the **export-format menu**. Opening any one now
**dismisses every other**: each trigger's `onClick` clears the sibling overlay state *and* calls its
`close*()` floating-dismiss helper before opening itself. Previously, opening the column menu while a
row menu was open (or vice-versa) left the first one stranded on screen, because each overlay only
closed itself on its own outside-click. Now there is at most **one** `.twc-dt__pop` /
`.twc-dt__filters` open at any time.

### Floating popovers track the trigger on scroll

Every grid popover (`.twc-dt__pop`, the filter/agg/pivot panels, the batch editor) is
`position: fixed`, positioned by the internal **`useFloating`** hook from the trigger's
`getBoundingClientRect()`. It originally computed that **once at open**, so scrolling the page left the
fixed popover frozen at its open-time viewport coordinates while the trigger scrolled away — the
popover visibly detached and floated in the wrong place. `useFloating` now keeps a ref to the trigger
and, while open, listens to `scroll` (with `capture: true`, so scrolling *any* ancestor — the page,
the grid's own `__scroll`, a modal — counts) and `resize`, **re-placing** the popover so it tracks the
trigger; if the trigger scrolls fully out of the viewport it **closes** instead. This matches the
pattern the shared overlay components (Menu, Popover, Select/MultiSelect/Combobox, AvatarMenu) already
used — the Datatable hook was the lone exception. Relatedly, the batch editor closes itself if the
selection empties while it is open (no more "Edit 0 selected rows").

### Column auto-fit (double-click the resize handle)

The header resize handle (`.twc-dt__resizer`) still drags to resize, and now **double-clicking** it
(or focusing it and pressing **Enter/Space**) auto-fits the column to its content, Excel-style.
`autoFitColumn(field, thEl)` measures the **widest content** among the header and the currently
**rendered** body cells of that column: each cell's content is cloned into an off-screen,
`white-space: nowrap`, unconstrained `<div>` and its `scrollWidth` is read, so it works for plain text,
numbers, and `renderCell` output (badges, avatars) alike — and because it measures the *natural* width
(not the clipped `scrollWidth` of the live cell) it can **shrink** an over-wide column as well as grow a
truncated one. The result is `clamp(72, content + cell padding + 6, 640)` written into the same
`widths` state the drag path uses. Only rendered rows are measured (the current page / virtualization
window), which is the standard grid trade-off. Gated by the same `disableColumnResize` / per-column
`resizable` flags as drag resize.

### Wrap text (column ⋮ menu)

A **Wrap text** toggle in each non-actions column's header menu makes that column's cells flow onto
multiple lines (the row grows **down**) instead of clipping to one line with an ellipsis. State lives
in a `wrapped` Set of fields (seeded from a column's `wrapText` prop, toggled live from the menu); a
wrapped column's `<td>` gets `data-wrap="true"`, which the CSS turns into
`white-space: normal; word-break: break-word; overflow-wrap: anywhere; vertical-align: top` with a bit
of block padding. The cell keeps its `height: var(--_rowh)` — but `height` on a table cell is a
**minimum**, so single-line cells are unchanged while taller content grows the row. The menu item
reads "Wrap text" / "Unwrap text" and is gated to `c.type !== "actions"`. Wrapping makes rows
variable-height, which **now works with `virtualized`** too — windowing measures and caches each
row's real height (see "Row virtualization"). (Row grouping is still mutually exclusive with
virtualization, but for a structural reason, not row height.)

### Pinning from the Columns panel

Columns can be pinned two ways: from a column header's **⋮ menu** ("Pin to left/right"), and — added
because the header menu is only reachable when that column is **scrolled into view** — from the
**Columns** toolbar panel. In a narrow layout the grid shows only a few columns at a time, so a column
scrolled off to the right has no on-screen ⋮ button and *felt* unpinnable; the panel lists **every**
column regardless of scroll, and each non-`actions` row now carries **pin-left** / **pin-right** icon
buttons (`.twc-dt__col-pin`, `data-on` = active) beside its visibility switch. Both paths call the same
`setPin(field, side)`, so state stays consistent. The buttons `stopPropagation` so a click pins rather
than toggling the row's visibility, and the wrapper is `draggable={false}` so it doesn't start a column
drag-reorder.

**Cursor over the interactive controls.** The panel row (`.twc-dt__col-row`) is `draggable` for
reorder, so its body shows `cursor: grab`. The click-target controls inside opt out of that: the pin
buttons (`.twc-dt__col-pin`) and the visibility switch (`.twc-dt__sw`) both use `cursor: pointer` (the
switch previously inherited the row's `grab`, which read as "drag" while hovering a toggle); a disabled
switch (`aria-disabled`) resets to `default`.

**Pinned + editable cells must stay sticky.** A pinned cell relies on `position: sticky` to line up
with its (also sticky) header. The editable-cell rule `.twc-dt__td[data-editable="true"]` sets
`position: relative` at **equal specificity** but **later** in the stylesheet, so for a column that is
both `editable` and pinned the body cells lost `sticky` and drifted out of alignment (the header pinned
correctly, the data column underneath did not — e.g. the "Status" header ending up over a different
column's values). Fixed with a higher-specificity re-assert:
`.twc-dt__td[data-pin][data-editable="true"] { position: sticky; }` (sticky still anchors the
absolutely-positioned edit hint). Any future per-cell rule that touches `position` must keep pinned
cells `sticky`.

### Auto row numbers (`rowNumbers`)

`rowNumbers` adds a leading **`#`** gutter that auto-numbers rows. It's a special sticky-left column
(class `.twc-dt__rownum`, fixed `NUM_W = 56px`), rendered **after** the checkbox column and **before**
the data columns — not part of `columns`, not sortable/hideable/reorderable. The leading offset for
pinned-left data columns is `leadW = (checkboxSelection ? 44 : 0) + (rowNumbers ? 56 : 0)`, and the
number column itself is pinned at `numLeft = checkboxSelection ? 44 : 0`; the edge shadow moves to
whichever leading column is right-most. The displayed value is
`(paginated ? page × pageSize : 0) + rowIndex + 1`, so numbering **follows the current sort/filter
order and continues across pages** (page 2 of a 10-row page starts at 11; server mode uses the current
page index, since that is exactly the offset the server was asked for). It read
`(paginated || serverMode) ? …` until #620 — see the follow-up under *Server mode* for why that extra
leg was compensation for a bug rather than a rule. Header/skeleton/aggregation-footer all get a
matching cell so columns stay aligned, and `totalCols` (group rows, empty state, virtualization
spacers) counts it.

The cells are `aria-hidden`, on the stated reasoning that "screen readers already get each row's
position from `aria-rowindex`, so the gutter is purely visual". **Until #621 that premise was false in
server mode**, and the gutter is the reason it mattered: the library hid the number that was right and
announced a wrong one in its place. See *Row position for assistive technology* below.

**Show/hide at runtime.** The `rowNumbers` prop is only the *initial* state: rendering reads a
`showRowNum` state (seeded from the prop), and when the feature is enabled the **Columns** toolbar
panel gets a "Row number" entry with a visibility switch (gated by the panel's search via
`rowNumMatch`). The `#` header also has its own **⋮ menu** with a "Hide column" item; both paths set
`showRowNum`. Toggling it off just stops rendering the gutter — the leading offsets, `totalCols`, and
edge-shadow all key off `showRowNum`, so the rest of the grid re-flows with no other change. The
header menu reuses the shared `colMenu` state with a `"__rownum__"` sentinel field (branched before
the normal `colByField[...]` lookup, which would otherwise be undefined for the gutter).

### Row position for assistive technology — `aria-rowindex` / `aria-rowcount` (#621)

`aria-rowcount` has always been **global**: in server mode it reads `rowCount`, the server's total. The
per-row `aria-rowindex` gated on `paginated && !serverMode`, so it dropped its page offset in exactly
the mode where the attribute carries weight — MDN notes these attributes matter chiefly for *partially
loaded or virtualised* grids, which is to say server mode is the case they exist for, and it was the
case that was wrong. Measured against `dist/index.mjs`, one column plus `rowNumbers`:

| config | `aria-rowcount` | body `aria-rowindex` | gutter | |
| --- | --- | --- | --- | --- |
| `serverMode pageSize={10} page={300} rowCount={5000}` | `5001` | was `2–11`, now **`3002–3011`** | `3001–3010` | fixed |
| `serverMode pageSize={10} page={3} rowCount={40}` | `41` | was `2–11`, now **`32–41`** | `31–40` | fixed |
| `serverMode pageSize={10} page={3}`, **no `rowCount`** | was `11`, now **`-1`** | `32–41` | `31–40` | fixed |
| client `pageSize={10} page={3}` | `41` | `32–41` | `31–40` | already right |
| either mode, `pageSize={0}` | `41` | `2–41` | `1–40` | already right |
| `serverMode pageSize={0}`, **no `rowCount`** | `41` | `2–41` | `1–40` | regressed, then fixed |
| `serverMode rowCount={45} pageSize={10} page={4}`, 10 **stale** rows | was `46`, now **`51`** | `42–51` | `41–50` | fixed |
| `rowCount={"40"}` (a numeric string) | was `401`, now **`41`** | `2–11` | `1–10` | fixed |
| flat mode, **no rows** | was `1`, now **`2`** | `2` (the empty-state row) | — | fixed |
| **row tree**, no rows | was `1`, **still `1`** until the follow-up, now **`2`** | `2` (the empty-state row) | — | #622 follow-up |
| `showAggregation`, 4 rows, `pageSize={0}` | was `5`, now **`6`** | `2–5`, `<tfoot>` **`6`** | `1–4` | #622 |
| `showAggregation`, `pageSize={10} page={2}` | was `41`, now **`42`** | `22–31`, `<tfoot>` **`42`** | `21–30` | #622 |
| `showAggregation` + row tree, `pageSize={2} page={4}`, 3 expanded | was `14`, now **`15`** | `13–14`, `<tfoot>` **`15`** (not `12`) | — | #622 |
| `loading` | unchanged | header only — the 8 skeleton rows are `aria-hidden` now | — | #622 |

A screen reader on page 301 of a 5,000-row grid used to hear *"row 2 of 5,000"* for every first row.

**The index now reads `paginated ? pageVal * sizeVal : 0`** (`Datatable.jsx:5433`; the count is the
`ariaRowTotal` at `:3023`, gated by `rowTotalUnknown` at `:2862` and emitted at `:5857`), which is the same
expression the row-number gutter uses since the #620 follow-up — so the two lines agree instead of
contradicting each other, and `index === gutter + 1` holds in every mode (the header row is
`aria-rowindex={1}`, and ARIA counts it). There is a test asserting that identity across all seven
mode combinations, because it is the identity the `aria-hidden` gutter depends on.

**`aria-rowcount` had to learn to say "I don't know".** Making the index global exposed a latent
contradiction the issue called out as the one thing that blocks a naive fix: in server mode *without*
`rowCount`, `serverTotal` falls back to the rows it was handed — the current page — so page 3 would have
reported indices `32–41` against a count of `11`, and [MDN][mdn-ri] requires the index to be **≤ the
count**. The grid now emits `aria-rowcount="-1"`, ARIA's own sentinel for an unknown total, when
`serverMode && rowCount == null && paginated`. Note `== null`, not falsy: `rowCount={0}` is a *known*
total of zero. Client mode never reports `-1` — it can always count.

The third term, `paginated`, is **not** belt-and-braces, and the first cut of this fix shipped without
it. With `pageSize={0}` server mode has asked the host for *every* row (#620's contract), so the rows in
hand **are** the total and the index offset is `0` — the overflow the sentinel exists to prevent cannot
arise, and emitting it threw away a total the grid knew: an adversarial review measured `-1` where the
commit before it had correctly reported `41`. The invariant test that would have caught it
(`max(index) ≤ count` → `41 ≤ -1`) had no case for it, because every "no pagination" fixture in the
suite passed a `rowCount`. Three of them now deliberately omit it.

**Two more ways the count could be wrong, from the same review.** `aria-rowcount` has to bound what is
actually *rendered*, which `totalRows` alone does not:

- **A stale page can outrun the total.** #252 documents the window: in server mode a page change keeps
  the previous page's rows on screen for a beat while `pageVal` has already jumped, so
  `rowCount={45} pageSize={10} page={4}` with page 0's ten rows still mounted produced indices `42–51`
  against a count of `46`. The footer carries a `Math.min(…, totalRows)` clamp for exactly this window,
  but the index **cannot** take the same clamp — clamping repeats an index and ARIA requires each to be
  strictly greater than the last — so the count rises to meet the index instead. Outside the transient
  the term is a no-op (`offset + leafRows.length ≤ totalRows` whenever the rows match the page) and it
  corrects itself the moment the fetch lands.
- **An empty grid renders a row and did not count it.** The empty state is modelled as a real
  `role="row"` with `aria-rowindex={2}`, so a grid with no rows declared `aria-rowcount="1"` — the
  header alone — beside a row calling itself number 2. Counted now (so an empty grid reports `2`),
  rather than stripping the index, because the row genuinely is one.

**And `rowCount` is coerced before it is added to.** It is never coerced on the way in, so a host that
read its total out of a JSON header and passed the string `"40"` made the `+ 1` for the header row a
*concatenation*: `aria-rowcount="401"`. `Number(totalRows) || 0` now fronts it.

**What was deliberately left alone:**

- **The row-tree branch.** `treeSeqByKey` is a separate global walk over every processed row including
  expanded children, and it is client-mode only. It already produced correct absolute indices and is
  untouched — pinned by a test on **page 1** of a paginated tree, where the global walk gives `6, 7`
  and a page index would give `4, 5`. (The first draft of that test used page 0, where the two
  coincide; deleting the tree branch still passed it. The injection sweep caught that.)
- **Virtualization.** `ri` comes from `keyIndex`, built over `leafRows` — the current page's rows — not
  from the window position, so a windowed grid reports absolute indices with gaps at the window edges,
  which is precisely what the attribute exists for. Measured at **16 of 200** rows rendered under
  jsdom, first index `5002` (`25 × 200 + 0 + 2`).
- **`aria-rowindextext`.** Not set, and not needed: it exists to override a numeric index that would
  read wrongly, and the numeric index is now right.

**Not part of #621** — four kinds of row that carried `role="row"` with no `aria-rowindex`, all
pre-existing and none affected by the offset change. This list was written with the first two only; an
adversarial review found the other two, and filing the issue found a fifth:

- With `rowPinning`, a pinned row renders at the top while keeping its natural index, so
  `aria-rowindex` is not monotonic in DOM order — which the spec requires. Measured on eight rows with
  the 5th pinned: `[6, 2, 3, 4, 5, 7, 8, 9]`. **Still open** — a different question (see below).
- Skeleton rows during `loading`. **Fixed under #622.**
- **Group-header rows**: six rows in three groups measured `aria-rowcount="7"` with
  `[1, NONE(group), 2, 3, NONE(group), 4, 5, NONE(group), 6, 7]` — the leaves number straight through
  the group rows as if they were not there. **Decided under #622: no change** (see below).
- **`renderRowDetail` rows** do the same: three rows with two expanded measured `aria-rowcount="4"` and
  `[1, 2, NONE, 3, NONE, 4]`. **Decided under #622: no change.**
- The **`<tfoot>` aggregation row**, which appeared in no prior list at all. **Fixed under #622.**

The four `role="row"` sites in the **pivot** table are *not* in violation: that table declares no
`aria-rowcount`.

### What #622 decided, and why (`aria-rowindex` on structural rows)

#622 was filed as a decision, not a patch: three options costed against this codebase, against what four
comparable grids do. The decision was settled by **measurement** — axe-core 4.14.1 under jsdom, first
over hand-written markup so nothing about this component could confound it, then over
`renderToStaticMarkup(dist/index.mjs)` across 17 configurations.

**`role="none"` on the structural rows is refuted.** It was the issue's own suggested starting point,
on MUI's precedent. It is a **critical `aria-required-children`**: a presentational `<tr>`/`<td>`
re-parents its children into the `rowgroup`, which may own only rows — and the group row holds a
focusable toggle, while a `renderRowDetail` panel holds whatever the host put there. Measured:

| shape | axe-core 4.14.1 |
| --- | --- |
| group row `role="none"` + cell `role="none"`, button inside | `aria-required-children` **critical** |
| detail row `role="none"` + cell `role="none"`, link + input inside | `aria-required-children` **critical** |
| `<tbody role="presentation">` as well (strip the rowgroup) | **critical** — the violation moves to the grid |
| a **reconstruction of MUI's div-grid shape**, panel `role="presentation"` | **critical** — the same way |
| group row `aria-hidden="true"` (focusable toggle inside) | `aria-hidden-focus`, needs review |
| skeleton row `aria-hidden="true"` (no focusable content) | **clean** |
| structural row `role="row"` + `aria-rowindex` (option A) | **clean** |
| `role="treegrid"` + `aria-level`/`posinset`/`setsize` (option C) | **clean** |
| *(control)* today's output | **clean** |

So the precedent does not hold up — not because it fails to transfer to a `<table>`, but because
**MUI's own shape fails the same check** once the panel holds anything interactive. And `aria-hidden`
fails for the mirror-image reason.

**Fixed: loading skeletons.** `aria-hidden="true"`, like the virtualization spacers. A placeholder is
not a row with a missing position; it is not a row. The grid already says `aria-busy`, and the shimmer
cells hold only `<span>`s — which is what makes hiding them safe and the group row unsafe. A test
asserts the cells hold nothing focusable, so that premise cannot rot unnoticed.

**Fixed: the `<tfoot>` aggregation row** is indexed and counted. It renders at most once, always last,
in every mode, so the slot after the last leaf is free and nothing renumbers. Its index is
`ariaBodyTotal + 2`, reading the same hoisted `treeSeqByKey ? treeSeqByKey.size : ariaRowTotal` that
`aria-rowcount` reads — two copies of that ternary is how the footer could land **below** the row above
it: 10 parents of one child each at `pageSize={2} page={4}` with `expandedRowIds={[1,2,3]}` measures
leaf indices 13 and 14 while `ariaRowTotal` is 10, so a naive `ariaRowTotal + 2` emits **12**.
`footerRowShown` is hoisted for the same reason — the row's existence is read in two places.

**No change: group headers and `renderRowDetail` panels.** With `role="none"` and `aria-hidden` both
refuted, the only remaining repair is to count them — and their number varies with the page (grouping is
rebuilt per page from `paged`; in `serverMode` the group rows on other pages cannot be known at all) and
with a disclosure gesture. The declared total would drift 1001 → 1004 → 1006 as a user pages or expands.
Giving them indices renumbers the leaves, which also falsifies `aria-rowindex === gutter + 1`, the
identity the `aria-hidden` gutter rests on. Per-row placement is a `SHOULD`; a stable, globally-true
"row 32 of 1001" on every data row is worth more than a position on a banner, and MUI X and AG Grid buy
their indexed banners by numbering *displayed* rows, which is strictly less information than this grid
gives. A test pins that opening a detail panel does not renumber the rows around it.

**What that leaves un-discharged, stated plainly:** the APG's warning that "setting it on some but not
all rows in a table … could cause screen reader table reading functions to skip rows or simply stop
functioning" still describes this grid's grouped and detail output. No screen-reader testing has been
done; that is the one thing that would settle the priority properly, and it is the reason to revisit
this rather than treat it as closed forever.

**The column axis is a separate decision, not an oversight.** *(Decided in #626 — see
[The column axis](#the-column-axis-626) below; this paragraph records the state at the time of #622.)*
The group, detail, empty-state and `<tfoot>` cells carried `role="gridcell"` with no `aria-colindex`,
inside a table that declares `aria-colcount`; only leaf data cells carried one. It could not be
completed the way the row axis was, because the row-number gutter's `<th>` holds a focusable
column-menu button, so `aria-hidden` and `role="none"` are both unavailable there (measured).
Completing it meant first deciding whether the gutter is a counted column with no cells, an
uncounted column with an unindexed header, or a column whose cells stop being `aria-hidden` — so it
was filed on its own rather than guessed at here. #626 took the first of those three; the
empty-state and `<tfoot>` cells now carry an index, the group and detail cells still do not.

**Two defects the same audit turned up, both pre-existing and neither anybody's issue:**

- A **critical `button-name`** on every paginated grid. The pager's "Rows per page" caption is a
  `<span>`, not a `<label>`; `Select`'s trigger is a `<button role="combobox">`, and `combobox` is not a
  name-from-content role, so the "10" inside it was not a name either; and Select's placeholder fallback
  (#459) resolves to `undefined` here because the pager passes no `placeholder`. Fixed with
  `aria-labelledby` at the caption, which now carries a `gridId`-derived id — so the visible text *is*
  the accessible name (WCAG 2.5.3) and the string lives in one place. Reproducible on a bare `<Select>`
  with neither `label` nor `placeholder`, so the gap is Select's contract and the pager was one instance.
- A minor **`empty-table-header`** on the expand-chevron column. Its `<th>` had `aria-label="Expand"`
  and no content, and that rule asks for text, not for a name. The name moved into a visually-hidden
  `<span className="twc-dt__sr">`; `columnheader` takes its name from content, so the accessible name is
  unchanged. The select-all header beside it was never flagged — its checkbox is content.

After the fixes, all 17 configurations are monotonic, within the declared count, and axe-clean on the
full ruleset (minus `color-contrast`, which needs layout, and `region`, an artifact of rendering a
fragment with no landmarks). Before them, 8 of the 17 reported a violation.

### What the follow-up review found, after #622 had shipped

The 17 configurations above all pass `getSubRows` either never or once. Reviewing the landed commit
against the diff alone turned up two more index-vs-count violations, both reachable without a prop
change, and both in the row-tree branch the measurement table under-covered. They are recorded here
rather than quietly fixed because the second one had been shipping since #359.

**1. `aria-rowcount="1"` next to `aria-rowindex="2"`, in row-tree mode.** `treeRows` is non-null for
*any* `getSubRows` function, so `ariaBodyTotal` took the tree branch even with nothing to show — and
that branch was a bare `treeSeqByKey.size`, dropping the `emptyRowShown` term the flat branch carries.
An empty result set therefore declared one row and rendered a row calling itself row 2: #621's own
counterexample, in the one mode #621 never tested. A user reaches it by typing into the grid's own
quick filter until nothing matches. The branch is now a `Math.max` over the same three terms as
`ariaRowTotal`.

**2. `aria-rowindex` as a permutation, under `rowGrouping` + `getSubRows`.** `treeSeqByKey` is a
*global* sequence in **data** order over `processed`; the grouped branch renders in **group** order.
Reading one from the other emitted `1, 2, 5, 3, 6, 4, 7` in DOM order for six rows over three groups,
with the visible `rowNumbers` gutter reading `1, 4, 2, 5, 3, 6`. ARIA requires each index to be
*greater* than the one before, so "row 5 of 7" ahead of "row 3 of 7" is a violation, not an ordering
preference. `Datatable.d.ts` already called the row tree unsupported with `rowGrouping`, but nothing
enforced it: `groupable` defaults to true for every non-number column, so the built-in column menu's
**Group by this column** reaches the state with one click on any grid that merely passes `getSubRows`.
Under grouping the tree sequence now stands down for the per-page DOM counter, which is the only
monotonic sequence available — grouping partitions the *rendered page*, so a global sequence over
`processed` cannot know the group order of rows on other pages.

Both the index and the gutter now read one variable, `seqBase`. They had drifted apart twice (the #620
follow-up, then grouping), and the gutter is `aria-hidden` **on the ground that** `aria-rowindex`
carries the position — so a gutter disagreeing with the index is two defects, not one.

**3. The invariant table pinned nothing.** Its `indices()` helper kept only rows that *have* an
`aria-rowindex`, which discards exactly the rows #622 is about: reverting all three component hunks
left 14 of 14 green. Each fixture now also pins the full row census from `seq()` — `"hidden"` for a
skeleton, `"none"` for a group or detail row, a number for everything else — and the table grew from
14 fixtures to 25, including the five `getSubRows` shapes it had none of. Verified by injection: the
census alone, run in isolation, now fails on both the skeleton `aria-hidden` revert and the `<tfoot>`
index revert.

The fixture table also had two rows labelled *grouped* that were not grouped at all: `AGG_COLS` has no
`g` column, and `rowGrouping: ["g"]` naming a field no column declares is inert, so the table tested
the ungrouped path twice. Those now use a column set that carries `g`.

## The column axis (#626)

The counterpart of #622, and the decision that issue was filed to make rather than to patch.

**The defect was not the missing indices, it was the count.** `aria-colcount` declared
`ordered.length + checkbox + expand` while `totalCols` — the value every `colSpan` in the component
uses — declared `ordered.length + checkbox + expand + rowNumbers`. So the component already treated
the `rowNumbers` gutter as a column of the table by its own reckoning, and only the ARIA count
disagreed. That is the stronger half: `aria-colcount` **MUST** "equal the number of columns in the full
table", while per-cell `aria-colindex` placement is only a **SHOULD** — and it sat on exactly one of the
five kinds of cell the grid renders (the leaf data cell).

### Why option A, and why the other two could not work

The gutter cannot be dismissed the way #622 dismissed the skeletons, because its header holds a
focusable column-menu button. Measured with axe-core 4.14.1:

| on the gutter's `<th>` | axe-core 4.14.1 |
| --- | --- |
| `aria-hidden="true"` | `aria-hidden-focus` — the menu button is tabbable |
| `role="none"` | **critical** `aria-required-children` — the button re-parents into the header `row`, which may own only cells |

So **B** (leave the gutter uncounted and unindexed) cannot close the `aria-colcount` MUST at all, and
**C** (un-hide the gutter's cells and index them) would reverse #620/#621's deliberate decision that
`aria-rowindex` carries each row's position — reintroducing the *"1 … row 2 of 1000"* duplication this
grid removed. **A** stands: count the gutter, index its header, leave its cells `aria-hidden`.

The cost of A is a column with a header and no exposed cells. That is the residue of a forced choice,
not an oversight, and it is what the body sequences below look like.

### Measured, after

Every exposed cell, across the chrome combinations that move the offsets. `head` is always the complete
`1..count` — the header row is the one place every column, gutter included, has an exposed cell.

| configuration | `aria-colcount` | header | body row | `<tfoot>` |
| --- | --- | --- | --- | --- |
| plain | `2` | `1,2` | `1,2` | - |
| `rowNumbers` | `3` | `1,2,3` | `2,3` | - |
| `checkboxSelection` | `3` | `1,2,3` | `1,2,3` | - |
| `checkboxSelection` + `rowNumbers` | `4` | `1,2,3,4` | `1,3,4` | - |
| detail chevron column | `3` | `1,2,3` | `1,2,3` | - |
| expand + checkbox + `rowNumbers` | `5` | `1,2,3,4,5` | `1,2,4,5` | - |
| `showAggregation` | `2` | `1,2` | `1,2` | `1,2` |
| `showAggregation` + all chrome | `5` | `1,2,3,4,5` | `1,2,4,5` | `1,2,4,5` |
| empty | `2` | `1,2` | `1` | - |
| empty + all chrome | `5` | `1,2,3,4,5` | `1` | - |

The gaps in the body rows (`2` missing from `1,3,4`) are the gutter's hidden cells. Zero exposed cells
lack an index and zero exceed the count.

A **separate** sweep of eight configurations is axe-clean on the full ruleset (minus `color-contrast`
and `region`, for the same reasons as on the row axis): plain, `rowNumbers`, checkbox + `rowNumbers`,
expand + checkbox + `rowNumbers`, aggregation footer + all chrome, grouped + all chrome, empty + all
chrome, paginated + all chrome. That is not the same set as the ten rows above — it adds the grouped
and paginated shapes and omits four single-prop ones — so do not read the table as axe-verified.
And note the limit of the instrument either way: axe models `aria-colindex` as `{type: "int",
minValue: 1}` with no completeness rule and **no check against `aria-colcount`**, so an axe-clean
sweep is evidence about validity, never about whether the indices are right. The index-exceeds-count
regression below was axe-clean throughout. The sweep is also not reproducible from this repo: axe-core
is not a devDependency and no test imports it, so it exists only as this prose plus the run that
produced it.

### The rule — as first written, and as corrected by #633

This section originally claimed:

> ~~A cell carries `aria-colindex` **if and only if** its row carries `aria-rowindex`.~~

**The reverse arm was wrong, and #633 withdrew it.** It read as a decision — "group and detail rows are
outside *both* coordinate systems, which is #622's decision applied to the other axis" — but the honest
account is that this sweep missed two cells and the prose rationalised the omission. A `role="gridcell"`
with no declared position, inside a grid that publishes `aria-colcount`, is incomplete *whatever its row
does*; the two axes are independent, and the reasons for leaving the row axis alone (no exact global index
exists for a page-built structural row) say nothing at all about the column axis. What survives is the
forward arm, strengthened:

> **Every cell exposed to assistive technology, in a grid that declares `aria-colcount`, carries
> `aria-colindex`.** Row indexing is a separate question, answered separately — see "The group and
> detail rows, on both axes (#633)" below.

The qualifier is the rule's scope, not a let-out, and it is in the statement because leaving it out would
make this the *second* overclaim in the same paragraph. `renderPivot`'s `<table role="grid">` declares
neither `aria-colcount` nor `aria-rowcount`, and its `role="gridcell"` cells carry no `aria-colindex`
(#626 left the pivot untouched deliberately). With no declared column count there is no coordinate system
for a cell to be incomplete *against* — which is the same premise the forward arm rests on, so the pivot
follows from the rule rather than escaping it.

The empty-state row's full-width cell takes `aria-colindex={1}` (ARIA assigns a spanning cell its first
spanned column), and since #633 so do the group row's and the detail panel's. Skeleton rows leave the tree
wholesale via the row's own `aria-hidden`, so the question does not arise for them, and the row-number
gutter's cells are `aria-hidden` for the reason #622 gives. The rule is asserted directly over a fixture
carrying rows of **both** kinds — indexed and unindexed — so it cannot be satisfied vacuously.

Two qualifications on it, both found by review rather than by the tests:

- It used to fail for an index-derived `rowKey` — `(r, i) => \`row-${i}\``, which `Datatable.d.ts`
  declares — because the leaf call sites invoked `keyOf(row)` with **no index**, so every row keyed
  to `row-undefined`, missed `keyIndex`, and dropped `aria-rowindex` while its cells kept
  `aria-colindex`. That turned out to be the visible edge of a much larger defect and is **fixed in
  #630** — see [An index-derived rowKey](#an-index-derived-rowkey-630). Pre-existing: it predates
  #620/#621, #622 and #626, which only made one of its consequences legible.
- It holds **only where the grid has a column**, which is the regression below.

Every `aria-colindex` site and `aria-colcount` read **one hoisted set of lead-column counters**
(`colExp`, `colChk`, `colNum`, and their sum `leadCols`), for the reason the row axis needed
`seqBase`: the index and the count had already drifted once, and two copies of an offset is how they
drift again. Only three sites name `leadCols` itself — the data cells in the header, body and
`<tfoot>`, which sit behind all of the chrome. The others name the part of it that precedes them
(`colExp`, or `colExp + colChk` for the gutter), and the four cells that are themselves first are a
literal `1`. So grep for `colExp` as well as `leadCols` when adding a leading column.

### The regression the first pass introduced

Giving the empty-state cell an unconditional `aria-colindex={1}` reintroduced, on the column axis, the
exact violation #621 had just fixed on the row axis — and the eight-configuration axe sweep did not
see it, because axe has no rule relating an index to its count.

`totalCols` is **0** when nothing is visible, and two ordinary states reach that:

| state | how |
| --- | --- |
| `columns={[]}` | the late-loading column catalogue the component supports (#298) |
| every column hidden | the Columns panel's own **Hide all**, which `stateKey`/`initialState` then restores |

In either, with no rows to show, the grid rendered `aria-colcount="0"` beside a cell claiming
`aria-colindex="1"`. The empty row is not optional — it carries the "No rows" message — so the count
is what was wrong: that one cell is real, so the honest count there is **1**:

```jsx
aria-colcount={Math.max(totalCols, emptyRowShown ? 1 : 0)}
```

`emptyRowShown` is the same term `ariaBodyTotal` already carries on the row axis, so the two axes now
agree on how the empty state is counted. With rows to show and no columns the grid renders no cells at
all, and there `0` is still the honest count — which is why this is a `Math.max` and not a clamp to 1.

The same cell's `colSpan={totalCols}` emitted `colspan="0"`, which HTML requires to be at least 1
(browsers clamp it). That half **predates #626** — the pre-fix build emits it too — but it is the same
degenerate branch and is clamped in the same line.

Three fixtures pin all three zero-column states, and the one dedicated test that was supposed to pin
the gutter's offset now runs over three chrome combinations instead of one: with `rowNumbers` alone
every candidate offset expression collapses to a literal `1`, so that configuration could not tell a
correct offset from a wrong one.

**Still open on this axis:** the **pivot** table declares no `aria-colcount`, so its cells are not in
violation and are deliberately untouched — noted so the next audit does not re-file them.

## The group and detail rows, on both axes (#633)

#626 above swept `role="gridcell"` for missing indices and **missed two** — the group row's cell and the
detail panel's cell. The reporter found both by auditing the shipped 1.64.0 bundle and filed the row axis
with them. The two axes got different answers, because they are not the same problem.

### One premise in the issue is wrong, and it matters

> `aria-rowcount` already counts them in its total (which is what makes the omission visible).

It does not. `totalRows` is `serverMode ? serverTotal : processed.length` — the **data** rows — so a
grouped grid rendering 7 `role="row"` elements declares `aria-rowcount="5"`. Measured:

| shape | `role="row"` rendered | `aria-rowcount` | unindexed |
| --- | --- | --- | --- |
| flat | 5 | 5 | none |
| grouped by one field | 7 | 5 | 2 × `GROUP` |
| two detail panels open | 7 | 5 | 2 × `DETAIL` |
| row tree, one parent open | 6 | 6 | none — sub-rows are real rows |

This cuts **against** the issue's suggestion rather than for it: indexing the structural rows means
growing the count too, which is the part that cannot be done exactly (below).

### The column axis: fixed, with no trade

Both rows hold one `role="gridcell"` spanning the grid — the identical shape to the empty-state cell that
#626 gave `aria-colindex={1}`. A gridcell carrying no declared position inside a grid that publishes
`aria-colcount` is simply incomplete, and completing it costs nothing. Both cells now carry
`aria-colindex={1}`.

It brought #626's own trap with it. `colSpan={totalCols}` is `colSpan={0}` in a zero-column grid, which is
invalid HTML, and a cell claiming index 1 inside a grid declaring **0** columns is exactly the
`index > count` violation #626 exists to prevent — re-entered through a different row kind. So the clamp
and the count move together, and `emptyRowShown` generalises:

```js
const fullWidthCellShown = emptyRowShown || hasRowDetail || activeGroupBy.length > 0;
//                     ...used by aria-colcount={Math.max(totalCols, fullWidthCellShown ? 1 : 0)}
```

Deliberately over-approximate on the last two terms: a grid that *can* render a full-width cell counts as
having one column before it does. Whether `renderRowDetail` returns `null` for a given row is the host's
call and is not knowable at that line, and the honest count beside a full-width cell is 1 either way —
which is the call #626 already made for the empty row. `activeGroupBy`, not `rowGrouping`, because the
column menu's "Group by this column" reaches grouping without the prop.

### The row axis: left unindexed, and now *documented* as such

Three options; two were measured out and the third is the one that shipped.

**1. Remove them from the tree, as the skeleton row does — ruled out, measured.** `aria-hidden` over the
group's toggle is `aria-hidden-focus`, and a detail panel holds arbitrary host content. `role="presentation"`
and `role="none"` are worse: axe-core 4.14.1 reports **critical `aria-required-children`** on all three
variants, because the toggle (or the host's content) re-parents into the rowgroup.

| hand-written shape | axe 4.14.1 |
| --- | --- |
| shipped: `role="row"`, no index | clean |
| indexed: `aria-rowindex` + `aria-colindex`, count grown | clean |
| `role="presentation"` on `<tr>` **and** `<td>` | **critical `aria-required-children`** |
| `role="presentation"` on `<tr>` only | **critical** ×2 (`aria-required-children` + `aria-required-parent`) |
| `role="none"` on both | **critical `aria-required-children`** |
| `role="rowheader"` cell, row unindexed *(the issue's alternative)* | clean — but the row still has no index |

**2. Index them, as the footer got in #622 — available, but not *exactly*.** The axe row above shows
nothing structural forbids it. The arithmetic does. Groups are built from the current **page** —
`displayItems` is `build(paged, 0, "")` — so the number of group rows on earlier pages is unknown, and in
`serverMode` those rows were never fetched. The only offset available is `page × pageSize`, and that
repeats indices across pages. Four rows in two groups at `pageSize={2}`:

| | page 1 | page 2 |
| --- | --- | --- |
| **shipped** (leaves only, global) | `a`=2, `b`=3 | `c`=4, `d`=5 |
| **per-page DOM slot** | `GROUP`=2, `a`=3, `b`=**4** | `GROUP`=**4**, `c`=5, `d`=6 |

Index 4 is leaf `b` on page 1 and a group row on page 2. The leaf index is a global, exact data position
*because* #621 and #622 made it one; keeping it is worth more than completing a row kind that reports no
data. **The detail row has it worse still** — it sits between two leaves holding consecutive integers, so
there is no number left to give it. Indexing it renumbers every row below, meaning a leaf's
`aria-rowindex` changes when an *unrelated* row above it is expanded.

Indexing only when the grid is unpaginated was considered and rejected: the same grid would then switch
ARIA models when the user picks "rows per page: All", so an audit tool would see two contracts on one grid
depending on a control.

**3. So: say so, where a host will find it.** That is the reporter's own stated counterpart, and the real
defect was that the decision existed *only* as a source comment. Both `rowGrouping` and `renderRowDetail`
now carry the contract in their JSDoc — what the cell declares, what the row deliberately does not, and
why — so a report from an audit tool can be read against it. `tests/issue-633.test.jsx` pins both halves,
including that the shipped per-page index sets of two pages do **not** intersect while the hypothetical
per-page scheme's do.

### What the row-number gutter does and does not cost here

It looked like a blocker and is not: the gutter's `<td>` is `aria-hidden="true"` *by design* (#622 — an
exposed gutter would duplicate the position `aria-rowindex` already announces), so no assistive technology
ever hears both numbers. `aria-rowindex` and the visible gutter address disjoint audiences, and the #622
lockstep between them is about internal drift, not about a reader comparing them.

### A note on what axe can and cannot settle here

**axe has no rule relating `aria-rowindex`/`aria-colindex` to `aria-rowcount`/`aria-colcount` at all.** Two
controls confirm it: a grid with a duplicate `aria-rowindex` on two rows, and one with `aria-rowindex="10"`
inside `aria-rowcount="5"`, both pass clean on `wcag2a/2aa/21a/21aa/best-practice`. An axe-clean sweep is
evidence about *validity*, never about whether the numbers are right — the same lesson #622 and #626 each
learned, recorded here a third time because it is the thing that makes this axis easy to get wrong
confidently. The invariants (strictly increasing in DOM order, `≥ 1`, `≤ count`, spans inside the count)
are asserted by hand over 10 row shapes and 5 column shapes instead.

## An index-derived rowKey (#630)

Found while verifying the cell/row rule above (then still stated as a biconditional), and far larger
than the ARIA symptom that exposed it.

`Datatable.d.ts` declares `rowKey?: (row, index) => string | number`. The component called `keyOf`
**25 times without an index and 23 times with one** — and the sites that passed one did not agree on
which array it indexed: `rows` for selection, `leafRows` for `keyIndex`, its own row counter for the
clipboard rectangle. A key that changes with the caller is not a key.

### Measured, three rows, one click on the second checkbox

| `rowKey` | checkboxes after | `onSelectionChange` | body `aria-rowindex` | React duplicate-key |
| --- | --- | --- | --- | --- |
| `(r) => r.id` | `. X .` | `[2]` | `2, 3, 4` | no |
| ``(r, i) => `row-${i}` `` **before** | **`X X X`** | **`["row-undefined"]`** | **NONE, NONE, NONE** | **yes** |
| ``(r, i) => `row-${i}` `` **after** | `. X .` | `["row-1"]` | `2, 3, 4` | no |

One click selected every row, and the change event named a key matching no row. Selection was keyed
one way (`selected.has(keyOf(r, i))`) and probed another (`allSel`/`someSel`/select-all, all
`keyOf(r)`), so the set and its probes could never agree.

### Why it survived this long

The **default** `rowKey` is index-insensitive in every realistic case: `r.id` when present, otherwise
a `WeakMap` auto-key derived from object identity. The `i` parameter is reached only for primitive
rows. So the declared signature was never exercised — and no fixture in `tests/` passed a
two-parameter `rowKey`, which is checked now.

### The repair, and the two it was chosen over

The index is supplied **once, inside `keyOf`**, and the callers' own index arguments are ignored for a
user-supplied `rowKey`:

```jsx
const keyOf = React.useCallback(
  (rowPos ? (r) => rowKey(r, rowPos.get(r) ?? -1) : rowKey) || (/* default, unchanged */),
  [rowKey, rowPos],
);
```

`rowPos` is a pre-order walk of `rows` + `getSubRows`. That index is the only one that is both well
defined at every call site and **stable under sort, filter, grouping, pagination and expansion** — the
property a key needs and a view position cannot give. `rows` is the memo that also synthesises diff
rows, so diff mode is covered; sub-rows are walked whether or not they are expanded, or expanding a
node would renumber its siblings. The walk is built **only when a supplied `rowKey` declares the
parameter** (`length > 1`), so the default and the single-argument keys almost everyone passes cost
nothing.

- *Pass the index at all 25 sites* — rejected on measurement: the 23 that already pass one disagree
  about which array it indexes, and several of the 25 have no index to pass (`keyOf(a)`/`keyOf(b)`
  inside a sort comparator, where "the index" would change as the sort runs — exactly the instability
  `rowKey` exists to prevent).
- *Drop `index` from the signature* — rejected because it fixes nothing: a breaking change to a public
  type that leaves the runtime split intact, so a JavaScript consumer reading `i` still gets
  `X X X`.

The default path is deliberately **byte-for-byte unchanged**, including its primitive-row fallback to
the caller's `i`. Stabilising that too would collapse duplicate primitive rows (`[1, 1, 2]`) onto one
key, which currently reconcile correctly — a regression traded for a corner that is already
inconsistent. Left alone, and recorded here.

### What it costs, stated plainly

Both costs are paid **only** when a supplied `rowKey` declares the index, which is rare:

- The walk calls `getSubRows` for **every** row, not only the expanded ones. The existing row-tree
  walk deliberately recurses into expanded rows only; this one cannot, because positions that depend
  on what is open would renumber on every expand — reintroducing the bug in a subtler form.
  `getSubRows` is a synchronous accessor (`(r) => r.kids`), so this is a property read per row, not
  a fetch.
- An **inline** `rowKey` changes identity every render and so rebuilds the walk every render. That is
  not a new class of problem — per #460 an unstable `keyOf` already invalidates the
  `treeRows`/`depthByKey`/`treeSeqByKey` memos, which are themselves `O(n)` — but it is one more
  `O(n)` pass, so hoist or `useCallback` the `rowKey` on a large grid.

[mdn-ri]: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-rowindex

### Empty-state vs. collapsed groups (fix)

The "No rows match your filters" empty state must distinguish "no data" from "all groups collapsed."
`leafRows` is derived from the **leaf** items of `displayItems`, so collapsing every group leaves it
empty even though the group-header rows should still render. The empty check therefore keys off the
*displayed* item count, not `leafRows`: `displayItems ? displayItems.length === 0 : paged.length === 0`
— grouped mode shows the collapsed headers, flat mode falls back to the current page's row count. Since
the #621 follow-up that expression is hoisted to `emptyRowShown` and read in two places: here, and by
`ariaRowTotal`, which has to count the empty-state row it produces (see *Row position for assistive
technology* above). It is one binding rather than two copies precisely so the count and the render can
never disagree about whether the grid is empty.

### Per-clause connective: how a mixed condition became expressible (#593)

`filterLogic` was one value for the whole grid, so the only two reachable states were `A and B and C` and
`A or B or C`. The request that exposed it came from a user of a consuming app, and the last clause is the
precise description: *"I want to search for a name containing either A or B, with all of them of type C —
but I can't choose and/or per filter field, I can only choose the first one, which applies to all the
conditions."* That shape is `(A and C) or (B and C)`, which is neither reachable state, and nothing routes
around it: OR over all three widens to every row of type C **plus** every row matching A or B regardless of
type; `isAnyOf` is set-membership on a *single* field (and `IN (...)`, i.e. exact equality, server-side,
where this needs `contains`); filtering twice in sequence is AND again; and `FilterBar` has the same ceiling.

Each clause now carries an optional `logic` joining it to the **previous** one (ignored on the first):

```jsx
filters: [
  { field: "name", op: "contains", value: "A" },                  // Where
  { field: "type", op: "equals",   value: "C", logic: "and" },
  { field: "name", op: "contains", value: "B", logic: "or"  },
  { field: "type", op: "equals",   value: "C", logic: "and" },
]   // => (A and C) or (B and C)
```

- **Precedence is the ordinary one** — AND binds tighter than OR, as in every language and every spreadsheet
  — so it needs no explanation in the UI. Evaluation is left to right; there is no nesting and no grouping
  builder. `(A or B) and C` was written in its distributed form — until #598 added brackets, below.
- **The implementation is one splitter, shared.** `dtAndRuns` groups consecutive AND-clauses into runs and the
  engines OR the runs. Both the client `processed` path and the exported `runDatatableQuery` call it, so they
  cannot drift — there is a parity test for exactly that, because #303 had already had to add one.
- **Back-compat is by construction, not by a flag.** A clause with no `logic` takes `filterLogic`. All-AND
  collapses to a single run (narrowing clause by clause, as before, which keeps shrinking the working set);
  all-OR collapses to one run per clause, so `some(run => run.every(…))` reproduces the old union exactly.
- **The connective round-trips.** It rides in `onServerChange` and in the persisted snapshot. The restore path
  rebuilds each clause field by field rather than spreading it, so it had to be carried explicitly — otherwise
  a saved mixed condition came back as all-AND and quietly changed meaning.
- **Server mode:** group consecutive AND-runs and OR the runs. A server that ignores the new field returns the
  AND-only result rather than erroring, which is the failure mode most likely to ship unnoticed.
- **Dropping a clause preserves the shape (#596).** Because `logic` describes the join to the clause
  *before* it, removing a clause also removes the connective that **opened its branch** — and the clause
  after it, which sat inside that branch, silently rejoins the branch before. `[A, B(or), C(and)]` is
  `A or (B and C)`; drop B and the naive array `[A, C(and)]` reads as `A and C` — narrower, with nothing
  on screen to explain the missing rows. So every drop site hands the dropped clause's effective
  connective to whatever takes its place (`dtDropClauses`), unless that clause already opened a branch of
  its own with an `or`; for a run of consecutive drops it is the *first* one's connective that carries,
  since that is what joined the run to the last survivor. Dropping the leading clause needs nothing — the
  new first clause's `logic` is ignored either way.
  There are **four** such sites, not the two the issue named: both evaluation paths (the client engine
  and `runDatatableQuery`) as well as the `onServerChange` payload and the `stateKey` restore. The
  evaluation pair is the user-visible one. Note the restore uses the *snapshot's own* `filterLogic` as
  the fallback, not the grid's current one — the connectives being repaired belong to the condition as
  it was saved.
  Found while fixing it: the server-query effect did not re-run when a column's `filterable` changed,
  because `filters` state is untouched by that — so a server-mode grid kept asking the server to apply a
  clause the panel had already dropped, the very thing #523 set out to prevent. A `filterableSig`
  fingerprint is now in its deps (a joined string, not `cols`, whose identity churns every render).

**One behaviour is taken away.** The panel's connectors now write the clause, not the grid-wide prop, so they
no longer fire `onFilterLogicChange`; a controlled host sees those edits in `filters`. The alternative —
keeping the first connector bound to the prop and giving only later rows their own — would have left two
identical-looking controls with different scopes, which is worse for the user than a documented callback
change.

That turned out to be stronger than first documented, and 1.59.1 says so plainly: the panel was the **only**
thing that ever changed the grid-wide default, so `onFilterLogicChange` is now **inert** and `filterLogic` is
**input-only** — the default connective for clauses that carry none. 1.59.0 shipped with the now-unreachable
setter still in place (CodeQL's `js/unused-local-variable` on `setFilterLogic` is what surfaced it) and with a
doc implying something else might still fire the callback. Nothing does. The prop is kept so existing code
compiles, and marked `@deprecated`.

### Grouped conditions, Except, reorder (#598, #599, #600, #601)

Four issues, one data model. A filter node is a **clause** or a **group**; `negate` sits on the node.

```ts
type DatatableFilter      = { field, op, value, logic?: "and" | "or", negate?: boolean }
type DatatableFilterGroup = { conjunction: "and" | "or", negate?: boolean, children: Node[], logic? }
```

#### Why distribution was not an answer (#598)

`(A or B) and C` — one of the most ordinary conditions there is — could only be written by
**distributing** it to `(A and C) or (B and C)`. A user on 1.59.1 built

```
Where  Name  contains   alpha
Or     Name  contains   bravo
And    Type  is any of  gold
```

and expected `(alpha or bravo) and gold`. Since AND binds tighter, those rows mean
`alpha OR (bravo AND gold)` — the first branch carries no `Type` predicate at all, so everything
matching `alpha` came back at **any** type. The grouping was correct per #593 and the server agreed
with the client exactly; the condition they wanted simply was not expressible, and the shape they
built was indistinguishable on screen from the one they meant. Because the filter is persisted per
user, it came back after every reload and followed them across devices — which is why it presented
as a durable bug rather than a slip.

Distribution works, but as *the* answer it is weak: the shared clause is duplicated per branch (edit
it in N places or the condition silently means something else), it scales as the product of the
branches, it is **not reversible** — nothing records that the user meant one group, so the panel can
never show the structure back — and nobody derives it unprompted. Hand-converting to disjunctive
normal form is not a UI.

#### The decisions

- **A group names how all its children join.** One `conjunction` per bracket, so inside it there is
  no precedence left to get wrong. The top level keeps #593's per-node `logic`, because that is what
  every existing grid, saved layout and payload already means — it reads as an implicit
  `{conjunction: "or", children: andRuns}`, which is exactly what `dtAndRuns` computes. No migration.
- **The wire stays flat.** `onServerChange`'s `query.filters` is **always** the distributed form.
  Making it a tree would force every host with a server-side filter implementation to understand the
  new shape, and a host that did not would fail silently *in the dangerous direction*: a group
  arriving where a clause is expected unmarshals to an empty field, the predicate drops, the branch
  becomes always-true, and the server returns **more** rows than asked for with no error anywhere.
  Distribution happens inside twico, at serialization, so a host that never adopts anything gets
  correct results the day one of its users makes a group. Depth costs nothing downstream: every
  boolean expression has a DNF, so depth is a UI decision, not a protocol one.
- **`DatatableState.filters` keeps the tree.** That is the one place the structure survives. A flat
  array stays valid.
- **`negate` on the node, not the connective** (#600). Except *is* `and` + negated. A third `logic`
  value would work for a flat list and stop composing the moment a **group** needs negating — and
  excluding a whole bracketed set in one gesture is most of the value of brackets. On the node it
  covers both with one idea, and `Or not` falls out for free. Negation is pushed to the leaves (De
  Morgan) before distribution, so **the flat wire only ever carries `negate` on a clause** — a host
  implementing Except needs to negate single predicates and nothing more.
- **Exclusion was previously inexpressible on a text column at all.** Every `STR_OPS` entry is
  affirmative; `isNotEmpty` tests emptiness, not value. "Everything except the archived ones" had no
  route. The first row also gained a `Where` / `Where not` select, because the first row had no
  connective — so without it Except could only ever subtract from something, and the simplest
  exclusion stayed unreachable.

#### The null hazard, and where it actually bites

`NOT (name ILIKE '%alpha%')` is `NULL` when `name` is `NULL`, so the row is dropped — a user writing
"except name contains alpha" means to *keep* rows with no name. Hosts want
`(expr IS NULL OR NOT (<predicate>))`.

Client-side the hazard is narrower than it looks, and worth stating precisely because the obvious
test does not detect it: `testFilter` reads a missing cell as `""` and answers false, so
`not contains alpha` already keeps an unnamed row under a plain `!`. It does **not** fall out on the
numeric path, where `Number("")` and `Number(null)` are `0` — so a blank cell *matches* `< 5`, and a
plain `!` would drop every row whose quantity has not been entered from "except quantity under 5".
That is the opposite of what a reviewer hunting gaps wants. So a missing cell survives an exclusion,
with two exceptions: `isEmpty`/`isNotEmpty` are *about* emptiness, and an `isAnyOf` list that
explicitly names the empty value excludes blanks — the user put blank in the list.

#### An unfinished condition is dropped, not evaluated

`testFilter` has always answered `true` for an empty target so a half-typed value does not empty the
grid, and under the all-AND default "true" and "absent" are the same thing — which is why this never
had to be decided. Inside an OR branch they are opposites: a `true` branch widens to **every row**.
Clicking the per-row `+`, which adds an empty alternative, would otherwise show the whole table until
the second value was typed. Half-built clauses are now dropped from both engines **and** the payload,
so the client and a host's own engine cannot disagree about a row that is not a condition yet.

#### The per-row `+` (#599)

It appended a clause with no `logic`, so it inherited the grid-wide default — `"and"`. On
`Name equals "alpha"` that produced an **unsatisfiable** pair (one field cannot equal two values) and
the grid emptied. On `contains` it asked for names containing *both* substrings, when a second
condition on one column is overwhelmingly an alternative. And the repair a user reached for —
flipping the new row to `Or` — is the step that *opens a branch*, silently regrouping everything
added afterwards: the affordance built for this exact task produced a broken condition by default,
and the obvious fix for that was also the step that misled them.

Both halves are fixed by one gesture: **the pair goes into an `or` bracket, in place.** The result is
an alternative, never unsatisfiable; the bracket is on screen, so nothing is implicit; and a
condition added afterwards lands *outside* it — which is `(A or B) and C`, exactly what the user who
filed #598 was trying to write. Inside a group that already joins with `or` there is nothing to
bracket, so the clause is simply inserted beside its sibling. The **foot's** "Add filter" is
deliberately untouched: it seeds a *different* column, where `"and"` is the right guess.

#### Connectives are positional (#601)

Rows reorder by drag and by <kbd>↑</kbd>/<kbd>↓</kbd> on the handle. The trap is that the connective
renders as the leading cell of its row, so it *looks* like the row owns it — it does not; it
describes the join *between* two rows, and the first row's is suppressed in favour of "Where". Carry
it along and `A | Or B | And C` with C dragged to the top becomes `C(and, now suppressed) | A(none) |
B(or)`: one drag, a different condition, a vanished operator, and a clause whose connective fell back
to the grid default. **The sequence of joins stays where it is and the clauses permute through it**,
so a drag within one AND-run can never change the result — the common case, and the one where a
surprise would be least forgivable. Inside a group it is moot: one conjunction for all children, and
both connectives commute, so reordering there cannot change the result at all.

Two smaller things in the same row of controls: a **duplicate** action (distribution used to require
typing the shared clause once per branch; still useful for "same column, different value"), and a
move that **announces its landing position**, since the semantic consequence of a move is not
otherwise perceivable.

One deliberate scope line: a move's destination index is the position **as the user sees it**.
Removing first and inserting at the *unadjusted* index gives exactly that in all three directions —
shifting the index down for a downward move, which looks like the obvious correction, silently makes
"move down one" a no-op. It was caught by injection-testing, not by review.

#### The summary line — the cheapest half, shipped first

The panel is otherwise a flat, unlabelled `filters.map`, so two operators that differ in **binding
strength** render as two values of one flat `Select`. A line reading

> Matching rows: **(name contains "alpha") or (name contains "bravo" and type equals "gold")**

would have turned the original bug report into a five-second self-correction. It sits *inside* the
scrolling rows region rather than in the foot, so a long summary scrolls with the conditions instead
of pushing **Add filter** and the resize grip out of reach.

The connective's accessible name was `Combine condition N with the one above` — which describes a
**left-to-right fold**, precisely the reading that is wrong, since `Or` opens a branch. It is now
*"How condition N joins the previous ones"*: it asserts less, and leaves the summary as the
authoritative statement.

#### What is not in this pass

Cross-level drag works (every row has a tree path, and a drop resolves against it), but there is no
"wrap these two existing rows in a bracket" gesture — the route to a group is **Add group**, or the
per-row `+`, which produces one. Converting an existing flat condition means using those plus
duplicate and reorder.

#### Three follow-ups from the first session with the panel

Both defects were introduced by the work above, and both only showed up once somebody built a real
condition with it.

**A group had no `Or`.** The row connective inside a bracket offered only `And` and `Except`; the
conjunction was editable solely in the group header ("Match all/any of"). The reasoning was that a
control sitting on row 2 must not change how rows 3+ combine — the silent-regrouping class these
issues are about. It did not survive contact with a user. `Or` is looked for in the row, not in the
header, and its absence read as *a bracket can only ever be ANDed* — which removes the one condition,
`(A or B) and C`, that bracketing exists to express. It was reachable the whole time, via the header;
being reachable is not the same as being findable.

The row select now offers the full `And` / `Or` / `Except` / `Or not`, the same four as the top level.
`And`/`Or` write the **group's** `conjunction`; the negated forms also set that row's `negate`. The
original worry does not apply inside a bracket: there is no precedence to rearrange, only a single
shared value that *every* sibling row renders, so editing it from one row visibly updates all of them
in the same frame. Airtable and Notion both work this way. The header stays as a second view of the
same value — and the only one when a group holds a single child. Choosing `Except` sets the
conjunction to `and`, because "Except" *is* "and not"; `Or not` is the `or` form.

**The width measurer was never told about the new labels.** The connective field auto-fits to its
widest label (#330 on top of #289's measurer), and that measurer was handed the literal
`["And", "Or"]` — the entire set when it was written. #600's negation added `"Where not"`, `"Except"`
and `"Or not"`, every one wider than the field's 84px floor, and nothing updated the measurement. The
field therefore sat at its floor and ellipsised its own trigger: a `Select` too narrow to spell the
option it had selected. The set is now `ALL_LOGIC_LABELS`, measured like `ALL_OP_LABELS` beside it.

**One plain filter wrapped its own actions onto a second line.** Nothing touched, one condition added,
and `+` / duplicate / `×` sat *below* the row instead of at its right. The row had quietly grown ~94px
that no one budgeted for — a drag handle (18px) and a duplicate action (30px + a gap) from #601, and a
connective field now auto-fitting `"Where not"` rather than `"And"` (84 → 118) — while the panel default
stayed at the 620px chosen for the row as it was before any of that. Measured in a browser, the row
needs **664px** and gets 606px.

Two things were wrong, not one:

- The **default panel width** was stale. It is now 700px; wrapping stops at 680px, so that leaves a
  little headroom. `DT_FILTER_PANEL_W` (the JS mirror feeding the resize grip's `aria-valuetext` and the
  open-position clamp) and the header comment quoting the rule both had to move with it — its comment
  has always said "Edit together", and now a test enforces it, having caught the two 80px apart.
- The **column auto-fit budget** was wrong twice over. Its own comment read
  `op(118) − add/remove(2×30) − 5 gaps`: two actions where there are three, five gaps where there are
  seven, a flat 118 for the operator instead of its measured width, and the whole sum charged against
  the *panel's* width when the row is 22px narrower (panel padding + row padding). It now budgets
  against the **narrowest row's** content box — narrowest because a row inside a group is indented and
  has less to give than the panel suggests.

Nothing clipped to make any of this visible: `.twc-dt__frow` is `flex-wrap` by design (#289's safety
net for a genuinely narrow panel), so the overflow just silently became a second line.

> The sharp edge worth remembering: **`flex-wrap` turns a layout overflow into a layout change instead
> of a visible defect.** A row that outgrows its container does not look broken, it looks rearranged —
> so the arithmetic has to be checked deliberately, and jsdom (no layout) will never do it for you.


> Worth generalising: **adding a label to a control that auto-fits is a change to the measurement**,
> not just to the options. jsdom has no canvas text metrics, so none of this can be caught by a unit
> test measuring pixels — `tests/issues-598-601.test.jsx` instead asserts that every label the
> connective can render appears in the measured set, which fails if a sixth is added without it.

### Filter types: `date`, and blanks on a number column (#602, #603)

A column had exactly two filter types, and neither was a date. `filterTypeOf` returned `"number"` or
`"string"`, `opsFor` returned `NUM_OPS` or `STR_OPS`, so a date column *was* a string column and got
`contains · equals · is any of · starts with · ends with · is empty · is not empty` — nothing ordered.
**"after 1 March" was unexpressible in any Datatable, on any column, by any gesture.** The cost was
already being paid: a consuming app moved a grid off `Datatable` onto `FilterBar` + `CardGrid`
specifically to get date ranges, hand-building `op: ">="` clauses — for a filter type the component
next door (`FilterBar`'s `daterange`) has had all along, with `DatePicker` already exported.

```jsx
{ field: "due", filterType: "date", sortType: "date" }
// → after · before · on · on or after · on or before · is empty · is not empty
```

Decisions worth keeping:

- **The wire operators are the number type's**, relabelled: `>` reads "after", `<` "before", `=` "on",
  `>=`/`<=` "on or after"/"on or before". A server consuming filters already has arms for them and
  already knows from its own schema that the column is a date; a host that was hand-building `op: ">="`
  to route around the gap keeps working unchanged; and switching a column between `number` and `date`
  leaves an existing clause valid. A parallel `dateAfter`/`dateBefore` vocabulary would have bought
  nothing and cost every server a new branch.
- **No `between`.** It needs a two-element value on the wire and a new arm in every server engine, to
  save one row in a popover. `on or after` AND `on or before` is two rows and no protocol change —
  which is how `FilterBar`'s own `daterange` already decomposes. (The issue's warning about binding the
  pair as one AND-run is real, and is why it is **not** emitted as a hidden pair: two visible rows the
  user can see and edit cannot silently become "before the start **or** after the end".)
- **The value travels as a `YYYY-MM-DD` string**, built from *local* parts. `toISOString()` would shift
  the day for every reader east or west of UTC — the exact bug a date filter exists to avoid. Same
  reason the picker is seeded with the local-midnight constructor rather than `new Date("2026-03-01")`,
  which is parsed as UTC and renders as 28 February west of Greenwich.
- **Comparison is by calendar day, through the same key the `date` sort uses** (`components/_sort.js`
  `dateKey`), so a grid's filter and its sort can never disagree about which day a value is on. The
  parser is lenient on purpose: ISO, `MM/DD/YYYY` and unpadded `M/D/YYYY` turn up *in one column*, because
  different writers fill it, and a parser strict enough to reject one of them files those rows at an end
  of the list silently.
- **Null handling is decided, not incidental.** An empty or unparseable **cell** fails an ordered
  comparison — a row with no date is not after 1 March — and `is empty` is how you ask for blanks, which
  is why it is in `DATE_OPS`. An unparseable **filter value**, the state a half-filled row is in,
  narrows nothing.
- **The calendar escapes the panel's scroll box** the same way the Selects do: `DatePicker` portals to
  `<body>` with fixed positioning. It is `editable`, so the value stays typeable.

`NUM_OPS` gained `isEmpty`/`isNotEmpty` in the same pass (#603). Blankness is a question about the
cell, not about the type, and declaring `filterType: "number"` used to *remove* the only way to ask it —
on exactly the columns ("which rows are missing this measurement?") where it is asked most. `testFilter`
dispatches both before it looks at the type, so they already meant the same thing on either side; they
were simply never offered. **Server note worth repeating in any release that carries this:** both ops
emit `value: ""`, so a numeric filter path that parses `value` *before* it dispatches on `op` will fail
that parse — and a forgiving one then drops the predicate and returns every row, a filter that reads as
"nothing is missing". Dispatch on `op` first.

### Filter row layout

`.twc-dt__filters` is **580px** wide (was 460). The field (`.twc-dt__f-col`) and operator
(`.twc-dt__f-op`) selectors are fixed at **118px** each, leaving the **value** control
(`.twc-dt__f-val`, `flex: 1; min-width: 140px`) the rest — ~274px — so the `is any of` MultiSelect
shows full option labels instead of truncating to `Ava Cr…`. The two `openPanel(…, "left", 580)` call
sites (the Filters toolbar button and the column-menu **Filter** item) match the panel width.

### Collapsed toolbar buttons keep their name (#448)

The toolbar collapses to icon-only when the **grid** is narrower than 720px. That is a `ResizeObserver`
on the grid's own `clientWidth`, surfaced as `data-compact="true"` on the toolbar — **not** a media
query — so a narrow grid inside a wide viewport collapses too, and a viewport-based fix would miss it.

The label span is each button's only text node, so hiding it with `display: none` removed the button's
accessible name entirely — or, where a badge renders, reduced it to a bare number like `"7"`. That is an
axe/Lighthouse `button-name` failure on five buttons (Columns, Filters, Density, Aggregation, Pivot; the
two Export buttons already carry their own `aria-label`), and it affects every Datatable in a consuming
app. The label is now **visually hidden** instead — the same declaration list `.twc-dt__sr` uses — so it
stays in the accessibility tree and the collapsed name is byte-identical to the full-width one.

A permanent `aria-label` would have been worse: it overrides the text node, so the badge count would
drop out of the name, and it would add hardcoded English strings to a component that otherwise has no
i18n surface. A `Tooltip` would not have fixed it at all — that contributes `aria-describedby`, and only
while shown — and the existing `data-tip` hover hint already covers the mouse case.

Because jsdom reports `clientWidth` as 0, `data-compact` is **true in every unit test**, so this path is
exercised by the whole Datatable suite with no layout mocking (see
`tests/datatable-toolbar-labels.test.jsx`).

### Toolbar tooltip stacking and clipping

The toolbar buttons show their label as a CSS `::after` tooltip that hangs **below** the bar
(`top: calc(100% + 8px)`), overlapping the table area. Two separate things conspired to hide it, so
the fix has two parts:

1. **Stacking** — `.twc-dt__toolbar` carries `position: relative; z-index: 10`. The toolbar and the
   scroll viewport (`.twc-dt__scroll`, which holds the sticky header at `z-index: 3`) are flex
   **siblings** inside `.twc-dt`; without a stacking context on the toolbar the later-in-DOM scroll
   painted *over* the tooltip. The `z-index: 10` lifts the whole toolbar subtree (tooltip included)
   above the scroll. The `.twc-dt__pop` overlays are unaffected — they sit at `var(--z-popover)`
   (~1000), far above 10.
2. **Clipping** — even on top, a **centered** tooltip (`left: 50%; translateX(-50%)`) on the
   left-most button (Columns) extended past `.twc-dt`'s left border and got cut by its
   `overflow: hidden` (the label read *"…or hide columns"*). Tooltips are now **edge-anchored** so
   they grow *inward*: tool buttons use `inset-inline-start: 0` (extend toward the table), and the
   end-aligned export split-button uses `inset-inline-end: 0` (extend back toward the table). Logical
   properties keep this correct under RTL. Neither tooltip crosses the clipped border now.

## Column sort: `sortType` / `sortComparator`, and one comparator instead of three (#604)

A column had exactly two sort behaviours and no way to choose a third: numeric subtraction when `type`
is `"number"`, `String(a).localeCompare(String(b))` otherwise. So a column holding **a date as text**
sorted by month, then day, then year, and one holding **a number as text** sorted `10, 100, 9`.

What makes this worth more than its size is that it is a wrong answer presenting as a right one: the
order is monotonic, it is stable, every adjacent pair looks plausible, and the header shows the sort
arrow. It survives review and ships. Measured on a real table of 219 distinct dates, ascending opened on
a value from the *latest* year and the column's true earliest value sat **155th** — found while auditing
something else, never reported as a sort bug.

`type` was not the escape hatch. It drives the **edit** behaviour too (`Number()` on commit), so a column
deliberately holding the source bytes — `"2.00"`, `"1,000"` — cannot set it, and on a date column it
coerces to `NaN`. Two additive, opt-in knobs instead, neither touching `type`:

```jsx
{ field: "dueDate", sortType: "date" }                      // the common cases, no host code
{ field: "version", sortComparator: (a, b) => semver(a, b) } // anything else; wins over sortType
```

- **`sortType`: `"string" | "number" | "date"`.** Falls back to `type`. Deliberately **not** to
  `filterType` — #270's `filterType: "number"` exists for columns whose text is *not* a number (`"10 mm"`),
  where numeric sort (`Number("10 mm")` → `NaN`) would be worse than the lexical order they get today.
  A date column therefore sets both `filterType: "date"` and `sortType: "date"`; they share one day key.
- **`sortComparator: (a, b, rowA, rowB) => number`** is ascending-normalised. Direction is applied once,
  by the grid, so a host comparator never reads it — and covers what a built-in type never will: a
  version string, a priority enum with a meaningful order, a locale-specific collation.
- **The three copies are now one.** `runDatatableQuery`'s sort, the grid's own sort and `<Table sortable>`
  all call `makeRowComparator` in `components/_sort.js`, so they cannot drift again — which is how the
  defect reached three places to begin with.

**Two alignments came with it**, both previously undocumented differences rather than deliberate design:

- `<Table>` branched on the **runtime** type (`typeof av === "number"`) rather than the declared one, so
  `<Table>` and `<Datatable>` could order the same data differently. It now routes through the shared
  comparator; the runtime-number check survives as a last resort for a column declaring neither
  `sortType` nor `type`, so untyped tables are unchanged.
- `<Table>` produced descending with `sorted.reverse()`. Reversing also reverses **ties**, and it moved
  `null` values — which sort last ascending — to the **front** descending, where Datatable has always kept
  them last in both directions. Descending is a comparator flip now, and both follow Datatable's rule.

**The null rule is now written down**, because it was only ever implicit in `if (av == null) return 1`
sitting before the direction flip: `null`/`undefined` sort **last in both directions**, and a `date`
column's unparseable value (`"n/a"`) lands in the same place, so there is one answer to "where do the
values I can't order go?". Two missing values now compare **equal** instead of always "a after b" — the
old form was not antisymmetric, so their relative order was left to the engine; equal plus a stable sort
keeps them in their incoming order. Missing values never reach a host `sortComparator`.

One deliberate non-choice: `dateKey` reads a string's **literal parts** rather than going through
`new Date(string)`, which is implementation-defined for non-ISO input, rolls `02/30/2026` over to 2 March,
and reads a bare ISO date as UTC while reading a slashed one as local — so two spellings of the same day
can land on different days. Here `02/30` sits between `02/28` and `03/01`, and no spelling is shifted by
the reader's offset. A `Date` or epoch number *is* an instant, so it is read in the viewer's zone: the day
the user sees in the cell.

## Excel export — real `.xlsx` (OOXML), no dependency

`Export → Excel` produces a genuine **`.xlsx`** (Office Open XML SpreadsheetML), not the old
HTML-table-saved-as-`.xls` trick (which made Excel show a *"format and extension don't match"*
warning). It is built **without any library**, preserving the package's zero-runtime-deps rule:

- **`xlsxPackage(sheetXml)`** wraps a worksheet in the fixed OPC parts: `[Content_Types].xml`,
  `_rels/.rels`, `xl/workbook.xml`, `xl/_rels/workbook.xml.rels`, a minimal `xl/styles.xml`, and
  `xl/worksheets/sheet1.xml`.
- **`zipStore(files)`** packs them into a ZIP using **stored** entries (method 0, no compression) —
  so there's no deflate dependency — with a table-based **`crc32`** for each entry, correct
  local-header / central-directory / EOCD records, and accumulated offsets.
- **Cells**: finite numbers (`Number.isFinite`) become numeric cells (`<c><v>…</v></c>`) so Excel
  treats them as numbers; everything else is an inline string (`t="inlineStr"`,
  `<t xml:space="preserve">`). Column refs come from **`colLetter`** (`0→A … 26→AA`).
- **Safety carried over from CSV**: the formula-injection **defang** (cells starting with `= + - @`
  get a leading apostrophe; numbers are exempt — CWE-1236) still applies, plus XML escaping of
  `& < >` and stripping of XML-1.0-illegal control chars so the package never opens corrupt.
- The download uses MIME
  `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` and extension `.xlsx`.

Exported scope is unchanged: all filtered+sorted rows in client mode, the loaded page in server
mode; per-column `exportValue` still overrides the cell value.

## Batch edit — update a column across selected rows

When **any column is `editable`** and `checkboxSelection` is on, selecting one or more rows adds a
built-in **Edit** button to the selection toolbar (next to your `batchActions`). It opens a small
popover where you **pick the columns to change and set a value for each**, and **Apply** writes them
across every selected row at once. The grid fires **`onBatchUpdate(changedRows, patch, selectedKeys, detail)`**
— `patch` is the `{ field: value }` you chose, and `changedRows` are the changed rows carrying **only the
fields each one may change** (a per-row `editable` predicate is applied per cell, #424/#428), so a row the
predicate locks out of every picked column isn't there at all — so you persist it the same way you handle
`onRowUpdate` for a single inline edit. See [Batch-edit callback payload](#batch-edit-callback-payload)
for `selectedKeys` and `detail`. This is a
separate path from per-row `getActions` (inline action buttons + a `showInMenu` overflow menu) and
from `batchActions` (your own toolbar buttons over the selection); a grid can use all three at once.

### Batch-edit callback payload

A per-row `editable` predicate (#424) means one batch can legitimately write different fields to
different rows, which a single `(patch, keys)` pair can't express. So the callback reports four things:

```ts
onBatchUpdate(
  changedRows,   // authoritative: each row merged with ONLY the fields it may change
  patch,         // the column-uniform { field: value } you picked
  selectedKeys,  // keys a `keys × patch` write can safely apply the WHOLE patch to
  detail,        // DatatableBatchUpdateDetail — see below
)

interface DatatableBatchUpdateDetail {
  rowPatches: Array<{ key: string | number; patch: Record<string, any> }>;
  skippedKeys: Array<string | number>;
}
```

- **`selectedKeys`** (#428) is *not* simply "everything selected". It is the rows on which **every**
  picked column is editable — so a naive server-side `for (k of keys) write(k, patch)` can never touch a
  locked cell — plus any selected key on an **unloaded** page, which can't be predicate-tested in the
  browser and is yours to enforce server-side. A row editable on only *some* picked columns is therefore
  in `changedRows` but **not** in `selectedKeys`.
- **`detail.rowPatches`** (#432) is the exact field subset applied to each row, captured *before* it was
  merged into the row, and aligned 1:1 with `changedRows` (`rowPatches[i]` describes `changedRows[i]`).
  Use it for a cell-precise per-row write instead of diffing merged rows against their previous values —
  which is ambiguous exactly when a row already held the value — or re-running every predicate yourself.
- **`detail.skippedKeys`** (#432) is the rendered selected rows nothing was written to, because no picked
  column was editable on them. They're in neither `changedRows` nor `selectedKeys`, so this is what lets
  you report an honest **"Updated 3 rows · 9 skipped"** without shadowing the selection through
  `onRowSelectionChange`. Unloaded cross-page keys are excluded (they stay in `selectedKeys`).

```jsx
onBatchUpdate={(changedRows, patch, keys, { rowPatches, skippedKeys }) => {
  rowPatches.forEach(({ key, patch: p }) => persistRow(key, p)); // cell-precise
  toast(`Updated ${changedRows.length} rows` + (skippedKeys.length ? ` · ${skippedKeys.length} skipped` : ""));
}}
```

> A selected **client row-tree sub-row** (`getSubRows`) can appear in `skippedKeys` or `selectedKeys`, but
> never in `changedRows`/`rowPatches`: `onRowsChange` receives the top-level array and cannot express a
> nested child, so the grid can't apply the write optimistically (the same position an off-page key is in).

### Scaling + escape hatches (#244)

The editor used to render **one row per editable column** up-front. On a wide grid (a dynamic column
catalogue with ~90 editable columns) that meant scrolling ~90 rows inside a 320px popover to find the
one you wanted. It now opens **empty** with a searchable **"Add a column…"** picker: choose a column →
its row (label + value input + a remove ✕) is appended; **Apply** is disabled until you pick at least
one. So the work is *search/pick*, not *scroll* — and the flow matches what the state already modelled
(`fields` starts `{}`, i.e. "choose what to change").

- **`showBatchEdit`** (default `true`) — set `false` to suppress the built-in Edit button entirely, so
  you can ship your own batch-edit entry via `batchActions` without ending up with **two** "Edit"
  buttons. Needed when the generic editor can't know your controls (e.g. a master-backed combobox per
  column); pair it with [`renderEditCell`](#custom-inline-cell-editor--rendereditcell-236) for the
  inline path.
- **`batchEditFields?: string[]`** — allow-list the `field`s the editor offers (defaults to every
  editable column). This trims a wide grid's editor **without** touching `editable`, which would also
  disable inline cell editing. An empty array offers nothing, so the Edit button doesn't render.
- **The editor stands alone (#249).** The selection toolbar renders when there are `batchActions` **or**
  the built-in editor is available (`showBatchEdit` + ≥1 editable column) — `(batchActions.length ||
  hasBatchEditor) && selected.size > 0`. It previously required a non-empty `batchActions`, which made
  `showBatchEdit` silently inert: a host whose actions are permission-gated (e.g. `batchActions={canDelete
  ? [del] : []}`) lost batch edit entirely for an update-but-not-delete role, and had to invent a dummy
  action just to summon the toolbar. The `{n} selected` count + clear button are useful with the editor
  alone, so the whole toolbar is the unit. Nothing changes for existing hosts (with a non-empty
  `batchActions` the condition is identical); a host that wants neither passes `showBatchEdit={false}` +
  `batchActions={[]}`.

### Which columns the picker offers (#428, #433)

A column with a per-row `editable` predicate is only listed when it would actually write something — at
least one **selected** row passes it (#428). Otherwise you could add a clause that silently applies to
nothing. Two details make that test agree with what **Apply** then does:

- The predicate is tested against every selected row the grid can **resolve**: the `rows` array (the whole
  dataset in client mode, the loaded page in server mode) *plus* the rendered rows, which adds client
  row-tree children. So a selection spanning client pages, or one including a sub-row, is still tested
  properly rather than mistaken for something unreachable.
- In **server mode only**, if the selection holds a key that resolves in neither — rows on a page you
  haven't loaded — the column is offered anyway (#433). Such a key can't be predicate-tested in the
  browser, and `onBatchUpdate` already forwards it in `selectedKeys` for you to enforce server-side;
  withholding the column would make the picker's contents depend on which page happens to be on screen.

In **client mode** that escape hatch deliberately does not apply: `rows` already holds every page, so a key
resolving nowhere is a *stale* selection — a row the host removed while it stayed selected, or a row-tree
child whose parent was collapsed — and there is no server to enforce anything. Such a key is treated as
untestable-and-unsafe: it neither unlocks the column in the picker nor appears in `selectedKeys`, so a
`keys × patch` write can't touch it. (Clear the selection when you remove rows under it.)

### A batch action can anchor its own popover (#246)

`showBatchEdit={false}` lets a host **replace** the built-in editor with its own `batchActions` entry —
but a custom action used to receive only `(keys, rows, clearSelection)`, with no reference to the button
that was clicked. The built-in editor anchors its popover because it renders its own button and captures
the node (`openBatchEditor(e.currentTarget)`); a host had no equivalent, so a replacement could only open
a **centered modal** while the thing it replaced got a popover — the escape hatch delivered the function
but not the form.

A batch action's `onClick` now receives a **4th argument**:

```ts
onClick?: (
  keys: Array<string | number>,
  rows: T[],
  clearSelection: () => void,
  ctx: DatatableBatchActionContext,   // { anchorEl: HTMLElement }
) => void;
```

`ctx.anchorEl` is *that action's own* toolbar button, so the host can position any floating UI against it
(`useFloating`, a controlled `Popover`, …) and match the built-in editor / Filters panel:

```jsx
<Datatable
  columns={cols} rows={rows} checkboxSelection showBatchEdit={false}
  batchActions={[{ label: "Edit", onClick: (keys, _rows, clear, { anchorEl }) => open(anchorEl, keys, clear) }]}
/>
```

Additive and non-breaking — the argument is appended, so existing handlers that take three (or zero)
parameters keep working untouched. Each action gets its **own** button, not a shared one.

> Reach for this only when the built-in editor genuinely can't express your controls. Since #244 it is
> already a popover with a searchable "Add a column…" picker, it renders a searchable `Select` for a
> column with `valueOptions`, and since #247 a column can supply its **own** clause control via
> `renderBatchEditCell` (below) — so replacing the whole editor is now rarely necessary.

### Custom batch clause control — `renderBatchEditCell` (#247)

The batch editor derived each clause's control **only** from `valueOptions` (a static array) → a searchable
`Select`, else a plain text `Input`. It never consulted `renderEditCell`, so a column with a rich **inline**
editor (`{ field, editable: true, renderEditCell }`) degraded to a **bare text box** in batch — the two
editors disagreed about what that column's editor is. `valueOptions` isn't a workaround for a master-backed
column: it's static and in-memory, so it can't express an async, paginated, **creatable** vocabulary without
pre-fetching every value up front.

`DatatableColumn.renderBatchEditCell` is the batch counterpart of `renderEditCell`:

```tsx
{
  field: "color", headerName: "Color", editable: true,
  renderEditCell:      ({ value, row, field, commit, cancel }) => <MyAsyncCombobox … />, // inline cell
  renderBatchEditCell: ({ value, field, commit }) => (                                    // batch clause
    <MyAsyncCombobox value={value} onChange={commit} />
  ),
}
```

- **Precedence:** `renderBatchEditCell` → `valueOptions` (`Select`) → typed `Input`. Columns without it are
  unchanged.
- **It's a separate hook from `renderEditCell` on purpose.** A batch clause has no single `row` and no
  `cancel`, and its **`commit(nextValue)` only *stages* the draft** — nothing is written until the user hits
  **Apply**, which then fires `onBatchUpdate(changedRows, patch, selectedKeys, detail)` as usual. Reusing the inline
  signature would hand `row: null` to handlers that read `row`, so the grid doesn't silently fall back to
  `renderEditCell`; declare both when a column needs a rich control in both places.
- **Portaled dropdowns are exempt from the editor's outside-click dismiss (#250).** twico's overlays
  (`Select`/`Combobox` listboxes) portal to `<body>` as **`.twc-pop`** — a subtree disjoint from the inline
  `.twc-dt__pop` popover — and an option's `mousedown` bubbles (its `preventDefault` doesn't stop
  propagation). The batch handler guarded only `.twc-dt__pop`/`.twc-dt__batch`, so a mousedown on any option
  dismissed the editor before the option's `onClick` could fire. Because the built-in **"Add a column…"**
  `Select` portals too, the editor died on its *first* interaction. It now guards `.twc-pop` as well, matching
  the inline cell editor (whose existing guard is why `renderEditCell` worked and `renderBatchEditCell`
  didn't) and the header menu. **Testing note:** a regression test must fire a real **`mousedown`** against a
  real **portaled** control — `fireEvent.click` on an inline fixture cannot fail on this
  (`tests/datatable-batch-edit-portal.test.jsx`).

### Docs-site demo parity

The component page's **Usage** block renders `site/src/demos/<Name>Demo.jsx` but shows the `snippet`
from `site/src/data/components.js` as its code. For most components those line up, but the Datatable
demo is a kitchen sink — so its `snippet` is hand-maintained to **mirror the demo column-for-column**
(name/email/role/department/status/country/seats/mrr/salary/startDate/actions) and feature-for-feature
(checkbox selection, `batchActions`, an `actions` column with `getActions`, `editable` columns +
`onRowUpdate`/`onBatchUpdate`, aggregation, row pinning). Keep them in sync when either changes —
otherwise the shown code stops matching the rendered table (a real bug report we got). The
"Actions column, batch actions & batch edit" variation demonstrates the same selection features in
isolation with copy-pasteable code.

### "All props" variation

`site/src/demos/DatatableVariations.jsx` ends with an **"All props"** example
(`function DatatableAllProps()`, the last entry in `variations`) that wires up **every
Datatable-specific prop in one grid** — the full `DatatableProps` surface plus the complete
`DatatableColumn`, `DatatableRowAction`, and `DatatableBatchAction` contracts — so a reader can see
the shape of each in context. Conventions it follows (worth preserving if you regenerate or edit it):

- **Mutually-exclusive / mode props are off, with a comment naming the alternative.** `serverMode`,
  `pivotMode`, `virtualized`, and `editMode` are all `false` so the grid stays fully interactive in
  client mode (paging, selection, inline + batch edit, row reorder/pin/resize, grouping, aggregation,
  CSV/Excel export). The server-only props (`rowCount`, `onServerChange`, `aggregationValues`) and the
  `pivot` model are still passed for completeness — they're inert until their mode is enabled.
- **`selectionMode="cell"`** so `onCellClick` + `onActiveCellChange` fire; `onRowClick` is still
  passed with a comment that it only fires under `selectionMode="row"` (the two are exclusive).
- **`rowGrouping={[]}`** (the default) keeps reorder/selection live; a comment shows the `["department"]`
  grouped form.
- The `note` column relies on a `note` field, so the demo maps the shared `makePeople(24)` rows through
  `NOTES` (the same const the Virtualized demo defines) to add one.
- It's a **module-level component** (`render: () => <DatatableAllProps />`) because it uses
  `React.useState` — `render` is called inside a `.map()` and must not call hooks directly.

The `code` string mirrors the rendered component (including the `useState` line). After editing it,
re-run `npm run gen:variations` (in `site/`) so `src/data/variations.js` — the search index — picks up
the title.
