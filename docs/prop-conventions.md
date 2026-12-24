# Prop conventions

The standard prop vocabulary across Twico UI. New or changed components MUST follow it so the
API is predictable — same concept, same prop name, same value set, everywhere. (Audited and
standardized 2026-06-18; this doc is the source of truth.)

## Sizing — `size`
- Canonical scale: **`"sm" | "md" | "lg"`**, default **`"md"`**. Every sized control supports all three
  — the former gaps `Slider`/`ColorPicker`/`FileUpload` (#220) and `DatePicker`/`DateRangePicker` (#201)
  now map `size` to their control height (`--control-h-*`; Slider scales track/rail/thumb, FileUpload the
  dropzone padding). `md` reproduces the previous fixed rendering exactly.
- Extra steps are allowed **only where domain-justified**, and only as a superset of the canonical
  three: Avatar/IconButton add `"xs"`; Avatar/Spinner add `"xl"`; Dialog/Container add `"full"`.
- Typography (`Heading`/`Text`) uses a font-size scale (`xs|sm|base|lg|xl|…`), not the control scale —
  that's a different axis and is named `size` intentionally.

## Color — `tone` (and rarely `color`)
- **`tone`** is the color/intent axis: the canonical exported **`Tone`** union
  (`"primary" | "success" | "warning" | "danger" | "info" | "neutral"`), default `"primary"` (Alert
  defaults `"info"`, Tag `"neutral"`, Rating `"warning"`). A component documents the subset it
  supports; it never invents new tone names. See [tone-variant-system.md](./tone-variant-system.md).
- **Reuse the exported tone types, don't re-derive them.** The package exports `Tone`, plus the
  purpose-built subsets `ActionTone` (Button/IconButton — brand/danger), `TextTone` (Text — roles +
  full scale), `ToastTone` (Toast), and `BarTone` (Progress/Timeline — scale minus `neutral`). Every
  component's `.d.ts` references one of these rather than inlining a literal union.
- **`color`** (freeform string) appears only where an *arbitrary* color is the point and overrides the
  tone: `Rating.color`, `Kanban` column color. `Spinner` uses `tone` like every other tone-driven
  control (`Spinner.color` is a **deprecated alias**, removed in 2.0). Do not add freeform `color` to
  new components — use `tone`.

## Fill — `variant`
- The visual-fill axis, orthogonal to `tone`. Vocabulary by component family: buttons
  `solid | soft | outline | ghost`; Badge/Tag/Alert `solid | soft | outline`; Card `elevated | outline | soft`;
  Tabs `line | pill`; Skeleton `text | circle | rect`. Default reproduces the prior single look.

## Controlled state — `value` / `defaultValue` / `onChange`
- Stateful controls take **`value`** (controlled) + **`defaultValue`** (uncontrolled) + **`onChange`**.
  Each types its own value (`string`, `number`, `Date | null`, `string[]`, `File[]`, …) — that's expected,
  not an inconsistency.
- **Composite controls** (Select, Combobox, MultiSelect, Slider, Rating, pickers) call
  `onChange(value)`. **Native-input wrappers** (Input, Textarea, Currency) call `onChange(event)` to
  preserve the native event, and may add a parsed callback (`Currency.onValueChange(value, formatted)`).
- **Every stateful control pairs controlled + uncontrolled** — the same `X` / `defaultX` split applies
  beyond `value`, using each control's domain prop name: Accordion `open`/`defaultOpen`, Tabs
  `value`/`defaultValue`, Stepper `active`/`defaultActive`, Carousel `index`/`defaultIndex`, Pagination
  `page`/`defaultPage`, Sidebar `collapsed`/`defaultCollapsed`, TreeView `expanded`/`defaultExpanded`
  **and** `selectedId`/`defaultSelectedId`, Menu/Popover `open`/`defaultOpen`. Native-input wrappers
  (Input/Textarea/Checkbox/Radio/Switch/Currency) inherit `value`/`defaultValue` (or
  `checked`/`defaultChecked`) from the DOM element. **Modal overlays** (Dialog, Drawer, CommandPalette)
  are controlled-only (`open` + `onClose`) by design; **Tooltip** is hover-driven (no `open` prop).

## Collections — `items` (and conventional domain names)
- The generic collection prop is **`items`** (Accordion, Tabs, List, Menu, Timeline, Sidebar, Breadcrumb,
  TreeView). Each types its own item shape.
- Conventional domain names are kept where they read better: `options` (Select/Combobox/MultiSelect),
  `rows` + `columns` (Table/Datatable), `steps` (Stepper), `commands` (CommandPalette), `links` (Navbar).
- Select, Combobox, and MultiSelect share one exported **`Option`** / **`OptionGroup`** type (from
  `components/inputs/options.d.ts`); the per-component names (`SelectOption`, `ComboboxOption`, …) stay
  as structural aliases, so an `Option[]` value type-checks against all three. (CurrencyField's
  `CurrencyOption` is a deliberately narrower, separate shape.)

## Overlays — `open` + close handler, `placement`/`side`
- Disclosure overlays (Menu, Popover) are controllable: **`open` + `onOpenChange`**.
- Modal overlays (Dialog, Drawer, CommandPalette) take **`open` + `onClose`**.
- Positioning: `placement` (Popover/Select) / `side` (Drawer) / `align` (Menu/Popover). Edge/alignment
  values are **logical** (`start`/`center`/`end`) so they mirror under `dir="rtl"`; physical names
  (`left`/`right`/`top`/`bottom`) are used only where the prop *deliberately* names a physical edge
  (Drawer `side`), with logical `start`/`end` offered alongside.

## Alignment — `align` / `justify`
- **`align`** → `align-items` on both `Stack` and `Grid` (consistent).
- **`justify`** diverges by necessity (#216): on **`Stack`** it's `justify-content` (main-axis
  distribution, e.g. `"space-between"`); on **`Grid`** it's `justify-items` (per-cell alignment) —
  flex has no `justify-items`, so Stack's had to be content. `Grid` also exposes `justifyContent`
  (track distribution) and `alignContent`. To make the per-cell axis explicit, **`Grid` now takes a
  `justifyItems` prop** (the canonical name; `justify` stays a backward-compatible alias, and the
  explicit prop wins when both are set). Both `.d.ts` carry a ⚠️ note about the divergence. A future
  major could repoint `Grid.justify` → `justify-content` to fully unify the name (breaking).

## Field props
- **`label`** is a visible field label → `React.ReactNode`. An **accessible name** (rendered into
  `aria-label`) is a `string` (`Spinner.label`, `Datatable.label`) — different concept, different type.
- `hint` and `error` are `React.ReactNode`; `required`, `disabled` are `boolean`; `placeholder` is a string.
- **`required` renders a `.twc-field__req` asterisk** on the visible label (and sets `aria-required` on
  the control) across *every* labeled control — including the toggles Checkbox/Radio/Switch (#219), which
  previously only set `aria-required`. No asterisk is drawn when there is no visible `label`.
- **`focusableWhenDisabled`** is the shared name for "disabled, but still reachable by keyboard": it
  renders `aria-disabled` in place of the native attribute so a `Tooltip` explaining *why* can be read
  from the keyboard, while the activation stays blocked. Eight carriers: `Button`/`IconButton` since
  #398, `Checkbox`/`Radio`/`Switch` since #585, `MultiSelect` since #636, and `Select`/`Combobox` since
  #644 — plus `RadioGroup` since #642, which **forwards** a group-level default to the `Radio`s it builds
  rather than carrying one of its own. Named rather than counted, so the number stays checkable — but
  check it with `grep -rl 'focusableWhenDisabled = false' components/`, the **destructure default**, which
  returns exactly these nine files. A review caught the first version of this line citing
  `grep -rl focusableWhenDisabled components/` instead: that returns 26 files across ten components,
  because it also matches every `.d.ts` and `.prompt.md`, and `data-display/CardGrid.jsx`, which only
  mentions the prop in a comment explaining why it does *not* pass it down. A check that over-counts by
  three components is not a check. See `docs/overlays.md` for the full contract and its divergences from
  native `disabled`.
  - **MultiSelect is the first text-entry carrier**, and that costs two things the toggles did not need.
    It also renders `readonly`, because `aria-disabled` is a promise to assistive tech while the input
    is a live text field again — paste, drop, IME and autofill all reach one without a keydown. And it
    needs a focus ring of its own: that component borrows its focus indicator from `[data-open="true"]`
    and a soft-disabled field never opens, so the JS alone would have been a tab stop with no visible
    focus. `Combobox` (#644) is the second text-entry carrier and needed both, unchanged.
    See `docs/selects.md` §2d and §5.
  - **Two more things a carrier audit should check**, both found on `Select`/`Combobox` at #644 and
    neither visible from the diff. (1) **Where the disabled *appearance* is keyed.** `Select`'s hung off
    `:disabled`, the native attribute, so taking it away left a soft-disabled trigger looking fully
    enabled while refusing everything. **This was the wrong conclusion** - #644 fixed it by adding
    `[aria-disabled="true"]` beside the native selector, and #646 measured what that cost: `aria-disabled`
    is an attribute a caller hands the component through `{...rest}`, so keying an appearance on it means
    `<Select aria-disabled="true">` with no `disabled` prop takes the full disabled look (opacity 0.7,
    not-allowed, sunken background, all measured in Chromium) and still opens. A disabled *appearance*
    must key on a `data-` attribute computed from the prop - which is also what "the others never had the
    hazard" was too generous about: `Combobox`'s not-allowed cursor and both text carriers' soft-disabled
    focus rings keyed on `aria-disabled` too. All re-keyed; see `docs/selects.md` §6.2.
    (3) **Which direction the attribute can be bent.** #646 found the forge above and, measuring it, its
    mirror on all eight carriers: a caller could pass `aria-disabled={false}` to a genuinely soft-disabled
    control and have it announce itself ENABLED while refusing everything and carrying no native attribute
    either. The rule on every carrier is now the one `aria-invalid` already used -
    `softDisabled ? true : (rest["aria-disabled"] ?? undefined)`, after the spread - so the component's own
    positive state cannot be contradicted while a caller's value still passes through where it asserts
    none. That pass-through is load-bearing: `CardGrid` hands a `Checkbox` a bare `aria-disabled` for a
    refused card (#582). On the text carriers `readOnly` follows the same rule.
      `Button`/`IconButton` keep their *appearance* on `[aria-disabled="true"]` deliberately, because
    there the rule carries `pointer-events: none` with it, so a caller asserting the attribute gets a
    control that is pointer-inert as well as dimmed - a widely-used idiom rather than a lie the library
    invented. Keyboard activation still reaches a forged one. Recorded, not fixed: fixing it means taking
    the idiom away. (4) **That a refused control refuses without *consuming*.** Every guard can
    test the `disabled` prop correctly and still call `e.preventDefault()` on the way past — measured on
    a soft-disabled `Combobox` with its key guard removed, `Enter`, `ArrowDown`, `ArrowUp` and
    `Backspace` all came back `defaultPrevented`. Swallowing `Enter` on a control the prop just made
    keyboard-reachable cancels implicit submission of the enclosing form.

### A row of fields — `reserveFooter` (#494)

A field grows a footer lane (`.twc-field__footer`, or a bare `.twc-field__hint` / `.twc-field__error`)
only when it has something to say. In a **column** that is invisible. In a **row** it is a trap:

```jsx
<Stack direction="row" gap={2} align="flex-end" wrap>
  <Select label="Filter" … />
  <Select label="Comparison" hint="Matches anywhere in the value." … />   {/* taller than its siblings */}
  <Input  label="Value" … />
</Stack>
```

`align="flex-end"` lines the three up by their **bottoms**, so the hinted field's control sits a
footer's height above its neighbours — measured at **25 px** in the shipped demo. Nothing in the JSX
suggests it: the hint is a caption, and it moves a *different* control.

`align` is not the escape hatch. `flex-end` is correct while the children are the same height, which is
the normal case; `flex-start` lines up the **labels** instead, so the controls part company as soon as
one label wraps at a narrow width — which `wrap` makes likely.

**`reserveFooter` keeps the lane open even when empty.** Set it per field, or once on any ancestor:

```jsx
<Stack direction="row" align="flex-end" wrap data-reserve-footer>   {/* ← whole row */}
<Select label="Filter" reserveFooter />                             {/* ← one field */}
```

Prefer the ancestor form in a row. With a per-field prop alone, adding a field later and forgetting it
brings the misalignment straight back — which is the footgun, not the pixels.

Two implementation notes worth keeping:

- The lane is held open by **generated content** (`::after { content: "\00a0" }`), so it matches the
  real footer by construction — same font metrics, same flex `gap` — rather than by a height that
  drifts when `--text-xs` or `--space-1-5` changes. Whitespace-only generated content is not announced,
  so it adds nothing to the accessibility tree.
- `:has()` decides whether a footer is already present, so **no component has to report it**. That is
  why this is one CSS rule plus a prop, rather than a `data-has-footer` threaded through 14 components.
- In the source the escape must be written `\\00a0`: the CSS lives in a JS template literal, where
  `\00a0` is a legacy octal escape (esbuild rejects it) and `\0` would embed a real NUL byte — which
  has made a file in this repo unreadable as text before. Guarded by `tests/reserve-footer.test.jsx`.

`error` has the same effect as `hint`, and a validation message that appears conditionally is a row
that jumps out of alignment conditionally — worse than one that never aligns. Reserve the lane on any
row whose fields can show an error.

#### Where `reserveFooter` stops, and `FieldRow` (#508)

`reserveFooter`'s selector is `.twc-field`. A **non-field control in the same row** — a `Menu`
trigger, a `Button`, an `IconButton` — has no footer to reserve and no `.twc-field` root, so it still
rides up by a footer's height the moment a sibling field grows one. An "insert at the cursor" button
beside the box it writes into, or a remove button at the end of a condition row, make *a row of
fields plus one control* at least as common as a row of fields alone — so #494 as shipped could not
be adopted by either of the rows that prompted it.

**`FieldRow` owns the row** instead of asking every child to opt in:

```jsx
<FieldRow>
  <Input label="…to this value" error={tooLong ? "28 characters; the limit is 24." : undefined} />
  <Menu items={items} trigger={<Button size="sm" variant="outline">Insert</Button>} />
</FieldRow>
```

Each child sits in a cell that is a flex column ending in a footer lane, so everything aligns by its
*control* box whatever the child is. A `.twc-field` child reserves its own lane through the ancestor
selector above (the row carries `data-reserve-footer`); a cell holding anything else gets the lane
from the cell. Both are built the same way — generated content at `--text-xs` after the same
`--space-1-5` gap — so they match a real footer by construction. `:has()` decides per child, so a
field that already has a `hint` or `error` keeps its own footer and gets no extra lane.

Fields get `flex: 1` and plain controls `flex: 0 0 auto`, which absorbs the `<Box sx={{ flex: 1 }}>`
wrappers such a row would otherwise need. `null`/`false` children are dropped rather than left as an
empty cell that would still draw a lane and take part in the gap.

**Why not just widen the CSS to `.twc-btn`?** A button's `::after` lands *inside* its box and simply
makes the button taller; offsetting it would need `margin-block-end` with the lane expressed as a
computed length — the pixel guess #494 deliberately avoided, moved into the library. The cell keeps
the lane content-derived.

For a row the host already lays out itself, `<Field reserveFooter>` around the control still works
and gives a real lane with identical metrics.


> **Reworked in #519.** The first cut of `FieldRow` ran *two* lane mechanisms: it set
> `data-reserve-footer` on the row (switching on the **descendant** rule above) *and* had each cell
> draw its own `::after` when `:has(> .twc-field)` — a **direct-child** test — failed. Those two
> disagree for a field behind a `Tooltip` or a host `<div>`, which satisfies the first and fails the
> second, so it drew **both** lanes and rode up 24px: #508 again, from the other direction.
> `FieldRow` now sets no attribute and the cell owns the only lane, tested at any depth. If a host
> sets `data-reserve-footer` on an ancestor *above* a `FieldRow` — the pattern documented here — the
> row suppresses the inherited lane with
> `.twc-fieldrow .twc-fieldrow__cell .twc-field:not([data-reserve-footer])::after { content: none; }`
> at (0,4,1), so the two compose to exactly one lane instead of two. A field that opts in *for
> itself* keeps its own, and its cell draws none.
>
> Note for anyone editing the lane: the `[data-reserve-footer] .twc-field` rule is duplicated
> **verbatim in sixteen** scoped stylesheets, because each component ships its own CSS and several
> re-declare the whole `.twc-field` family. Change all sixteen or none — a partial edit means two
> fields in the same row disagree about their footer by 18px. `tests/fieldrow-natural-roots.test.jsx`
> asserts they stay byte-identical, and pins the count.
## Reduced motion & AT state
- Every animated component collapses its motion under `@media (prefers-reduced-motion: reduce)` (WCAG
  2.3.3) — including Button's ripple, the Tabs indicator, Accordion panels, the Carousel track, and Toast
  slide-in (#218). A loading Spinner is the deliberate exception (its spin conveys state).
- Nav-style active indicators expose state to AT, not just visually: the Carousel's active dot now sets
  `aria-current="true"` (#217), matching Pagination/Breadcrumb/Stepper.
- Toasts announce via **persistent live regions** on `ToastProvider` — a polite + an assertive
  `aria-live` region that exist *before* any toast is pushed, into which each toast's text is mirrored
  (danger/warning → assertive, else polite) — rather than relying on the dynamically-inserted card (WCAG
  4.1.3, #209). Provider-rendered cards therefore carry `role="group"`; a standalone `<Toast>` (no
  provider) keeps its own tone-derived `alert`/`status` role.

## Passthrough & polymorphism
- Every component spreads `...rest` and accepts `className` + `style`, but **`...rest` does not always
  land on the ROOT** (#471). For the input family the root is the field wrapper (`.twc-field` / `.twc-input`
  / `.twc-cur`) while `id` and the whole `{...rest}` - `style` included - go to the inner control, so
  `<Combobox style={{ width: 320 }} />` sizes the `<input>`, not the field. `className` does go to the
  root. The docs site states the real target per component in its prop table, generated from the
  component category by `site/scripts/enrich-props.mjs`. Inline `style` and `className` never override
  component-controlled `data-*`/`aria-*` (those are placed after the spread). That sentence was true
  of the components anyone had checked and false of 34 others; it is now enforced for all 97 by
  `tests/attribute-ownership.test.jsx` rather than asserted here - see `docs/attribute-ownership.md`.
  - **Seven controls are the other way round, and two ARIA keys are pulled out of `{...rest}` for them**
    (#647). `ColorPicker`, `DatePicker`, `DateRangePicker`, `DateTimePicker`, `FileUpload`, `Slider` and
    `TimePicker` spread `rest` onto the **root** wrapper while the element that takes focus is inside it.
    So `aria-describedby` and `aria-invalid` are destructured out by name and merged onto that inner
    element instead: on the root they landed on a `role`-less div where assistive tech never read them,
    and in the `aria-invalid` case contradicted the control one element up. Everything else in `rest`
    still goes to the root. `docs/selects.md` §6.3 has the rendered census.
  - **"After the spread" is not the whole rule.** For a value a caller can legitimately supply, the
    component writes a MERGE after the spread rather than a raw value: `aria-describedby` concatenates
    (it is an id reference list) and `aria-invalid` / `aria-disabled` / `readOnly` pass a caller value
    through only where the component asserts no positive state of its own. A raw write after the spread
    discards the caller silently, which is how three toggles came to drop `aria-invalid` entirely (#647).
  - **The rule is now enforced over every export, not restated per component (#650, #652, #653).**
    Three releases fixed the components their issues named and then guarded the list they had just
    enumerated, so each round found the members that list did not contain - a relocation re-keyed from
    `aria-disabled` to `data-disabled`, two under-counts, and the whole chart family, which no issue
    ever named. `tests/attribute-ownership.test.jsx` takes both of its inputs from the library instead:
    the population is every renderable export of `src/index.ts`, and the vocabulary is every
    `(class, attribute)` pair the component CSS actually selects on. Before adding a `data-*` or
    `aria-*` write to a component, you do not need to consult this file - write it after the spread and
    the guard agrees. The only entries that may precede it are the five deliberate pass-throughs and
    two caller-overridable defaults the guard names. `docs/attribute-ownership.md` is the record.
- Polymorphic components take **`as`** (`Box`, `Stack`, `Container`, `Grid`, `Text`, `Heading`, `Code`),
  typed as the exported **`PolymorphicAs`** (`React.ElementType`) so it accepts both a tag name
  (`as="section"`) and a React component (`as={Link}`), whose props flow through `{...rest}`.
  `Button.as` is restricted to `"button" | "a"` because only those two are supported.
- **A consumer handler COMPOSES with the internal one, it does not replace it (#452).** Where a
  component attaches its own `onKeyDown`/`onMouseEnter`/... to the same element it spreads `...rest`
  onto, the handler is wired **after** the spread through `compose()` (`components/_compose.js`): the
  consumer's handler runs first, then the component's, unless the consumer calls `preventDefault()`.
  That one call is the documented opt-out. Spreading `...rest` after an internal handler instead lets
  a same-named prop silently delete it - `<Menu onKeyDown={log}>` used to lose every bit of keyboard
  navigation, `<Carousel onMouseEnter={log}>` its autoplay pause - with nothing warning. Components
  with composed handlers via `compose()` today: Menu, Tooltip, TreeView, ToggleGroup and Carousel.
  Popover and Select follow the same contract but inline it on a single handler each (they call the
  consumer's handler and bail on `defaultPrevented`) rather than importing the helper.
  Note the asymmetry with the attribute rule above: a consumer handler composes, while a consumer
  *attribute* no longer wins by default. It used to - this line read "non-handler entries in
  `...rest` still win" - and `tests/attribute-ownership.test.jsx` now denies exactly that across
  the whole barrel. `role` and `aria-label` are still overridable, but by name, as entries in the
  guard's two exception sets, not because `...rest` happens to come last. See
  `docs/attribute-ownership.md`.

### `ref` — forward it with `forwardRef`, never off `...rest` (#488)

A component that honours a caller's `ref` must be a **`React.forwardRef`**, and its `.d.ts` must say so:

```ts
export declare const Input: React.ForwardRefExoticComponent<
  InputProps & React.RefAttributes<HTMLInputElement>
>;
```

**Do not read `rest.ref`.** React 19 passes `ref` through as an ordinary prop, so it *looks* like it
works; React 18 strips it out of props for a plain function component, so the same code is a silent
no-op there and React logs *"Function components cannot be given refs"*. With peers at `react >= 18`
that is half the supported range. This is exactly how #488 happened: `Input` merged `rest.ref` with its
internal `clearable` ref, which read as deliberate, while the type could not express `ref` at all — so
`<Input ref={…} />` was `error TS2322` on every React version, and would have done nothing on React 18
even if it had compiled.

Where the component also keeps an **internal** ref (`Input` needs one for `clearable`'s native value
setter), merge rather than choose:

```jsx
const inputRef = React.useRef(null);
const setRef = React.useCallback((node) => {
  inputRef.current = node;
  if (typeof ref === "function") ref(node);
  else if (ref && typeof ref === "object") ref.current = node;
}, [ref]);
```

Where the forwarded ref and an internal ref want the **same** element — `Checkbox`'s input, `Select`'s
trigger, `Combobox`'s and `MultiSelect`'s input, `Code`'s root — use **`useMergedRef`**
(`components/_ref.js`) rather than picking one. It also handles the React 19 cleanup-callback
protocol and releases the internal handles, which is the part that is easy to get wrong by hand.

Components that forward a ref today: `Anchor`, `Button`, `Checkbox`, `Code`, `Combobox`, `FileUpload`,
`Form`, `IconButton`, `Image`, `ImageViewer`, `Input`, `Kbd`, `Label`, `MultiSelect`, `Pre`, `Radio`,
`Select`, `Switch`, `Textarea`, `VisuallyHidden`, plus the polymorphic `Box`, `Container`, `Grid`,
`Stack`, `Heading`, `Text` — whose `PolymorphicComponent<Own, D>` type already carries
`ref?: PolymorphicRef<D>`, so they need no separate `RefAttributes`.

**The remaining ~54 are in a half-state, and it is worth being precise about it rather than
claiming they are clean.** On React 19 `ref` is an ordinary prop, so a plain function component that
spreads `{...rest}` onto a host element forwards a ref *implicitly* without ever naming it —
`<Button ref={r} />` really does land on the `<button>`, and `<Checkbox ref={r} />` on the `<input>`.
On React 18 the same code forwards nothing and React logs *"Function components cannot be given
refs"*. Their types deny `ref` in both cases. So they are not "honest", they are **#488 again in
implicit form**: works on one supported major, silent on the other, denied by the type on both.

Note the detector that matters. Grepping for `rest.ref` finds only the *explicit* case — it is what
`Input` happened to do, and auditing by that string alone will report a clean surface that is not
clean. The behavioural question is **"does `{...rest}` reach a host element?"**, which is true of most
of the library.

Nothing is broken today that was not broken before, so this is not a regression — but a component
that is *meant* to take a ref should be a `forwardRef` with the matching declaration, not left to
React 19's implicit pass-through. #490 converted the nine with a realistic imperative use case
(`Button`, `IconButton`, `Select`, `Checkbox`, `Switch`, `Radio`, `Combobox`, `MultiSelect`, and
`Code`, whose missing declaration was an oversight); the rest are deliberately left, since each one
is a permanent addition to the public API and most have no reason to expose their DOM node.

Guards: `tests/input-ref-forwarding.test.jsx` covers the runtime contract in both directions and pins
the implicit-forwarding behaviour above so a future React change cannot move it silently; the
compile-time contract lives in the `tests/types/` fixtures (`input-ref.tsx`, `textarea-ref.tsx`).

**Two side-effect rules come with `forwardRef`, and both cost real bytes (#489).** A component that is
a `const` bound to a call expression is only tree-shakeable if the call is annotated, and a
module-scope property assignment pins it regardless:

```js
export const Thing = /*#__PURE__*/ React.forwardRef(function Thing(props, ref) { … });
// and NO `Thing.displayName = "Thing"` — the named render function already names it for DevTools
```

`export function Thing()` is a function *declaration*, which bundlers drop unconditionally;
`export const Thing = React.forwardRef(…)` is a *call*, which they cannot prove is side-effect-free.
Converting one to the other without the annotation silently pins it into every consumer bundle — that
is how #488 cost 1.16 kB while CI stayed green. Measured over the whole library: the 15 missing
annotations were worth ~1.45 kB per single-component entry, and the 14 stray `displayName`
assignments ~6 kB more. Button-only went 11.01 → 3.39 kB and Card-only 9.42 → 2.72 kB brotli.

`npm run size` does **not** catch either on the commit that introduces it — it only fails once some
later change tips a budget over. `tests/forwardref-pure-annotation.test.js` is the guard that does,
and it also checks the annotation survives into both built bundles.

## Deprecation policy
- A superseded prop is marked `@deprecated since <minor>, removed in <major> — use ``X``` in its
  `.d.ts`, keeps working until that major, and the canonical (non-deprecated) name always wins when
  both are set.
- In development the component calls `warnOnce` (the shared `components/_warn.js` helper) the first
  time **only** the deprecated prop is supplied — a single, deduped `console.warn` that no-ops in
  production. Current deprecations: `Spinner.color` → `tone` (#222 — realigned to the shared `tone`
  vocabulary), `EmptyState.bordered` → `border`, `Pagination.showJumper` → `showPageJumper` (all
  removed in 2.0).

## Events
- Handlers are `onX` camelCase. The common ones: `onChange`, `onClick`, `onClose`, `onOpenChange`,
  `onFocus`, `onKeyDown`. Domain callbacks follow the same shape (`onRowClick`, `onCardMove`, `onStepClick`, …).
