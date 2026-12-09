# Polymorphic component types (`as`)

Eight components change their rendered element via an `as` prop: **Box**, **Stack**, **Grid**,
**Container** (layout), **Text**, **Heading** (typography) and — since #574 — **Badge**, **Tag** (the two
status primitives). Since #55 the TypeScript types are fully **polymorphic** — the accepted props and the
`ref` type are inferred from `as`.

Badge and Tag joined late because they read as an oversight rather than a decision: a badge is very often
the clickable thing in a cell — a version chip, a record id, a status that links to what it describes — and
`<span>`-only meant every such site grew a wrapper. Three costs, and the third is the one that is hard to
get right by hand: an extra DOM node per badge in cells that already hold several; two non-obvious resets
(`display: inline-flex` and `text-decoration: none`, or the anchor's own layout and underline leak
through); and **no focus ring of its own**, because the focusable element was the wrapper, not the badge.
A design system should own that, and with `as` it does — `.twc-badge:focus-visible` and
`.twc-tag:focus-visible` now live in the component's own stylesheet.

One pairing is worth knowing about: `Tag` renders its remove control as a nested `<button>`, so a
**focusable** `as` (`as="button"` above all) nests interactive content — invalid HTML, and a tab stop
inside a tab stop. A dev-only `warnOnce` fires for the intrinsic cases. It is not refused, because the
pairing still renders and refusing would turn a working-looking call site into a runtime hole;
`as={Link}` is the common case and composes with the remove button.

```tsx
<Box as="a" href="/docs" ref={anchorRef} p={4} />   // href/target/rel typed; ref is HTMLAnchorElement
<Stack as="button" type="submit" disabled />         // button-only attrs typed
<Text as={RouterLink} to="/home" size="lg" />        // RouterLink's own props typed
```

## The type kit

Lives in [`components/_types.d.ts`](../components/_types.d.ts) (types only, no runtime) and is
re-exported from the package root so consumers can reuse it when wrapping a primitive:

| Type | Purpose |
| --- | --- |
| `PolymorphicRef<C>` | The `ref` element type for `as={C}` (e.g. `HTMLAnchorElement` for `"a"`). |
| `PolymorphicProps<C, Own>` | `Own` props merged over `C`'s intrinsic props + `as?: C` (own props win on a name clash). |
| `PolymorphicPropsWithRef<C, Own>` | The above plus a correctly-typed `ref`. |
| `PolymorphicComponent<Own, D>` | The callable component type; default element `D`. |

Each primitive exports an `XOwnProps` interface (its non-polymorphic style props) and a generic
`XProps<C = "div">` alias, plus the value typed as `PolymorphicComponent<XOwnProps, D>`:

```ts
export interface BoxOwnProps { p?: number | string; bg?: string; /* … */ }
export type BoxProps<C extends React.ElementType = "div"> = PolymorphicPropsWithRef<C, BoxOwnProps>;
export declare const Box: PolymorphicComponent<BoxOwnProps, "div">;
```

The runtime is a plain `React.forwardRef` in the sibling `.jsx`; the `.d.ts` is the type contract.

## Why two call signatures

`PolymorphicComponent` deliberately declares **two overloads** rather than one generic signature:

```ts
export interface PolymorphicComponent<Own, D extends React.ElementType> {
  (props: Merge<React.ComponentPropsWithoutRef<D>, Own> & { as?: never; ref?: PolymorphicRef<D> }): React.ReactElement | null;
  <C extends React.ElementType>(props: Merge<React.ComponentPropsWithoutRef<C>, Own> & { as: C; ref?: PolymorphicRef<C> }): React.ReactElement | null;
  displayName?: string;
}
```

A single `<C extends ElementType = D>` signature *looks* correct but regresses checking: when `as`
is omitted JSX has nothing to infer `C` from and falls back to the **`ElementType` constraint**,
whose component branch is `(props: any) => …` — so the props type widens to `any` and even the
component's **own** props stop being checked (`<Text size={5} />` would compile). The first overload
pins the no-`as` case to the concrete default element `D`; the second (requiring `as: C`) handles
the explicit case. This keeps prop-checking strict in both directions.

**Known soft spot:** none — the overloads close the gap. (Earlier drafts that used a single generic
signature accepted anchor-only attrs like `href` on a default `<Box>`; the two-overload form rejects
them.)

## Verification

Compile-only fixture: [`tests/types/polymorphic.tsx`](../tests/types/polymorphic.tsx), checked by
`npm run typecheck` (the root `tsconfig.json` includes `tests/types`). It asserts the positive cases
above and, with `@ts-expect-error`, that these are rejected:

- `href` on a default `<Box>` (div has no `href`)
- `size={5}` on `<Text>` (own token union excludes `number`)
- `disabled` on `<Box as="a">` (button-only attribute)
- an `HTMLButtonElement` ref on `<Box as="a">` (ref element mismatch)
- `<Box as={CustomLink} />` missing `CustomLink`'s required `to` prop

## Runtime note

The runtime already sanitizes consumer-supplied `href`/`target`/`rel` (scheme allow-list) whenever a
primitive renders an anchor — see [security.md](./security.md) and `safeHref`. For the six originals
the type change was purely additive and did not alter emitted JS.

**Badge and Tag needed runtime changes, not just types**, and the first pass at #574 shipped without
them — caught by review, not by any guard:

- **`safeHref`.** Making a component able to *be* the anchor puts it on the same trust boundary as
  every sibling, and §4.5 says so explicitly. React blocks `javascript:` on its own, so the gap was
  narrower than it looks and wider than it sounds: `data:text/html,…` and `vbscript:` passed straight
  through. The sentence above was already in this file, describing a guarantee Badge and Tag did not
  yet honour the moment they were added to the list.
- **`type="button"`.** A bare `<button>` defaults to `type="submit"`, so `<Badge as="button">` inside
  a form submitted it on click. `Button` and `IconButton` both default this for the same reason. It is
  applied before `{...rest}`, so a consumer who wants a submit chip can still ask for one.
- **The font reset.** `button.twc-badge { font: inherit }` looked like a tidy reset and was a bug:
  at `(0,1,1)` it outranks `.twc-badge` at `(0,1,0)`, so it reset the badge's own `font-size`,
  `font-weight` and `line-height` to the page's — a button badge rendered at body size in body weight,
  spilling out of a 22px pill. Only `font-family` needs inheriting; the class already sets the rest,
  and those beat the UA button styles unaided.
