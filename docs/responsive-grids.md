# Responsive grids — `minChildWidth`, `maxChildWidth`, and the prop that was inert (#637)

`Grid`'s `minChildWidth` is the library's only responsive card-grid primitive, and `CardGrid` is built on
it. Until #637 it compiled to exactly one template:

```js
`repeat(auto-fill, minmax(min(${len(minChildWidth)}, 100%), 1fr))`
```

Two decisions are baked into that — `auto-fill` rather than `auto-fit`, and `1fr` as the max track — and
neither was reachable from the API short of overriding `gridTemplateColumns` through `sx`.

## 1. The reported symptom, and the narrower cause under it

`auto-fill` keeps every track it creates, filled or not. A grid in a wide container holding fewer items
than it has room for therefore strands them at one end, with the unused tracks rendering as reserved
whitespace. It reads as a layout bug rather than as "there is one item", and the one-item case is the
common one — which is what makes it easy to miss in development and easy to hit in use.

The cause underneath is narrower than the symptom and worth stating as its own fact:

> **`1fr` tracks total exactly the container, so `justifyContent` — a prop `Grid` already had — has no
> free space to distribute and is inert on a `minChildWidth` grid.**

Measured in Chromium at a 1536px container, `minChildWidth="22rem"` (352px), `gap: 24px`. Four tracks of
366px plus three 24px gaps is 1536px on the nose:

| template | 1 child | 3 children | 5 children |
| --- | --- | --- | --- |
| `auto-fill` + `1fr` *(before #637)* | x=0 w=366, 1170px slack | x=0 w=366, 390px slack | x=0 w=366 |
| …the same, plus `justifyContent="center"` | **x=0 w=366 — unchanged** | unchanged | unchanged |
| `auto-fit` + `1fr` | x=0 **w=1536** | w=496 each | x=0 w=366 |
| `auto-fit` + max `26rem` | x=0 w=416, 1120px slack | x=0 w=416, 240px slack | x=0 w=416 |
| …plus `justifyContent="center"` | **x=560 w=416 (centred)** | x=120 w=416 | x=120 w=416 |
| `auto-fill` + max `26rem` + center | x=120 w=416 | x=120 w=416 | x=120 w=416 |

Three things come out of that table:

- **`auto-fit` alone is a trap.** With `1fr` still the max, the surviving tracks absorb everything a
  collapsed track gave up: one child measured **1536px wide** — a full-container card whose content is a
  thumbnail and a title row. Worse than the complaint. This is why there is no bare `auto-fit` prop.
- **A bounded max is what makes `justifyContent` live.** Row 2 is the proof that the existing prop did
  nothing; row 5 is the same prop working, once the tracks stop eating the slack.
- **The `auto-fill` → `auto-fit` switch is load-bearing, not cosmetic.** Compare the last two rows: with a
  max but still `auto-fill`, one child sits at the **left edge of a centred three-track block** (x=120),
  not centred itself (x=560). The empty tracks are still there; they have just stopped stretching.

That last point is why `maxChildWidth` carries the switch rather than a second `fill` prop doing it: there
is no useful combination of "has a max" and "keeps empty tracks", and no useful one of "auto-fit" and "no
max" either.

## 2. What shipped

```jsx
<Grid minChildWidth="22rem" maxChildWidth="26rem" justifyContent="center" gap={3}>
  <Card />
</Grid>
```

→ `repeat(auto-fit, minmax(min(22rem, 100%), 26rem))`, one centred 416px card.

Purely additive — absent, the template is byte-for-byte what it was. `CardGrid` forwards both
`maxChildWidth` and `justifyContent` straight through to its `Grid`, because `CardGrid` is the component
the issue's repro is actually about: it is the library's card grid and it **always** has a
`minChildWidth` (its own `"18rem"` default), so every `CardGrid` holding one card reserved the rest of the
row. `justifyContent` comes along with the max because a bounded track with nowhere to put the freed
space is only half a fix — see row 4 of the table, where the card is still hard left.

### Two edges, measured rather than reasoned

- **Narrow containers still don't overflow.** The `min(…, 100%)` floor is kept on both templates. At a
  300px container, `minmax(min(22rem, 100%), 26rem)` resolves to a single 300px track with
  `scrollWidth === 300`, with one child or with three.
- **A max below the min is not an error.** Per the grid spec the max is floored by the min, so
  `minmax(min(22rem, 100%), 10rem)` lays out as 352px tracks — exactly the minimum. It renders fine and
  silently discards the prop, which is why it warns.

### The two dev warnings

Both failure modes are silent in CSS, so each says so once (`warnOnce`, dev-only, stripped in production):

| condition | message |
| --- | --- |
| `maxChildWidth` with no `minChildWidth` | `` `maxChildWidth` needs `minChildWidth` — it bounds that template's tracks and does nothing on its own. `` |
| numeric max below numeric min | `` `maxChildWidth` (N) is below `minChildWidth` (M) — CSS floors the max by the min … `` |

The second is deliberately narrow: two plain numbers are the only pair comparable without a unit resolver,
so a mismatch written as `"22rem"` / `"200px"` is left to this document.

## 3. `sx` still overrides the template, on purpose

The filer shipped an `sx` override of `gridTemplateColumns` as their workaround and asked that it keep
working. It does, and the ordering that makes it deterministic rather than a race is pinned by a test:
`Grid` spreads `...style` and then `...flatStyle` last, so **`sx` beats `style`, and both beat the
generated template**. Reversing those two lines fails `tests/issue-637.test.jsx`.

## 4. The precedence `CardGrid` documented backwards

Found while wiring the pass-through, and worth recording because the doc claimed the opposite for as long
as the prop existed. `Grid` gives **`minChildWidth` priority over `columns`** (`Grid.d.ts` says so, and
the code's ternary tests it first). `CardGrid` always supplies a `minChildWidth` — the `"18rem"` default.
So `CardGrid`'s `columns` prop is **inert on its own**; measured, `columns={3}` still lays out as
`repeat(auto-fill, minmax(min(18rem, 100%), 1fr))`. `CardGrid.d.ts` had read *"overrides `minChildWidth`
when set"*.

The doc is corrected and the behaviour is pinned by a test. The route to a fixed count on a `CardGrid` is
to null the default out:

```jsx
<CardGrid columns={3} minChildWidth={null} … />   // -> repeat(3, minmax(0px, 1fr))
```

Whether `columns` should instead *win* on `CardGrid` is a behaviour change to a shipped prop and is not
part of #637.

## 5. Prior art

`minChildWidth` is Chakra's `SimpleGrid` prop name and semantics. Per Chakra's docs and source, it emits
`repeat(auto-fit, minmax(<value>, 1fr))`, and its fixed `columns` emits `repeat(n, minmax(0, 1fr))` — the
same two templates Twico uses, which is where the name comes from. `auto-fit` + `1fr` is **row 3 of the §1
table**: the stretched-card version of the same problem this issue reports.

Twico differs in one measured way. Chakra's `minmax()` floor is bare; Twico's is `min(<value>, 100%)`. In a
300 px container with a 352 px floor (Chromium, measured alongside the §1 table):

| Template | Track | Child width | Overflows the 300 px box |
| --- | --- | --- | --- |
| `minmax(352px, 1fr)` (Chakra's shape) | `352px` | 352 | **yes, by 52 px** |
| `minmax(min(352px, 100%), 1fr)` (Twico's) | `300px` | 300 | no |

So the `min()` wrapper is not cosmetic, and `maxChildWidth` had to keep it — which is why the emitted
template nests `minmax(min(...), max)` rather than reading as a plain two-value range.

MUI has no counterpart to compare against: its `Grid` is a fixed 12-column system, so a responsive card
grid there is hand-written CSS. Neither library offers a bounded max, so there was no precedent to follow
for the new prop; `maxChildWidth` is named as the partner of the prop that already existed.

> Provenance: the Chakra emissions are from its published docs and source, not measured here — only the
> two CSS templates in the table above were run in a browser. The MUI statement is a reading of its API.

## See also

- [polymorphic-types.md](./polymorphic-types.md) — `Grid`'s `as`-driven prop/`ref` typing.
- [sx.md](./sx.md) — what `sx` compiles to, and the flat-vs-nested split the §3 ordering comes from.
- [cardgrid-pagination.md](./cardgrid-pagination.md) — `CardGrid`'s other props and its page clamp.
- `docs/qa-notes/Grid.md`, `docs/qa-notes/CardGrid.md` — the per-component QA records.
