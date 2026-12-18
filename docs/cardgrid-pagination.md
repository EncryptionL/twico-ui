# CardGrid pagination — the `pageSize={0}` sentinel and the footer

Covers [#613]. Two separate failures, and the first was silent.

## 1. `pageSize={0}` did not disable pagination

`CardGridProps.pageSize` had always been documented as *"Cards per page (0 disables pagination)"*. It
did not. Both arms that resolve the effective size coerced `0` back to `12`:

```js
const [internalSize, setInternalSize] = React.useState(pageSize > 0 ? pageSize : 12);
const sizeVal = sizeControlled ? (pageSize > 0 ? pageSize : 12) : internalSize;
React.useEffect(() => { if (!sizeControlled) setInternalSize(pageSize > 0 ? pageSize : 12); }, [pageSize]);
// …
const paginated = sizeVal > 0;   // ← unconditionally true
```

`paginated` could never be `false` from outside, so `runDatatableQuery` sliced to 12.

**Measured against HEAD:** `rows` of 13 with `pageSize={0}` rendered **12 cards**. The host's own code
still counted and submitted all 13. A row with no card cannot be edited, removed or deselected, and
nothing anywhere said a page boundary existed. The reporter hit it with an upload dialog: 13 dropped
files, 12 cards, and the 13th still went up.

### The fix is one line, and it is the one Datatable already had

```js
const paginated = pageSize > 0;   // reads the PROP (mirrors Datatable.jsx:2843)
```

**The `12`-coercion stays.** It is not the bug. `sizeVal` is the divisor in
`Math.ceil(total / sizeVal)` and in the `from`/`to` arithmetic, and Datatable keeps its own
`10`-coercion at the same two places for exactly this reason. Deriving `paginated` from the coerced
value was the bug; uncoercing `sizeVal` as well would remove a guard that keeps those expressions
finite and gain nothing (the footer that reads `sizeVal` is gone by then).

Everything downstream falls out correctly: `query.pageSize` becomes `0`, which `runDatatableQuery`
reads as "no slice"; `totalPages` → 1; `lastPage` → 0; the `rppOptions` list already filtered `0` out,
so there is no stray "0" in the per-page selector.

### One side effect the issue does not mention

With pagination off, `lastPage` is `0`, so #461's page-clamp effect now considers any `page={n>0}`
out of range and fires an unasked-for `onPageChange(0)` on mount — rewriting a URL-persisted page.
Guarded in the same change:

```js
if (pageKnowable && paginated && pageVal > lastPage) commitPage(lastPage);
```

There is nothing to clamp when every row is on the one page.

### And one copy fix

With `!paginated`, "Select all on this page" / "This page" is wrong — the page is everything. Both now
read "Select all" / "All".

### Two caveats that belong in the prop doc, not in a release note

- **CardGrid has no virtualization** (unlike Datatable, whose docs pair `pageSize={0}` with
  `virtualized`). A host who passed `0` on 5,000 rows was *accidentally protected* by the coerced 12 and
  now mounts 5,000 cards.
- **In `serverMode` the emitted `CardGridQuery.pageSize` is now `0`.** A backend doing `LIMIT :pageSize`
  literally would fetch nothing. This matches Datatable's contract, but it is a server-side failure the
  component cannot see, so `CardGridQuery.pageSize` is now documented as *"0 when pagination is off —
  treat it as no limit, not as fetch nothing"*.

---

## 2. The footer was unconditional — and the obvious fix was wrong

The old gate was `paginated && totalPages > 0`. Since `totalPages = Math.max(1, …)`, the second half
was a **tautology**: the strip rendered under every grid, however small. `showPageSize={false}` removed
only the selector (it renders a `<span />` to keep the three-slot `space-between` row), so there was no
prop combination that yielded a plain, unpaginated card grid.

**Measured against HEAD:** a 3-row grid at `pageSize={50}` rendered `1–3 of 3 ∣ 1 ∣ Per page 50`.

### Why the issue's own suggestion was declined

The issue proposed gating the footer on `totalPages > 1` **by default**. That is a silent,
*unrecoverable* removal rather than a prop — no prop combination brings the count back afterwards,
whereas `pageSize={0}` is opt-in and reversible. Three concrete reasons:

1. **The count is not cosmetic when `searchable`/`filters` are on.** "1–3 of 3" is the only confirmation
   that a search matched anything — and the gate removes it precisely when the set has been filtered
   down, the moment it carries the most information. It is also *data-dependent*: a ~44px strip would
   appear and disappear as live data crossed the page boundary.
2. **The repo's own suite asserts the other behaviour.**
   [`tests/cardgrid-page-clamp.test.jsx:64-68`](../tests/cardgrid-page-clamp.test.jsx#L64-L68) renders
   `rows={[]} pageSize={12}` and expects the count to read `"No results"`. A default gate fails it. That
   is a spec, not an obstacle.
3. **Ant Design ships this exact feature and declined to make it the default.** `Pagination`'s
   `hideOnSinglePage?: boolean` defaults to `false`, in a suite far more willing to be opinionated than
   twico. MUI X DataGrid answers footer visibility only by prop (`hideFooter`,
   `hideFooterPagination`, `hideFooterRowCount`) and never auto-hides.

There is also an in-repo demo that a default gate would have quietly broken:
`site/src/demos/CardGridVariations.jsx` renders `DATA.slice(0, 8)` at `pageSize={8}` — exactly
`totalPages === 1` — and it is the variation that exists to demonstrate `showPageSize={false}`. No
pixel baseline covers CardGrid, so nothing would have caught it.

### The shape that shipped

```ts
showFooter?: boolean | "auto";   // @default true
```

```js
const footerVisible = paginated
  && (showFooter === "auto" ? (totalPages > 1 || !pageKnowable) : showFooter !== false);
```

- **`true`** (default) reproduces today's tree *byte for byte* — the replaced condition was a tautology,
  so `showFooter !== false` is provably identical.
- **`"auto"`** is the single-page suppression the reporter asked for, as an opt-in.
- **`false`** never draws it, for a host bringing its own pager via `page`/`onPageChange`. It comes free
  with the union; on its own it would have been a prop nobody asked for, since it is strictly weaker
  than `pageSize={0}`.

Union-typed props have precedent in the same family: `Datatable.rowResize?: boolean | "row" | "all"`,
`width?: number | "auto"`.

**`|| !pageKnowable` is load-bearing, not defensive.** It reuses #461's own variable. Without it,
`"auto"` would hide the pager in exactly the two states where the total is *not knowable*:

- **`serverMode` without `rowCount`** — `total` falls back to the length of the page the host happened to
  send, so `totalPages` is permanently `1`. The mode that needs a pager most would never get one.
- **mid-`loading`** — the strip would flicker out and back on every page change.

This is the same trap #461 already documented a few lines above; re-deriving the condition without
reusing `pageKnowable` would have reintroduced it directly beneath the comment warning about it.

---

## Verified in a browser, on the built docs site

Two new variations on `/#/components/cardgrid` carry the behaviour, and Chromium was asked what it
actually rendered (1320x900, `site/dist` under `vite preview`):

| Case | Result |
| --- | --- |
| `pageSize={0}` over 13 rows | **13** cards, **0** `.twc-pagination` elements |
| `showFooter="auto"`, 40 rows, `pageSize={8}` | footer present, reading `1-8 of 40` |
| the same grid, searched for `Desks` | 8 matching rows -> one page -> footer **gone**, 8 cards still shown |
| the same grid, searched for `zzz` | 0 rows, footer gone - this is the case the default `true` keeps |

That last row is the trade-off the default protects, written down: with `"auto"` a search that finds
nothing loses the `0 of 0` line that tells the reader their query was the problem. It is why `"auto"`
is opt-in and `true` stayed the default.

The demo's own description originally told readers to search `Item 1`. That was wrong and the browser
check caught it: `Item 1` matches `Item 10`-`Item 19`, ten rows, which is still two pages at `pageSize=8`,
so the footer correctly stays. `Desks` is one of five categories over 40 rows, so it matches exactly 8 -
a single full page.

---

## Generalisation worth keeping

> **A tautological guard reads as a real one.** `paginated && totalPages > 0` looks like two conditions.
> `totalPages` is `Math.max(1, …)`, so it was one. When a gate never fires, check whether its operands
> can actually take both values.

> **An opt-in that can be reversed beats a default that cannot.** The deciding question for #613's
> second half was not "which rendering is nicer" but "which mistake can the consumer undo".

[#613]: https://github.com/EncryptionL/twico-ui/issues/613
