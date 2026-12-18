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
const paginated = pageSize > 0;   // reads the PROP (mirrors Datatable.jsx:2049)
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
  literally would fetch nothing — a server-side failure the component cannot see — so
  `CardGridQuery.pageSize` is documented as *"0 when pagination is off — treat it as no limit, not as
  fetch nothing"*.

  An earlier draft said this "matches Datatable's contract". When it was written it did not, and the
  gap was real enough to file as **#620** — now fixed, so the two components agree again. No consumer
  ever saw the divergence (both fixes land in the same release), but the history is worth keeping,
  because `CardGridQuery` is advertised as identical to Datatable's server query:

  | with `pageSize={0}`, in `serverMode` | emitted `pageSize` |
  | --- | --- |
  | CardGrid (`pageSize: paginated ? sizeVal : 0`), since #613 | **`0`** |
  | Datatable before #620 (`pageSize: sizeVal`, and `sizeVal = pageSize > 0 ? pageSize : 10`) | **`10`** |
  | Datatable after #620 (`pageSize: paginated ? sizeVal : 0`) | **`0`** |

  Datatable had been rendering unpaginated while asking its backend for ten rows. The visible symptom
  was worse than the query alone: with `paginated` false the footer takes its no-range branch and prints
  `<b>{totalRows}</b> rows`, so `serverMode` + `rowCount={5000}` + `pageSize={0}` displayed **"5,000
  rows" beside ten of them**, with no pager to reach the rest and no error anywhere. The prop's own doc
  has always read "0 disables pagination", so the coerced 10 was a contract violation, not a contract.

  `sizeVal` itself stays coerced on both sides — it is the divisor for `totalPages` and the multiplier
  for the footer's `from`/`to`, and a 0 there is a division by zero. Only what the components *emit*
  changed.

  **Migration — the one shape that breaks.** A `serverMode` adapter that interpolates the field
  literally (`LIMIT :pageSize`) and was passed `pageSize={0}` used to receive `10` and now receives `0`,
  which SQL reads as "fetch nothing". Both components' docs state the semantics — `CardGridQuery.pageSize`
  as *"0 when pagination is off (`pageSize={0}`) — treat it as \"no limit\", not as \"fetch nothing\""*,
  `DatatableQuery.pageSize` at more length since #620 — and the Datatable side adds the code form the
  CardGrid side leaves implicit:

  ```js
  const limit = query.pageSize || undefined;   // 0 -> no limit, not LIMIT 0
  ```

  The two type comments agree on meaning, not on wording: Datatable's is five lines and carries a
  `LIMIT :pageSize` example plus the pre-#620 history that CardGrid's one-liner has no counterpart for.
  This shipped as a `fix:` rather than
  a major: the only hosts affected are those pairing `serverMode` with `pageSize={0}`, a combination the
  docs steer away from in the first place (Datatable's own guidance pairs `pageSize={0}` with
  `virtualized`, a client-side pattern — asking a server for every row is the thing `serverMode` exists
  to avoid), and a host that had already compensated keyed off its own knowledge of the prop it passed,
  not off the literal `10`.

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
const minRpp = rppOptions.length ? Number(rppOptions[0].value) : 0;
const footerVisible = paginated && totalPages > 0
  && (showFooter === "auto"
    ? (totalPages > 1 || !pageKnowable || (showPageSize && total > minRpp))
    : showFooter !== false);
```

- **`true`** (default) reproduces today's tree exactly. An earlier draft of this page claimed
  `totalPages > 0` was a tautology and dropped it; that was **wrong**, and an adversarial review of the
  shipped commit caught it. `Math.max(1, NaN)` is `NaN`, not `1` — so that clause is the component's
  only NaN guard, and it is load-bearing on the default path. See "The clause that was not a tautology"
  below.
- **`"auto"`** is the single-page suppression the reporter asked for, as an opt-in. Its last clause
  keeps the footer alive while the per-page selector could still change something — see "The control
  that deleted itself".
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
nothing loses the footer's **`No results`** line — the one thing that tells the reader their query was
the problem rather than the data. (An earlier draft of this page called that line `0 of 0`; the count
span is `total === 0 ? "No results" : \`${from}–${to} of ${total}\``, and `from` is clamped to at least
1 whenever `total > 0`, so `0 of 0` is a string CardGrid can never render.) It is why `"auto"` is
opt-in and `true` stayed the default.

The demo's own description originally told readers to search `Item 1`. That was wrong and the browser
check caught it: `Item 1` matches `Item 10`-`Item 19`, ten rows, which is still two pages at `pageSize=8`,
so the footer correctly stays. `Desks` is one of five categories over 40 rows, so it matches exactly 8 -
a single full page.

---

## What an adversarial review of the shipped commit found

Both of these were in `377fa72`, both were caught by an independent review pass afterwards, and both
are fixed. They are recorded because the *reasoning* that produced them is the reusable part.

### The clause that was not a tautology

I replaced `paginated && totalPages > 0` with `paginated && showFooter !== false`, having argued that
`totalPages = Math.max(1, …)` can never be `≤ 0`. **`Math.max(1, NaN)` is `NaN`.** The identity
"`Math.max` with a literal `1` returns at least 1" holds for every input except the one that matters.

That makes the clause a NaN guard, and it is reachable from ordinary code:

```js
rowCount={parseInt(res.headers.get("X-Total-Count"), 10)}   // header missing or not CORS-exposed
```

`parseInt(null, 10)` is `NaN`; `rowCount == null ? rows.length : rowCount` does not coerce and
`NaN == null` is false, so `total`, `from`, `to` and `totalPages` all become `NaN`. Under the old gate
`NaN > 0` was false and the footer simply did not render. Under the new one the **default** path drew a
footer reading `NaN–NaN of NaN` with Prev *and* Next both enabled — every comparison against `NaN` is
false, so `disabled={page >= total}` and the `p < 1 || p > total` bounds check in Pagination both let
the click through, emitting a `NaN` page straight back to `onServerChange`. The guard is restored.

### The control that deleted itself

`"auto"` originally hid the footer whenever `totalPages === 1`. The per-page `<Select>` is rendered at
exactly one site — inside that footer. So on the page this very commit added to the docs site (40 rows,
`pageSize={8}`, options `[8, 12, 24, 48, 96]`), a user who opened "Per page" and chose 48 got one page,
which unmounted the footer, which took the selector with it. 8, 12 and 24 were then unreachable for the
life of the mount. That is the same objection this page raises against making the gate a default —
"unrecoverable" — reappearing inside the opt-in.

The fix keeps the footer while `showPageSize` is on and `total` still exceeds the smallest offer.
`rppOptions` is derived from the `pageSize` **prop**, not from the live `sizeVal`, so that floor does
not move when the user picks a bigger size.

---

## Generalisation worth keeping

> **"It can never be ≤ 0" is a claim about the domain, not the operator.** `Math.max(1, x) > 0` reads
> like a tautology and is one for every `x` except `NaN`. Before deleting a guard as dead, ask what the
> *non-numbers* do — `NaN` makes every comparison false, which is exactly how a guard earns its keep.

> **Hiding a container hides its contents.** `"auto"` was specified against the pager, but the footer
> also happened to be the only home of the page-size control. When a visibility rule targets a region,
> enumerate everything that lives in it.

> **An opt-in that can be reversed beats a default that cannot.** The deciding question for #613's
> second half was not "which rendering is nicer" but "which mistake can the consumer undo".

[#613]: https://github.com/EncryptionL/twico-ui/issues/613
