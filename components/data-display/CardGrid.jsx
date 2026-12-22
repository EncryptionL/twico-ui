import React from "react";
import { useScopedStyles } from "../_styles.js";
import { Grid } from "../layout/Grid.jsx";
import { Pagination } from "./Pagination.jsx";
import { Select } from "../inputs/Select.jsx";
import { Input } from "../inputs/Input.jsx";
import { Checkbox } from "../inputs/Checkbox.jsx";
import { Tooltip } from "../overlay/Tooltip.jsx";
import { runDatatableQuery } from "./Datatable.jsx";
import { useComponentDefaults } from "../_defaults.js";

const CARDGRID_CSS = `
.twc-cardgrid { display: flex; flex-direction: column; gap: var(--space-3); }
.twc-cardgrid__label { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); }
/* #582: a refused checkbox has to LOOK refused - greyed and not-allowed - whether or not the host
   supplied a reason. It stays focusable (aria-disabled, not plain 'disabled') so the reason's tooltip is
   keyboard-reachable; a 'disabled' input is not focusable and the reason would be mouse-only. */
.twc-cardgrid__pick[data-disabled] { opacity: 0.55; cursor: not-allowed; }
.twc-cardgrid__pick[data-disabled] * { cursor: not-allowed; }
.twc-cardgrid__toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
.twc-cardgrid__search { flex: 1 1 200px; min-width: 160px; }
.twc-cardgrid__spacer { flex: 1 1 auto; }
.twc-cardgrid__sort { display: inline-flex; align-items: center; gap: var(--space-1); flex: none; }
.twc-cardgrid__dir { display: inline-grid; place-items: center; width: 32px; height: 32px; border: var(--border-thin) solid var(--color-border); background: var(--color-surface); color: var(--color-text-muted); cursor: pointer; border-radius: var(--radius-md); transition: background-color var(--duration-fast), color var(--duration-fast); }
.twc-cardgrid__dir:hover { background: var(--color-surface-sunken); color: var(--color-text); }
.twc-cardgrid__dir svg { width: 16px; height: 16px; transition: transform var(--duration-fast) var(--ease-standard); }
.twc-cardgrid__dir[data-dir="desc"] svg { transform: scaleY(-1); }
.twc-cardgrid__body { position: relative; min-height: 60px; }
.twc-cardgrid__body[data-loading="true"] .twc-cardgrid__grid { opacity: 0.55; pointer-events: none; }
.twc-cardgrid__overlay { position: absolute; inset: 0; display: grid; place-items: center; z-index: 1; }
.twc-cardgrid__spinner { width: 26px; height: 26px; border: 3px solid var(--color-border); border-top-color: var(--color-primary); border-radius: var(--radius-full); animation: twc-cardgrid-spin 0.7s linear infinite; }
@keyframes twc-cardgrid-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .twc-cardgrid__spinner { animation-duration: 1.6s; } }
.twc-cardgrid__empty { padding: var(--space-8) var(--space-4); text-align: center; color: var(--color-text-muted); font-size: var(--text-sm); }
.twc-cardgrid__footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }
.twc-cardgrid__count { font-size: var(--text-sm); color: var(--color-text-muted); }
.twc-cardgrid__perpage { display: inline-flex; align-items: center; gap: var(--space-2); font-size: var(--text-sm); color: var(--color-text-muted); }

/* #478: selection. The card's selected state is a RING, not a background tint: a card is usually a
   full-bleed thumbnail, so a tint is invisible behind the image. The ring is drawn with box-shadow on
   a wrapper so it never participates in layout (no reflow when a card becomes selected) and it reads
   in both themes, --color-primary clearing 3:1 against both surfaces as a non-text indicator. */
.twc-cardgrid__item { position: relative; border-radius: var(--radius-lg); transition: box-shadow var(--duration-fast) var(--ease-standard); }
.twc-cardgrid__item[data-selected="true"] { box-shadow: 0 0 0 var(--border-medium) var(--color-primary); }
/* The overlay is the GRID's checkbox, not the card's: renderCard owns the whole body, so a
   consumer-rendered checkbox would compete with the card's own click target and have to be positioned
   against a thumbnail whose size only the consumer knows. Placement is configurable, and a consumer who
   wants it inline instead uses the third renderCard argument and sets selectionPlacement="none". */
.twc-cardgrid__pick { position: absolute; z-index: 2; display: inline-flex; padding: var(--space-1);
  background: color-mix(in srgb, var(--color-surface) 82%, transparent); border-radius: var(--radius-md);
  backdrop-filter: blur(4px); }
.twc-cardgrid__item[data-place="top-start"] .twc-cardgrid__pick { top: var(--space-2); inset-inline-start: var(--space-2); }
.twc-cardgrid__item[data-place="top-end"] .twc-cardgrid__pick { top: var(--space-2); inset-inline-end: var(--space-2); }
.twc-cardgrid__item[data-place="bottom-start"] .twc-cardgrid__pick { bottom: var(--space-2); inset-inline-start: var(--space-2); }
.twc-cardgrid__item[data-place="bottom-end"] .twc-cardgrid__pick { bottom: var(--space-2); inset-inline-end: var(--space-2); }
.twc-cardgrid__batch { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2);
  padding: var(--space-2) var(--space-3); border: var(--border-thin) solid var(--color-primary-border);
  background: var(--color-primary-subtle); border-radius: var(--radius-md); }
.twc-cardgrid__batch-count { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-primary-subtle-fg); }
/* #492: same slot, same contract as Datatable. Weight, not a lighter token - this bar is
   --color-primary-subtle, where --color-text-subtle is 4.26:1 and fails normal-text contrast. */
.twc-cardgrid__batch-summary { display: inline-flex; align-items: center; gap: var(--space-2);
  font-size: var(--text-sm); color: var(--color-primary-subtle-fg); }
.twc-cardgrid__batch-summary::before { content: ""; width: var(--border-thin); height: 14px; background: currentColor; opacity: 0.35; }
.twc-cardgrid__batch-actions { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); margin-inline-start: auto; }
.twc-cardgrid__batch-btn { display: inline-flex; align-items: center; gap: var(--space-2); height: var(--control-h-sm);
  padding-inline: var(--space-3); border: var(--border-thin) solid var(--color-border); background: var(--color-surface);
  color: var(--color-text); font-family: inherit; font-size: var(--text-xs); font-weight: var(--font-semibold);
  border-radius: var(--radius-md); cursor: pointer; }
.twc-cardgrid__batch-btn:hover:not(:disabled):not([aria-disabled="true"]) { border-color: var(--color-primary-subtle-fg); color: var(--color-primary-subtle-fg); }
.twc-cardgrid__batch-btn:disabled, .twc-cardgrid__batch-btn[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; }
.twc-cardgrid__batch-btn[data-danger="true"] { color: var(--color-danger-subtle-fg); }
.twc-cardgrid__batch-btn svg { width: 15px; height: 15px; }
.twc-cardgrid__batch-x { display: inline-grid; place-items: center; width: 26px; height: 26px; flex: none;
  border: none; background: transparent; color: var(--color-primary-subtle-fg); cursor: pointer; border-radius: var(--radius-sm); }
.twc-cardgrid__batch-x:hover { background: color-mix(in srgb, var(--color-primary) 14%, transparent); }
.twc-cardgrid__batch-x svg { width: 15px; height: 15px; }
.twc-cardgrid__selall { display: inline-flex; align-items: center; gap: var(--space-2); font-size: var(--text-sm); color: var(--color-text-muted); }
`;

export function CardGrid(twcProps) {
  // #554: provider defaults merged UNDER the call site's own props - built-in < provider < prop.
  const {
  rows = [],
  renderCard,
  rowKey = "id",
  minChildWidth = "18rem",
  // #637: both are pure pass-throughs to the Grid below. CardGrid is the component the issue's
  // repro is actually about - it ALWAYS has a minChildWidth (the default above), so a CardGrid
  // holding one card always reserved the rest of the row - and `maxChildWidth` is only half a fix
  // without somewhere to put the freed space, so `justifyContent` comes with it.
  maxChildWidth,
  justifyContent,
  gap = 4,
  columns,
  // pagination
  pageSize = 12,
  pageSizeOptions = [12, 24, 48, 96],
  page,
  defaultPage = 0,
  onPageChange,
  onPageSizeChange,
  showPageSize = true,
  showFooter = true,
  // query / server contract (mirrors Datatable serverMode)
  serverMode = false,
  rowCount,
  loading = false,
  onServerChange,
  // filtering & sorting
  filters = [],
  quickFilter,
  defaultQuickFilter = "",
  onQuickFilterChange,
  searchable = false,
  searchFields,
  searchPlaceholder = "Search…",
  sort,
  defaultSort = null,
  onSortChange,
  sortOptions,
  sortMinWidth,
  // slots / states
  toolbar,
  // #478: selection + batch actions, deliberately the SAME vocabulary as Datatable rather than a new
  // one - a card grid is the surface where "pick several of these and do one thing to them" is close to
  // the whole point, and it was the only Datatable affordance CardGrid lacked.
  checkboxSelection = false,
  // #582: the two props #540 gave Datatable, with the same signatures and the same semantics. The
  // asymmetry was a trap in its own right - a reader who knows isRowSelectable from Datatable reaches
  // for it here, and the fix they then reach for is a silent re-implementation rather than a prop.
  isRowSelectable, rowSelectionDisabledReason,
  // #541: a controlled selection, the same split page/onPageChange has.
  selectedKeys, onSelectionChange,
  batchActions = [],
  selectionSummary,
  onRowSelectionChange,
  selectionPlacement = "top-start",
  selectionLabel,
  showSelectAll = true,
  retainSelectedRows = false,
  emptyState = "No results.",
  label,
  id,
  className = "",
  ...rest
  } = useComponentDefaults("CardGrid", twcProps);
  const styles = useScopedStyles("twc-cardgrid-styles", CARDGRID_CSS);
  const autoId = React.useId();
  const fieldId = id || autoId;

  // Page / pageSize / quickFilter / sort: internal state, overridable by controlled props.
  const [internalPage, setInternalPage] = React.useState(defaultPage);
  const pageVal = page !== undefined ? page : internalPage;
  const commitPage = (p) => { onPageChange?.(p); if (page === undefined) setInternalPage(p); };

  const [internalSize, setInternalSize] = React.useState(pageSize > 0 ? pageSize : 12);
  const sizeControlled = onPageSizeChange !== undefined;
  const sizeVal = sizeControlled ? (pageSize > 0 ? pageSize : 12) : internalSize;
  const commitSize = (n) => { onPageSizeChange?.(n); if (!sizeControlled) setInternalSize(n); commitPage(0); };
  React.useEffect(() => { if (!sizeControlled) setInternalSize(pageSize > 0 ? pageSize : 12); }, [pageSize]); // eslint-disable-line

  const [internalQuick, setInternalQuick] = React.useState(defaultQuickFilter);
  const quickVal = quickFilter !== undefined ? quickFilter : internalQuick;
  const commitQuick = (q) => { onQuickFilterChange?.(q); if (quickFilter === undefined) setInternalQuick(q); commitPage(0); };

  const [internalSort, setInternalSort] = React.useState(defaultSort);
  const sortVal = sort !== undefined ? sort : internalSort;
  const commitSort = (s) => { onSortChange?.(s); if (sort === undefined) setInternalSort(s); commitPage(0); };

  // Reset to the first page whenever the (externally-owned) filters change.
  const filtersKey = JSON.stringify(filters);
  const mounted = React.useRef(false);
  React.useEffect(() => { if (!mounted.current) { mounted.current = true; return; } commitPage(0); }, [filtersKey]); // eslint-disable-line

  // #613: read the PROP, not `sizeVal`. The prop doc has always promised "0 disables pagination",
  // but both arms that resolve `sizeVal` coerce 0 back to 12 (so the divisor in Math.ceil(total /
  // sizeVal) and the from/to arithmetic below can never be zero - Datatable keeps its own 10-coercion
  // at the same two places for the same reason). Deriving `paginated` from the coerced value made it
  // unconditionally true, so `pageSize={0}` silently sliced to 12: a host that dropped 13 files saw
  // 12 cards and still submitted all 13, with nothing anywhere saying a page boundary existed.
  // Mirrors Datatable's `const paginated = pageSize > 0`.
  const paginated = pageSize > 0;
  const query = { page: pageVal, pageSize: paginated ? sizeVal : 0, sort: sortVal, filters, quickFilter: String(quickVal || "").trim() };

  // Client mode reuses the exact Datatable query semantics; server mode consumes the
  // already-paged `rows` and reports `rowCount`. Emitting the same query shape means a page
  // can toggle between Datatable and CardGrid with one query model.
  const queryCols = sortOptions ? sortOptions.map((o) => ({ field: o.field, type: o.type })) : columns;
  const client = serverMode ? null : runDatatableQuery(rows, query, { columns: queryCols, searchFields });
  const total = serverMode ? (rowCount == null ? rows.length : rowCount) : client.total;
  const totalPages = Math.max(1, paginated ? Math.ceil(total / sizeVal) : 1);
  // #461: CardGrid resets to page 0 on quick-filter / sort / page-size / filters changes, but nothing
  // caught `rows` itself shrinking - so a refetch or a deletion could leave pageVal past the end. The
  // slice then returns [] and the empty state covers rows that DO match, with a footer reading
  // "97-10 of 10". Clamp to the last real page (Datatable has the same guard); unlike Datatable's
  // reset-to-0 this keeps the reader near where they were, which matters more in a card catalogue.
  const lastPage = totalPages - 1;
  // #461 (review): the clamp must only fire when the page is KNOWABLY out of range.
  //  - serverMode without `rowCount`: `total` falls back to rows.length, i.e. the size of the page the
  //    host happened to send, so totalPages is 1 and every page looks out of range. Clamping there
  //    reset a restored page to 0 before the data had even arrived, and kept the host pinned.
  //  - `loading`: same thing one beat later - the rows for the current page are not in yet.
  const pageKnowable = !(serverMode && rowCount == null) && !loading;
  const shownPage = pageKnowable ? Math.min(pageVal, lastPage) : pageVal;
  // #461: render from the CLAMPED page, not the stranded one. Reporting the clamp through
  // onPageChange is not enough on its own - a controlled host that keeps feeding the old `page` would
  // still get an empty grid - and `filtered` is the full pre-paging set the query already built, so
  // re-slicing costs nothing and only happens when the index really is out of range. In serverMode the
  // host owns the slice, so there the clamp callback plus the clamped footer is all we can do.
  const pageRows = serverMode
    ? rows
    : (paginated && shownPage !== pageVal
        ? client.filtered.slice(shownPage * sizeVal, shownPage * sizeVal + sizeVal)
        : client.rows);
  // #461 (review): skipped on the render where `filters` changed, because the reset-to-page-0 effect
  // above owns that render. Both effects run in the same commit in declaration order and `pageVal` is
  // still the pre-reset value here, so without this guard the clamp ran second and overwrote the reset
  // - changing a filter landed you on the LAST page instead of the first. The sort / quick-filter /
  // page-size resets call commitPage(0) inline from their handlers, so they are already settled by the
  // time this runs and need no guard.
  const clampedFiltersKey = React.useRef(filtersKey);
  React.useEffect(() => {
    if (clampedFiltersKey.current !== filtersKey) { clampedFiltersKey.current = filtersKey; return; }
    // #613: `paginated &&` - with pagination off, lastPage is 0, so without this guard a host passing
    // page={n>0} alongside pageSize={0} got an unasked-for onPageChange(0) on mount, rewriting a
    // URL-persisted page. There is nothing to clamp when every row is on the one page.
    if (pageKnowable && paginated && pageVal > lastPage) commitPage(lastPage);
  }, [lastPage, pageVal, pageKnowable, filtersKey]); // eslint-disable-line

  const onServerChangeRef = React.useRef(onServerChange);
  onServerChangeRef.current = onServerChange;
  const queryKey = JSON.stringify(query);
  React.useEffect(() => {
    if (!serverMode) return undefined;
    const t = setTimeout(() => onServerChangeRef.current?.(JSON.parse(queryKey)), 250);
    return () => clearTimeout(t);
  }, [serverMode, queryKey]);

  const keyOf = typeof rowKey === "function" ? rowKey : (r) => r && r[rowKey];

  // ── #478 selection ────────────────────────────────────────────────────────────────────────────
  //
  // #541: CONTROLLED when `selectedKeys` is passed, uncontrolled when it is not - the same split
  // `page`/`onPageChange` already has. #478 put the selection here, which is the right place for
  // it, but left the host no way to CORRECT it: the only writes were clearSelection, toggleKey and
  // togglePage, all user gestures, and clearSelection was reachable only as the third argument to a
  // batch action's onClick - i.e. after the user had already pressed the button whose count was
  // wrong. So an ordinary host-driven rows refresh (the reloadKey pattern) left ticked keys with no
  // card left to untick them from: the toolbar said "3 selected" with two cards on screen, the size
  // summary priced three, a cap predicate counted three, and onClick was handed three. The server
  // then refused the whole batch, and the only recovery was a page reload.
  // onRowSelectionChange cannot close it - it is an OUTPUT, and it is guarded on a keys-only
  // signature, so it does not even re-fire when `rows` is replaced.
  const [internalSelected, setInternalSelected] = React.useState(() => new Set());
  const selControlled = selectedKeys !== undefined;
  // Memoised on a SIGNATURE, not on the array: a host writing selectedKeys={[...]} hands us a new
  // identity every render, and `selected` feeds selKeys -> selectedRows, which rebuilds a Map over
  // the page.
  const selKeysSig = selControlled ? JSON.stringify(selectedKeys) : "";
  const selectedKeysRef = React.useRef(selectedKeys);
  selectedKeysRef.current = selectedKeys;
  const selectedRaw = React.useMemo(
    () => (selControlled ? new Set(selectedKeysRef.current) : internalSelected),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selControlled, selKeysSig, internalSelected]
  );
  // #582: which rows may feed a batch action, judged per row rather than once per grid. Built from
  // `rows` - in client mode that is every page, and in serverMode it is the page, which is all there
  // is to judge.
  const unselectable = React.useMemo(() => {
    if (typeof isRowSelectable !== "function") return null;
    const set = new Set();
    rows.forEach((r, i) => { if (!isRowSelectable(r, i)) set.add(keyOf(r, i)); });
    return set;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, isRowSelectable, rowKey]);
  const canSelectRow = React.useCallback((k) => !unselectable || !unselectable.has(k), [unselectable]);
  // The PRUNED view, and the one every reader below sees. Guarding the gestures is not enough on its
  // own: a row can become unselectable while it is ticked (the record is withdrawn by someone else
  // and `rows` comes back saying so), and a selection the grid itself has decided nothing can be done
  // to must not reach batchActions, selectionSummary or onRowSelectionChange. Only keys we can
  // actually judge are dropped - in serverMode an off-page key is absent from `rows`, so it is left
  // alone rather than silently discarded.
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
  // Off-page row objects. `keys` is the authoritative cross-page selection (as in Datatable), but a
  // batch action over a multi-page selection also wants the ROWS, and the grid only renders one page -
  // which is exactly the Map<id,row> consumers were hand-rolling. Opt-in because it holds references
  // the host may expect to be released, and BOUNDED so a select-all over 100k rows cannot grow without
  // limit: past the cap it stops retaining and the caller falls back to re-fetching by key.
  const retainCap = retainSelectedRows === true ? 1000 : (retainSelectedRows || 0);
  const retainedRef = React.useRef(new Map());
  const selKeys = React.useMemo(() => [...selected], [selected]);
  const selectedRows = React.useMemo(() => {
    const onPage = new Map(pageRows.map((r, i) => [keyOf(r, i), r]));
    return selKeys.map((k) => onPage.get(k) ?? retainedRef.current.get(k)).filter((r) => r !== undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selKeys, pageRows]);
  const clearSelection = React.useCallback(() => {
    retainedRef.current.clear();
    commitSelection(() => new Set());
  }, [commitSelection]);
  const toggleKey = React.useCallback((key, row) => {
    // #582: the invariant lives here as well as on the control, so a future caller - a keyboard
    // shortcut, a host calling through renderCard's third argument - finds the rule rather than
    // reintroducing the hole. onSelectionChange is the single choke point every route passes through.
    if (!canSelectRow(key)) return;
    commitSelection((next) => {
      if (next.has(key)) { next.delete(key); retainedRef.current.delete(key); }
      else {
        next.add(key);
        if (retainCap > 0 && row !== undefined && retainedRef.current.size < retainCap) retainedRef.current.set(key, row);
      }
      return next;
    });
  }, [retainCap, commitSelection, canSelectRow]);
  // #541: keep the retained rows honest about two things the gestures above cannot see.
  //  - A CONTROLLED host can drop a key without going through toggleKey, and the retained copy
  //    would otherwise outlive the selection that justified holding it.
  //  - A retained row's object is written once, at toggle time, and never refreshed - so after the
  //    host re-reads `rows`, a key that is still selected resolved to the object it had BEFORE. The
  //    issue's own wording: with retention on, a removed row does not resolve to nothing, it
  //    resolves to a stale object the host cannot distinguish from a live one. Refreshing it
  //    whenever the key reappears on a rendered page is the part of that with no guesswork in it -
  //    it needs no rowCount arithmetic and cannot discard a row the host still has.
  React.useEffect(() => {
    const m = retainedRef.current;
    for (const k of [...m.keys()]) if (!selected.has(k)) m.delete(k);
    pageRows.forEach((r, i) => { const k = keyOf(r, i); if (m.has(k)) m.set(k, r); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, pageRows]);

  const pageKeys = pageRows.map((r, i) => keyOf(r, i));
  // #582: select-all counts the rows it can actually take. Measuring against every page key instead
  // would leave the box permanently indeterminate on a page holding one refused row - it could never
  // reach "all" - and that is the same "select-all still took it" complaint #540 was filed about,
  // one surface over.
  const pickableKeys = pageKeys.filter((k) => canSelectRow(k));
  const pageSelectedCount = pickableKeys.filter((k) => selected.has(k)).length;
  const allPageSelected = pickableKeys.length > 0 && pageSelectedCount === pickableKeys.length;
  const somePageSelected = pageSelectedCount > 0 && !allPageSelected;
  // Page-scoped, like Datatable's header checkbox: it must never silently select rows the user cannot
  // see, and in serverMode it could not anyway.
  const togglePage = () => {
    commitSelection((next) => {
      pageRows.forEach((r, i) => {
        const k = keyOf(r, i);
        if (!canSelectRow(k)) return; // #582
        if (allPageSelected) { next.delete(k); retainedRef.current.delete(k); }
        else {
          next.add(k);
          if (retainCap > 0 && retainedRef.current.size < retainCap) retainedRef.current.set(k, r);
        }
      });
      return next;
    });
  };

  // Report the selection, guarded on a signature so an unrelated re-render cannot re-fire it (the
  // #322 pattern from Datatable).
  const onSelRef = React.useRef(onRowSelectionChange);
  onSelRef.current = onRowSelectionChange;
  const prevSelSigRef = React.useRef(null);
  React.useEffect(() => {
    const cb = onSelRef.current;
    if (!cb) return;
    const sig = selKeys.join(",");
    if (sig === prevSelSigRef.current) return;
    prevSelSigRef.current = sig;
    cb(selKeys, selectedRows);
  }, [selKeys, selectedRows]);
  // #461: clamped so `from` can never exceed `to` - covers the frame before the clamp effect lands,
  // and the controlled case where the host keeps passing the stale page.
  const from = total === 0 ? 0 : Math.min(shownPage * sizeVal + 1, total);
  const to = paginated ? Math.min((shownPage + 1) * sizeVal, total) : total;
  const rppOptions = Array.from(new Set([...(pageSizeOptions || []), pageSize].filter((n) => n > 0))).sort((a, b) => a - b).map((n) => ({ value: String(n), label: String(n) }));
  // #613: footer visibility. The old gate was `paginated && totalPages > 0`. `totalPages > 0` is KEPT,
  // and an earlier draft of this comment was wrong to call it a tautology: Math.max(1, NaN) is NaN,
  // not 1, so that half is the component's only NaN guard. A serverMode host doing the ordinary
  // rowCount={parseInt(res.headers.get("X-Total-Count"), 10)} gets NaN whenever the header is missing
  // or not CORS-exposed; `rowCount == null ? rows.length : rowCount` does not coerce, so total, from,
  // to and totalPages all go NaN. Without this clause the footer renders "NaN-NaN of NaN" with Prev
  // AND Next both enabled, because every comparison against NaN is false - and clicking one emits a
  // NaN page back to the host. Dropping it would have regressed the DEFAULT path for every existing
  // serverMode consumer.
  //   `true` (default) therefore still reproduces today's tree exactly; `"auto"` is the single-page
  // suppression the issue asked for, as an opt-in rather than a default: a default gate would
  // silently delete the "1-3 of 3" count from every small grid, which is exactly the count that
  // confirms a `searchable` query matched something - and the repo's own cardgrid-page-clamp spec
  // asserts "No results" on an empty grid. `|| !pageKnowable` reuses #461's variable deliberately:
  // without it "auto" would hide the pager in the two states where the total is unknowable -
  // serverMode with no rowCount (total degenerates to the length of the page the host sent, so
  // totalPages is permanently 1) and mid-loading (the strip would flicker out and back on every page
  // change). The last clause keeps the footer while the per-page Select could still change something:
  // that Select lives ONLY inside this footer, so without it a user who picked a page size large
  // enough to cover every row would delete the very control they used, with no way back short of a
  // remount. rppOptions is derived from the pageSize PROP, not from sizeVal, so the smallest offer is
  // stable no matter what the user picks. `pageSize={0}` has no footer at all, whatever this says.
  const minRpp = rppOptions.length ? Number(rppOptions[0].value) : 0;
  const footerVisible = paginated && totalPages > 0
    && (showFooter === "auto"
      ? (totalPages > 1 || !pageKnowable || (showPageSize && total > minRpp))
      : showFooter !== false);
  const sortSelectOptions = sortOptions ? [{ value: "", label: "Sort by…" }, ...sortOptions.map((o) => ({ value: o.field, label: o.label || o.field }))] : null;
  // #226: size the sort trigger to its widest label so long option labels aren't clipped
  // (the Select value box ellipsizes). `sortMinWidth` overrides the estimate.
  const sortAutoWidth = sortSelectOptions
    ? Math.min(300, Math.max(120, Math.ceil(Math.max(...sortSelectOptions.map((o) => String(o.label).length)) * 7.2) + 46))
    : undefined;
  const sortWidth = sortMinWidth != null ? sortMinWidth : sortAutoWidth;

  const hasToolbar = searchable || sortSelectOptions || toolbar;

  return (
    <div className={`twc-cardgrid ${className}`} id={fieldId} {...rest}>
      {styles}
      {label ? <div className="twc-cardgrid__label" id={`${fieldId}-label`}>{label}</div> : null}

      {hasToolbar ? (
        <div className="twc-cardgrid__toolbar">
          {searchable ? (
            <div className="twc-cardgrid__search">
              <Input size="sm" type="search" value={quickVal} placeholder={searchPlaceholder}
                aria-label={searchPlaceholder} onChange={(e) => commitQuick(e.target.value)} />
            </div>
          ) : null}
          {toolbar}
          <div className="twc-cardgrid__spacer" />
          {sortSelectOptions ? (
            <div className="twc-cardgrid__sort">
              <Select size="sm" searchable={false} value={sortVal?.field || ""} options={sortSelectOptions} placeholder="Sort by…"
                style={{ minWidth: sortWidth }}
                aria-label="Sort by" onChange={(field) => commitSort(field ? { field, dir: sortVal?.dir || "asc" } : null)} />
              <button type="button" className="twc-cardgrid__dir" data-dir={sortVal?.dir || "asc"} disabled={!sortVal?.field}
                aria-label={sortVal?.dir === "desc" ? "Descending — click to sort ascending" : "Ascending — click to sort descending"}
                onClick={() => sortVal?.field && commitSort({ field: sortVal.field, dir: sortVal.dir === "desc" ? "asc" : "desc" })}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M6 11l6-6 6 6"/></svg>
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {checkboxSelection && showSelectAll && pickableKeys.length > 0 && selected.size === 0 ? (
        <label className="twc-cardgrid__selall">
          <Checkbox checked={allPageSelected} indeterminate={somePageSelected} onChange={togglePage}
            aria-label={paginated ? "Select all on this page" : "Select all"} />
          {paginated ? "Select all on this page" : "Select all"}
        </label>
      ) : null}

      {checkboxSelection && selected.size > 0 ? (
        <div className="twc-cardgrid__batch">
          <button type="button" className="twc-cardgrid__batch-x" onClick={clearSelection} aria-label="Clear selection">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
          <span className="twc-cardgrid__batch-count">{selected.size} selected</span>
          {/* #492: parity with Datatable - see the note there. Placed next to the count it qualifies,
              before the page toggle, so "12 selected - 2.4 GB" reads as one phrase. */}
          {selectionSummary != null ? (
            <span className="twc-cardgrid__batch-summary">
              {typeof selectionSummary === "function" ? selectionSummary(selKeys, selectedRows) : selectionSummary}
            </span>
          ) : null}
          {showSelectAll && pickableKeys.length > 0 ? (
            <label className="twc-cardgrid__selall">
              <Checkbox checked={allPageSelected} indeterminate={somePageSelected} onChange={togglePage}
                aria-label={paginated ? "Select all on this page" : "Select all"} />
              {paginated ? "This page" : "All"}
            </label>
          ) : null}
          <div className="twc-cardgrid__batch-actions">
            {batchActions.map((a, i) => {
              // Same contract as Datatable's batch actions, #479's disabledReason included: `disabled`,
              // `hidden` and `disabledReason` may all be predicates over the current selection.
              const isHidden = typeof a.hidden === "function" ? a.hidden(selKeys, selectedRows) : !!a.hidden;
              if (isHidden) return null;
              const isDisabled = typeof a.disabled === "function" ? a.disabled(selKeys, selectedRows) : !!a.disabled;
              const reason = isDisabled && a.disabledReason != null
                ? (typeof a.disabledReason === "function" ? a.disabledReason(selKeys, selectedRows) : a.disabledReason)
                : null;
              const soft = isDisabled && reason != null;
              const btn = (
                <button type="button" key={i} className="twc-cardgrid__batch-btn" data-danger={a.danger || undefined}
                  disabled={isDisabled && !soft} aria-disabled={soft || undefined}
                  onClick={(e) => { if (isDisabled) return; a.onClick?.(selKeys, selectedRows, clearSelection, { anchorEl: e.currentTarget }); }}>
                  {a.icon}{a.label}
                </button>
              );
              return reason != null ? <Tooltip key={i} label={reason} placement="top">{btn}</Tooltip> : btn;
            })}
          </div>
        </div>
      ) : null}

      <div className="twc-cardgrid__body" data-loading={loading || undefined} aria-busy={loading || undefined}>
        {loading ? <div className="twc-cardgrid__overlay"><div className="twc-cardgrid__spinner" role="status" aria-label="Loading" /></div> : null}
        {pageRows.length === 0 && !loading ? (
          <div className="twc-cardgrid__empty">{emptyState}</div>
        ) : (
          <Grid className="twc-cardgrid__grid" minChildWidth={minChildWidth} maxChildWidth={maxChildWidth}
            columns={columns} gap={gap} justifyContent={justifyContent}
            role="list" aria-labelledby={label ? `${fieldId}-label` : undefined}>
            {pageRows.map((row, i) => {
              const k = keyOf(row, i);
              const isSel = checkboxSelection && selected.has(k);
              // #582: the verdict, computed once per card and shared by twico's own control and the
              // host's. `rowSelectionDisabledReason` is only consulted for a refused row.
              const can = !checkboxSelection || canSelectRow(k);
              const why = !can && typeof rowSelectionDisabledReason === "function"
                ? rowSelectionDisabledReason(row, i) : undefined;
              const box = checkboxSelection && selectionPlacement !== "none" ? (
                <Checkbox checked={isSel}
                  onChange={can ? () => toggleKey(k, row) : undefined}
                  readOnly={can ? undefined : true}
                  aria-disabled={can ? undefined : true}
                  onClick={can ? undefined : (e) => e.preventDefault()}
                  aria-label={selectionLabel ? selectionLabel(row, i) : "Select item"} />
              ) : null;
              // The Tooltip wraps the CHECKBOX, not the span around it. Tooltip associates its text by
              // cloning its child with aria-describedby, so wrapping the span put the association on a
              // non-focusable element and the focused input never carried it - a screen-reader user
              // heard "Select item, checkbox, disabled" and no reason, which is the half of #582 that
              // matters most. Checkbox merges a passed aria-describedby onto its own input, so this
              // reaches the control that actually takes focus. Datatable wraps its focusable
              // role="checkbox" span directly, which is the parity the issue asked for.
              //
              // #585 made this contract public as Checkbox's `focusableWhenDisabled`, for hosts that draw
              // their own control. The grid keeps the hand-rolled form on purpose: the pick pad paints its
              // own translucent surface, so the 0.55 dimming has to sit on the PAD rather than the label
              // inside it - passing `disabled focusableWhenDisabled` here would dim both and take the pad
              // to 0.30.
              const pick = box ? (
                <span className="twc-cardgrid__pick" data-disabled={can ? undefined : ""}>
                  {why != null ? <Tooltip label={why} placement="top">{box}</Tooltip> : box}
                </span>
              ) : null;
              return (
                <div role="listitem" key={k ?? i} className="twc-cardgrid__item"
                  data-selected={isSel || undefined}
                  data-place={checkboxSelection ? selectionPlacement : undefined}>
                  {pick}
                  {/* #478: the third argument lets a consumer put the control inside their own card
                      layout instead (with selectionPlacement="none"), without re-implementing any of
                      the selection state. #582 adds `selectable`/`disabledReason` so a host drawing
                      its own control gets the VERDICT rather than recomputing the predicate - four
                      copies of one rule is how three of them end up disagreeing. */}
                  {renderCard(row, i, checkboxSelection
                    ? { selected: isSel, toggle: () => toggleKey(k, row), selectable: can, disabledReason: why }
                    : undefined)}
                </div>
              );
            })}
          </Grid>
        )}
      </div>

      {footerVisible ? (
        <div className="twc-cardgrid__footer">
          <span className="twc-cardgrid__count">{total === 0 ? "No results" : `${from}–${to} of ${total}`}</span>
          <Pagination size="sm" page={shownPage + 1} total={totalPages} boundaries={1} siblings={1}
            showPageJumper={totalPages > 7} onChange={(p) => commitPage(p - 1)} />
          {showPageSize ? (
            <label className="twc-cardgrid__perpage">
              Per page
              <Select size="sm" searchable={false} value={String(sizeVal)} options={rppOptions} placement="top"
                aria-label="Cards per page" onChange={(v) => commitSize(Number(v))} />
            </label>
          ) : <span />}
        </div>
      ) : null}
    </div>
  );
}
