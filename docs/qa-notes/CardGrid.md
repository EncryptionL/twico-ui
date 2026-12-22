# QA notes — CardGrid

- **Group:** data-display
- **Status:** clean (new)
- **Added:** 2026-07-10 (#204)

## Why it exists

[#204] `Datatable` has a first-class `serverMode` (page/sort/filter/search → query → `{ rows, total }`),
but there was **no equivalent for card layouts** — a catalogue that wants cards instead of rows had to
hand-roll the fetch/paginate/sort/loading/empty loop. `CardGrid` is that missing primitive:
`Datatable serverMode` state management + `Grid minChildWidth` + `Pagination`, minus columns.

## Design decisions

- **Same query contract as Datatable** — the object emitted to `onServerChange` is
  `{ page, pageSize, sort, filters, quickFilter }`, identical to Datatable's (minus `visibleColumns`).
  So a page can toggle table ⇄ card views on **one** query model.
- **Client mode reuses `runDatatableQuery`** (imported from `Datatable.jsx`) — the exact same
  quick-search / filter / sort / paging semantics, so client and server results match. `sortOptions`
  with `type: "number"` feed a minimal `columns` array so numeric sort compares numerically.
- **Composes existing primitives** — `Grid` (`minChildWidth`/`maxChildWidth`/`columns`/`gap`/
  `justifyContent`), `Pagination` (1-based page ↔ 0-based internal), `Select` (per-page + sort field),
  `Input` (quick search). No new layout or data logic invented.
  - **#637**: `maxChildWidth` and `justifyContent` are pass-throughs added because CardGrid is where that
    issue actually bites — it *always* supplies a `minChildWidth` (the `"18rem"` default), so a CardGrid
    holding fewer cards than the row has room for always reserved the rest of it. `justifyContent` comes
    with the max rather than after it, because a bounded track with nowhere to put the freed space leaves
    the card hard left. See [responsive-grids.md](../responsive-grids.md).
  - **Precedence, corrected at #637**: `Grid` ranks `minChildWidth` *above* `columns`, and CardGrid always
    supplies one — so `columns` alone is **inert** here (measured: `columns={3}` still lays out as
    `repeat(auto-fill, minmax(min(18rem, 100%), 1fr))`). Pass `minChildWidth={null}` alongside it for a
    fixed count. `CardGrid.d.ts` claimed the opposite — *"overrides `minChildWidth` when set"* — for the
    whole life of the prop.
- **`filters` is a pass-through** — CardGrid has no columns to build filters from, so filter clauses
  come from outside (e.g. a [FilterBar](../qa-notes) — #203) and are applied client-side / forwarded
  server-side. Changing `filters` resets to page 0 (a first-render guard skips the initial reset).
- **Server debounce (250 ms)** mirrors Datatable; the effect depends on a `JSON.stringify(query)` key so
  referential churn in `filters`/`sort` doesn't spuriously re-fire.
- **States** — a dim + centered CSS spinner overlay while `loading`; a customizable `emptyState`.
  Cards render as `role="listitem"` inside a `role="list"` Grid.

- [x] **[#461] an out-of-range page was never clamped** - CardGrid reset to page 0 on quick-filter/sort/page-size/filters changes but not when `rows` itself shrank, so a refetch or a deletion stranded the page index: the slice came back empty and the empty state covered rows that DO match, with a footer reading `97-10 of 10`. It now clamps to the last real page, renders from the clamped page (re-slicing the query's `filtered` set, so a controlled host that ignores `onPageChange` still gets rows), and the footer range can no longer invert. `CardGrid.jsx:111-125` - fixed 2026-10-07

- [x] **[#461 review] the clamp fired when the page was not KNOWABLY out of range** - in `serverMode` without `rowCount`, `total` falls back to `rows.length` (the size of the page the host happened to send), so totalPages is 1 and every page looks stranded: a restored page was reset to 0 before the data arrived, and the host stayed pinned there. The clamp now requires a knowable total and skips while `loading`. `CardGrid.jsx:121` - fixed 2026-10-07
- [x] **[#461 review] the clamp overwrote the reset-to-page-0 that a `filters` change performs** - both are effects in the same commit, running in declaration order, and `pageVal` is still the pre-reset value when the clamp runs, so changing a filter landed the reader on the LAST page instead of the first. The clamp now skips the render on which `filtersKey` changed. (The sort / quick-filter / page-size resets call `commitPage(0)` inline from their handlers, so they are already settled and need no guard.) `CardGrid.jsx:128` - fixed 2026-10-07

- [x] **[#478] no row selection or batch actions, so selection had to be hand-rolled** - CardGrid had every other Datatable affordance in server mode (rows, rowCount, onServerChange, filters, quickFilter, sort, paging), which is what made the gap conspicuous: a card grid is what you reach for when the rows are visual, where "pick several and do one thing to them" is most of the point. Consumers were re-implementing a Checkbox overlay per card, a `Map<id,row>` to survive paging, page-scoped select-all arithmetic, a selection toolbar, and a selected affordance. Now `checkboxSelection`, `batchActions` and `onRowSelectionChange` - the same prop names and behaviour as Datatable, deliberately not a new vocabulary. Three details that came out of the issue: the checkbox is the GRID's (renderCard owns the card body, so a consumer control would compete with the card's click target and have to be positioned against a thumbnail only they can size) with `selectionPlacement` and a `renderCard(row, i, { selected, toggle })` escape hatch; a selected card gets a box-shadow RING, not a tint, because most of a card is an image (and a ring causes no reflow); and `retainSelectedRows` keeps off-page row objects, opt-in and bounded, which is the `Map` workaround removed for everyone. Select-all stays page-scoped - it must never silently pick rows the user cannot see, and in serverMode it could not. `CardGrid.jsx:156` - added 2026-10-16

- [x] **[#492] `selectionSummary` slot in the selection toolbar** - parity with Datatable, same contract: a node or `(keys, rows) => ReactNode`, rendered beside the "N selected" count and before the batch actions, so a size/cost/duration total sits with the count it qualifies instead of being lifted into the main `toolbar` row behind a host-side guard. `CardGrid.jsx` - added 2026-10-21

## #613 - the pageSize sentinel, and a footer that was always on

- **`pageSize={0}` did not disable pagination.** The prop doc had always promised "0 disables
  pagination", but both arms resolving the effective size coerced 0 back to 12, and `paginated` was
  derived from that coerced value - so it could never be `false` from outside. Measured: 13 rows at
  `pageSize={0}` rendered **12 cards**, while the host's own code still counted and submitted all 13. A
  row with no card cannot be edited, removed or deselected, and nothing said a page boundary existed.
  Fixed by reading the PROP (`const paginated = pageSize > 0`), exactly as Datatable already did. The
  12-coercion STAYS - `sizeVal` is the divisor in `Math.ceil(total / sizeVal)` and the from/to
  arithmetic, and Datatable keeps its own 10-coercion for the same reason. - fixed 2026-12-18

- **Side effect the issue did not name:** with pagination off `lastPage` is 0, so #461's clamp effect
  considered any `page={n>0}` out of range and fired an unasked-for `onPageChange(0)` on mount, rewriting
  a URL-persisted page. Guarded with `paginated &&` in the same change. - fixed 2026-12-18

- **Copy:** with `!paginated`, "Select all on this page" / "This page" is wrong - the page is everything.
  Now "Select all" / "All". - fixed 2026-12-18

- **`showFooter?: boolean | "auto"`** (default `true`). The old gate was `paginated && totalPages > 0`;
  `totalPages > 0` is **kept**. A first pass removed it as a tautology, reasoning that `Math.max(1, ...)`
  cannot return ≤ 0 - but `Math.max(1, NaN)` is `NaN`, so it is the component's only NaN guard, and a
  serverMode host doing `rowCount={parseInt(header, 10)}` reaches it whenever the header is missing.
  Without it the DEFAULT path drew `NaN-NaN of NaN` with Prev and Next both enabled. Caught by an
  adversarial review of the shipped commit; restored, with a regression test. The issue asked
  for a default `totalPages > 1` gate; **declined**, because it is a silent and *unrecoverable* removal
  (no prop brings the count back), because "1-3 of 3" is the only confirmation that a `searchable` query
  matched anything, because `tests/cardgrid-page-clamp.test.jsx` asserts "No results" on an empty grid,
  and because Ant Design ships this exact feature as opt-in (`hideOnSinglePage`, default `false`).
  `|| !pageKnowable` in the `"auto"` arm is load-bearing: without it the footer would vanish in
  serverMode-without-rowCount (where `total` degenerates to the host's own page length, so `totalPages`
  is permanently 1) and mid-`loading`. So is the final `(showPageSize && total > minRpp)` clause: the
  per-page `<Select>` is rendered **only** inside this footer, so `"auto"` without it let a user pick a
  page size covering every row and thereby unmount the control they had just used - the same
  "unrecoverable" objection raised against the default gate, reappearing inside the opt-in. Also caught
  by that review. See [cardgrid-pagination.md](../cardgrid-pagination.md).
  - added 2026-12-18, hardened the same day

- **Two caveats now in the prop doc:** CardGrid has no virtualization, so a host who passed 0 on 5,000
  rows was accidentally protected by the coerced 12 and now mounts 5,000 cards; and in `serverMode` the
  emitted `CardGridQuery.pageSize` is now 0, which a backend doing `LIMIT :pageSize` must read as
  "no limit" rather than "fetch nothing". - 2026-12-18

## Verified OK

- Client mode: one card per row capped to `pageSize`; pagination; quick search; controlled + built-in sort.
- Server mode: debounced `onServerChange` on mount + on page/sort/search change; renders provided rows;
  `rowCount` drives the page count; loading overlay + `aria-busy`.
- Controlled/uncontrolled `page`/`pageSize`/`quickFilter`/`sort`; per-page selector; empty state.
- SSR-safe (`useScopedStyles`, no module-scope DOM); className-free consumer API.
- **[#226]** the built-in sort control no longer clips long option labels: `.twc-cardgrid__sort` is
  `flex: none` (doesn't shrink in the toolbar) and the sort `Select` gets an intrinsic `min-width`
  estimated from the longest label (`~7.2px/char + 46` chrome, clamped 120–300px); the new
  `sortMinWidth` prop overrides it. Applied as `style` on the Select (forwarded to the trigger button,
  which is `width: 100%`). — added 2026-07-13
- Tests: [`tests/cardgrid.test.jsx`](../../tests/cardgrid.test.jsx),
  [`tests/column-sizing-menu.test.jsx`](../../tests/column-sizing-menu.test.jsx).

## #541 — a controlled selection, and retention that stays honest

Reported against 1.51.2. `CardGrid` has owned the selection since #478, which is the right place for
it — and the host had no way to **clear or correct** it except from inside a batch action's
`onClick`. That turns an ordinary host-driven refresh into a selection the user can neither see nor
untick.

The shape is a server-paginated grid whose rows are re-read when the host bumps a counter — the
standard `reloadKey` pattern, used precisely because something elsewhere on the page can delete one
of the rows being shown:

1. The user ticks cards A, B, C.
2. Elsewhere on the page they delete B.
3. The host bumps its counter; `rows` comes back without B and B's card disappears.
4. `selected` still holds B's key. Nothing reconciles it against `rows` — the only writes were
   `clearSelection`, `toggleKey` and `togglePage`, all user gestures.
5. `retainedRef` still holds B's **stale row object**, written at toggle time and never refreshed.

So the toolbar said "3 selected", the size summary priced three files, a `disabled` predicate
testing `keys.length` against a cap counted three, and `onClick` was handed three — with two cards on
screen and no gesture that could remove the third, because its checkbox was gone. The server then
refused the whole batch (all-or-nothing by design) and the only recovery was a page reload.

Why nothing already there covered it:

- `onRowSelectionChange` is an **output**, and it is guarded on a keys-only signature
  (`selKeys.join(",")`), so it does not even re-fire when `rows` is replaced.
- `clearSelection` exists only as the third argument to a batch action's `onClick` — reachable after
  the user has pressed the button whose count is wrong.
- `retainSelectedRows` is documented as "those keys simply resolve to nothing in `rows`, so re-fetch
  by key", which is the right contract — but with retention on a removed row does *not* resolve to
  nothing; it resolves to a stale object the host cannot distinguish from a live one.
- `key={counter}` remounts the grid, which clears the page and every other piece of internal state,
  flashes, and fights `page` being controlled.

**`selectedKeys` + `onSelectionChange`**, the same uncontrolled/controlled split `page`/`onPageChange`
already has. Mirroring the selection into host state is *not* the workaround — it defeats the point
of #478 and #492, and observing keys through `onRowSelectionChange` does not let you change them.

A third, smaller ask in the report — exposing `clearSelection` through a ref — is not added: with
`selectedKeys` the host can reset to `[]` directly, and a third mechanism over the same state is a
third thing to keep consistent.

**Retention is also no longer written once and never refreshed.** A retained row is re-read whenever
its key reappears on a rendered page, and a retained key a controlled host drops is released. That
is the part of "reconcile retention against `rows`" with no guesswork in it: it needs no `rowCount`
arithmetic and cannot discard a row the host still has. Dropping a key whose row has genuinely gone
is the host's call, which is what `selectedKeys` is for.

The memo is keyed on `JSON.stringify(selectedKeys)`, not on the array, because a host writing
`selectedKeys={[...]}` hands over a new identity every render and `selected` feeds `selKeys` →
`selectedRows`, which rebuilds a `Map` over the page.

**What the validation showed.** Breaking the read path failed 8 tests across `CardGrid` and
`Datatable`; dropping the `onSelectionChange` report failed 5. The retained-row refresh needed the
**test** fixed before it measured anything — the first version passed with the refresh disabled,
because `selectedRows` resolves a key from the current page before consulting the retained map, so
the row has to be off-page when the batch action reads it.

`commitSelection` takes an **updater**, not a value. Controlled mode cannot use a functional state
updater — the previous value is a prop that has not re-rendered yet — so two toggles in one React
batch both read the same set and the second dropped the first. The last set committed this tick is
held in a ref and used as the base. See the `Datatable` note for the measurement; it was found in
the browser, not by any jsdom test.

`isRowSelectable` (#540) was scoped to `Datatable`, where it was filed; **#582 brought it and
`rowSelectionDisabledReason` here**, same signatures, same semantics.

One difference from `Datatable` worth recording, because it changes what is testable. On `Datatable` the
write-path guard in `toggleRow` is documented as unreachable — both callers are the checkbox's own gated
handlers, so no test can isolate it. On `CardGrid` it **is** reachable: with `selectionPlacement="none"` a
host draws its own control and calls `toggle` from `renderCard`'s third argument, which goes straight to
`toggleKey`. Clicking the rendered checkbox cannot prove the write is guarded, because that control
refuses its own click first; the host-toggle route is the one that proves it. Found by reverting the guard
and watching the obvious test keep passing.

Select-all counts against the **selectable** page keys, not every page key. Measuring against all of them
would leave the box permanently indeterminate on a page holding one refused row — it could never reach
"all" — which is #540's "select-all still took it" complaint wearing a different hat.

The reason's `Tooltip` wraps the **Checkbox**, not the span around it. Tooltip associates its text by
cloning its child with `aria-describedby`, so wrapping the span (the first attempt) put the
association on a non-focusable element and the focused `<input>` never carried it — a screen-reader
user heard "Select item, checkbox, disabled" and no reason, which is the half of #582 that matters
most. `Checkbox` merges a passed `aria-describedby` onto its own input, so wrapping the control
reaches the element that actually takes focus; `Datatable` wraps its focusable `role="checkbox"` span
directly, which is the parity the issue asked for. Note the association exists only while the tooltip
is **shown** (Tooltip sets it on `show`), and `open` is debounced by 120ms — so a test must use a real
`.focus()` (React listens on the bubbling `focusin`; `fireEvent.focus` dispatches the non-bubbling
`focus`) and then wait out the delay.

Tests: [`tests/issues-540-541-542.test.jsx`](../../tests/issues-540-541-542.test.jsx),
[`tests/issues-570-583.test.jsx`](../../tests/issues-570-583.test.jsx).
