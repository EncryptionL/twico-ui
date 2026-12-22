import * as React from "react";

/** A single sort clause — the field to sort on and the direction. */
export interface CardGridSort {
  field: string;
  dir: "asc" | "desc";
}

/** A normalized filter clause (same shape Datatable emits/consumes). */
export interface CardGridFilter {
  field: string;
  op: string;
  value: unknown;
}

/** The query object emitted to `onServerChange` — the same shape as Datatable's server query (minus
 *  columns), `pageSize` included: at `pageSize={0}` both emit `0`. They briefly disagreed on `dev`
 *  while #613 was fixed here and #620 was still open on Datatable, but the two land in the same
 *  release, so no published version shows that gap. See docs/cardgrid-pagination.md. */
export interface CardGridQuery {
  page: number;
  /** 0 when pagination is off (`pageSize={0}`) — treat it as "no limit", not as "fetch nothing". */
  pageSize: number;
  sort: CardGridSort | null;
  filters: CardGridFilter[];
  quickFilter: string;
}

/** An entry for the built-in sort control. */
export interface CardGridSortOption {
  field: string;
  label?: React.ReactNode;
  /** Compare numerically instead of lexically. */
  type?: "number" | "string";
}

/**
 * Paginated card grid — the card analogue of Datatable's `serverMode`. Turns
 * page/sort/filter/search into a query and renders one card per row via `renderCard`,
 * with built-in pagination, loading, and empty states. In client mode it applies the
 * query locally with Datatable's exact semantics; in `serverMode` it emits the query
 * and consumes `{ rows, rowCount }`, so a page can toggle table/card views on one model.
 *
 * @startingPoint section="Data display" subtitle="Server-mode card grid" viewport="900x520"
 */
export interface CardGridProps<Row = any> extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** The rows: the full set in client mode, or the current page in `serverMode`. */
  rows?: Row[];
  /**
   * Render one card for a row. Required.
   *
   * #478: with `checkboxSelection`, the third argument carries that card's selection state so a
   * consumer can put the control inside their own layout (set `selectionPlacement="none"` to drop the
   * grid's overlay) without re-implementing any selection state. It is `undefined` when
   * `checkboxSelection` is off.
   *
   * #582 adds `selectable` and `disabledReason`, so a host drawing its own control is handed the
   * **verdict** rather than having to recompute `isRowSelectable` beside the grid. That matters
   * because the predicate otherwise lives in four places at once — the host's control, the host's
   * tooltip, this grid, and each batch action's own `disabledReason` — which is how three of them end
   * up disagreeing.
   */
  renderCard: (
    row: Row,
    index: number,
    selection?: {
      selected: boolean;
      toggle: () => void;
      /** `false` when `isRowSelectable` refused this row — `toggle` is then a no-op. */
      selectable: boolean;
      /** What `rowSelectionDisabledReason` returned for a refused row; `undefined` otherwise. */
      disabledReason?: React.ReactNode;
    },
  ) => React.ReactNode;
  /** Stable key per row: a field name or an accessor. @default "id" */
  rowKey?: string | ((row: Row) => React.Key);
  /**
   * Min card width for the responsive auto-fill grid (Grid `minChildWidth`). Pass `null` to drop the
   * default and hand precedence back to `columns` — see the note on that prop. @default "18rem"
   */
  minChildWidth?: string | number | null;
  /**
   * Max card width (Grid `maxChildWidth`). Caps each track and switches the grid to `auto-fit`, so a
   * page holding fewer cards than the row has room for collapses the empty tracks instead of
   * reserving them — and leaves free space for `justifyContent` to place.
   */
  maxChildWidth?: string | number;
  /**
   * Distributes the grid's columns within leftover inline space (Grid `justifyContent`) — e.g.
   * `"center"` to centre a short last row. Needs `maxChildWidth`: the default `1fr` tracks absorb
   * every spare pixel, so there is nothing left to distribute.
   */
  justifyContent?: React.CSSProperties["justifyContent"];
  /** Fixed column count (responsive object allowed). Note the precedence runs the other way: Grid gives
   *  `minChildWidth` priority, and CardGrid always supplies one (the `"18rem"` default above), so
   *  `columns` on its own is inert here — measured, `columns={3}` still lays out as
   *  `repeat(auto-fill, minmax(min(18rem, 100%), 1fr))`. Pass `minChildWidth={null}` alongside it to
   *  reach a fixed count. (This line claimed the opposite until #637 measured it.) */
  columns?: number | Record<string, number>;
  /** Grid gap on the token scale. @default 4 */
  gap?: number | string;
  /** Cards per page. `0` disables pagination outright: every row renders and no footer is drawn
   *  (#613 — before 1.62 a 0 here was silently coerced to 12, so rows past the twelfth vanished while
   *  the host still counted and submitted them). Two things to know before passing 0: CardGrid has no
   *  virtualization, so 5,000 rows means 5,000 cards; and in `serverMode` the emitted
   *  `CardGridQuery.pageSize` is then 0, which a backend doing `LIMIT :pageSize` must read as
   *  "no limit". @default 12 */
  pageSize?: number;
  /** Options for the "per page" selector. @default [12, 24, 48, 96] */
  pageSizeOptions?: number[];
  /**
   * Controlled 0-based page. If it points past the last page of the current result set — a refetch or
   * a deletion shrank `rows` — the grid clamps: it renders the last real page and reports the clamped
   * index through `onPageChange` (#461). Keep it controlled only if you apply that callback, otherwise
   * the grid and your state disagree. The clamp is skipped while `loading`, and in `serverMode`
   * without `rowCount`, because the total is not knowable there.
   */
  page?: number;
  /** Initial 0-based page when uncontrolled. @default 0 */
  defaultPage?: number;
  /** Fires on user paging AND when the grid clamps an out-of-range page back into range (#461). */
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  /** Show the "per page" selector in the footer. @default true */
  showPageSize?: boolean;
  /** Footer visibility (#613). `true` always draws it; `"auto"` draws it only when the footer still has
   *  something to offer, so a grid of three does not carry a dead pager; `false` never draws it, for a
   *  host that brings its own pager via `page`/`onPageChange`. Outranks `showPageSize`, which only ever
   *  hid the selector. No effect when `pageSize={0}` — pagination off has no footer either way.
   *  `"auto"` keeps the footer in three cases beyond "more than one page": while `loading`, and in
   *  `serverMode` without `rowCount` (the real total is unknowable in both, and the pager is needed
   *  most there) — and while `showPageSize` is on and the row count still exceeds the SMALLEST offer in
   *  `pageSizeOptions`. That third case matters because the per-page selector lives only inside this
   *  footer: without it, a user who picked a page size large enough to cover every row would delete the
   *  control they had just used, with no way back short of remounting the grid.
   *  @default true */
  showFooter?: boolean | "auto";
  /** Emit a query and consume `rows`/`rowCount`/`loading` instead of filtering locally. @default false */
  serverMode?: boolean;
  /** Total row count for pagination in `serverMode`. */
  rowCount?: number;
  /** Show the loading overlay (and dim the grid). @default false */
  loading?: boolean;
  /** Called (debounced) with the query whenever page/sort/filter/search changes. */
  onServerChange?: (query: CardGridQuery) => void;
  /** External filter clauses (e.g. from a FilterBar) applied in client mode / passed through in server mode. @default [] */
  filters?: CardGridFilter[];
  /** Controlled quick-search string. */
  quickFilter?: string;
  /** Initial quick-search string when uncontrolled. @default "" */
  defaultQuickFilter?: string;
  onQuickFilterChange?: (value: string) => void;
  /** Render a built-in search box in the toolbar. @default false */
  searchable?: boolean;
  /** Fields scanned by quick search in client mode (defaults to the first row's keys). */
  searchFields?: string[];
  searchPlaceholder?: string;
  /** Controlled sort clause. */
  sort?: CardGridSort | null;
  /** Initial sort clause when uncontrolled. @default null */
  defaultSort?: CardGridSort | null;
  onSortChange?: (sort: CardGridSort | null) => void;
  /** Fields offered by the built-in sort control (renders it when provided). */
  sortOptions?: CardGridSortOption[];
  /** Min width (px or CSS length) for the built-in sort control's trigger, so long option labels aren't clipped. Defaults to an estimate from the longest label. */
  sortMinWidth?: string | number;
  /** Extra node rendered in the toolbar row (before the sort control). */
  toolbar?: React.ReactNode;
  /** Shown when there are no rows and not loading. @default "No results." */
  emptyState?: React.ReactNode;
  /** Optional heading above the grid. */
  label?: React.ReactNode;

  /**
   * #478: show a selection checkbox on each card and a selection toolbar when anything is picked —
   * the same prop name, and the same behaviour, as `Datatable`. A card grid is what you reach for
   * when the rows are visual (assets, previews, renders), where "pick several and do one thing to
   * them" is most of the point.
   * @default false
   */
  checkboxSelection?: boolean;
  /**
   * #582: decide **per row** whether it may be selected. Governs `checkboxSelection` only.
   *
   * `checkboxSelection`, `batchActions` and `showSelectAll` together create exactly the situation
   * #540 added this for on `Datatable`, and the rationale transfers word for word: without it the
   * card still invited a selection that could do nothing, select-all still took it, and "3 selected"
   * could mean one actionable row. The usual shape is a grid whose rows come from several permission
   * scopes, so whether a row may feed a bulk action varies row by row rather than once per grid.
   *
   * Guarded at the **write** as well as at the control, so a card's own checkbox, a host calling
   * `toggle` from `renderCard` and select-all all reach the same answer. Select-all measures itself
   * against the selectable rows only — otherwise a page holding one refused row could never reach
   * "all" and the box would sit permanently indeterminate.
   *
   * A row that becomes unselectable while ticked is dropped from the reported selection, so
   * `batchActions`, `selectionSummary` and `onRowSelectionChange` never see it. The one exception is
   * `serverMode`, where an off-page key is absent from `rows` and so cannot be judged — it is left
   * alone rather than silently discarded.
   */
  isRowSelectable?: (row: Row, index: number) => boolean;
  /**
   * #582: why this row cannot be selected — rendered as a tooltip on the refused checkbox.
   *
   * The same argument `disabledReason` makes for a batch button (#479): a disabled control with no
   * reason is a control that looks broken. "Removed on 12 March; nothing left to act on" is a fact
   * only the host has, it is per row, and the label cannot carry it.
   *
   * With a reason present the box stays in the **tab order** (`aria-disabled`, not a `disabled`
   * input, which would not be focusable) so the tooltip is keyboard-reachable. With none it is still
   * `aria-disabled` and still greyed, because the affordance has to be there either way.
   */
  rowSelectionDisabledReason?: (row: Row, index: number) => React.ReactNode;
  /**
   * Actions shown in the selection toolbar, with the same shape as `DatatableBatchAction` — including
   * `disabled` / `hidden` / `disabledReason` as predicates over the current selection (#479), and
   * `ctx.anchorEl` so an action can anchor a popover to its own button.
   */
  batchActions?: CardGridBatchAction<Row>[];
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
  selectionSummary?: React.ReactNode | ((keys: Array<string | number>, rows: Row[]) => React.ReactNode);
  /** Fired when the selection changes — `(keys, rows)`, matching `Datatable.onRowSelectionChange`. An
   *  **output**: it reports the selection, it does not let you change it. See `selectedKeys`. */
  onRowSelectionChange?: (keys: Array<string | number>, rows: Row[]) => void;
  /**
   * The selected row keys. Uncontrolled when omitted, **controlled** when passed — the same split
   * `page`/`onPageChange` already has (#541).
   *
   * #478 put the selection in the grid, which is the right place for it, but left the host no way to
   * *correct* it. Every write was a user gesture, and `clearSelection` was reachable only as the
   * third argument to a batch action's `onClick` — after the user had already pressed the button
   * whose count was wrong. So an ordinary host-driven `rows` refresh (the `reloadKey` pattern, used
   * because something elsewhere on the page can delete one of the rows being shown) left ticked keys
   * with no card to untick them from: the toolbar said "3 selected" with two cards on screen, the
   * size summary priced three, a cap predicate counted three, `onClick` was handed three, and the
   * server refused the whole batch. The only recovery was a page reload — `key={counter}` remounts
   * the grid, which also clears the page and internal state, and fights `page` being controlled.
   *
   * Controlled, the host prunes the keys itself against whatever it knows, and the selection becomes
   * inspectable without mirroring it. Mirroring is **not** the workaround: it defeats the point of
   * #478, and observing keys through `onRowSelectionChange` does not let you change them.
   *
   * Independently of this, `retainSelectedRows` no longer hands back a row object written at toggle
   * time and never refreshed: a retained row is re-read whenever its key reappears on a rendered
   * page, and a retained key the host drops is released.
   */
  selectedKeys?: Array<string | number>;
  /** Fired from the gesture that changes the selection, with the complete next key list (#541). Pair
   *  it with `selectedKeys` to control the selection; on its own it is a write-time alternative to
   *  `onRowSelectionChange`'s effect-time report. */
  onSelectionChange?: (keys: Array<string | number>) => void;
  /**
   * Where the grid draws its checkbox over each card. `"none"` suppresses the overlay entirely for
   * consumers who render the control themselves from `renderCard`'s third argument.
   * @default "top-start"
   */
  selectionPlacement?: "top-start" | "top-end" | "bottom-start" | "bottom-end" | "none";
  /**
   * Per-card `aria-label` for the checkbox. Worth setting: unlike a table row, a card's own content is
   * not necessarily announced with the control, so the default `"Select item"` is the same for every
   * card. @default (row, index) => "Select item"
   */
  selectionLabel?: (row: Row, index: number) => string;
  /** Show the page-scoped "Select all on this page" control. @default true */
  showSelectAll?: boolean;
  /**
   * Retain the row OBJECTS of off-page selections so `batchActions` and `onRowSelectionChange` receive
   * them for a selection spanning several pages. `keys` is always the authoritative cross-page
   * selection (as in `Datatable`); this exists because the grid only renders one page, which is the
   * `Map<id, row>` consumers were otherwise hand-rolling.
   *
   * Opt-in because it holds references the host may expect to be released, and **bounded**: `true`
   * retains up to 1000 rows, or pass a number for your own cap. Past the cap it stops retaining and
   * those keys simply resolve to nothing in `rows`, so re-fetch by key.
   * @default false
   */
  retainSelectedRows?: boolean | number;
  /* #541 note: with retention on, a key whose row was deleted elsewhere used to resolve to the
     object it had BEFORE the delete — indistinguishable from a live one — because the map was
     written at toggle time and never refreshed. It is now refreshed whenever the key reappears on a
     rendered page, which is the part of reconciling against `rows` that needs no guesswork: it
     cannot discard a row the host still has. Dropping a key whose row has genuinely gone is the
     host's call, which is what `selectedKeys` is for. */
}

/** Extra context handed to a CardGrid batch action's `onClick`. */
export interface CardGridBatchActionContext {
  /** The toolbar button that was clicked — anchor a popover or panel to it. */
  anchorEl: HTMLElement;
}

/** A batch action shown in CardGrid's selection toolbar. Mirrors `DatatableBatchAction`. */
export interface CardGridBatchAction<Row = any> {
  /** Button label. */
  label: string;
  /** Leading icon node. */
  icon?: React.ReactNode;
  /** Handler: `(selectedKeys, selectedRows, clearSelection, ctx)`. */
  onClick?: (
    keys: Array<string | number>,
    rows: Row[],
    clearSelection: () => void,
    ctx: CardGridBatchActionContext,
  ) => void;
  /** Render in danger color. */
  danger?: boolean;
  /** Disable the action — a static boolean, or a predicate over the current selection. */
  disabled?: boolean | ((keys: Array<string | number>, rows: Row[]) => boolean);
  /** Hide the action entirely — a static boolean, or a predicate over the current selection. */
  hidden?: boolean | ((keys: Array<string | number>, rows: Row[]) => boolean);
  /**
   * Why the action is disabled, shown as the button's tooltip (#479). May be a predicate over the
   * selection, because that is usually where the answer lives ("that selection is 5.1 GB; the limit is
   * 4 GB"). With a reason present the button renders `aria-disabled` rather than native `disabled`, so
   * it stays focusable and the reason is keyboard-reachable; without one it stays natively disabled and
   * out of the tab order.
   */
  disabledReason?:
    | React.ReactNode
    | ((keys: Array<string | number>, rows: Row[]) => React.ReactNode);
}

export function CardGrid<Row = any>(props: CardGridProps<Row>): React.JSX.Element;
