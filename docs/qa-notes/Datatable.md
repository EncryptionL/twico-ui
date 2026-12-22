# QA notes — Datatable

- **Group:** data-display
- **Status:** clean
- **Reviewed:** 2026-12-21

## Open issues

- [x] **[#630] `rowKey` declares `(row, index)` but half the call sites omit the index** - `keyOf` was
  called **25 times without an index and 23 times with one**, and the 23 disagreed about which array
  it indexed (`rows` for selection, `leafRows` for `keyIndex`, its own counter for the clipboard
  rectangle). So an index-derived `rowKey` returned a different key for the same row depending on the
  caller. Measured, three rows, one click on the second checkbox: **every** row selected,
  `onSelectionChange` reporting `["row-undefined"]`, every row missing `aria-rowindex`, and a React
  duplicate-key warning. Not an ARIA bug - selection was simply broken for a documented signature.
  Fixed by supplying the index once inside `keyOf`, from a pre-order walk of `rows` + `getSubRows`,
  ignoring whatever index the caller had: the only index that is well defined everywhere and stable
  under sort/filter/grouping/pagination/expansion. Built only when a supplied `rowKey` has
  `length > 1`, so the default pays nothing, and the default path is byte-for-byte unchanged
  (stabilising its primitive-row fallback would collapse duplicate primitive rows that currently
  reconcile correctly). Rejected: passing the index at all 25 sites (several have none to pass, and
  in a sort comparator it is ill-defined), and dropping it from the signature (breaking, and fixes
  nothing at runtime for JS consumers). 8 tests in `tests/issue-630.test.jsx`.
  **Why it survived:** the default `rowKey` is index-insensitive for object rows, and no fixture in
  `tests/` passed a two-parameter `rowKey`. See [datatable.md](../datatable.md). - fixed 2026-12-21

- [x] **[#633] the group and detail rows were in neither coordinate system; now they are in one, on
  purpose** - the reporter audited the shipped 1.64.0 bundle and found both halves. **Column axis:
  fixed.** Each holds one `role="gridcell"` spanning the grid - the same shape as the empty-state cell
  #626 indexed - and #626's sweep missed both; worse, this file and `datatable.md` had written the
  omission up as a *decision* ("outside BOTH coordinate systems"), which is how a gap acquires a
  rationale. Both cells carry `aria-colindex={1}` now, and the old biconditional is replaced by its
  surviving, stronger half, scoped to a grid that declares `aria-colcount`: *every exposed cell of such
  a grid carries `aria-colindex`* - the pivot declares no count, so the rule never reaches it.
  The fix brought #626's own trap with it - `colSpan={0}` is invalid HTML and a cell at index 1 inside
  a grid declaring 0 columns is the `index > count` violation #626 exists to prevent - so the clamp
  and a widened `aria-colcount` term
  (`fullWidthCellShown`) land together. That state is **live**, not theoretical: the Columns panel's
  "Hide all" with grouping active keeps the group-by column defined (so group rows still render) while
  `ordered` is empty. Three injections passed against a `columns={[]}` fixture before that was found -
  `columns={[]}` renders no group rows at all, so it proved nothing.
  **Row axis: unchanged, and now documented on both props**, which is the counterpart the reporter asked
  for. Measured, not assumed: `role="presentation"`/`role="none"` on the row is a CRITICAL
  `aria-required-children` (axe-core 4.14.1, all three variants) because the group's toggle and the
  panel's host content re-parent into the rowgroup; indexing is axe-clean but cannot be *exact*, because
  groups are built from the current page (`build(paged, …)`) so the structural count of earlier pages is
  unknown and in `serverMode` was never fetched - a per-page index repeats a number across pages, and a
  detail row sits between two leaves holding consecutive integers with nothing left to take. Also
  re-confirmed: **axe has no index-vs-count rule whatsoever** - a duplicate index and an index of 10
  inside a 5-row grid both pass clean - so every invariant here is asserted by hand.
  One honest note: the detail cell's `colSpan` clamp is **unreachable** today (`renderRowDetail` forces
  the chevron column, so `totalCols >= 1`), kept for symmetry with the group cell and with that premise
  pinned by a test, so it is not mistaken for a live guard. 29 tests in `tests/issue-633.test.jsx`; 12/13
  reverts fail and the thirteenth is that documented dead clamp.
  **Three defects a post-release audit of this very commit found, all in the parts that were meant to
  stop exactly this:** (1) the column-axis sweep carried
  `expect(grid(container).getAttribute("colspan")).toBeNull()`, which is **inert** - `grid()` resolves to
  the `<table role="grid">` and a `<table>` can never carry `colspan`, so it passed under every possible
  change; replaced by an assertion that each full-width cell spans exactly `aria-colcount`, which catches
  a broken clamp (injected: span 0 against a count of 1) and a broken count term. (2) The source comment
  beside the dead clamp cited the pinning test by a quoted title that **does not exist** in the file it
  named; it now quotes a real failure message. (3) The replacement rule was written bare - "every exposed
  cell carries `aria-colindex`" - which is **false for the pivot**, whose `role="gridcell"` cells carry no
  index; it declares no `aria-colcount`, so the rule never reaches it, and the slogan is scoped on every
  surface rather than left as a second unqualified claim where a biconditional had just been withdrawn.
  See [datatable.md](../datatable.md). - fixed 2026-12-21, audited and corrected 2026-12-22

- [x] **[#626] the column axis: `aria-colindex` on one of five kinds of cell, `aria-colcount` omitting
  the gutter** — the counterpart of #622, filed as a decision and resolved as its option A. The real
  defect was the count, not the indices: `aria-colcount` read
  `ordered.length + checkbox + expand` while `totalCols` — which every `colSpan` uses — read that
  *plus* `rowNumbers`, so the component already treated the gutter as a column and only the ARIA count
  disagreed. `aria-colcount` MUST equal the number of columns in the full table; per-cell
  `aria-colindex` is only a SHOULD. Options B and C were refuted by measurement, not taste:
  `aria-hidden` on the gutter's `<th>` is `aria-hidden-focus` (it holds a focusable column-menu button)
  and `role="none"` on it is a critical `aria-required-children`, so B cannot close the MUST; C would
  reverse #620/#621's decision that `aria-rowindex` carries the row position and bring back the
  "1 ... row 2 of 1000" duplication. So: count the gutter, index its header, leave its cells
  `aria-hidden` — the cost being a column with a header and no exposed cells. Eleven `aria-colindex`
  sites plus `aria-colcount` now read one hoisted set of lead-column counters (`colExp`/`colChk`/`colNum`
  and their sum `leadCols`; only the three data cells name `leadCols` itself), for the same reason the row axis needed
  `seqBase`. The invariant pinned was ~~**a cell carries `aria-colindex` iff its row carries
  `aria-rowindex`**, which makes group/detail cells a consequence of #622 rather than a second gap~~ —
  **#633 withdrew the reverse arm** (see the #633 entry *above*). The group
  and detail cells *were* a second gap; only the forward arm survives, and it is scoped to grids that
  declare `aria-colcount`.
  19 tests in `tests/issue-626.test.jsx`, 15 of 15 injections caught, 8 configurations axe-clean on the
  real build. Pivot declares no `aria-colcount` and is deliberately untouched.
  **The first pass regressed what it was fixing:** an unconditional `aria-colindex={1}` on the
  empty-state cell, beside `aria-colcount={totalCols}`, which is `0` with no visible columns -
  reachable through `columns={[]}` (#298) and through the Columns panel's own "Hide all". Caught by
  review, not by the tests, and **not** by axe, which has no rule relating `aria-colindex` to
  `aria-colcount`. The count is the half that was wrong (one real cell renders, so the count is 1):
  `Math.max(totalCols, emptyRowShown ? 1 : 0)`, the same term the row axis already carries. Its
  `colSpan` is clamped in the same line because `colspan="0"` is invalid HTML - that half predates
  #626. Also found: the dedicated gutter test used the one chrome combination (`rowNumbers` alone) in
  which the gutter's offset expression collapses to a literal `1`, so it could not see a wrong offset;
  it now runs over three. **Qualification on the cell/row rule** (whose reverse arm #633 later
  withdrew - see the #633 entry above, not below): an index-derived `rowKey`, which the
  `.d.ts` declares, drops `aria-rowindex` while cells keep `aria-colindex`, because the four leaf call
  sites pass `keyOf(row)` with no index. Pre-existing, filed separately.
  See [datatable.md](../datatable.md). - fixed 2026-12-21

- [x] **[#622 follow-up, review] the row-tree branch broke both the count and the index order** - two
  more index-vs-count violations, found reviewing the landed #622 commit against the diff alone, both in
  the branch the 17-configuration measurement table under-covered (every fixture passed `getSubRows`
  either never or once). (a) `treeRows` is non-null for *any* `getSubRows` function, so `ariaBodyTotal`
  took the tree branch even with nothing to show, and that branch was a bare `treeSeqByKey.size` - it
  dropped the `emptyRowShown` term the flat branch carries, so an empty result set declared
  `aria-rowcount="1"` beside a row calling itself `aria-rowindex="2"`. That is #621's own counterexample
  in the one mode #621 never tested, and a user reaches it by typing into the grid's own quick filter
  until nothing matches. Now a `Math.max` over the same three terms as `ariaRowTotal`. (b) `treeSeqByKey`
  is a GLOBAL sequence in DATA order while the grouped branch renders in GROUP order, so
  `rowGrouping` + `getSubRows` emitted a permutation - `1,2,5,3,6,4,7` for six rows over three groups,
  with the visible gutter reading `1,4,2,5,3,6`. ARIA requires each index to be *greater* than the one
  before. `Datatable.d.ts` called the combination unsupported but nothing enforced it: `groupable`
  defaults to true, so the column menu's "Group by this column" reaches it in one click on any grid that
  passes `getSubRows`. Under grouping the tree sequence now stands down for the per-page DOM counter, and
  the index and the gutter read one variable (`seqBase`) so they cannot drift a third time.
  - fixed 2026-12-21

- [x] **[#622 follow-up, review] the invariant table pinned nothing** - its `indices()` helper kept only
  rows that HAVE an `aria-rowindex`, discarding exactly the rows #622 is about, so reverting all three
  component hunks left 14 of 14 green. Each fixture now also pins the full census from `seq()`
  (`"hidden"` for a skeleton, `"none"` for a group or detail row, a number otherwise), and the table grew
  from 14 fixtures to 25 - including the five `getSubRows` shapes it had none of, which is why both
  defects above shipped. Two fixtures labelled *grouped* were also not grouped at all: `AGG_COLS` has no
  `g` column and `rowGrouping: ["g"]` on a field no column declares is inert. Verified by injection: the
  census alone, in isolation, now fails on both the skeleton `aria-hidden` and `<tfoot>` index reverts.
  43 tests in `tests/issue-622.test.jsx`, 9 of 9 injections caught. - fixed 2026-12-21

- [x] **[#448] toolbar buttons lost their accessible name when the toolbar collapsed** - the toolbar hides each
  button's label with `display: none` once it is narrow, and that span is the button's **only** text node, so the
  accessible name went empty - or, where a badge renders, a bare number. axe/Lighthouse report `button-name`, and
  a screen reader announces just "button". Fixed by *visually* hiding the label instead (the same declaration
  list `.twc-dt__sr` already uses), so it stays in the a11y tree and the collapsed name is byte-identical to the
  full-width one - no name/visible-label divergence, the badge count stays in the name, and no English strings are
  added to a component with no i18n surface. Measured cost: +127 raw / **+6 bytes gzipped**, since the declaration
  list compresses to a back-reference against `.twc-dt__sr`. Two corrections to the report: it affects **five**
  buttons (Columns, Filters, Density, Aggregation, Pivot - the two Export buttons already carry `aria-label`), and
  there is **no media query** - `compact` comes from a ResizeObserver on the *grid* width, so a narrow grid inside
  a wide viewport hits it too and a media-query fix would not have worked. A permanent `aria-label` (the
  reporter's suggestion) is worse here because it would override the badge-bearing text, and the suggested Tooltip
  was rejected: it does not fix `button-name` at all (`aria-describedby` only, and only while shown) and
  duplicates the `data-tip` hover hint that already exists. jsdom reports `clientWidth` 0, so this path is
  exercised by every Datatable unit test. `Datatable.jsx`; `tests/datatable-toolbar-labels.test.jsx` (5).
  - fixed 2026-10-06

- [x] **[#449] four Datatable labels were the residual contrast failure the token change could not reach** -
  found by adversarial review of #449, not in the original report. `.twc-dt__agg-label`,
  `.twc-dt__groupbar-label`, `.twc-dt__pivot-corner-label` and `.twc-dt__pivot-rowcount` put
  `--color-text-subtle` on `--color-surface-sunken`, the one pairing the ramp cannot fix (the background
  moves with the text, so it sits at **4.34:1** in light whatever step is chosen). Measured in a real
  browser on the docs site: `.twc-dt__agg-label` rendered 4.344:1. Switched to `--color-text-muted`
  (**6.92:1**), matching `Kbd` and `CommandPalette`. The rule is now encoded in
  `tests/tokens-a11y.test.js` - both halves, so text-subtle on sunken is asserted to be UNDER 4.5 and
  text-muted on sunken to clear it - which makes a new text-subtle-on-sunken declaration fail the suite
  rather than quietly fail an audit. `Datatable.jsx`; see [colors.md](../colors.md). - fixed 2026-10-06

- [x] **[#436] docs: a per-row `editable` predicate's source fields must survive column projection** — documentation
  only; the reporter explicitly did **not** want a behaviour change. Two shipped features combine to silently void a
  rule. Projection (#191) encourages sending only `visibleColumns`, while a predicate typically gates one column from
  **another** (`{ field: "B", editable: (row) => !isLocked(row.A) }`) and runs client-side against the row object the
  host sent. Hide **A** and it isn't projected, so `row.A` is `undefined`, `isLocked(undefined)` is falsy, and B
  becomes editable on *every* row. The non-obvious part: hiding **B** as well — the instinctive "protect it" move —
  doesn't help, because `batchEditableCols` filters the full `cols`, not `visibleCols`, so a hidden column is still
  offered in "Add a column…" and still written (verified in source; `visibleCols` exists and is deliberately not used
  there). Every step is locally reasonable, which is what makes it invisible. Documented on both sides of the
  interaction — `DatatableColumn.editable` and `DatatableQuery.visibleColumns` in `.d.ts`, a blockquote in
  `docs/datatable.md` under the #191 projection section, and a caveat in `Datatable.prompt.md` — the guidance being
  *keep the fields a predicate reads in the payload regardless of visibility*. **Deliberately not changed:** excluding
  hidden columns from the picker would break hosts that batch-set an off-screen column on purpose (a supported use),
  which the reporter also argued against. Added a guard test pinning the documented behaviour (a hidden column is
  still offered *and* written) so the docs can't go stale unnoticed.
  `Datatable.d.ts`, `docs/datatable.md`, `Datatable.prompt.md`;
  `tests/datatable-batch-per-row-editable.test.jsx` (16). — ✓ documented 2026-09-25

- [x] **[#433] the batch-edit picker hid per-row `editable` columns when the selection was on an unloaded page** —
  the #428 picker filter tested each predicate against `selectedRows` (`rows.filter(...)`, i.e. the *loaded* page in
  server mode), while `applyBatchEdit` keeps an *unloaded* selected key as eligible (it can't be predicate-tested
  client-side, so the host enforces it server-side). The two disagreed: with a selection kept across pages, paging
  away emptied `selectedRows`, so `.some()` was false and **every** function-`editable` column vanished from
  "Add a column…" — and, since the same list drives `active`, could no longer be applied at all. The picker's
  contents depended on which page was on screen, which a host can't reason about. Fixed with a `batchSel` memo that
  (a) resolves the selection against the **union** of `rows` (whole dataset in client mode / loaded page in server
  mode) and `leafRows` (what's rendered, adding row-tree children) — so a client-mode selection spanning pages, or a
  selected sub-row, is still tested properly rather than being treated as unloaded — and (b) sets `hasUntestable`
  when a selected key neither can resolve, which admits the predicate column unconditionally (matching the apply
  path). The `#428` guard is intact: a selection we *can* test that no row passes still hides the column. Note the
  naive fix (testing against `leafRows` alone) would have *introduced* this bug for client mode, where `rows` holds
  every page.
  **Adversarial-review follow-up:** the first cut set `hasUntestable` from mere unresolvability, with no `serverMode`
  check — so in **client** mode a *stale* selection (a row the host removed, or a row-tree child whose parent was
  collapsed) flipped it, silently disabling the #428 guard; `applyBatchEdit`'s leftover loop then pushed that key
  into `selectedKeys` untested, handing a `keys × patch` host a predicate-locked cell to write **with no server to
  enforce anything**. The docs added in the same commit said "server-mode cross-page" while the code never checked
  it. Now the escape hatch is `serverMode`-only on both sides (the picker flag *and* the leftover `safeKeys` push),
  so a client-mode unresolvable key is neither offered nor declared safe. Also revealed a latent test flaw: the
  paging-emulation tests (inherited from the #432 ones) swapped `rows` **without** `serverMode`, so they exercised
  client mode while claiming "unloaded page" — all four now pass `serverMode rowCount`, plus new client-mode guards
  (collapsed sub-row; paging away from a *failing* row, which pins the `rows` half of the union). Perf: the memo
  short-circuits on an empty selection to a frozen constant and stops scanning once every key resolves — `leafRows`
  is a fresh slice each render in the paginated path, so it was re-walking the whole dataset on every render.
  `Datatable.jsx`, `docs/datatable.md`; `tests/datatable-batch-per-row-editable.test.jsx` (15).
  — ✓ fixed 2026-09-24

- [x] **[#432] `onBatchUpdate` couldn't report skipped rows, and `changedRows` lost the per-row patch** — follow-up
  to #428. Two reporting gaps, both about what the callback *tells* the host: (1) a loaded selected row on which no
  picked column is editable lands in neither `changedRows` nor `selectedKeys`, so `selectedKeys.length` is the count
  *written*, not selected — a host reporting "Updated N rows" silently under-reports a mixed selection, and the only
  workaround was shadowing the selection through `onRowSelectionChange` into a ref (a second source of truth that can
  go stale); (2) `changedRows` entries are merged rows (`{...row, ...rowPatch}`), so the applied *subset* is gone —
  recovering it means diffing each field against its previous value (ambiguous when the row already held the value)
  or re-running every column's predicate. Fixed with an **additive 4th argument** (existing 3-arg handlers unaffected):
  `detail: { rowPatches: Array<{ key, patch }>, skippedKeys: Array<key> }`. `rowPatches` is the exact per-row subset
  captured *before* the merge, aligned 1:1 with `changedRows`; `skippedKeys` is the loaded selection nothing applied
  to (off-page keys are excluded — they can't be predicate-tested client-side and stay in `selectedKeys`). Both were
  already computed inside `applyBatchEdit` and thrown away. New exported type `DatatableBatchUpdateDetail` (barrel +
  `.d.ts`).
  **Adversarial-review follow-ups:** (a) a selected **client row-tree sub-row** (#359) isn't in the top-level `rows`,
  so it fell through to the "unloaded cross-page" branch and was pushed into `selectedKeys` with **no predicate
  test** — advertising a locked cell as safe for a `keys × patch` write (the #428 hazard, for tree children) and
  leaving it out of the skipped accounting. Selected keys the grid *rendered* are now resolved through
  `keyIndex`/`leafRows` and gated like a loaded row: only a fully-editable sub-row is a safe key, one nothing
  applies to is reported in `skippedKeys`, and only genuinely unresolvable keys keep the unconditional push. Sub-rows
  stay out of `changedRows`/`rowPatches` (–`onRowsChange` takes the top-level array and can't express a nested child,
  so the grid can't apply them optimistically), which also preserves the documented 1:1 alignment. (b) **§4.1 miss** —
  only this bug log had been updated; `docs/datatable.md` still documented the 3-arg signature in three places plus a
  `changedRows` claim false since #428, as did `Datatable.prompt.md`, the `.d.ts` summary line, and two docs-site
  variation comments. All corrected, and `docs/datatable.md` gained a **"Batch-edit callback payload"** section
  covering `selectedKeys`/`rowPatches`/`skippedKeys` with the sub-row caveat.
  `Datatable.jsx`/`.d.ts`, `src/index.ts`, `docs/datatable.md`, `Datatable.prompt.md`;
  `tests/datatable-batch-per-row-editable.test.jsx` (11). — ✓ fixed 2026-09-24

- [x] **[#428] per-row `editable` (#424) was not applied to the batch write** — the built-in batch editor filtered
  the optimistic rows (`onRowsChange`) by the per-row `editable` predicate, but `onBatchUpdate(changedRows, patch,
  keys)` still received the *whole* patch and *every* selected key — so a server-backed host persisting the batch
  the natural way (`keys × patch`) wrote the locked rows. Now `applyBatchEdit` collects `allowedKeys`: a **loaded**
  selected row the predicate rejects is dropped (mirrors what `onRowsChange` already gets), while a selected key
  **not on the loaded page** is kept (it can't be predicate-tested client-side — the host applies + enforces it
  server-side, unchanged; preserves the documented server-mode cross-page contract). Second edge: `batchEditableCols`
  is truthy for a function `editable`, so a predicate column that no *selected* row passes was still offered in
  "Add a column…" (a clause that silently did nothing) — a selection-aware `batchEditableColsSel` now drives the
  picker + `pickedCols` + `active` (offered only when ≥1 selected row passes; a picked column drops out if the
  selection later narrows to rows it can't edit). Fill/drag-down: n/a (not implemented).
  **Adversarial-review follow-up:** `patch` is column-uniform and `keys` is a flat list, so `(patch, keys)` can't
  express a **mixed** batch (a static + a predicate column) — a row editable on the static column but not the
  predicate one would be re-admitted to the key list while `patch` still carried the predicate field, so a naive
  `keys × patch` server write would touch a locked cell. Fix: `changedRows` is the **authoritative per-cell**
  result (each row carries only the fields it may change), and `selectedKeys` are now the keys a `keys × patch`
  write can safely apply the **whole** patch to — loaded rows where **every** picked column is editable (plus
  off-page keys the host enforces server-side). For a single-column or all-static batch this equals "every changed
  key" (the #428 repro is unchanged); for a mixed batch, a partially-editable row is in `changedRows` but not
  `selectedKeys`. d.ts/site/qa-notes reworded to match (no more "never touches a locked row" over-claim).
  `Datatable.jsx`/`.d.ts`; `tests/datatable-batch-per-row-editable.test.jsx` (7). — ✓ fixed 2026-09-24
- [x] **[#429] the #421 activeCell reveal re-ran on every render (and pulled a revealed cell back on each refetch)**
  — the reveal effect keyed on `cellColIndex`/`keyIndex` object identities. `visibleCols` was a plain `.filter()`
  (fresh array every render) → `ordered` re-memoized → `cellColIndex` got a new identity each render → the effect
  re-ran, re-revealing and scrolling the user back on any host render, and on every refetch (new `rows` → new
  `keyIndex`). Two fixes: (1) **memoize `visibleCols`** (`[cols, effectiveHidden]`, both memoized) — stabilises
  `ordered`/`cellColIndex` for *every* consumer (the reveal + the #421 jump effect + the selection-rect memos);
  (2) resolve the target's `ri`/`ci` at render scope and **key the reveal effect on those index primitives**, not
  the callbacks — so it fires once per (activeCell, position) change: an unrelated render or a no-op refetch (row
  still at the same index) no longer pulls the grid back, while a server-mode page landing (ri undefined→number)
  or a column reorder (ci change) still re-reveals. The optional imperative `scrollToCell(rowKey, field)` from the
  original issue is deferred (Datatable exposes no ref handle yet). `Datatable.jsx`;
  `tests/datatable-active-cell-reveal.test.jsx` (2). — ✓ fixed 2026-09-24
- [x] **[#408] column-menu "Filter" anchored the panel to the FIRST grid's Filters button** — a regression from
  the #386 fix: the ⋮ "Filter" item opened the panel via a document-wide
  `document.querySelector('[data-tbtn="filters"]')`, so with two Datatables (or a table inside a body-portaled
  Dialog) it grabbed the wrong table's button (panel mis-positioned, or left half-open when that button was
  off-screen). Scoped the lookup to this table's `rootRef` and fall back to the ⋮ trigger when the toolbar is
  scrolled out of view. `tests/datatable-column-cluster.test.jsx`. `Datatable.jsx` — ✓ fixed 2026-09-22
- [x] **[#404] two columns sharing a `field` misbehaved silently** — width/visibility/order/pins are all keyed
  by `field` (last-wins) + React dup-key warnings. Now `warnOnce` in development names the field + both headers;
  documented `field` must be unique. `Datatable.jsx`/`.d.ts` — ✓ fixed 2026-09-22
- [x] **[#403] a fixed-layout grid repeated the same flags on every column** — added `defaultColumn` (a
  `Partial<DatatableColumn>` shallow-merged **under** each column: built-in < defaultColumn < column), so a
  permission matrix sets `sortable:false`/`disableColumnMenu:true`/… once. `Datatable.jsx`/`.d.ts` — ✓ fixed 2026-09-22
- [x] **[#400] renderHeader inherited the default header's upper-case/letter-spaced type; non-sortable headers
  showed a pointer** — moved the upper-case + letter-spacing onto a `.twc-dt__th-text` span (so a custom header
  starts neutral and the button-vs-span inconsistency is gone) and scoped the pointer cursor to sortable headers.
  The overflow-tooltip `data-ovtext` moved to that span (the element that now truncates). `Datatable.jsx` — ✓ fixed 2026-09-22
- [x] **[#397] `align` only affected the actions column** — now honours `left`/`center`/`right` for body cells,
  headers and the footer via `data-align` (mirroring the `Table` component), plus a `headerAlign` override.
  `Datatable.jsx`/`.d.ts`. `tests/datatable-column-cluster.test.jsx` — ✓ fixed 2026-09-22
- [x] **[#399] built-in row actions couldn't be links, and a disabled action couldn't say why** — added
  `href`/`target`/`rel` to `DatatableRowAction` (renders a scheme-sanitised `<a>` inline + `<a role="menuitem">`
  in the ⋮ menu; plain left-click still runs `onClick`, modifier/middle clicks go to the browser) and
  `disabledReason` (tooltip inline, inline hint in the menu). `Datatable.jsx`/`.d.ts` — ✓ fixed 2026-09-22
- [x] **[#391] Arrow/Home/End in an open in-cell Menu/Select also moved grid focus** — `onGridKeyDown` now
  returns early when a child handled the key (`e.defaultPrevented`) or the target is inside an open popup trigger
  (`[aria-expanded="true"]`). `tests/datatable-cell-navigation.test.jsx`. `Datatable.jsx` — ✓ fixed 2026-09-22
- [x] **[#392] arrow nav stopped on the cell (Enter/Space couldn't reach the control); every in-cell control was
  a Tab stop** — added opt-in `cellNavigation="widget"` (default `"cell"` unchanged): arrows focus a cell's single
  control so Enter/Space act on it, the body becomes one Tab stop (other controls `tabindex=-1`), and multi-widget
  cells enter an interaction mode on Enter/F2 (Tab within, Escape returns). WAI-ARIA grid pattern.
  `tests/datatable-cell-navigation.test.jsx`. `Datatable.jsx`/`.d.ts` — ✓ fixed 2026-09-22
- [x] **[#390] a custom renderEditCell was always cancelled on click-away; commit could only write its own
  field** — added `setDraft(next)` (stages a draft so click-away commits it, like the built-in editor) and
  `commitPatch(patch)` (writes several stored keys, no-ops only when all unchanged) to the `renderEditCell` args.
  `tests/datatable-edit-signals.test.jsx`. `Datatable.jsx`/`.d.ts` — ✓ fixed 2026-09-22
- [x] **[#394] a clipboard paste/cut fired one onRowUpdate per cell** — added `onCellsCommit(changes, meta)`;
  when supplied, a paste/cut reports the whole change as ONE grouped call (`{key,row,patch}[]` + `{source}`)
  instead of N `onRowUpdate`s (which burst through a rate limit). `onRowsChange` unchanged; the cut path gained an
  after-write signal. `tests/datatable-edit-signals.test.jsx`. `Datatable.jsx`/`.d.ts` — ✓ fixed 2026-09-22
- [x] **[#396] no signal that an inline editor is open** — added `onEditingChange(cell, reason)` fired at
  start/commit/cancel (commit fires even for an unchanged value) plus a `data-editing` attribute on the grid root.
  `tests/datatable-edit-signals.test.jsx`. `Datatable.jsx`/`.d.ts` — ✓ fixed 2026-09-22
- [x] **[#393] row-group collapse state was internal (unreadable/uncontrollable/unpersisted); select-all included
  collapsed rows** — added controlled/uncontrolled `collapsedGroups`/`defaultCollapsedGroups`/
  `onCollapsedGroupsChange`; `renderGroupLabel` now also receives `{ collapsed, toggle }`; `grouping` +
  `collapsedGroups` join `DatatableState` (persisted via `stateKey`/`onStateChange`); and the header select-all
  now covers only the visible leaf rows when groups are collapsed. `tests/datatable-group-state-cell.test.jsx`.
  `Datatable.jsx`/`.d.ts` — ✓ fixed 2026-09-22
- [x] **[#395] no way to bring a cell (row+column) into view** — added controlled `activeCell` (any
  `selectionMode`) + `scrollActiveCellIntoView`: the cell is revealed inside the grid's OWN scroller on both axes
  (honouring the sticky header + pinned columns), never via `scrollIntoView` (no page jump), re-applied on `rows`
  change (server-mode/virtualized). The #324 `activeRowId` scroll got the same server-mode retry.
  `tests/datatable-group-state-cell.test.jsx`. `Datatable.jsx`/`.d.ts` — ✓ fixed 2026-09-22

- [x] **[#387] rowGrouping's "Grouped by" bar can't be hidden, and the group row label can't be customised** —
  a screen whose layout *is* the grouping got a removable "Grouped by: … × · Clear all" bar (a wasted row that
  also let the user dismantle a grouping they can't restore, since it only re-applies on a `rowGrouping` prop
  change), and the group row always read `"<field>: <value>  <count>"`. Added `showGroupBar` (default `true`) —
  `false` hides the whole bar (grouping still applies; layout reflows since the bar is just a flex div) — and
  `renderGroupLabel({ field, value, count, rows }) => ReactNode`, which replaces the group-row content while
  keeping the chevron + collapse/expand toggle. 3 tests in `tests/datatable-group-bar-label.test.jsx`.
  `Datatable.jsx` — ✓ fixed 2026-09-22

- [x] **[#386] Columns / Filters toolbar buttons couldn't be turned off and opened empty panels** — unlike
  `showExport`/`showDensity`/`showPivot`, the Columns and Filters buttons always rendered — even when no column
  was `hideable`/`filterable` (e.g. a permission matrix of fixed toggle columns), where each opened an empty
  panel. Added `showColumns` / `showFilters`: omit for the smart default (Columns shows only when a column is
  `hideable` or `rowNumbers` is on; Filters only when a column is `filterable`), or pass `true`/`false` to force
  it. Also gave the Filters button a stable `data-tbtn="filters"` (and Columns `data-tbtn="columns"`) and
  repointed the column-menu "Filter" item's panel anchor at it, since hiding Columns would otherwise shift the
  old `nth-child(2)` target. 5 tests in `tests/datatable-toolbar-toggles.test.jsx`. `Datatable.jsx` — ✓ fixed 2026-09-22

- [x] **[#380] Cell paste was dead outside a secure context (and reported "Nothing to paste")** —
  `navigator.clipboard` is `[SecureContext]`, so on an `http://` origin that isn't localhost `readText()` is
  simply absent. `pasteSelection` fell through to `setClipboardMsg("Nothing to paste")` with a full clipboard,
  and — worse — the Ctrl/Cmd+V **keydown** `preventDefault()`'d *before* attempting the read, killing the one
  mechanism that still works on an insecure origin (the native `paste` event). Copy/cut were fine (they have an
  `execCommand` fallback), which made it look like the grid had clipboard support and only paste was broken.
  Fixed: the paste-application logic is extracted into a shared `applyPastedText(text)`; the Ctrl/Cmd+V keydown
  now only `preventDefault()`s + reads via `readText()` **when that API exists** (secure context), otherwise it
  lets the native paste fire; a new `onPaste` handler on the grid reads `e.clipboardData.getData("text/plain")`
  (NOT `[SecureContext]`) and runs the same matrix path. `onGridPaste` is gated on `readText` being absent, so
  a secure context never double-pastes (the keydown already suppressed the native event there). 6 tests in
  `tests/datatable-paste-insecure.test.jsx`. `Datatable.jsx` — ✓ fixed 2026-09-18

- [x] **[P1] Sticky header z-index collision with pinned columns** — ✓ fixed 2026-06-17 (pinned header cells bumped to z-index 5, above pinned body cells/selected-row bg). The header is z-index: 3, pinned columns (left/right) are z-index: 4–5, but when a column is pinned and sticky, their stacking context may cause the header to visually hide behind the pinned cell if the row is selected (primary-subtle background extends under the header). _Fix:_ Ensure pinned column header cells have z-index: 5 and selected-row bg doesn't extend into the sticky zone, or add a subtle separator line. (Full Datatable RTL — pinned offsets, pivot borders, edge shadows, resizer — was implemented 2026-06-17 via logical properties; this z-index edge is the only remaining item.)

- [x] **[P2] Column resize handle position in RTL** — The resizer is positioned `right: 0`, which is correct for LTR but becomes `left: 0` in RTL, placing the handle on the wrong (leading) edge of the column. _Fix:_ Change `right: 0` to `inset-inline-end: 0` so it positions logically. `Datatable.jsx:107` — ✓ fixed 2026-06-17

## Enhancements

- **[#369] Runtime combine into a `valueGetter`/`renderCell` target no longer silently no-ops** — the combined-
  column construction resolved `valueGetter: c.valueGetter || combineValueGetter(...)` and `renderCell:
  c.renderCell || (c.valueGetter ? undefined : renderCombined)`, so a target column that already had either hook
  kept showing only its own value. Correct for a **declarative** `combine`, but it also swallowed a **runtime**
  combine (`userCombine`, from the ⋮ → "Combine columns…" editor): the toggles worked and the sources hid, yet
  the target cell was unchanged and nothing reported it. This blocks any synthetic getter-backed column (e.g. a
  sidecar/ERP field that *must* supply a `valueGetter` because `getColVal` falls back to `row[field]`) from ever
  being a combine target. Fixed by distinguishing the two: `const explicit = !!userCombine[c.field]; const useJoin
  = explicit || !c.valueGetter;` — an explicit runtime combine applies the source-join **value and render** even
  over the target's own getter/renderer (uncombining restores them), while a declarative `combine` keeps the old
  precedence byte-for-byte. Same guard applied to the diff-mode column path. 4 tests in
  `tests/datatable-combine-target-getter.test.jsx` (+ the 10 #338 combine tests stay green); site variation
  unchanged. — added 2026-09-09

- **[#367] Custom column header — `renderHeader` (+ non-string `headerName` no longer crashes the Columns menu)** —
  `headerName` is `string`-only and the sole header affordance was a native `title` repeating the label, so there
  was no way to render a header with (say) a trailing (i) `Tooltip`. Casting a `ReactNode` through `headerName`
  wasn't a workaround: the cell render survived it, but the Columns-menu filter did `c.headerName.toLowerCase()`,
  which threw `TypeError: … is not a function` the moment the panel opened (export/aggregation were already
  `typeof … === "string"`-guarded; that one path wasn't). Fixed with the issue's preferred **option 1** (MUI
  DataGrid's `renderHeader`): `renderHeader?: ({ column }) => ReactNode` renders in place of `headerName` in the
  header cell, while `headerName` stays the plain-text label used for quick-search, the Columns menu, CSV/Excel
  export, aggregation, and the a11y sort/resize labels — so it **can't break a string consumer by construction**.
  A single module-level `colLabel(c) = typeof c.headerName === "string" ? c.headerName : String(c.field ?? "")`
  now backs every string consumer (the crashing Columns filter, the sort/resize `aria-label`s, the Columns/Combine
  switch `aria-label`s, `autoWidth`), so a non-string `headerName` degrades to the field label instead of throwing.
  5 tests in `tests/datatable-render-header.test.jsx` (incl. the Columns-menu crash regression); site variation
  "Custom column header (renderHeader)". — added 2026-09-08

- **[#359] Server-mode lazy row-tree — `getRowCanExpand` / `getRowDepth` / `getSubRows`** — parent DATA rows
  expand to reveal CHILD data rows in the SAME columns (vs #350's bespoke panel). **Reuses the entire #350
  chevron machinery** by generalizing `hasRowDetail` → `hasExpandCol = hasRowDetail || hasRowTree`
  (`hasRowTree = typeof getRowCanExpand === "function"`), so with `getRowCanExpand` absent every gate is
  byte-identical to today. A row is expandable via `renderRowDetail(row) != null || getRowCanExpand(row)`; a
  tree parent renders **no** detail `<tr>` (guarded `open && detail != null`). **Server mode:** the expanded
  set is folded into the `onServerChange` query (`expanded`, keyed off a stable `expandedKey` so it doesn't
  churn), and the host returns children inline (owns `rowCount`/paging). **Client mode:** a `treeRows` memo
  flattens `getSubRows` children in after each expanded parent, **after** pagination (so children don't consume
  page budget / aren't independently sorted). `getRowDepth` (or the client splice `depthByKey`) indents the
  first data cell `depth×20px`. Limits carried from #350: no virtualized/pivot/grouping, no pinned chevron;
  tree rows need stable keys. **Adversarial-review hardening:** the `expanded` query fold + effect dep are
  gated on `hasRowTree` (a `treeExpandedKey`) so a `renderRowDetail`-only **server** grid keeps its v1.34
  behaviour (no `onServerChange` re-fire / no `expanded` field on a #350 panel toggle); `commitEdit`/paste
  resolve the row from `leafRows` (not `paged`) so a client-tree **child edit** fires `onRowUpdate`
  (array-persist stays top-level); client row numbers + `aria-rowindex`/`aria-rowcount` use a global
  `treeSeqByKey` sequence (the per-page leaf index duplicated them across pages); the `getSubRows` walk has a
  visited guard against a cyclic `getSubRows`. 9 tests in `tests/datatable-row-tree.test.jsx` (+ #350
  regression green); site variation "Lazy row-tree". — added 2026-08-28

- **[#350] Expandable / collapsible rows — `renderRowDetail` (first pass)** — `renderRowDetail(row) => node`
  (null ⇒ not expandable) adds a leading sticky chevron column (`EXP_W`=44px, folded into `numLeft`/`leadW` so
  the checkbox `insetInlineStart` 0→EXP_W in all four leading-cell sites — body/header/skeleton/tfoot — and
  every pinned offset shifts automatically) and a full-width `.twc-dt__detail-row` (`<td colSpan={totalCols}>`)
  rendered via a keyed `React.Fragment` around each leaf row. Uncontrolled internal `Set` by default;
  `expandedRowIds` controls it and `onExpandedRowsChange` always fires the next key array. The toggle is a real
  `<button>` (+ `stopPropagation`) so the existing click/keydown `closest("button,…")` guards keep it from
  selecting/editing; the detail `<td>` has no `data-r`/`data-c` so grid nav skips it; `totalCols`/`aria-colcount`/
  `aria-colindex` each get `+hasRowDetail` (one hoisted set of lead-column counters since #626). **First-pass limits:** not measured by virtualization, excluded from
  pivot, no panel on pinned (sticky) rows, not persisted via `stateKey`. 6 tests in
  `tests/datatable-row-detail.test.jsx`; site variation "Expandable / collapsible rows". — added 2026-08-14

- **[#345] Per-cell `cellClassName` / `cellStyle` hooks on `DatatableColumn`** — `renderCell` only styles a
  cell's *content* (which sits inside the cell padding), so tinting the whole `.twc-dt__td` from the row/value
  previously required a `:has([data-marker])` rule coupled to the internal class. Added two column hooks applied
  to the single data-cell render (`Datatable.jsx` ~2990), so **pinned cells are covered automatically** (pinning
  is `data-pin` on the same `<td>`): `cellClassName(value, row) => string | undefined` (class-based; CSS
  specificity applies, so a plain class can lose to the hover/selection background) and
  `cellStyle(value, row) => React.CSSProperties | undefined` (inline; wins over hover/selection/diff
  backgrounds — the simplest full-cell tint, no stylesheet). Args are `(value, row)` to match
  `renderCell`/`valueFormatter`; the user style is spread **before** the pin `inset-inline-*`, and for pinned
  body cells `position: sticky; z-index: 2` is re-asserted **after** it, so pin offset **and** stickiness are
  preserved even against a misused `cellStyle`. Both are `undefined`/no-op when the column omits them.
  **Adversarial-review caveats (documented, not bugs — inherent to "inline wins"):** (1) on a **pinned**
  column a `cellStyle` background must be **opaque** (composite over `var(--color-surface)`, not `transparent`)
  or the sticky cell bleeds through on horizontal scroll — the #242 defect, now reachable via the public prop;
  the shipped demo uses an opaque composite. (2) an inline `cellStyle` background also overrides that cell's
  hover / range-selection / edit-mode / diff background — use `cellClassName` (cascade-friendly) when those
  cues must stay visible. Both are called out in the `cellStyle` JSDoc. 8 tests in
  `tests/datatable-cell-style.test.jsx` (class, inline style, `(value,row)` args, left-pin, **right-pin**
  `insetInlineEnd`+re-asserted stickiness, **diff-mode**, no-hooks, invocation); site variation "Per-cell tint"
  (`DatatableVariations.jsx`, opaque cellStyle budget-variance demo). — added 2026-08-11

- **[#343] `onGridKeyDown` ignores keys from editable targets in cells** — with `selectionMode="cell"` +
  `enableClipboard`, the grid's keydown handler captured Ctrl/Cmd+C/X/V and Arrow/Home/End even when a
  focused `<input>`/`<select>`/`<textarea>`/`[contenteditable]` inside a cell (e.g. an `<Input>` in a custom
  `renderCell`) had focus — hijacking copy/paste and caret movement from the field. Added an editable-target
  guard (`if (e.target.closest("input, textarea, select, [contenteditable='true']")) return;`) at the top of
  `onGridKeyDown`, mirroring the guard already in `handleCellClick`/`handleRowClick`. Scoped to editable
  targets so action buttons/links inside cells stay grid-navigable. Tests in
  `tests/datatable-editable-target-guard.test.jsx`. — fixed 2026-08-11

- **[#341] Batch-editor column-name field is drag-resizable** — the batch editor's clause column-name label
  (`.twc-dt__be-name`) was a fixed 108px and truncated long headers (e.g. "MLM ID (Material…)"). It's now a
  resizable field like the filter column field: `clamp(88px, var(--twc-dt-be-name-usr, 108px), min(260px, 100% - 160px))`
  — the `100% - 160px` cap keeps ~120px (+ gaps + remove button) for the value control so it never collapses in
  the fixed 320px panel (adversarial-review finding), and it grows if the panel is widened — with a
  reused `.twc-dt__f-rz` drag handle on the **first** clause row (panel-global; pointer + keyboard resize
  Arrow/Shift/Home/End, Enter/Backspace resets). Width persists in `batchNameW` state → `batchNameWidth` on
  `DatatableState` (via `stateKey`). Dedicated `startBeNameResize`/`onBeNameResizeKey` handlers target the batch
  panel via `closest(".twc-dt__cfg")` (the filter machinery is bound to `filterPanelRef`, so not reused
  directly). Gated by `resizableFilters` (default true). 2 tests in `tests/datatable-batch-edit.test.jsx`
  (handle + persist/reset; `resizableFilters={false}` removes it). — added 2026-08-06

- **[#339] User-built combined columns (runtime ⋮-menu editor)** — opt-in `columnCombining` (default false)
  adds a **"Combine columns…"** item to each non-actions column's ⋮ menu. It opens a combine-editor panel
  (`panel === "combine"`, anchored at the ⋮ trigger) with a switch list of the other columns, an inline/stacked
  `Select`, a labels switch, and Apply / Uncombine. Runtime combines live in a `userCombine` state map (target
  field → `{ fields:[target, ...sources], layout, separator, labels }`) that **overrides** a column's
  declarative `combine` in the `cols` resolution (`combineCfg(userCombine[c.field] || c.combine)`); it reuses
  the #338 derivation, so all value ops + the render just work. Persists via `stateKey` as `columnCombine`
  (typed on `DatatableState`, sanitized on restore — unknown fields dropped, target normalized to index 0,
  entries need ≥1 source). No recursion when a target lists its own field: `srcCols` resolve against the
  pre-resolution `byField` snapshot (built before the loop reassigns `out[i]`). Editor styled with
  `.twc-dt__combine-hint`/`-opts`/`-opt`/`-foot`/`-apply` (plain DT_CSS literals). The Layout `Select` used to
  need `matchTriggerWidth={false}` so its "Inline"/"Stacked" options sized to content instead of clipping to
  the narrow trigger; the menu-width floor made that the default for every portaled option list, so the prop was dropped here.

  **Source hiding + stack wrapping are DERIVED, not stored** (adversarial-review hardening): `combineSources`
  (all runtime combine sources) and `stackCombineTargets` (declarative + runtime stack combines) feed
  `effectiveHidden = hidden ∪ combineSources` and `effectiveWrapped = wrapped ∪ stackCombineTargets`, which
  drive grid rendering (`visibleCols`/`visibleColumns`/`visLeft`/`visRight`/`visibleColCount`, cell `data-wrap`)
  while the manual `hidden`/`wrapped` sets stay the user's own toggles. This reference-counts by construction
  (a source shared by two combines stays hidden until both are removed), never clobbers a manual hide/wrap, and
  needs no re-hide on restore — so `apply`/`uncombine` only mutate `userCombine`. The Columns panel shows a
  combine source as a locked "· combined" row (off + disabled) so re-showing can't desync it. The combine
  editor excludes `hideable: false` columns and other combine targets from its candidate list; the diff-mode
  `columns` memo honours `userCombine` too (so a runtime combine isn't blank on added/removed diff rows); and
  the editor restores focus to the ⋮ trigger on close (and takes focus on open). 8 tests in
  `tests/datatable-combine-menu.test.jsx` (incl. refcount + diff-mode). — added 2026-08-06

- **[#338] Combined columns — merge several columns' data into one column** — a `DatatableColumn.combine`
  option (`string[]` shorthand or `{ fields, layout, separator, labels }`) makes one column display several
  other fields' values in a single cell. The `cols` memo resolves it (after column normalization, keyed by a
  local `byField` map) by auto-deriving a **`valueGetter`** — the combined text, which routes through the
  central `getColVal` so sort / filter / quick-search / grouping / aggregation / **export** (line ~2029:
  `exportValue ?? getColVal`) all operate on it — and a **`renderCell`** (module-level `renderCombined`), unless
  the consumer supplied their own. `layout: "inline"` (default) joins with `separator` (default `" · "`);
  `"stack"` stacks each value on its own line and is auto-added to the `wrapped` set (seeded from raw
  `columns`) so the row grows. `labels` prefixes each with its source column's header. Each value reuses its
  source column's `valueFormatter` (so the combined text uses raw values but the render is formatted — same
  split as a normal column). The combined value is synthetic, so the column is forced `editable: false` (never
  inline-editable, even under grid `editMode`). CSS: `.twc-dt__combine` / `--stack` / `-sep` / `-label` (plain
  literals in DT_CSS — not interpolated, to preserve tree-shaking). Adversarial-review hardening: (a) **diff
  mode** — the derived valueGetter is now attached to combine columns in the diff `columns` memo *before* the
  diff renderCell wrap, so `renderDiffCell`'s `getColVal(col, meta.from/to)` yields the combined text for
  added/removed rows instead of a blank cell; (b) a consumer-supplied `valueGetter` **without** `renderCell`
  now falls back to the default cell render (renderCell `undefined`) so the shown value matches the
  sort/filter/export value rather than the auto source-join; (c) `renderCombined` keys items by source index,
  not field, so a duplicate field in `combine` can't collide. Shared `combineCfg`/`combineSrcCols`/
  `combineValueGetter` helpers back both the `cols` resolution and the diff wrap. The full-barrel size-limit
  budget was raised 120→125 kB to absorb the feature (the per-component tree-shaken budgets are unchanged —
  `combine` lives only in Datatable). 10 tests in `tests/datatable-combine-columns.test.jsx`. — added 2026-08-06

- **[#330 follow-up] And/Or connector is a resizable filter field (fixes truncation)** — the initial #330
  connector used a fixed 68px leading cell, which truncated "And" to "A…". Promoted it to a first-class
  resizable filter field like Column/Operator/Value: it **auto-fits** its content (`--twc-dt-flogic-fit`
  from the #289 measurer; CSS `clamp(84px, …-usr → …-fit → 84px, 180px)`) and carries a **drag handle** on
  the first row (`fieldHandle("logic", i)` → the shared #292 resize path), with the width persisted in
  `fWidths.logic` / `filterFieldWidths` (typed in `DatatableState`) and cleared by "Reset sizes". Registered
  `logic` in F_MIN/F_VAR/F_SEL/F_LABEL (floor 84 — already fits "And"/"Or"/"Where", so it stays grow-only
  like col/op with no post-measure shrink; cap 180). The removed fixed `DT_FILTER_LOGIC_W` constant is replaced by
  the measured `logicW` in the col auto-fit budget and by `fLiveW("logic")` in the value drag cap.
  Test in `tests/datatable-filter-logic.test.jsx` (connector renders a resize handle). — added 2026-08-04

- **[#330] Per-row And/Or filter connector (MUI DataGrid-style)** — the #303 set-wide connective (`filterLogic`,
  default `"and"`) is now surfaced inline on the filter rows instead of as a header AND/OR pill. Row 1 reads
  *Where* (`.twc-dt__f-where`), the second row (`i === 1`) hosts an **editable And/Or `Select`**
  (`.twc-dt__f-logic .twc-sel__trigger`) bound to the single `filterLogic`, and rows 3+ echo the chosen operator
  as static text — matching MUI's **single `logicOperator`** model (one linked connective, edited once, not truly
  mixed per-clause). The old `.twc-dt__flogic*` header toggle + its CSS were removed. `filterLogic` is now a
  **controllable prop**: hand-rolled controlled/uncontrolled (`filterLogic` + `onFilterLogicChange`;
  `defaultFilterLogic` seeds the uncontrolled default) — persistence restore sets internal state only when
  uncontrolled (no callback on restore). Client `processed` + exported `runDatatableQuery` already honor it and
  it still rides the `onServerChange` query as `filterLogic`. Default panel width bumped 580→620px for the added
  leading column — via a named `DT_FILTER_PANEL_W` constant shared by the CSS default, the resize-grip
  `aria-valuetext` fallback, and the open-position clamp so those can't drift (adversarial-review follow-up).
  (The connector cell width was later made a resizable field — see the #330 follow-up entry above.) Both engines
  drop unknown-field clauses under OR (a stray `isEmpty` on a removed column must not match every row). Tests in `tests/datatable-filter-logic.test.jsx` (per-row connector render, Or-flip + callback,
  rows-3+ echo, controlled prop, round-trips). — added 2026-08-04

- **[#327] Clear ✕ on the built-in inputs** — the three inputs the Datatable renders itself now clear in place:
  the toolbar **quick-search** (a `.twc-dt__search-clear` ✕ shown when `quick` is non-empty → `commitQuick("")`,
  which also resets to page 0), the **Columns-panel find box** (`.twc-dt__col-search .twc-dt__search-clear` →
  `setColQuery("")`), and each per-column **filter value** input — which now opts into #328's `Input clearable`
  (`<Input size="sm" clearable …>`), so its controlled `onChange` receives `""`. All three ✕ buttons
  `preventDefault` on mousedown so the **mouse** path keeps focus on the field; because the button renders only
  while the value is non-empty it **unmounts** on clear, so on **keyboard** activation (Enter/Space) the
  quick-search and column-search handlers also call `inputRef.current?.focus()` to restore focus (matching the
  Input/Textarea `clearField`) — otherwise focus fell to `<body>` (adversarial-review finding). 5 tests in
  `tests/datatable-input-clear.test.jsx` (incl. a focus-restore test and a source guard that the filter value
  Input keeps `clearable`). — added 2026-08-04

- **[#229] Column `width: "auto"` + `minWidth`/`maxWidth`** — `DatatableColumn.width` is now `number | "auto"`.
  "auto" resolves to the header's intrinsic width (`AUTO_CHROME` 74px + ~8px/char label) so a short column
  fits without truncating or wasting the 160px default; `minWidth`/`maxWidth` clamp the result (incl. user
  resizes) via a centralized `widthOf`/`intrinsicWidth`/`clampWidth`. Resize handlers rebased off
  `intrinsicWidth(c)` so an `"auto"` column no longer computes `"auto" + delta` → `NaN`. Double-click still
  content-fits exactly (`autoFitColumn`). — added 2026-07-13
- **[#227] `wrappable` column flag** — gates the "Wrap text" ⋮-menu item (default true), matching the
  `groupable`/`pinnable`/`reorderable` per-column pattern; a column can now show only Sort + Hide. — added 2026-07-13
- **[#228] Move-menu bug** — `reorderable: false` (or any non-movable column) previously rendered the
  "Move left/right" items **disabled**; the guard now also requires `c.reorderable !== false` and
  `movableMidFields.length > 1`, so they're **omitted** entirely, consistent with Group/Pin/Hide. — fixed 2026-07-13
- **[#232] Async filter value options** — a column can supply `loadValueOptions(query) => Promise<…>` so
  the "is any of" filter picker loads a searchable, server-backed reference/master list instead of a static
  `valueOptions` (heavy) or the incomplete page-derived fallback. The module-level `AsyncFilterValue`
  drives a `MultiSelect` via the #208 async surface (`onInputChange` + `filter={false}` + `loading`),
  primes with `loadValueOptions("")`, debounces 250 ms, guards stale responses by request id, and merges
  in selected-but-unlisted values. Precedence over `valueOptions` for the filter picker; values stay raw. — added 2026-07-13
- **[#235] Externalized quick-search** — `searchable` (default true) gates the built-in toolbar search box;
  `quickFilter` + `onQuickFilterChange` make the quick-filter controlled (mirrors CardGrid). The value flows
  into client filtering and the `onServerChange` query, so a host can render its own search input.
  Uncontrolled unless `quickFilter` is set (internal `internalQuick` + `commitQuick`). — added 2026-07-14
- **[#236] `renderEditCell` escape hatch** — a column can render its own inline editor (searchable/creatable/
  async `Combobox`, `MasterCombobox`, …) via `renderEditCell({ value, row, field, commit, cancel })`.
  It makes the column editable (double-click) unless `editable:false`, takes precedence over the built-in
  select/text editor, and is wrapped in `.twc-dt__editor-wrap`; twico overlay dropdowns portal as `.twc-pop`,
  both exempt from the outside-click auto-cancel so a Combobox popover works inside the cell. Pairs with
  `loadValueOptions` (#232) to back both filter + editor from one master vocabulary. — added 2026-07-14
- **[#239] `diff` mode** — re-homes the diff feature (was standalone `DiffTable`) onto the Datatable engine.
  Implemented as a top-of-component transform: `columns`/`rows` are shadowed — `classifyDiff` (shared
  `components/_diff.js`) pairs `diff.from`↔`diff.to` + classifies; effective rows = classified rows (base
  `to ?? from`, only-changed filtered, carrying `__diffMeta`, keyed by business key); effective columns =
  user columns wrapped with a diff-aware `renderCell` + a prepended left-pinned "Change" op-badge column.
  The whole existing engine then renders it, so density/resize/pin/reorder/sort/filter/quick-search/
  grouping/export/virtualization/pagination are all inherited. Toolbar summary (`+N ~M −K ⇅`) + only-changed
  toggle injected; rows tinted via `data-op`. Modified cells are single-line/clipped (no `flex-wrap`
  blowup). `DatatableColumn.compare` added; `rows` made optional. `DiffTable` kept as a thin wrapper
  (API unchanged) delegating to `<Datatable diff={…} />`. — added 2026-07-14
- **[#253] Truncated cell/header text gets a `title`** — body cells and header labels ellipsize with no
  native tooltip, so a clipped value (`44.00 CM x 69.00 CM x 1…`) couldn't be read without widening the
  column or opening an editor. The body cell now sets `title` to the **displayed** text — `valueFormatter`
  output when present, else the raw value — but only for a plain **string/number** (a `renderCell` node,
  an actions column, or a mid-edit cell get none, since a stringified title there is meaningless). The
  displayed value is computed once (`display`) and reused by the default renderers so `valueFormatter`
  isn't called twice. Header labels set `title` to `headerName` when it's a string. (The prior code had a
  raw-`val` title that also skipped `valueFormatter` columns and all editable cells.) — fixed 2026-07-16
- **[#252] Footer range overshoot on the last server-mode page** — `Showing X–Y of Z` derived `end` from
  `paged.length`, which during a page change is briefly the **previous** page's full `sizeVal` while
  `start` had already jumped to the last page → `end` overshot the total (`Showing 6,026–6,050 of 6,042`)
  until the fetch resolved. Clamped `end` (and `start`, for an over-far controlled `page`) to `totalRows`
  via `Math.min`. No effect on any non-boundary page. — fixed 2026-07-16
- **[#249] Built-in batch editor stands alone** — the selection toolbar (and thus the Edit button) rendered
  only when `batchActions` was non-empty, so `showBatchEdit` was silently inert on its own: a host whose
  actions are permission-gated to `[]` (update-but-not-delete role) lost batch edit entirely and had to
  invent a dummy action to summon the toolbar. Gate is now `(batchActions.length || hasBatchEditor)` where
  `hasBatchEditor = showBatchEdit && batchEditableCols.length > 0` — the toolbar is the unit (its `{n}
  selected` count + clear button are useful with the editor alone). Identical for existing hosts with
  non-empty `batchActions`; `showBatchEdit={false}` + `batchActions={[]}` still yields no toolbar.
  Documented in datatable.md, replacing the note that called the coupling "pre-existing, unchanged".
  — fixed 2026-07-15
- **[#250] Batch editor survives its own dropdowns** — the batch editor's outside-click handler exempted only
  `.twc-dt__pop` / `.twc-dt__batch`, not twico's **portaled** overlays (`.twc-pop`, rendered to `document.body`
  — a subtree disjoint from the inline popover). An option's `mousedown` bubbles (its `preventDefault` doesn't
  stop propagation), so it dismissed the editor before the option's `onClick` could fire: picking a value in a
  `renderBatchEditCell` combobox staged nothing, and since the built-in **"Add a column…"** `Select` is itself
  portaled, *the editor couldn't be used at all* — the first click closed it. The inline cell editor already
  guarded `.twc-pop` (which is why `renderEditCell` worked and `renderBatchEditCell` didn't); the batch handler
  was the lone outlier. Added the same guard. A regression test must fire a real **`mousedown`** against a real
  **portaled** control — the existing suite used `fireEvent.click` on an inline fixture, so it could not fail on
  this. — fixed 2026-07-15
- **[#247] Batch clause honors a custom control** — the batch editor derived each clause's control only from
  `valueOptions` (static array → `Select`, else text `Input`) and never consulted `renderEditCell`, so a
  column with a rich inline editor degraded to a bare text box in batch. New `DatatableColumn.renderBatchEditCell({
  value, field, commit })` takes precedence over `valueOptions`. Kept as a **separate** hook from
  `renderEditCell` (no `row`, no `cancel`; `commit` only *stages* the draft until Apply) — and deliberately
  **no** silent fallback to `renderEditCell`, which would hand `row: null` to #236 handlers that read `row`.
  — fixed 2026-07-15
- **[#246] `batchActions` get their trigger element** — a custom batch action received only
  `(keys, rows, clearSelection)`, so it could never anchor a popover to its own toolbar button (the built-in
  editor can, via `openBatchEditor(e.currentTarget)`) and was stuck opening a centered modal. `onClick` now
  gets a 4th arg `ctx: { anchorEl }` — that action's own button. Additive/non-breaking (appended arg; each
  action gets its own button). New exported type `DatatableBatchActionContext`. — fixed 2026-07-15
- **[#244] Batch editor: pick-then-edit + escape hatches** — the editor pre-rendered a row per editable
  column (unusable at ~90: scrolling a long list in a 320px popover) and couldn't be disabled or replaced.
  Now it opens **empty** with a searchable "Add a column…" `Select`; picking appends a row (name + value
  input + remove ✕), and Apply is disabled until ≥1 column is picked — matching the state's existing
  `fields: {}` ("choose what to change") intent. New `showBatchEdit` (default true) suppresses the built-in
  button so a host can ship its own `batchActions` entry without a duplicate "Edit"; new `batchEditFields`
  allow-lists the offered `field`s **without** touching `editable` (which would also kill inline editing).
  Note the selection toolbar — and thus the Edit button — only renders when `batchActions` is non-empty
  (pre-existing, unchanged). — fixed 2026-07-15
- **[#242] Diff pinned cells went transparent** — the #239 op-tint rule
  `.twc-dt__row[data-op] > .twc-dt__td` (specificity 0,3,0) composited over `transparent` and
  out-specified the base `.twc-dt__td { background: --color-surface }`, so **pinned** (sticky) cells in a
  diff row lost their opaque fill and the cells scrolling under them bled through. Fix: added
  `[data-op] > .twc-dt__td[data-pin]` rules (0,4,0) that composite the same tint over `--color-surface`
  (opaque, and visually identical to the non-pinned cells' effective color). Guarded by a source check in
  `tests/datatable-diff.test.jsx` (jsdom can't compute the injected-`<style>` cascade). Active/selected and
  pinned-row cells were already opaque (`--color-primary-subtle`), so unaffected. — fixed 2026-07-14
- **[#259] View-state persistence** — `stateKey` (localStorage), `initialState` (seed), and
  `onStateChange` persist/restore the full view state (`DatatableState`: filters, sort, quickFilter, page,
  pageSize, columnOrder/Widths/Visibility/Pinning, density). SSR-safe: storage is read in a **mount effect**,
  never during render, so hydration matches. Two cooperating effects — persist is declared *before* restore so
  its mount run bails (`stateReadyRef` false) instead of overwriting the saved snapshot with defaults; restore
  uses raw setters so it doesn't reset the restored page. The density + `pageSize` prop-sync effects now
  **skip their mount run** (each state already inits to its prop, so the mount run was a redundant reset that
  also clobbered restore) via `…SyncedRef`; the `#45` pageSize-reset behavior is unchanged. `applyState`
  sanitizes against current columns (drops unknown fields, appends new columns, self-heals storage); corrupt
  JSON is caught. Controlled `page`/`pageSize`/`quickFilter` are left alone. 5 tests in
  `tests/datatable-state.test.jsx`. — added 2026-07-17
- **[#261] Reorder grip clipped the selection checkbox** — with **both** `checkboxSelection` and
  `rowReorder`, the drag grip and the checkbox share the one leading pinned cell. That cell is `width: 44`
  with `padding: 0 12px` and `overflow: hidden`, so its 20px content area fit the 20px checkbox alone but
  clipped it once the 14px grip + 4px gap were prepended (38px). Fix: a single `CHK_W` constant
  (`checkboxSelection ? (rowReorder ? 68 : 44) : 0`) now drives the leading column width at **every** site
  (header select-all `th`, body `td`, skeleton, empty-state) **and** `numLeft`/`leadW` (so pinned-column
  offsets and the row-number column shift with it and stay aligned). Keyed on the static `rowReorder` prop,
  not `canReorderRows`, so the width — and the offsets derived from it — don't jump when sorting/grouping
  hides the grip. 3 tests in `tests/datatable-reorder-checkbox.test.jsx`. — fixed 2026-07-23
- **[#263] Grab cursor covered the whole reorderable row** — `.twc-dt__row[data-reorderable] { cursor: grab }`
  put the `grab` affordance over every cell, so a normal hover read as draggable. Removed that rule; the
  `grab` cursor now lives only on `.twc-dt__row-handle` (the grip), with `cursor: grabbing` added on the
  handle's `:active` / `[data-grabbed="true"]` states. The row stays `draggable` (mouse drag from anywhere
  still works) — only the misleading cursor is scoped away. Guarded at the source (jsdom can't compute the
  injected-`<style>` cursor cascade) in `tests/datatable-reorder-cursor.test.jsx`. Follow-up to #261. — fixed 2026-07-23
- **[#265] Truncated cell/header used native `title` → now the twico `Tooltip`** — follow-up to #253.
  Instead of a per-cell `title` (or a Tooltip per cell, which would break the td's ellipsis and be
  expensive), the grid keeps the full value in `data-ovtext` (set only on plain-text cells + string
  headers, same gating as #253) and drives **one** shared Tooltip via pointer/focus **delegation** on
  the `.twc-dt__scroll` container. On hover/focus of a `[data-ovtext]` element it measures
  `scrollWidth > clientWidth` and, only when actually clipped, shows the tip after the same ~120ms
  delay. To reuse the real Tooltip (styling/positioning/flip/timing) with a single instance, `Tooltip`
  gained a backward-compatible **anchored mode** (`anchor` element + controlled `open`) that renders
  only the portaled bubble. Escape dismisses (WCAG 1.4.13). 4 tests in
  `tests/datatable-overflow-tooltip.test.jsx`; the #253 test now asserts `data-ovtext`. — fixed 2026-07-23
- **[#267] Grab cursor covered the whole column header** — the column analog of #263.
  `.twc-dt__th-label[draggable="true"] { cursor: grab }` put the affordance over the entire header, so
  hovering to read/sort/open the ⋮ menu read as draggable. Removed that rule (the label keeps its
  `cursor: pointer` for sort); the `grab` cursor now lives on the header grip (`.twc-dt__grip`), with
  `cursor: grabbing` on `:active` / `.twc-dt__th[data-dragging]`. The header stays `draggable` (mouse
  drag from anywhere still reorders the column) — only the cursor is scoped away. Source-guarded (jsdom
  can't compute the injected-`<style>` cursor cascade) in `tests/datatable-reorder-cursor.test.jsx`. — fixed 2026-07-23
- **[#269] Filter-builder column dropdown clipped long option labels** — the field `Select` (and every
  `Select`) now sets a native `title` equal to a string option's label, so a name clipped by the option's
  ellipsis is still discoverable on hover. Native `title` (not the #265 Tooltip) because options live in a
  portaled, virtualized listbox where a Tooltip per option is impractical. A custom-node label gets none.
  Test in `tests/Select.test.jsx`. — fixed 2026-07-23
- **[#270] `filterType` — filter operators decoupled from edit `type`** — a value+unit measurement must
  edit as `type: "string"` (a number column coerces its commit with `Number()`, wiping the pair), but can
  now present numeric filter operators via `filterType: "number"`. A module-level `filterTypeOf(col)`
  (`col.filterType ?? type`) drives the filter operator set (`opsFor`), the filter value input type, and
  `testFilter`'s comparison type — in the builder, the client filter, **and** `runDatatableQuery` (so
  server-mode parity holds). Sort still uses the edit `type`. Numeric comparison uses the column's
  `valueGetter`, so a measurement column returns its numeric value for filtering. 3 tests in
  `tests/datatable-filter-type.test.jsx`. — added 2026-07-23
- **[#271] Grab cursor covered the whole columns-panel row** — the columns show/hide panel analog of
  #263/#267. `.twc-dt__col-row[draggable]` set `cursor: grab` over the whole row (name + visibility
  toggle). Removed it (the row keeps its `cursor: pointer` toggle); the `grab` cursor now lives on the
  `.twc-dt__col-grip`, with `cursor: grabbing` on `:active` / `[data-dragging]`. The row stays a drag
  source. Source-guarded in `tests/datatable-reorder-cursor.test.jsx`. — fixed 2026-07-23
- **[#273] Esc didn't cancel a cell edit for custom `renderEditCell` editors** — the built-in text
  editor (via `onEditKey`) and built-in Select editor already handled Escape, but the custom-editor
  wrapper had no keydown, so Esc did nothing for a `renderEditCell` control (which only gets
  `commit`/`cancel`, not a keydown). The `.twc-dt__editor-wrap` around `renderEditCell` now handles
  **Escape → `cancelEdit()`** (mirroring the built-in Select editor), so it works for every custom
  editor without each wiring a handler. A custom control that wants Escape for itself (e.g. to close its
  own open dropdown) stops propagation first. `onGridKeyDown` already bailed while editing, so no
  interference. 3 tests in `tests/datatable-edit-escape.test.jsx` (built-in + custom + stopPropagation
  contract). — fixed 2026-07-23
- **[#284] Persisted column order appended new columns at the end** — follow-up to #259. When a `stateKey`
  table's saved `columnOrder` was restored and the `columns` prop had since changed (a column added/replaced),
  the still-known columns kept their saved positions but new columns were **appended at the end** — so
  replacing a leading `value` column with two new ones pushed them behind the trailing audit columns. Fixed
  with a shared `mergeColOrder(saved, propFields)`: keep saved order for present columns, drop removed ones,
  and insert each added column at its **prop-relative** position (right after the nearest preceding prop
  column already placed, else before the nearest following one). Used in **both** `applyState` (restore) and
  the runtime columns-sync effect (previously `[...kept, ...added]`), so a changed set follows the code order
  in every path. Existing #259 "drops unknown columns" behavior is unchanged (no new columns → same result).
  2 tests in `tests/datatable-state.test.jsx` (restore + runtime add). — fixed 2026-07-24
- **[#286] Toolbar had no extension slot** — hosts had to hack an "Add row" button in by padding the internal
  `.twc-dt__toolbar` class and absolutely positioning over it. New `toolbarActions?: React.ReactNode` renders a
  custom node in a **leading slot** (`.twc-dt__toolbar-actions`, an inline-flex cluster) at the start of the
  toolbar row, before the Columns/Filters cluster — mirroring `CardGrid`'s `toolbar` prop. Omitted entirely
  when not passed. 2 tests in `tests/datatable-toolbar-actions.test.jsx` (leading placement + absence). — added 2026-07-28
- **[#289] Filter panel column/operator fields truncated labels (fixed 118px)** — `.twc-dt__f-col` /
  `.twc-dt__f-op` were hard-pinned to 118px, so real `headerName`s ("Article Number", …) and longer
  operators ellipsized before any interaction; consumers can't patch runtime-injected CSS. Now the fields
  **auto-fit the widest label**: a mount effect measures the widest *option* (via a reused canvas, using the
  live sm-trigger font) — not the selected value, so width is stable across selection and identical across
  rows — and writes `--twc-dt-fcol-w` / `--twc-dt-fop-w` on the panel. Clamped: col `118..210`, op
  `118..170`, where 210 is derived from the **live** panel width (`ResizeObserver` re-measures on the
  responsive `calc(100vw - 32px)` cap) so the value input keeps its 140px floor inside 580px; CSS
  `max-width` is the hard backstop and `.twc-dt__frow` gains `flex-wrap` as a safety net. Re-measures after
  `document.fonts.ready` (FOUT) and once a real trigger mounts. Guarded against NaN padding / missing canvas
  (jsdom). 2 tests in `tests/datatable-filter-width.test.jsx` (CSS source + measured widen). Supersedes the
  hover-only reveal from #269. — fixed 2026-07-29
- **[#292] Resizable Filters popover + fields** — manual-override follow-up to #289 (`resizableFilters`,
  default on; `filterFieldMaxWidth` raises the cap). Panel corner grip (2-axis) + per-field handles
  (col/op/val). Coexists with the #289 auto-fit via a **pure-CSS two-tier cascade** — `clamp(min,
  var(--…-usr, var(--…-fit, fallback)), --…-cap)`: the measurer writes only `-fit`, a drag writes only
  `-usr` (wins), reset removes `-usr` (auto-fit re-wins); neither reads the other, so no re-measure race and
  no JS "is-overridden" flag. Value field's first drag flips `flex:1`→fixed (`data-val-fixed`); its cap is
  read from **live `getBoundingClientRect` widths**, not React state (which is `undefined` on the first drag
  → would `NaN`). Height pin → `data-panel-sized` scrolls `.twc-dt__frows` (safe: filter Selects portal to
  `<body>`). Live drags write vars imperatively; commit on pointerup/keystroke → `onStateChange`/localStorage
  (persist effect deps extended with `fWidths`/`fPanelSize`). Persisted `filterPanelSize`/`filterFieldWidths`
  on `DatatableState`, viewport-re-clamped on restore. Keyboard: Arrow/Shift/Home/End + Enter/Space/Backspace
  reset; grip `aria-valuetext` announces both axes; "Reset sizes" header action. `fWidths`/`fPanelSize` state
  declared before the persist effect (deps evaluate at render → TDZ if declared later). 10 tests in
  `tests/datatable-filter-resize.test.jsx`. Non-breaking (injected styles hide the `-w`→`-fit` rename).
  — added 2026-07-29

- **[#296] serverMode rowReorder overlay never reset on a `rows` change** — a drop sets an **internal**
  `rowOrder` that server-mode display re-sorts `rows` by; it was never cleared, so once the user dragged, the
  table kept re-applying that stale order to every `rows` prop. A parent could neither **revert** a rejected
  reorder (reload authoritative order → no effect) nor **reflect** a server-corrected order, except by
  remounting (`key` bump → loses page/selection/scroll). _Fix:_ treat the drag order as an **optimistic
  overlay** — `useEffect(() => { if (serverMode) setRowOrder(null); }, [rows, serverMode])`, so the next
  `rows` reference the parent hands us clears it (reload reverts, no remount). **Client mode is deliberately
  excluded**: there the overlay is the source of truth and must survive unrelated `rows` updates (e.g. a cell
  edit), so it is not reset. A drag doesn't touch the `rows` prop, so the optimistic order still sticks until
  the parent reloads. 3 tests in `tests/datatable-roworder-reset.test.jsx` (server reset + client-mode
  persistence + source-guard). — fixed 2026-07-29

- **[#298] `stateKey` persistence clobbered under React Strict Mode + async columns** — dev-only (Next.js
  Strict Mode double-mounts): a user's filters/column order/visibility/pinning/sort/density/page were wiped
  on refresh; production was fine (no double-invoke). Two root causes, all the same shape — a ref set
  synchronously with no cleanup, so Strict Mode's setup → cleanup → setup fake-remount misreads setup B as
  a real change while the restored `setState` from setup A hasn't committed:
  1. **Write gate** (`stateReadyRef`) stayed `true` across the remount → setup B's persist effect serialized
     the DEFAULT state and wrote it over the saved snapshot. _Fix:_ the restore effect now
     `return () => { stateReadyRef.current = false; }` so the write re-gates until restore re-runs.
  2. **Prop-sync guards** (`densitySyncedRef`/`pageSizeSyncedRef`) were boolean "have I run once" flags →
     setup B ran their prop-changed branch (`setDensity(prop)` / `setInternalPage(0)`), clobbering the
     restored density/page. _Fix:_ compare the previous prop **value** instead (the Strict-Mode-safe pattern
     `rowGroupingKeyRef` already used) — an unchanged value on setup B is a no-op.
  3. **Async columns** — if `columns` was empty at mount (a catalogue that loads later), `applyState`
     filtered every saved field against an empty column set and dropped it, then the first settle persisted
     the emptied state (same permanent clobber, non-Strict-Mode trigger). _Fix:_ defer restore until
     `columns` exist, applied at most once via `stateRestoredRef` (a second effect keyed on `columns.length`),
     and keep the write gated (`stateReadyRef` false) until then. A later columns change can't re-apply the
     stale snapshot over live edits. 3 tests in `tests/datatable-state-strictmode.test.jsx` (source-guard +
     Strict Mode preserve + async-columns restore). — fixed 2026-07-29

- **[#302] Hidden-but-pinned column left a ghost pinned slot** — `pins.{left,right}` and the `hidden` Set are
  independent state; `stickyOf` accumulated the sticky offset over the RAW `pins` arrays, so a pinned column
  that was then hidden (no rendered cell) still reserved its width — a phantom sticky strip the scrolling body
  showed through — and the pin-edge shadow landed on the wrong column. _Fix:_ derive `visLeft`/`visRight`
  (visible pinned fields: `pins.side.filter(f => colByField[f] && !hidden.has(f))`) and drive ALL layout from
  them — offset accumulation, `isEdge` (`visLeft[last]`/`visRight[0]`), and the six lead checkbox/row-number
  `data-pin-edge` gates (`visLeft.length`). `pins` stays raw for persistence + membership, so un-hiding a
  column restores its pin position. 3 tests in `tests/datatable-hidden-pin-ghost.test.jsx`. — fixed 2026-07-31

- **[#303] Filter panel: explicit AND/OR + discoverable same-column condition** — the panel was a flat,
  implicitly-AND-ed list with no way to express OR and no obvious "add a second condition on this column".
  _Added:_ `filterLogic?: "and" | "or"` (default `"and"`, back-compat) on `DatatableQuery` + `DatatableState`,
  surfaced as an **AND/OR segmented toggle** in the panel head (shown with 2+ clauses). BOTH filter engines
  honor it — the client `processed` memo and the exported `runDatatableQuery` switch from sequential `.filter`
  (AND) to `.some` (OR), guarded so zero clauses never blanks the grid; parity is required so client and server
  modes agree. It threads through `serializeState`/`applyState`/`onServerChange` (+ all three dep arrays). A
  per-row **`+`** ("Add another condition on <col>") appends a same-field clause via the existing `addFilter`,
  making same-column AND discoverable (repeated same-field clauses already AND end-to-end). 12 tests in
  `tests/datatable-filter-logic.test.jsx` (engine AND/OR/empty-set/same-column, client parity, toggle, add,
  round-trip). — added 2026-07-31

- **[#304] `resizablePopovers` — resize the other toolbar panels too** — only the Filters panel was resizable
  (#292). `resizablePopovers` (default false) extends a corner grip + `role="slider"` keyboard resize (Arrows,
  Home/End, Enter/double-click to reset) to the **Columns, Aggregation, Pivot, and Batch-edit** panels, so a
  wide grid's Columns list (was capped at 268px × 230px) can be enlarged. Implemented as a generic engine:
  `popSizes` keyed by popover id, a `closest(".twc-dt__pop")`-based `startPopResize`/`onPopGripKey` (no per-panel
  ref), and a `.twc-dt__pop[data-pop-sized]` rule that overrides each panel's default/inline width and lets its
  inner scroll list flex to fill — **without** setting `position` (the panel keeps `position: fixed`; the
  absolute grip anchors to it — re-learning the #294 lesson). Sizes persist independently as
  `popoverSizes: Record<popoverId, {w,h}>` on `DatatableState` (the #292 Filters keep their richer panel-size +
  per-field-width resize, untouched, and independently gated by `resizableFilters` — see #314). Per-popover min clamps
  (Columns/Agg 240, Pivot/Batch-edit 260) + shared max `calc(100vw/100vh − 32px)`. 8 tests in
  `tests/datatable-resizable-popovers.test.jsx`. — added 2026-07-31

- **[#313] Default cell editor discarded a typed value on click-away** — the outside-click effect runs in the
  **capture** phase and called `setEditing(null)`, unmounting the editor *before* the input's `onBlur → commit`
  could fire, so only Enter committed; a click-away silently lost the edit (and `commitEdit` then early-returned
  on the now-null `editing`). _Fix:_ in that handler, a **default** editor (no `renderEditCell`) now
  `commitEdit()`s the pending `editing.value` (spreadsheet-like) instead of discarding; a `renderEditCell`
  column is still just dismissed (it owns its commit/cancel via the provided callbacks). Enter still commits,
  Escape still cancels. 3 tests in `tests/datatable-edit-clickaway.test.jsx`. — fixed 2026-07-31

- **[#314] `resizablePopovers` now defaults `true`** (DX follow-up to #304) — it shipped default-`false`, so
  every non-Filters popover was non-resizable unless each `<Datatable>` opted in (15+ call sites in the
  reporter's app). It now defaults `true`, matching `resizableFilters`, so Columns/Aggregation/Pivot/Batch-edit
  are drag-resizable everywhere by default; pass `resizablePopovers={false}` to opt a grid out. Additive
  (opt-out preserved), not breaking. Test flipped + opt-out test added in
  `tests/datatable-resizable-popovers.test.jsx`. — changed 2026-07-31

- **[#316] Second (bottom-left) popover resize grip** — the resizable popovers had one grip in the
  bottom-inline-end corner; a right-anchored panel (Columns/Agg/Pivot/Batch-edit sit near the grid's right
  edge) had no room to grow rightward. `startPopResize` is now parametrized by grip **side**: the new
  `data-side="start"` grip grows the panel leftward while **pinning the right edge** (drag/keyboard shift
  `pop.style.left` down by the width delta) and commits a `left` into `popSizes[id]` (persisted +
  viewport-clamped on restore) so the shift survives React re-render; `popStyle` emits that `left`. Both
  grips render per panel. — added 2026-08-03

- **[#317] Rectangular cell range selection + ARIA** — `selectionMode="cell"` had a single `activeCell` and
  no `aria-selected`. Added an `anchorCell` and a `cellRect` memo that resolves anchor+active `{key,field}`
  endpoints to live row/col indices (`keyIndex` / `ordered.findIndex`) so the rectangle **follows rows across
  sort/filter/paging** and collapses safely when an endpoint is filtered out (no NaN). Cells in the rectangle
  get `aria-selected` + `data-cell-selected`; the grid gets `aria-multiselectable` + `aria-activedescendant`
  (a `React.useId` prefixed cell id). Shift+Click / Shift+Arrow extend from the anchor; a plain click/Arrow
  starts a new single-cell selection (keyboard nav now moves the selection, spreadsheet-style). New
  `onCellSelectionChange(cells)` fires (deduped by signature) with the row-major `{key,field}[]`. — added 2026-08-03

- **[#318] Keyboard clipboard with format-restricted paste** — `enableClipboard` (default false, `"cell"`
  mode) adds **Ctrl/Cmd + C/X/V**: copy the active cell/range as **TSV**, cut (copy then clear), paste onto
  the target rectangle from the active cell. Paste is **format-restricted** — each column has an opaque
  `copyType` (default number-vs-text bucket by `type`); on an **in-app** paste a source cell only writes to a
  target when their `copyType` match, else it is **skipped** (never a silent wrong write). External pastes
  (no source metadata) rely on the per-column number coercion. Writes go through a **single batched**
  `onRowsChange` (+ `onRowUpdate` per changed cell) — mirroring `applyBatchEdit`, NOT per-cell `commitEdit`
  (which is editing-state-bound and would fire N changes). Outcomes announced via an `aria-live` region
  ("Copied 4 cells", "Pasted 3 cells, 1 skipped (incompatible column)"). `navigator.clipboard` is
  SSR/permission-guarded with an `execCommand` fallback. 8 tests in `tests/datatable-cell-selection.test.jsx`
  (+ #316/#317 coverage there and in `datatable-resizable-popovers.test.jsx`). — added 2026-08-03

- **[#320] Visible clipboard feedback** — #318's copy/cut confirmation was **screen-reader-only** (aria-live),
  so sighted users pressing Ctrl/Cmd+C saw nothing (paste at least changes cells). Added, alongside the
  existing aria-live: (1) a brief **visible in-grid toast** (`.twc-dt__clip-toast`, absolute in the now
  `position: relative` root — which does NOT create a containing block for the `position: fixed` popovers) that
  auto-hides after 1.6 s; (2) a **flash pulse** on the copied/pasted cells (`data-copied` + a
  `prefers-reduced-motion`-guarded keyframe); (3) integration callbacks `onCellsCopy(cells, { cut })` and
  `onCellsPaste({ written, skipped })`. `announceClip(msg, rect)` drives all three from one place; the timer
  is cleared on unmount. 2 tests added to `tests/datatable-cell-selection.test.jsx`. — added 2026-08-03

- **[#322] Selection-aware batch actions + `onRowSelectionChange`** — a `DatatableBatchAction` was always
  shown on a non-empty selection with a static-boolean `disabled`, so an action that applies to only a subset
  of the selected rows (e.g. "Mark as new thread" on entries but not group headers) couldn't reflect that,
  and there was no row-mode selection callback. _Added:_ `disabled` and a new `hidden` on `DatatableBatchAction`
  now also accept a **predicate** `(keys, rows) => boolean` evaluated against the live selection (twico has
  `selKeys`/`selectedRows` in scope at the action-bar render), so `hidden: (_, rows) => rows.every(r => r.isGroup)`
  drops the action when no entry is selected; static booleans still work (back-compat). Plus
  `onRowSelectionChange(keys, rows)` — the checkbox-selection analogue of `onCellSelectionChange`, fired
  (deduped by key signature) so a consumer can drive its own `disabled`. 4 tests in
  `tests/datatable-batch-action-predicate.test.jsx`. — added 2026-08-03

- **[#324] Controlled active row (`selectionMode="row"`)** — the highlighted row lived in an internal,
  click-only `activeRow`, so an external selection (a graph/map/master-detail pane beside the grid) couldn't
  drive or clear it, leaving a stale highlight. _Added:_ `activeRowId?: string | number | null` — the same
  controlled/uncontrolled split as `page`: when provided, `data-active` follows the prop (via a derived
  `activeRowVal`), `onRowClick` still fires (so the host updates the prop), and the internal `setActiveRow` is
  skipped in both the click and keyboard paths; `null` clears it. `scrollActiveRowIntoView` (default true)
  scrolls the controlled row into view on change (`block: "nearest"` → minimal, instant, no page jump). The
  checkbox-selection analogue is #322's `onRowSelectionChange`. 3 tests in
  `tests/datatable-controlled-active-row.test.jsx`. — added 2026-08-03

- [x] **[#460] the controlled `activeRowId` reveal effect re-ran on every render** - the same defect class as #429, which had only been fixed on the cell path. `paged` was a bare `processed.slice()`, so `leafRows` -> `keyIndex` were rebuilt every render and the effect (keyed on the `keyIndex` Map identity) fired continuously: any unrelated re-render dragged a scrolled-away grid back to the active row, and `scrollIntoView` walked up and scrolled the host page with it. `paged`/`leafRows` are memoized, `keyOf` is a `useCallback`, and the effect keys on the resolved row index. `Datatable.jsx:1952,2032,1292,2690` - fixed 2026-10-07
- [x] **[#451] `--color-primary` used as text colour in six declarations** - brand-500 as text measures 4.00-4.47:1 light / 3.27:1 dark-raised. Switched to `--color-primary-subtle-fg` (pivot aggregate, active menu item, link button, batch-button hover). `Datatable.jsx` - fixed 2026-10-07
- [x] **[housekeeping] a raw NUL byte in the source made git treat the whole file as binary** - `batchEditFields.join(...)` held a literal U+0000 rather than the escape, so `git diff` reported only "Binary files differ" (hiding real changes from review) and `grep` bailed mid-file. Replaced with the two-character `\u0000` escape; identical at runtime. `Datatable.jsx:2827` - fixed 2026-10-07

- [x] **[#451 review] an inline `style={{ color: "var(--color-primary)" }}` on the Filters panel's "Add filter" button survived the sweep** - the sweep only rewrote declarations inside the scoped-CSS template literals, so a style object in the very same file was missed: 4.47:1 idle / 4.08:1 on hover in light, 3.27:1 in dark. `tests/primary-is-fill-only.test.js` is a new SOURCE guard (the token-level assertions could not fail without the fix, since they only read `tokens/colors.css`) and it fails on the pre-fix blob. `Datatable.jsx:4554` - fixed 2026-10-07
- [x] **[#451 review] `.twc-dt__col-pin[data-on="true"]`'s icon sits on `--color-primary-subtle`, not on a plain surface** - 2.76:1 in dark, under the 3:1 graphics floor. Every other icon use of plain primary is on a plain surface (>=3.27:1), so this one moved to `--color-primary-subtle-fg`. `Datatable.jsx:507` - fixed 2026-10-07
- [x] **[#454 review] the hand-rolled config switch had the same off-track problem as Switch** - `.twc-dt__sw` used `--color-border-strong` (1.48:1 in light), so in light the off state had no visible edge at all. Now `--color-control-track`. `Datatable.jsx:508` - fixed 2026-10-07
- [x] **[#460 review] the index-keyed reveal effect could lose the reveal permanently** - while `loading` is true the body renders SKELETON rows instead of the real ones, so no `[data-active]` row exists; `revealRowRi` is derived from `keyIndex`, which still holds the row, so it does not change when `loading` flips and the effect never re-ran. `loading` is now a dependency. (Keying on the Map identity used to mask this by re-running on every render - the very churn #460 removed.) `Datatable.jsx:2696` - fixed 2026-10-07

- [x] **[#462] three more subtle-on-sunken sites, each reached by a hover rule** - `.twc-dt__rownum` and `.twc-dt__col-combined` under `.twc-dt__row:hover .twc-dt__td`, and `.twc-dt__mi-hint` (the #399 disabledReason, which also shows on ENABLED items) under `.twc-dt__mi:hover`. All three now `--color-text-muted`, matching the four labels already fixed under #449. `Datatable.jsx:400,404,474` - fixed 2026-10-07

- [x] **[#460 review 2] the widget-mode roving-tabindex pass stopped being reapplied after a loading pass** - a regression of the #460 memoization itself. The skeleton `<td>`s carry no `data-r`, so the pass matches nothing while loading; when it ends React mounts fresh `<tr>`s whose widgets all carry their default (tabbable) tabIndex and whose `<td>`s all carry -1. Before #460, `leafRows` was a fresh slice every render so this layout effect re-ran constantly and papered over it; memoizing it made the gap reachable. Result: every action button in every rendered row became a Tab stop, and a widget-less roving cell could not be tabbed to at all - breaking #392's single-Tab-stop contract. `loading` added to the deps, alongside the `scrollTop` dep that documents the same failure mode for the virtualized case. `Datatable.jsx:2684` - fixed 2026-10-07
- [x] **[#454 review 2] the hand-rolled config switch took the same thumb fix** - its `::after` thumb used `--color-primary-fg`; now `--color-control-thumb`. `Datatable.jsx:521` - fixed 2026-10-07
- [x] **[#462 review 2] the pivot no-value placeholder is text on a hovered row** - `.twc-dt__pivot td[data-empty]` renders a visible, non-aria-hidden em dash from `fmt()`, and the row hover fill beat the cell's own background, leaving it at 4.34:1. Now text-muted. `Datatable.jsx:272` - fixed 2026-10-07

- [x] **[#460 review 2] the activeCell reveal had the identical `loading` hole and was not patched** - with `virtualized` falsy, `virtualizing` is permanently false, `headH` only moves under `rowPinning`, and `revealRi` comes from a `keyIndex` built on an unchanged `rows` reference - so NOTHING in its deps changed across a loading pass. Meanwhile the skeleton body collapses the scroller's content height and the browser clamps `scrollTop` to 0, so a controlled `activeCell` reveal was lost for good. `loading` added, matching the row reveal. `Datatable.jsx:2778` - fixed 2026-10-07
- [x] **[#392 review 2] the roving-tabindex pass named only one of the four signals that move the virtual window** - `vWindow` is memoized on `[virtualizing, offsets, middleRows.length, vh, scrollTop, overscan]`, but the effect listed only `scrollTop`, and its comment claimed that covered 'a virtualized grid mounts new rows'. `measureTick` (the post-paint real-row-height measurement, which widens the window on first paint) and `viewportH` (a container resize) both mount rows that then kept their default, tabbable widget tabIndex. `pinnedRows` remounts rows into the pinned sections for the same reason. All three added. `Datatable.jsx:2686` - fixed 2026-10-07

- [x] **[#479] a batch action could be disabled but had nowhere to say why** - `disabled`/`hidden` arrived in #322 as predicates over the selection, which is the right mechanism, but the reason is almost always selection-dependent ("that selection is 5.1 GB; the limit is 4 GB", "at most 50 per batch") and so exactly the thing the label cannot carry and the user cannot infer from a greyed-out button. The row-action path has had `disabledReason` since #399/#419; the batch path now mirrors it exactly, predicate form included. With a reason present the button renders `aria-disabled` rather than native `disabled`, so it stays in the tab order and the Tooltip is keyboard-reachable; with none it stays natively disabled and out of the tab order, since a tooltip repeating the label does not earn a tab stop. No `hiddenReason`: a hidden action explains nothing. `Datatable.jsx:3827` - added 2026-10-16

- [x] **[#481] no row-level style/class hook — tinting a row meant assigning `cellStyle` to every column** - the #345 follow-up. `getRowStyle(row, index)` and `getRowClassName(row, index)`, both applied in the single data-row path (`renderLeaf`), so pinned/middle/virtualized rows are covered by one call site. The crux is that `.twc-dt__td` paints an OPAQUE `--color-surface`, so a background set on the `<tr>` would sit behind every cell and never show - the commonest use of the hook would silently do nothing. The row render therefore lifts `background`/`backgroundColor` out of the returned style onto the `<tr>` as `--twc-dt-row-bg`, which the cell rule reads (`background: var(--twc-dt-row-bg, var(--color-surface))`); pinned cells inherit it too, so a tinted row shows no hole where a frozen column scrolls over it. Everything else stays on the `<tr>`. **Both questions the issue asked to be decided are decided and documented** (JSDoc + `docs/datatable.md`): layering is ONE rule rather than a bespoke order - the base `.twc-dt__td` background is `(0,1,0)`, the lowest-specificity background in the component, so the tint is the bottom layer above the plain surface and EVERY built-in state covers it: hover, `[data-selected]`, `[data-active]`, `[data-pinned-row]`, `[data-row-grabbed]`, the three diff `[data-op]` washes, `td[data-cell-selected]`/`[data-cell-active]`/`[data-editing]`, and an inline `cellStyle` over all of them. The principle: a row tint is a DATA-derived wash and nothing data-derived should hide an INTERACTION state. Two consequences stated plainly in the docs rather than discovered: a row pinned via the ⋮ menu loses its background tint while pinned (the `[data-pinned-row]` highlight covers it, exactly as selection does - the hook still runs and its class/non-background declarations still apply), and a consumer who wants a tint that survives hover must use `getRowClassName` with a rule outranking `(0,3,0)` - and the obvious `.twc-dt__row.my-row .twc-dt__td` is itself `(0,3,0)`, a tie decided by source order, so the docs give `tr.twc-dt__row.my-row .twc-dt__td` `(0,3,1)` and the `[data-pin]` variant `(0,4,1)` instead. Every one of those figures is re-derived from the stylesheet by `tests/datatable-row-tint-layering.test.js`, which also fails if the base `.twc-dt__td` rule stops being the lowest-specificity cell background - the single mechanical fact the whole contract rests on. (The first draft of these docs quoted `(0,2,1)` throughout, reasoned out by hand; computing them is what caught it.) Scope is every data row including pinned ones, NOT group headers or pivot aggregates, which have no `row` to pass, and not the `loading` skeleton. On stripes, which the issue also asked about: there is nothing to layer against - Datatable does not zebra-stripe data rows at all; the only `data-zebra` rules target the PIVOT grid's cells, and the hook is not applied to pivot rows. Said so explicitly rather than inventing a layer. The component's sticky/height declarations are spread AFTER the hook's, so a hook cannot unstick a pinned row or fight a resize. 10 tests in `tests/datatable-row-style-hook.test.jsx`; site variation "Row-level tint". `Datatable.jsx` - added 2026-10-16

- [x] **[#481 review] the background was COPIED into `--twc-dt-row-bg`, not lifted out of the row style** - four independent review lenses found this one, and it made three written claims false (`Datatable.d.ts`, `docs/datatable.md` and the inline comment all said the background is "pulled out of" the returned style). `...(userRowStyle || {})` spread the hook's object whole and then *added* the custom property, so `getRowStyle={() => ({ background: "rgba(255,0,0,.2)" })}` rendered `<tr style="background: rgba(255,0,0,0.2); --twc-dt-row-bg: rgba(255,0,0,0.2)">`. A row box paints BELOW its cells, so that is a second coat of the same colour under every cell. Three consequences, in rising order of seriousness: a translucent tint composited with itself (.2 rendering at .36); in **dark mode** `--color-primary-subtle` is 16% alpha, so a *selected* tinted row showed 84% tint and largely lost its selection cue - i.e. the documented layering failed exactly where the docs promised it held; and in **diff mode** the deliberately translucent `[data-op]` washes no longer matched their opaque `[data-pin]` twins, re-opening the #242 seam at the frozen "Change" column (which is always pinned-left). Now destructured away, with only a non-empty string published as the property. `Datatable.jsx:3581` - fixed 2026-10-16

- [x] **[#481 review] the `getRowStyle` vs `getRowClassName` guidance was backwards** - it said to prefer `getRowClassName` when the tint must coexist with hover/selection "since `getRowStyle` is an inline style and therefore wins outright". True of a naive inline-on-the-cell design, false of this one: the background is deliberately routed out of the inline style into `--twc-dt-row-bg`, read by the `(0,1,0)` base rule, so `getRowStyle` is the LOWEST layer and is exactly what you want when the tint should sit under the cues. A reader following the old advice would have reached for a class rule at `(0,3,1)` and killed the hover cue - the opposite of what the sentence promised. Corrected in all four hand-written places. (`getRowStyle`'s *non-background* declarations are ordinary inline styles and do win; the sentence conflated the two.) `Datatable.d.ts`, `docs/datatable.md` - fixed 2026-10-16

- [x] **[#481 review] the group-row test passed a prop that does not exist and asserted nothing** - `groupBy="status"`. Grouping is `rowGrouping={[field]}`; `groupBy` is internal state. The unknown prop fell through to `...rest`, was spread onto the root `<div>` as a stray `groupby` attribute (with a React "does not recognize the prop" warning nobody read), and no group row was ever rendered - the test ran against a flat three-row table. Its only assertion, `for (const r of calls) expect(r).toBeTruthy()`, is vacuous over an empty-ish list anyway, so it was green and would have stayed green with the whole feature deleted. The third blind test of this shape this cycle. Now `rowGrouping={["status"]}` with positive assertions: group headers carry neither the class nor the style, every data row does, and every call carries a real row. `tests/datatable-row-style-hook.test.jsx` - fixed 2026-10-16

- [x] **[#481 review] `border` was listed as a declaration that "stays on the `<tr>`"** - the grid is `border-collapse: separate`, and in the separated-borders model user agents ignore borders on row boxes, so it renders nothing in every browser with no warning. `backgroundImage` fails for a different reason: only `background`/`backgroundColor` are routed into the custom property, and a row's image layer paints under the cells' opaque surface. Both now called out as needing `getRowClassName` plus a `… .twc-dt__td` rule, with `outline`/`boxShadow` named as the working alternatives. `docs/datatable.md` - fixed 2026-10-16

- [x] **[#481 review] `index` was undocumented and is page-relative** - it comes from `keyIndex`, built over `leafRows`, which derives from `paged`, so it is the 0-based position among the rows *currently rendered* and resets on every page. That is deliberately NOT the number the `rowNumbers` column shows, which continues across pages and in server mode is `page × pageSize`-based. Saying only "the same shape as `rowKey`" left a consumer free to assume the two agree. Now stated in both the JSDoc and `docs/datatable.md`. `Datatable.d.ts` - fixed 2026-10-16

- [x] **[#481 review] two gaps in the specificity guard the layering contract rests on** - its rule filter matched `background:` but not `background-color:`, so a state rule written with the longhand would have slipped past the very check that proves no state can be hidden by a tint; and its specificity function scored `:where()` as 1 when the spec says 0 - precisely the construct that could silently tie with the base rule. Neither is present in the sheet today, which is the point: the guard exists for the rule nobody has written yet. Also hardened `:not()`/`:is()`/`:has()` to take their argument's specificity rather than a flat 1. `tests/datatable-row-tint-layering.test.js` - fixed 2026-10-16

- [x] **[#492] the selection toolbar counted items but had no slot for the number that decides** - `selectionSummary`, beside the "N selected" count and before the batch actions. The count is often not the deciding number: a batch capped by total SIZE refuses on gigabytes, not on items, so "12 selected" is not what the user needs and "12 selected - 2.4 GB" is. The workaround was to lift the total into the MAIN toolbar behind a host-side `selected.length > 0` guard, which put it in a different row from the count it qualifies and made the host mirror a selection the component already tracks - most of the bookkeeping #478 had just removed. Takes a node or `(keys, rows) => ReactNode`; the function form is the point, since it receives exactly what the batch actions receive. Styled with the count's own `--color-primary-subtle-fg` and differentiated by WEIGHT rather than a lighter token: the bar is `--color-primary-subtle`, where `--color-text-subtle` is 4.26:1 and fails normal-text contrast. Complements #479's `disabledReason`, which explains the refusal once a cap is hit; this is the running total before it. `Datatable.jsx` - added 2026-10-21

- [x] **[#286 follow-up] `toolbarActions` moved from the leading slot to after the built-in cluster** - requested: host controls now render after Columns / Filters / Density / Aggregation / Pivot / Export and before the search, so they read as an extension of the built-in buttons rather than displacing them. Before the search in the DOM, not after: `.twc-dt__search` is pushed right by `margin-inline-start: auto`, so anything after it lands on the far side of the box, and in compact mode the search flexes to fill the row and would squeeze a trailing slot to nothing. Tab order follows the DOM, so host controls stay reachable before the search field. This is a visible layout change for every existing `toolbarActions` consumer. `Datatable.jsx` - changed 2026-10-21

- [x] **[request] vertical alignment at three levels; horizontal already existed** - the ask was "column horizontal alignment (left/center/right)" and "row vertical alignment (top/middle/bottom)". The horizontal half was already shipped and working: `column.align` plus `column.headerAlign`, emitted as `data-align`, with number and actions columns defaulting to right - verified by probe before writing anything, so nothing was built there.

  Vertical was the real gap, and it also closed a quiet inconsistency: `wrapText` cells were hard-coded `vertical-align: top` while their neighbours kept the browser's `middle`, so a row mixing a wrapped column with normal ones was already misaligned with no way to say otherwise. That top is now only the DEFAULT for wrapped cells; an explicit value beats it.

  Three levels, resolved lowest-first: `verticalAlign` (table) -> `getRowVerticalAlign(row, index)` -> `column.verticalAlign`. **The column wins over the row on purpose:** a per-column value describes that column's content type - an actions column or a status badge that should stay centred however tall the row gets - so it survives a row-wide sweep. Both orders have a surprising case; this one makes the common exemption work, and to move every cell in a row you leave the columns' values unset.

  **Resolved in JS, not as three competing selectors.** One `data-valign` is computed on the cell and three flat CSS rules read it. Three selectors racing on specificity would be reorderable by an unrelated stylesheet edit while the precedence tests still passed - the test asserts the resolve expression AND that no row-level or table-level `data-valign` selector exists.

  12 tests in `tests/datatable-vertical-align.test.jsx`; site variation "Alignment - horizontal per column, vertical at three levels". Browser-verified rather than inferred: a 56px row renders all four cells with computed `vertical-align: top` and content flush to the top. `Datatable.jsx` - added 2026-10-23

- [x] **[#513] "Add filter" seeded the condition from `cols[0]` even when that column is `filterable: false`** - the condition row's column `Select` is offered only the filterable columns, so the seeded field was not among its options, `selected` was undefined and the row opened on its placeholder: a blank state reachable no other way, which reads as a bug in the host app. The shape that triggers it is legitimate and hard to avoid - a computed column, derived from child rows rather than a field on the row, genuinely cannot be filtered and is often the one a reader wants FIRST because it says what the row is about. Cosmetic only (the seed has `value: ""` and `testFilter` passes an empty target), which is the other reason to fix it upstream rather than route around it: both host workarounds are worse, since marking such a column filterable empties the table and reordering means laying out the grid around a popover's seed. Fixed in `addFilter` rather than only at the button, so the invariant - the seed is a column the Select can offer - holds for every caller; the button also disables when nothing is filterable, since a condition row can then express nothing. `Datatable.jsx:2340` - fixed 2026-11-16

- [x] **[#589] `virtualized` was silently ignored whenever `pageSize > 0`** - the gate read `virtualized && !paginated && ...`, on the reasoning that "a paginated slice is already small". That holds for a small page size and fails for the way people express "never split this list": a `pageSize` larger than any real row count, which for a row tree is not a preference but a requirement (indent and connectors only mean anything in depth-first order). The one prop asking for windowing was therefore unread on exactly the grids that needed it - the filer measured 4,691ms Rendering against 11ms Scripting on two grids laying out ~15,000 `<td>` in 440px windows. Dropped `!paginated`: `middleRows`, which `offsets` is built over, has always been the current page's rows, so this windows WITHIN the page with no change to the windowing maths and no possibility of rendering a row the page lacks. Enabling it on paginated grids also exposed three latent windowing bugs, fixed here rather than shipped as a trap: `scrollTop` state surviving a windowing gap and painting a sticky header over an empty body; Ctrl+Home/End silently doing nothing because `focusCell` could not find an unmounted row (which also left the body with no Tab stop); and a `renderRowDetail` panel being absent from `offsets`. The issue's second ask - filter `groupBy` on `groupable` - was deliberately NOT implemented: `groupable` defaults to false for every number column and the documented `defaultColumn` lockdown recipe sets it false on every column, so that filter would silently un-group `rowGrouping={["year"]}` and the locked-layout recipe, and the materialized default is indistinguishable from an explicit opt-out. A dev warning naming the grouping answers the filer's actual complaint ("no way to see why") without the breakage. `Datatable.jsx:2883` - fixed 2026-12-11

- [x] **[#590] `scrollActiveRowIntoView` could not work on a windowed grid** - it resolved the active row with `querySelector('.twc-dt__row[data-active="true"]')`, which is null whenever the row is outside the window, so the reveal worked only while the list was short enough not to need windowing and failed silently on exactly the long lists that motivated turning it on. The sibling `scrollActiveCellIntoView` was already index-based and worked. The row path now mirrors it: when the row is not mounted it resolves the position from the `offsets` prefix-sum and retries across frames, re-scrolling each frame so refined measurements converge, capped at 30 tries and cancelled on cleanup (without which a selection dragged across a host canvas left one live loop per row passed through). Three things the issue's own recipe would have got wrong: it says to resolve `revealRowRi` against `offsets`, but `revealRowRi` indexes `leafRows` while `offsets` is a prefix-sum over `middleRows`, which DROPS pinned rows - so the lookup goes through `keyIndexMid` instead, or the reveal lands one row late per pinned row (verified: with `overscan={0}` and 3 pinned rows, the leaf index never mounts the target at all, while the default overscan masks it because the mounted branch then corrects the position with `scrollIntoView`); the effect must gate on `selectionMode === "row"`, the only mode that renders `data-active`, or a cell-mode grid passing `activeRowId` for its own bookkeeping starts scrolling itself; and no windowing state (`scrollTop`, `vWindow`, `measureTick`) may enter the dep array or the grid becomes unscrollable while `activeRowId` is set. A row that IS mounted keeps `scrollIntoView`, so a grid below the fold still pulls the page to itself - the shipped behaviour of a prop that defaults to true. `Datatable.jsx:3438` - fixed 2026-12-11

- [x] **[#590 harness note] the pinned-row index space is browser-verified, not jsdom-verified** - pinning is reachable only through the row overflow menu, an overlay needing real pointer events and real layout, and jsdom supplies neither (five separate attempts to open it in jsdom produced an empty menu). The jsdom suite therefore covers the non-pinned reveal, the row-mode gate, the rAF cleanup, the detail-panel tagging and Ctrl+End; the pinned index space and the detail-panel summing are covered by a Chromium harness that builds `dist/` into a standalone page (`.work/probe590`, gitignored) and drives the real menu. Both browser-only checks were injection-tested: reverting the summing makes the reveal past a tall panel fail outright, and swapping `keyIndexMid` for `keyIndex` fails the `overscan={0}` pinned check. `tests/issues-589-590.test.jsx` - noted 2026-12-11

- [x] **[#592] `activeGroupBy` filtered on "is still a column", not on "is groupable"** - so a grouping restored from a saved layout kept grouping by a column the host had since locked down, and because grouping and windowing are mutually exclusive it silently disabled `virtualized` for that one user - with no chip in the group bar and no ⋮ menu item left to clear it, the only cure being to wipe their whole saved layout. Filtered now, but only on an **explicit** `groupable: false` (read from the raw `columns`/`defaultColumn`, not from the merged column): the normalizer materializes `groupable: false` onto every number column, so filtering the merged value would have silently un-grouped `rowGrouping={["year"]}` and the documented `defaultColumn` lockdown recipe - which is precisely why #589 declined this filter. The denied field is also dropped from what the grid persists, so the stale entry stops riding in the snapshot for ever, and a dev warning names it. Deliberately NOT extended to persisted `sort` on a `sortable: false` column, which the filer also asked about: `sortable` defaults to **true**, so `sortable: false` is always an explicit declaration, and it reads as "users may not re-sort" - a host-declared `initialState.sort` on such a column is a legitimate fixed-order pattern that gating would break. `Datatable.jsx:2425` - fixed 2026-12-14

- [x] **[#593] filters were all-AND or all-OR, so a mixed condition could not be expressed** - `filterLogic` was one value for the whole grid, so the only reachable states were `A and B and C` and `A or B or C`. A user's actual request - "a name containing either A or B, with all of them of type C" - is `(A and C) or (B and C)`, which is neither, and no workaround reaches it: OR over all three widens to every row of type C, `isAnyOf` is set-membership on one field (and `IN (...)`, i.e. exact equality, server-side where this needs `contains`), and filtering twice in sequence is AND again. Each clause now carries an optional `logic` joining it to the previous one, evaluated left to right with **AND binding tighter than OR** - the precedence of every language and every spreadsheet, so it needs no explanation in the UI. Both engines share one `dtAndRuns` splitter so the client `processed` path and the exported `runDatatableQuery` cannot drift (there is a parity test). The panel's connector moved rather than multiplied: row 1 is still "Where", and every row after it now owns its own control instead of rows 3+ echoing a single operator as static text. Back-compat is by construction - a clause with no `logic` takes `filterLogic`, and the all-AND and all-OR cases degenerate to exactly the old two branches. One behaviour is taken away: the panel's connectors write the clause, so they no longer fire `onFilterLogicChange`; a controlled host reads them from `filters`. `Datatable.jsx:2358` - fixed 2026-12-14

- [x] **[#593 follow-up] `onFilterLogicChange` was left unreachable, and the docs implied otherwise** - moving the panel's connectors onto the clause (#593) removed the only caller of the `setFilterLogic` wrapper, which was in turn the only caller of `onFilterLogicChange`. 1.59.0 therefore shipped a callback that can never fire, a d.ts saying it "now fires only if something else changes the grid-wide default" when nothing does, and an unreachable setter. CodeQL's `js/unused-local-variable` on `setFilterLogic` is what surfaced it - the first open alert this repo has carried in months, which is the argument for keeping that count at zero. Removed the setter; `onFilterLogicChange` is marked `@deprecated` and documented as inert, and `filterLogic` as input-only (the default connective for clauses that carry none). The prop stays so existing code compiles. No behaviour change beyond what 1.59.0 already did - this corrects the record and the dead code. `Datatable.jsx:1448` - fixed 2026-12-14

- [x] **[#596] dropping a `filterable:false` clause lost its connective, changing the condition's meaning** - #523 drops a clause whose column cannot be shown or removed by the Filters panel, and since #593 a clause's `logic` joins it to the PREVIOUS clause - so the drop also removed the connective that opened its branch, and the clause after it rejoined the branch before. `[A, B(or), C(and)]` is `A or (B and C)`; dropping B left `[A, C(and)]`, read as `A and C` - a narrower question than the `A or C` that survives, with fewer rows and nothing on screen to explain why. One `dtDropClauses` helper now drops and repairs together: the dropped clause's effective connective passes to its replacement unless that clause already opened an `or` branch; a run of consecutive drops passes on the FIRST one's; dropping the leading clause needs nothing. Applied at **four** sites, not the two the issue named - the filer spotted the `onServerChange` payload and the `stateKey` restore, but both EVALUATION paths (the client engine and the exported `runDatatableQuery`) drop clauses too, and those are what decide the rows on screen. Injection-testing earned its keep twice here: it first showed that two of the four fixes were untested, because seeding via `initialState` repairs on restore and masks the engine and payload repairs - the unmasked path is a column turning `filterable:false` while clauses already sit in state, which is now what those tests exercise. Found while fixing it and fixed with it: the server-query effect never re-ran on a `filterable` change (nothing in its deps moves), so a server-mode grid kept asking the server to apply a dropped clause - exactly what #523 existed to prevent; `filterableSig` is now in its deps. `Datatable.jsx:1002` - fixed 2026-12-14

- [x] **[#620] `serverMode` + `pageSize={0}` asked the server for ten rows, then printed the full total beside them** - `pageSize={0}` has always meant "pagination off" and the prop's own doc has always said so, but only RENDERING honoured it: `const paginated = pageSize > 0` gates the slice, the pager and the footer's `from-to` range, while both outbound payloads - the `onServerChange` query and the `serializeState` snapshot - carried the coerced `sizeVal`, which maps 0 back to 10 because it is the divisor in `Math.ceil(totalRows / sizeVal)`. So a grid told to show everything requested ten rows, and because `paginated` was false the footer took its no-range branch and rendered `<b>{totalRows}</b> rows`: `rowCount={5000}` displayed "5,000 rows" above ten of them, with no pager to reach the rest and nothing anywhere to explain it. `sizeVal` stays coerced (a 0 there is a division by zero); the two payloads now emit `paginated ? sizeVal : 0`, which `runDatatableQuery` already reads as every row and which CardGrid has emitted since #613, so one shared `onServerChange` adapter sees one shape again. Found while fixing it and fixed with it: **neither effect re-ran when the prop was flipped `10 -> 0` at runtime** - `sizeVal` holds at 10 on both paths (uncontrolled keeps `internalRpp`; the controlled branch re-coerces), so nothing in either dep array moved and the server kept being asked for ten rows after pagination was switched off. `paginated` joined both dep arrays, which is what moved its declaration up beside `sizeVal`: a dep array is evaluated during render, so naming it from the ONE of the two effects that sat above its old site (the persist effect's dep array at old line 2466, 377 lines above the declaration at 2843; the server-query effect's was at 3557 and never had a problem) threw `Cannot access 'paginated' before initialization` - caught by the new tests on their first run, not by review. Shipped as a `fix:` rather than a major although an adapter interpolating `LIMIT ${q.pageSize}` literally now fetches nothing: the contract always read "0 disables pagination", `DatatableQuery.pageSize` documents 0 as *no limit, not fetch nothing*, and the only hosts affected pair `serverMode` with `pageSize={0}` - a combination the docs steer away from, since asking a server for every row is what `serverMode` exists to avoid. `Datatable.jsx:2049` - fixed 2026-12-18

- [x] **[#620 follow-up] the fix broke the row-number column, and an adversarial review caught it** - a ten-agent review of the 620 commit found nine real defects; three were in the code. (1) **The row-number gutter numbered an unsliced set.** Its offset read `paginated || serverMode ? pageVal * sizeVal : 0`, which differs from `paginated` in exactly one state - serverMode with pagination OFF - and THERE the extra leg was compensation for the very bug 620 fixed: the old query carried `pageSize: sizeVal`, so a server honouring `{page: 3, pageSize: 10}` returned dataset rows 31-40 and the labels 31-40 matched. With the query now carrying `pageSize: 0` the host returns every row from offset 0 and the labels were still shifted by `page x size`, so a grid restored from a snapshot holding `page: 3` numbered its 40 rows 76-115 beside a correct "40 rows" footer. Reduced to `paginated ?`, which already covers the server-PAGED case. This is the shape of regression a fix can only create by being correct elsewhere, and no existing test could have caught it: the combination needs `rowNumbers` + `serverMode` + `pageSize={0}` + a page greater than 0. (2) **The `eslint-disable-next-line react-hooks/exhaustive-deps` directive above the server-query effect was dead**, because the 620 note was inserted BETWEEN it and the dep array - the directive covers the next LINE, so it was suppressing a comment. Moved below the note, with a warning not to insert anything there again. The sibling persist effect was fine; its note was appended as a trailing comment instead. (3) **The page clamp had no `paginated` guard** - with pagination off `totalPages` is the constant 1, so any host-supplied page looks past the end and the grid fired an unasked-for `onPageChange(0)` on mount, rewriting a URL-persisted page. Pre-existing, and exactly the defect CardGrid grew `paginated &&` for in #613, so the two now agree. `paginated` is in its deps too, and that is not decorative: with FEWER rows than one page, turning pagination on takes `totalPages` 1 -> 1, so a `[totalPages]`-only dep array never re-runs and an out-of-range page is never clamped - there is a test for exactly that. Injection sweep 8 of 8, re-run at 11 of 11 with the follow-up round below. `Datatable.jsx:5500` (the `twc-dt__rownum` cell), `:2874` (the `totalPages` clamp effect) - fixed 2026-12-18

- [x] **[#620 follow-up] four false claims in my own 620 documentation** - the review's docs lens was asked to falsify every factual assertion the commit added, and found four. (1) **`CardGrid.d.ts` still advertised the divergence 620 removed** - its `CardGridQuery` header read "with one deliberate difference: at `pageSize={0}` CardGrid emits `pageSize: 0` while Datatable emits its coerced `10`", directly contradicting the `Matches CardGridQuery.pageSize` I had just added to `Datatable.d.ts`. tsup rolls that JSDoc into `dist/index.d.ts`, so it was the hover text a TypeScript consumer got. (2) **"matching `CardGridQuery.pageSize` word for word"** was false, and the string I quoted as Datatable's was CardGrid's: Datatable's is a five-line comment with different phrasing plus a `LIMIT :pageSize` example and the pre-620 history. Rewritten to claim agreement on meaning, not wording. (3) **"Guard it the same way CardGrid's doc already advises"** - CardGrid's docs give the semantics ("treat it as no limit") and never the `|| undefined` code form, which is this change's invention. (4) **"an effect 800 lines above its old declaration"** reused the HOIST distance (2843 -> 2049 = 794) for a different pair of lines: the clashing persist dep array sat at old line 2466, 377 lines above the declaration, and the server-query effect's dep array was at 3557 and never had a problem at all. Also uncorrectable, so recorded here: the 3fe776d commit message credits `CardGridQuery.pageSize` with documenting the 0 contract "from the start" - it got that comment in 377fa72, the commit immediately before, five months after CardGrid shipped. - fixed 2026-12-18

- **[#620 review, accepted] a transient double write when `pageSize` flips to 0 past page 1.** Effects run in declaration order, and the persist effect (dep array at `Datatable.jsx:2471`) is declared above both the `pageSize` prop-sync and the page clamp. So flipping the prop to 0 while the user is on page 3 writes `{page: 3, pageSize: 0}` first, then the reset writes `{page: 0, pageSize: 0}`: two `onStateChange` calls and two `localStorage.setItem`s where there was one, which #570's JSON dedupe cannot collapse because `page` differs. Accepted rather than fixed - both snapshots are accurate for the instant they describe, the final state is right, and re-ordering effects to collapse them is a far larger risk than the nit. Gating `page` the way `pageSize` is gated would not help either: CardGrid emits a raw `pageVal`, so that would re-open the divergence #620 closed.

- **[#620 review, pre-existing - superseded, see the #621 entry below] `aria-rowindex` was page-local in server mode while `aria-rowcount` was the full total.** As observed during the #620 review: `aria-rowcount` was `totalRows + 1` - in serverMode that is `rowCount`, the whole dataset - while the per-row `aria-rowindex` used `paginated && !serverMode ? pageVal * sizeVal : 0`, so every server-mode page reported rows 2..N+1 against a rowcount of 5,001 and a screen reader heard "row 2 of 5,000" on page 300. Wrong at `pageSize={10}` as much as at `pageSize={0}`, so it predated #620 and was untouched by it; the visible row-number column disagreed with it by design in server mode. Deliberately not fixed in the #620 commit, because changing it alters announced position on every server-mode grid in existence and that belongs in its own issue rather than riding on a pagination-contract fix. Filed as **#621** with the trap the fix would have to handle (with `rowCount` omitted in server mode `totalRows` falls back to the current page's length, so a global `aria-rowindex` would run ABOVE `aria-rowcount`, and MDN requires index <= count; `aria-rowcount="-1"` is the documented sentinel for an unknown total) - and fixed there. This entry is kept for the trail from the #620 review to #621; **the next entry is the one that describes current behaviour.**

- [x] **[#621] `aria-rowindex` was page-local in server mode, so every page announced rows 2..N+1 against a global `aria-rowcount`** - a screen reader on page 301 of a 5,000-row grid heard "row 2 of 5,000" for every first row. `aria-rowcount` has always been global (in server mode it reads `rowCount`, the server's total) while the per-row index gated on `paginated && !serverMode` and so dropped its page offset in exactly the mode where the attribute carries weight - MDN notes these attributes matter chiefly for PARTIALLY LOADED or virtualised grids, which is to say server mode is the case they exist for and it was the case that was wrong. It mattered more than a bare attribute bug because the `rowNumbers` gutter - the one number that WAS right - is deliberately `aria-hidden` on the documented ground that "screen readers already get each row's position from aria-rowindex": the library hid the correct number and announced a wrong one in its place. Measured before: `serverMode pageSize={10} page={300} rowCount={5000}` rendered `aria-rowcount="5001"` with body indices `2-11` beside a gutter reading `3001-3010`. After: `3002-3011`, and `index === gutter + 1` now holds in all seven mode combinations (there is a test per combination, because that identity is what the `aria-hidden` gutter depends on). Not a #620 regression - equally wrong at `pageSize={10}` - but #620's follow-up corrected the gutter's own offset to `paginated ? pageVal * sizeVal : 0`, which is the expression this now matches, so the two lines agree rather than contradict. **Found while fixing it and fixed with it, the one thing that blocks a naive fix:** making the index global exposed that in server mode WITHOUT `rowCount`, `serverTotal` falls back to the rows handed in (the current page), so page 3 would have reported indices `32-41` against a count of `11`, and the spec requires the index to be <= the count. `aria-rowcount` is now ARIA's `-1` sentinel when `serverMode && rowCount == null && paginated` - `== null`, not falsy, so `rowCount={0}` stays a known total of zero. (The `paginated` term is not in this commit; it was added in the follow-up round below, after the review found that without it `pageSize={0}` threw away a total the grid did know.) Deliberately untouched: the `treeSeqByKey` branch (a separate global walk, client-mode only - pinned by a test on PAGE 1 of a paginated tree, where the walk gives 6,7 and a page index would give 4,5; the first draft used page 0 where they coincide and deleting the branch still passed, which the injection sweep caught), virtualization (`ri` comes from `keyIndex` over `leafRows`, not the window - measured at 16 of 200 rows rendered, first index 5002), and `aria-rowindextext` (it exists to override a numeric index that reads wrongly; the index is now right). Injection sweep 7 of 7 (11 of 11 after the follow-up round). `Datatable.jsx:5433` (the `aria-rowindex` expression), `:5857` (the `aria-rowcount` attribute), `:2862` (`rowTotalUnknown`), `:3023` (`ariaRowTotal`) - fixed 2026-12-18

- [x] **[#621 follow-up] an adversarial review of the #621 commit found four more ways `aria-rowcount` could be wrong, one of them introduced BY that commit** - eight agents across four lenses returned sixteen findings and refuted none; every one was re-measured against `dist/index.mjs` before being acted on. **(1) THE REGRESSION.** `rowTotalUnknown` read `serverMode && rowCount == null`, with no `paginated` term - but with `pageSize={0}` server mode has asked the host for EVERY row (#620's contract), so the rows in hand ARE the total and the index offset is 0; the overflow the sentinel exists to prevent cannot arise, and emitting it discarded a total the grid knew. Measured: `aria-rowcount="-1"` with indices 2..41 where the commit before it reported `41`. The invariant test that would have caught it (`max(index) <= count` -> `41 <= -1`) had no case for it, because **every** "no pagination" fixture in the suite passed a `rowCount`; three now deliberately omit it, and there is a test asserting the sentinel still fires for a PAGED server grid with no `rowCount`, so narrowing the condition cannot disarm it either. **(2) The count did not cover the rows actually rendered.** #252 documents the window: in server mode the previous page's rows stay mounted for a beat after `pageVal` jumps, so `rowCount={45} pageSize={10} page={4}` with ten stale rows measured indices 42-51 against a count of 46. The footer carries a `Math.min(..., totalRows)` clamp for that window but the index cannot take one - clamping repeats an index and ARIA requires each to be strictly greater than the last - so `ariaRowTotal` raises the count to meet the index instead; a no-op outside the transient, and self-correcting when the fetch lands. **(3) An empty grid rendered a row it did not count.** The empty state is a real `role="row"` with `aria-rowindex={2}`, so an empty grid declared `aria-rowcount="1"` - the header alone - beside a row calling itself number 2, the same violation in the one case with no rows at all. Counted rather than stripped, because the row genuinely is one; the condition behind it is hoisted to `emptyRowShown` and shared with the render site rather than duplicated. One existing test had the defect written down as its expectation (`rowCount={0}` -> `"1"`), which is its own lesson. **(4) `rowCount` was concatenated, not added.** It is never coerced on the way in, so a host passing the string `"40"` from a JSON header produced `aria-rowcount="401"`; `Number(totalRows) || 0` fronts it, and a non-numeric `rowCount` can no longer render `NaN`. **Found while fixing these:** `ariaRowTotal` was first written beside `rowTotalUnknown`, 140 lines above `leafRows` - naming it there is a temporal-dead-zone throw on every render, the same trap #620's `paginated` hoist hit, so it lives below `leafRows` now. Injection sweep re-run over all eleven #620+#621 fixes: 11 of 11 caught, control green before and after. `Datatable.jsx:2862` (`rowTotalUnknown`), `:3022` (`emptyRowShown`), `:3023` (`ariaRowTotal`) - fixed 2026-12-18
- [x] **[#622] the grid declared `aria-rowcount` while indexing only SOME of the rows it rendered - decided, and two of the four cases repaired.** #622 asked for a decision, not a patch, and the decision was settled by running **axe-core 4.14.1** over every candidate shape (jsdom, hand-written markup first so nothing about this component could confound it, then `renderToStaticMarkup` over `dist/index.mjs` across 17 configurations). What the measurement showed, in the order it changed the plan:
  **`role="none"` is refuted.** The issue's own suggested starting point was "do the detail panel first - MUI settles it: `role="none"`". It is a **critical** `aria-required-children`: the group row's toggle button and the detail panel's host content re-parent into the `rowgroup`, which may own only rows. Four variants were tried, including stripping the rowgroup (`<tbody role="presentation">`, which only moves the violation up to the grid) - and including a reconstruction of **MUI's div-grid shape, which fails the same way**. So it is not that the precedent does not transfer to a `<table>`; the precedent is itself a violation once the panel holds anything interactive, which consumers' panels routinely do. `aria-hidden` is out for the mirror-image reason (`aria-hidden-focus`).
  **Skeleton rows leave the accessibility tree** (`aria-hidden="true"`, like the virtualization spacers). A placeholder is not a row, the grid already says `aria-busy`, and the shimmer cells hold only `<span>`s - which is exactly what makes hiding them safe and what makes hiding the group row unsafe. A test asserts the cells hold nothing focusable, so the premise cannot rot.
  **The `<tfoot>` aggregation row is indexed and counted.** It renders at most once, always last, in every mode, so the slot after the last leaf is free. The index reads `ariaBodyTotal + 2`, where `ariaBodyTotal` is the hoisted `treeSeqByKey ? treeSeqByKey.size : ariaRowTotal` that `aria-rowcount` also reads - two copies of that ternary is how the footer could land BELOW the row above it: measured, 10 parents of one child each at `pageSize={2} page={4}` with `expandedRowIds={[1,2,3]}` gives leaf indices 13 and 14 while `ariaRowTotal` is 10, so a naive `ariaRowTotal + 2` emits **12**. `footerRowShown` is hoisted for the same reason - the row's existence is read in two places.
  **Group headers and detail panels keep today's shape, deliberately.** With `role="none"` and `aria-hidden` both refuted, the only remaining repair is to count them, and their number varies with the page (grouping is rebuilt per page from `paged`, and in `serverMode` cannot be known at all) and with a disclosure gesture. A screen reader would hear the declared total drift 1001 → 1004 → 1006 as a user pages or expands, and giving them indices would renumber the leaves, which also falsifies the `aria-rowindex === gutter + 1` identity the `aria-hidden` gutter rests on. Per-row placement is a **SHOULD**; the stable, globally-true "row 32 of 1001" on every data row is worth more than a position on a banner, and a test pins that opening a panel does not renumber the rows around it. The APG's "some but not all rows" warning stands un-discharged and is recorded as such in [datatable.md](../datatable.md).
  **Out of scope, as #622 itself said: the column axis.** It has its own forced choice that the row axis does not settle - the row-number gutter's `<th>` holds a focusable column-menu button, so `aria-hidden` and `role="none"` are both unavailable there (measured), which means completing the axis means first deciding whether the gutter is a counted column with no cells, an uncounted column with an unindexed header, or a column whose cells stop being hidden. Filed separately rather than guessed at here.
  Measured after: all 17 configurations monotonic, within the declared count, and axe-clean on the full ruleset (minus `color-contrast`, which needs layout, and `region`, which is an artifact of rendering a fragment). 43 tests in `tests/issue-622.test.jsx` after the follow-up review (plus the #624/#625 files); injection sweeps 18 of 18, then 9 of 9, control green before and after. `Datatable.jsx` `ariaBodyTotal`, `footerRowShown`, `aria-rowcount`, `seqBase`, the skeleton row and the footer row - fixed 2026-12-21. **See the two follow-up entries at the top of this file: the measurement table under-covered the row-tree branch, and the invariant table pinned nothing.**

- **[#621 review, pre-existing - FILED as #622, now DECIDED - see the entry above] group-header rows and `renderRowDetail` rows are `role="row"` with no `aria-rowindex`, and `aria-rowcount` does not count them.** Measured: six rows grouped into three groups render ten `role="row"` elements - the header, three group rows, six leaves - with `aria-rowcount="7"` and indices `[1, NONE(group), 2, 3, NONE(group), 4, 5, NONE(group), 6, 7]`; the leaf indices are contiguous *through* the group rows, as if those rows did not exist. `renderRowDetail` behaves the same way: three rows with two expanded measured `aria-rowcount="4"` and `[1, 2, NONE, 3, NONE, 4]`. An element with `role="row"` inside a grid is a row as far as assistive technology is concerned, so each of these is a row that claims no position in a count that does not include it. Predates #621 and is unaffected by it (#621 changed the offset, not which rows carry the attribute). Not fixed with #621 for the same reason as the pinning entry below: the repair is a design question rather than a line - either the structural rows take positions (which renumbers every leaf in a grouped grid, and makes the gutter and the index disagree again by exactly the number of group rows above) or they are marked presentational, and only one of those can be right. **Listed here because the #621 commit's own "deliberately untouched" list claimed to be complete and named only row pinning and loading skeletons - it missed both of these.** Filed as **#622**, where research widened it twice over: the audit found **eleven** `role="row"` emission sites, and the `<tfoot>` aggregation row (`:6008`) is a sixth unindexed class that appeared in NO prior list, including this one. The four pivot-table sites (`:5639`/`:5654`/`:5667`/`:5681`) are **not** in violation - that table (`:5635`) declares no `aria-rowcount` - and #622 says so explicitly so the next audit does not re-file them. The issue also establishes what the previous entries got the modality of wrong: per-row `aria-rowindex` is a SHOULD in ARIA 1.2/1.3 ("Authors SHOULD place `aria-rowindex` on each row") and the strictly-increasing MUST is NOT violated, because it predicates only on rows that HAVE a value; what is probably violated is `aria-rowcount`'s own MUST ("an integer equal to the number of rows in the full table"), since the worst measured case declares 7 and renders 18. Two repairs are closed off before the discussion starts: `aria-expanded`/`aria-level`/`aria-posinset`/`aria-setsize` on the group `<tr>` is forbidden while the grid is `role="grid"` (ARIA's `row` role: authors "MUST NOT apply" them unless the row descends from a `treegrid`) - the library is compliant only because its `aria-expanded` sits on the toggle button at `:5218`, not the row - and `role="presentation"` on a `<tr>` inside a `role="grid"` table is not an allowed role, besides hitting the presentational-conflict rule via the focusable toggle inside. Twico is the **outlier**: MUI X, AG Grid and adazzle/react-data-grid all index AND count group rows (renumbering the leaves as a direct consequence), React Spectrum deletes `aria-rowindex` from every row in treegrid mode and uses `aria-level`/`posinset`/`setsize`, and MUI marks its detail panel `role="none"` - nobody else ships `role="row"` with neither an index nor a place in the count. - recorded 2026-12-18, filed as #622
- **[#621 review, pre-existing] `aria-rowindex` is not monotonic in DOM order when rows are pinned.** `rowPinning` renders a pinned row at the TOP of the body while `renderLeaf` keeps its natural `keyIndex` position, so pinning the 5th row of eight gives a DOM order of `[6, 2, 3, 4, 5, 7, 8, 9]` - measured, after an adversarial review pointed out that the sequence first written here was arithmetically impossible (and the correction offered for it was off by one in the other direction; the pinned row keeps `keyIndex.get(key) + 2`, which for the 5th row is 6, not 7). MDN requires each row's index to be "greater than the `aria-rowindex` of the previous row". Predates #621 and is unaffected by it (the offset changed, the ordering did not). Not fixed with #621 because the honest repair is a question, not a line: either pinned rows get a position that reflects where they are displayed, or they keep the one that reflects where they belong, and only one of those can be true at a time.

- [x] **[#621 review, pre-existing - fixed under #622] skeleton rows carry `role="row"` with no `aria-rowindex`.** During `loading` the grid rendered up to 8 placeholder `<tr role="row">` with no index, while `aria-rowcount` is present - and the APG says that when `aria-rowcount` is used, "a value for `aria-rowindex` property is specified on each of its descendant rows". Recorded rather than fixed at the time, on the ground that it was harmless in practice (the grid is `aria-busy` while loading, so AT should not be walking the rows). Settled under #622: the rows are `aria-hidden="true"` now, which is the honest statement - a placeholder is not a row with a missing position, it is not a row. - fixed 2026-12-21

- [x] **[#622 audit, pre-existing] the rows-per-page `Select` had no accessible name, on EVERY paginated grid.** Found by the axe pass that settled #622, and nobody's issue: a **critical** `button-name`. The pager's caption is a plain `<span className="twc-dt__rpp-label">`, not a `<label>`, so it named nothing; `Select`'s trigger is a `<button role="combobox">`, and `combobox` is not a name-from-content role, so the "10" inside it was not a name either; and Select's own placeholder fallback (#459) could not help, because the pager passes no `placeholder` and the fallback resolves to `undefined`. Measured on 7 of the 17 #622 configurations - every one of them paginated - and reproduced on a bare `<Select>` with neither `label` nor `placeholder`, so the gap is Select's contract and the pager was one instance of it. Fixed with `aria-labelledby` pointing at the caption, which is given a `gridId`-derived id: the visible text IS the accessible name (WCAG 2.5.3 Label in Name) and the string lives in one place. A test asserts two grids on one page do not share the id. `Datatable.jsx:6108` - fixed 2026-12-21

- [x] **[#622 audit, pre-existing] the expand-chevron column header was an empty `<th>`.** A minor `empty-table-header` on every grid with `renderRowDetail` or a row tree: the header carried `aria-label="Expand"` and no content, and that rule asks for text, not for a name. The select-all header beside it was never flagged because its checkbox is content. The name moved into a visually-hidden `<span className="twc-dt__sr">Expand</span>` and the `aria-label` came off - `columnheader` takes its name from content, so the accessible name is unchanged. `Datatable.jsx:5879` - fixed 2026-12-21

## Verified OK

- **Toolbar:** Collapse to icon-only when compact (data-compact="true"), search flex-shrinks intelligently.
- **Sticky header (z-index: 3):** Stays above scroll area; inset box-shadow separator visible.
- **Sticky footer (aggregation):** Bottom-sticky, z-index: 3; tfoot visible during scroll.
- **Column menu (⋮):** Hidden by default, visible on hover. sort/filter dots show filter state.
- **Sort indicator:** Rotate 180deg on desc; opacity transitions show/hide on header hover.
- **CSV export:** Split-button (export main + dropdown for format). Tooltip via data-tip attribute.
- **Pagination:** Footer pagination respects pageSize selector (5/10/25/50 default). Go-to jumper hidden when <= 5 pages.
- **Checkbox selection:** Column 1 if checkboxSelection=true. Entire-column header checkbox selects all visible rows.
- **Row numbers:** Starts at 1 per page, sticky-left after checkbox column. Updates on sort/filter.
- **Density modes (compact/standard/comfortable):** Row height adjusted (36/44/56px); toolbar compacts when space narrow.
- **Edit mode:** Double-click cell to inline-edit. Respects per-column editType (text/number/select).
- **Server mode:** Doesn't sort/filter internally; fires onServerChange with query state.
- **Virtualization:** Enabled when virtualized=true + no grouping (pagination no longer blocks it - #589 windows within the page). Rows measured & cached by key; an expanded detail panel is summed into its row's band.
- **Keyboard a11y:** Grid role, column menu accessible via keyboard, edit mode Enter/Escape, selection via Shift+Click or Ctrl+Click.


- **#523 (2026-11-16):** #513 made `addFilter` resolve its seed to a filterable column, so a *newly
  created* condition row could not name a `filterable: false` column — but nothing validated a
  filter that **already existed**. A clause restored from `initialState` or a `stateKey` snapshot
  (or surviving a runtime flip of `filterable` after a permissions fetch) still filtered the grid
  while its column `Select`, whose options are `filterableCols`, rendered only its placeholder — the
  same invisible-filter state #513 was filed about, reached from the other side. The runtime-flip
  case was worse: once no column was filterable, `filtersShown` (`:3297`) went false, so the Filters
  button and its badge disappeared while the clause kept applying, leaving no UI to reach "Clear
  all". Gated the **apply** in all four paths rather than only guarding creation — `applyState`'s
  restore, the client engine, the `serverMode` emit, and the exported `runDatatableQuery` — so such
  a clause can never narrow rows. Every predicate is `filterable !== false`, **not** a truthy test:
  `runDatatableQuery` reads the caller's *raw* `options.columns` and never runs the `defaultColumn`
  merge that supplies `filterable`, so a truthy test there would discard every filter an ordinary
  consumer passes. A proposed fix did exactly that, and two independent reviewers caught it.


---

## #540 / #541 / #542 — selection the host can trust, and the last resize that did not persist

All three reported against 1.51.2 with a repro and, for #542, with the four places the gap shows.

### #540 — `isRowSelectable`: `checkboxSelection` was all-or-nothing

`checkboxSelection` is one boolean for the whole grid, so a grid whose rows are **not uniformly
actionable** had no way to say so. The reported shape is a grid listing live rows beside tombstones
for records already withdrawn: the tombstone renders struck through, badged `Removed`, and its
`actionsColumn` actions are correctly withheld — and its **checkbox was identical to every other
row's**. Tick it, press the batch Delete, confirm, and the request goes out against a row the grid
has already drawn as gone. Two delete paths over the same row, disagreeing, and only one of them was
told.

The repair the host was left with had to live in each batch action:

```tsx
const submittable = (keys, rows) => {
  const blocked = new Set(rows.filter((r) => !deletable(r)).map((r) => String(r.id)));
  return keys.map(String).filter((k) => !blocked.has(k));
};
```

Three things wrong with that as the answer, all of them structural rather than stylistic:

1. **Per action, not per grid.** Every batch action repeats it, and one added later silently does
   not.
2. **It joins rows to keys on `r.id`** — an assumption about the key the host happens to use, not
   something it is told. The grid knows the real key; the batch action is handed two parallel
   collections and left to match them.
3. **It cannot reach the checkbox.** The row still invited a selection that could do nothing,
   select-all still took it, and the toolbar count still included it — so "3 selected" could mean
   one deletable row. The best available was to grey out the button *afterwards* and explain.

So the predicate is evaluated where the checkbox is rendered, and the rule lives in four places:

| | |
| --- | --- |
| the checkbox | `aria-disabled`, no handlers, `cursor: not-allowed`, 45% opacity |
| select-all | iterates `selectableRows`, so the count is already true — and reads **checked**, not `mixed`, once every selectable row is ticked |
| `toggleRow` | the invariant's home (see below) |
| the reported selection | a **pruned view**, so a row that becomes unselectable *while ticked* leaves it |

The box is **rendered, not removed**. An absent box in one cell of a checkbox column reads as a
rendering fault, and a user cannot tell "not selectable" from "failed to draw". `aria-disabled`
rather than natively disabled because it is a `span`: it stays in the tab order, so a
`rowSelectionDisabledReason` tooltip is keyboard-reachable — the contract #479 settled for a batch
button, for the same reason ("a disabled control with no reason is a control that looks broken").

**What the validation showed.** Disabling the `toggleRow` guard failed **nothing**: its only two
callers are the checkbox's own handlers, which are already gated, so the line is unreachable today.
It is kept, and the comment now says that — it is where a third caller (a keyboard shortcut, Space
on a navigated cell) finds the rule instead of reintroducing the hole. Disabling the **pruned view**
failed 2 tests, which is the part that is load-bearing now, and it covers what no gesture guard can:
the row was legitimately selectable when it was ticked, and `rows` came back afterwards saying it is
not.

In `serverMode` an off-page key is absent from `rows`, so it cannot be judged — those are left alone
rather than silently discarded.

### #541 — a controlled selection

#478 put the selection in the grid, which is the right place for it, and left the host no way to
**correct** it. Every write was a user gesture, and `clearSelection` was reachable only as the third
argument to a batch action's `onClick` — after the user had already pressed the button whose count
was wrong.

So an ordinary host-driven `rows` refresh (the `reloadKey` pattern, used precisely because something
elsewhere on the page can delete a row being shown) left ticked keys with no row to untick them
from: the toolbar said "3 selected" with two rows on screen, a `disabled` predicate testing
`keys.length` against a cap counted three, and `onClick` was handed three. `onRowSelectionChange`
does not close it — it is an **output**, and it is guarded on a keys-only signature, so it does not
even re-fire when `rows` is replaced.

`selectedKeys` + `onSelectionChange`, the same uncontrolled/controlled split `page`/`onPageChange`
already has. `onRowSelectionChange` keeps firing as the observation hook it has always been.

**What the validation showed.** Breaking `commitSelection` so it always writes internal state failed
**nothing** — when controlled, the read path ignores internal state, so the write is invisible. The
`if (!selControlled)` is state hygiene, not behaviour. Breaking the **read** path failed 8 tests
across both components, and dropping the `onSelectionChange` report failed 5. Those two are the
feature.

The memo is keyed on `JSON.stringify(selectedKeys)` rather than on the array, because a host writing
`selectedKeys={[...]}` hands over a new identity every render and `selected` feeds `selectedRows`,
`batchSelection` and the aggregation footer — all O(rows) memos.

**One regression the rewrite introduced, caught in the real browser.** Making the selection
controllable meant replacing `setSelected((s) => …)` with a value computed from `selected` — and
controlled mode cannot use a functional updater at all, because the previous value is a prop that has
not re-rendered yet. Two toggles landing in **one React batch** therefore both read the same set, and
the second dropped the first. Measured on the docs site by clicking two checkboxes inside one
`evaluate`: the host received `[2]` where it should have had `[1, 2]`.

Neither jsdom test nor the earlier break-it validation caught it — the jsdom tests clicked one box at
a time, and the browser probe was written to *demonstrate* the feature, which is why it was the thing
that drove two clicks at once. `commitSelection` now takes an **updater** and keeps the last set it
committed this tick in a ref, cleared by an effect once a render lands; two tests pin it, one
controlled and one not. This was never reachable by a human clicking (clicks are separate React
batches) but it was reachable by any programmatic burst, and the old code did not have the hole.

### #542 — row height in `DatatableState`

`rowResize` (1.51.2) did the hard part. The height it produced was internal runtime state only: no
`rowHeights` in `DatatableState`, no `onRowResize` to observe one, and the map was read as
`rowHeights[key] || tr?.offsetHeight || 44` and never left the component. So the two halves of one
gesture behaved differently — resize a **column** and the width is in the next `onStateChange`
payload and comes back through `initialState`/`stateKey`; resize a **row** and the height is gone on
the next reload, route change or remount. It was the only user-performed resize in the grid that was
not durable: `columnWidths`, `filterPanelSize`, `filterFieldWidths`, `popoverSizes` and
`batchNameWidth` all round-trip (#292/#304/#341), and `density` is persisted as the table-wide
row-height control.

**The design question, which the issue deliberately left open.** Column widths are safe to persist
because `field` is a bounded, stable set — a table has a dozen columns and the same dozen tomorrow.
Row keys are neither: on a server-paged table a key is a record id, so a per-row map grows an entry
for every row anyone has ever dragged, with no bound, and for a host persisting `onStateChange` to a
user profile rather than to `localStorage` that blob is written to a server on every change.

Of the three options the issue set out — cap it, gate it, or keep one height — this takes the third
as the default with the second layered on, which is what the reporter asked for:

| `rowResize` | the drag moves | persisted as |
| --- | --- | --- |
| `false` / absent | — | — |
| `true` (default) | **every** row | `DatatableState.rowHeight`, always |
| `"row"` | the dragged row | `DatatableState.rowHeights`, only with `persistRowHeights` |

One number is bounded, stable, survives paging, and applies to rows the user has never scrolled to —
and it answers what neither a capped nor an opt-in per-row map can: a row dragged taller on page 1
says nothing about page 2, so per-row heights reset every time you move, which is the same complaint
as losing them on reload, one page at a time. "Make the rows taller so I can read the wrapped cells"
is what the drag usually means. It is `density` with a continuous scale instead of three presets.

**Note the behaviour change.** `rowResize={true}` was per-row in 1.51.x, where it landed three days
earlier. `rowResize="row"` is that behaviour, unchanged, and still unpersisted unless asked for.

Two details worth recording:

- **The internal state is `dragRowH`, not `rowHeight`**, because `rowHeight` is already a **prop** —
  the virtualizer's estimate for rows it has not measured. The persisted key is still
  `DatatableState.rowHeight`, because the prop/state relationship is exactly the one `density`
  already has: one is what the host asks for, the other is what the user did. The prop keeps meaning
  only "estimate", so passing it still forces no height on anything.
- **A dragged height now feeds `estRowH`.** Otherwise windowing keeps estimating from the density
  preset after the user has set a real height, i.e. measuring against a number that is simply wrong.

`onRowResize` fires once per completed **drag**, not once per `pointermove` — a drag fires dozens,
and a host writing each one to a server would be writing the whole gesture. `onStateChange` is
coalesced by its own effect; this one is imperative, so it coalesces itself.

A restored height is clamped to `[32, 2000]`, the same floor the drag enforces, so a hand-authored
`initialState` or a corrupted snapshot cannot make one row taller than the grid.

### Validated by breaking each piece

| broken | tests that fail |
| --- | --- |
| #540's pruned view | 2 |
| #540's `toggleRow` guard | **0** — unreachable today; kept and documented as such |
| #541's read path (both components) | 8 |
| #541's `onSelectionChange` report | 5 |
| #541's retained-row refresh | 1 |
| #542's shared-height render branch | 2 |
| #542's restore clamp | 1 |
| #542's serialize entry | 1 |
| `commitSelection`'s pending-set base | 2 |

The retained-row refresh needed the **test** fixed first: the original passed with the refresh
disabled, because `selectedRows` resolves a key from the current page before consulting the retained
map, so the row has to be off-page when the batch action reads it. Select on page 1, let the host
re-read `rows`, then page away.

Tests: [`tests/issues-540-541-542.test.jsx`](../../tests/issues-540-541-542.test.jsx) — 35.

### The real-browser pass, and what it found that jsdom could not

Beyond the 38 jsdom tests, the three features are driven against the **built docs site** —
34 assertions over four scoped variations, the established bar here ("render-check proves zero page
errors; this proves the things actually do what the issue asked for"):

| | |
| --- | --- |
| #540 | 6 of 11 boxes `aria-disabled`, each carrying its reason tooltip, each `cursor: not-allowed` at 45% opacity; a click on one selects nothing; select-all takes 4 of 10 rows and reads **checked**, not mixed |
| #541 Datatable | the host receives `[1, 2]`, the toolbar agrees, Remove takes the rows **and** the keys (8 → 6), no stale count |
| #542 | the grip says "Drag to resize every row"; a 40px drag takes the dragged row 56 → 96px and **every** row to 96px |
| #541 CardGrid | both keys reach the host, the summary prices the selection, Remove drops two from the set (12 → 10) and prunes the keys |

Three of those failed first, and only one was the implementation:

1. **The batching bug above** — real, and the only thing that found it.
2. **The variations mount lazily.** A straight query found 2 grids on a page with 25 variations, so
   `scopeTo` has to scroll the heading into view and wait. Worse, it then has to scroll the **grid**
   into view too: the first drag was dispatched at `y: 3258` with the grip off-screen, so the pointer
   events landed on whatever happened to be at that viewport position and the row never moved. The
   probe now asserts the grip is on screen *and* is `elementFromPoint` at its own centre before
   dragging — otherwise a silent miss reads as "the feature does not work".
3. **`textContent` concatenates with no separator.** CardGrid's footer "1–8 of 12" runs straight into
   the per-page selector's "12", so the total read as `1212`. Read the element, not the subtree.

---

## The filter condition tree (#598, #599, #600, #601) + filter types (#602, #603) + sort (#604)

Tests: [`tests/issues-598-601.test.jsx`](../../tests/issues-598-601.test.jsx) — 40;
[`tests/issues-602-603-604.test.jsx`](../../tests/issues-602-603-604.test.jsx) — 24;
`tests/datatable-filter-logic.test.jsx` rewritten where #599/#600 changed the panel contract.

### Injection-tested, and it earned its keep

Every fix was reverted one at a time and the suite re-run: **16 of 16 injections caught**. Two of
those sixteen were only caught after the check itself was fixed, and both are worth recording.

**A test that passes under the broken code is not coverage.** The first null-hazard test —
"`except name contains alpha` keeps rows with no name" — passes under a **plain `!`** too, because
`testFilter` reads a missing cell as `""` and answers false. The rule only bites where the un-negated
predicate *matches* an empty cell, which on the string path it never does. The discriminating case is
**numeric**: `Number("")` and `Number(null)` are `0`, so a blank cell matches `< 5`, and a plain `!`
drops every row whose quantity has not been entered from "except quantity under 5".

Chasing that down also found the rule was **wrong** in one direction: an `isAnyOf` list that
explicitly names the empty value is a request to *exclude* blanks, and "a missing cell always
survives negation" kept them. That is now an exception, with its own test. Neither the rule's error
nor its untested half was visible from reading the diff.

**The move-index no-op.** `dtMoveNode` decremented the destination index for a downward move — the
obvious-looking correction after a removal — which makes "move down one" land the node back where it
started. A jsdom test caught it, but only because the test moved *down*; the first draft only moved
up.

### jsdom limits, and the real-browser pass

Native HTML drag-and-drop does not work in jsdom (`dataTransfer` is not implemented), so the drag
path is covered **only** in the browser harness. The keyboard path (<kbd>↑</kbd>/<kbd>↓</kbd> on the
handle) is the one jsdom drives, and it shares `moveNode` with the drag, so the semantics — positional
connectives, the landing announcement — are tested there. What jsdom cannot see is whether the handle
is draggable at all.

`.work/probe598/` (gitignored) serves a four-column grid, seeded through `?seed=`, against `dist/`:
**18 of 19 assertions passed, zero page errors.** The one failure was the harness not copying
`styles/fonts/`, confirmed by logging the failed request URLs rather than trusting the console-error
count — a 404 for a webfont reads identically to a real error in a `console` listener.

| | |
| --- | --- |
| #598 | the summary reads `(Name contains "alpha") or (Name contains "bravo" and Type equals "gold")` for the flat seed and `(... or ...) and ...` for the grouped one; the grouped result is 2 rows where the flat one is 3 |
| #599 | `+` on a lone clause produces a bracket (not an appended row), the group is `or`, the **empty** alternative does not widen to every row, and filling it gives the union |
| #600 | the top-level connective offers `And · Or · Except · Or not` |
| #601 | <kbd>↑</kbd> on the third handle moves the clause and leaves `[null, "or", "and"]` exactly where it was |
| #602 | the date column seeds on `after`, narrows to 3 rows, and its value control is `twc-dp__input` — a real DatePicker, not a text box |

### Still uncovered

- **Cross-level drag** (a row out of one bracket into another) works by construction — every row has
  a tree path and a drop resolves against it — but is asserted nowhere. Needs a browser drag.
- **No "wrap these two rows in a bracket" gesture.** The routes to a group are **Add group** and the
  per-row `+`. Converting an existing flat condition means using those plus duplicate and reorder.
- **`isAnyOf` with a blank option** is only reachable from host code, not the panel, since
  `optionsForField` derives from row values.
