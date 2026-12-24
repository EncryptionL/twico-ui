# Overlays — the shared modal pattern

`Dialog`, `Drawer`, `CommandPalette`, and `Sidebar` (in its off-canvas `overlay`
mode) are **modal overlays**: they portal to `document.body`, animate in *and* out,
lock body scroll, trap focus, and close on `Escape` / backdrop. This doc records the
pattern and the two hooks these components share.

## The pattern

All three follow the overlay conventions from [CLAUDE.md §5](../CLAUDE.md):

- **Portal to `document.body`** so the overlay escapes any ancestor with
  `transform` / `filter` / `backdrop-filter` (which would otherwise become the
  containing block for `position: fixed` — the docs-site navbar's `backdrop-filter`
  bit us here). Rendered client-only, so there is no hydration mismatch.
- **Mount only while open**, then stay mounted through a `var(--duration-exit)`
  exit animation driven by a `data-state="open" | "closed"` attribute, and unmount
  on a 170 ms timeout kept in lockstep with that token. `prefers-reduced-motion`
  collapses the animations to ~1 ms.
- **Lock body scroll** while open (restore the previous `overflow` on close).
- **Focus management:** move focus inside on open, cycle `Tab`/`Shift+Tab` within
  the panel, and restore focus to the trigger on close.
- **Dismissal:** `Escape` closes; a backdrop `onMouseDown` with an
  `e.target === e.currentTarget` guard closes (unless `closeOnBackdrop={false}`).

## The two extracted hooks (#177)

The focus-trap and portal logic was hand-rolled — and drifting — in all three
components. It now lives in **`components/_overlay.js`** and is exported publicly as
`useFocusTrap` / `usePortal`. `Sidebar`'s off-canvas mode (#138) reuses the same two
hooks rather than re-deriving the pattern.

### `useFocusTrap(ref, active = true, { restoreFocus = true } = {})`

- On **activate** (`active` becomes `true`): saves `document.activeElement`, then
  focuses the first focusable inside `ref.current` (or the container itself).
- While active: a document `keydown` listener cycles `Tab` / `Shift+Tab` within the
  region's *visible* focusables (`offsetParent !== null`).
- On **deactivate**: restores focus to the saved element unless `restoreFocus:false`.
- It does **not** own `Escape` — closing is component-specific, so each overlay keeps
  its own tiny Escape handler.

> **Gotcha — this is a passive effect, not a layout effect.** React restores focus to
> the *pre-commit* active element during the commit's layout phase. A focus-restore
> done in `useLayoutEffect` therefore gets clobbered (React re-focuses the old element
> *after* our restore). Running the restore in a passive `useEffect` — which fires
> after React's own restoration — makes it win. (Verified by `tests/useFocusTrap.test.jsx`.)

### `usePortal()`

Returns a stable `render(node)` callback that portals `node` to `document.body`, or
`null` on the server (no `document`). Centralizes the `createPortal` derivation the
three overlays each repeated.

### `useScrollLock(locked)` and `useInertBackground(ref, active)`

Added to `_overlay.js` in the a11y pass (#115/#116). `useScrollLock` is the one
**refcounted** body scroll-lock — nested/out-of-order overlay opens don't clobber each
other's saved `overflow`, and it compensates for the scrollbar gutter on the 0→1
transition so the page doesn't shift. It's re-exported publicly as `useScrollLock`
(moved out of `hooks/index.js`; the public API and its `.d.ts` are unchanged).
`useInertBackground(ref, active)` marks every sibling of the overlay's portal subtree
`inert` + `aria-hidden` while active, so a screen-reader virtual cursor / mobile swipe
can't reach the page behind a `Dialog`/`Drawer`. `Popover` also now reuses `useFocusTrap`
(with `restoreFocus:false`, since it owns a conditional restore) and is `aria-modal`.

## Why `components/_overlay.js` and not `hooks/index.js`

CLAUDE.md §5 says components import only `react` / `react-dom`, the shared internal
helpers (`_styles.js`, `_warn.js`, and now `_overlay.js`), and composite siblings —
**never** the public `hooks/` barrel. So the implementations live in the internal
`components/_overlay.js`, the overlays `import { useFocusTrap, usePortal } from
"../_overlay.js"`, and `hooks/index.js` re-exports them as the public API (mirroring
how it already re-exports `warnOnce`'s neighbours). This keeps the components
self-contained while still shipping the hooks publicly. `_overlay.js` itself imports
only `react` + `react-dom`, so there is no circular dependency with the hooks barrel.

The site's `gen:exports` scans `hooks/index.js` for `export function|const use…`, so
the re-export is written as `export const useFocusTrap = …` (not `export … from`) to
stay discoverable.

## The dismissable-layer stack (#389)

Before this, `Dialog`/`Drawer` called `onClose()` on **every** document `Escape` and closed on any backdrop
`mousedown`, with no idea what was open on top. So pressing `Escape` to dismiss a nested `Menu`, `Select`,
`Popover`, `Tooltip` or a second `Dialog` **also** closed the parent — throwing away, e.g., unsaved changes.

`components/_overlay.js` now exports a lightweight `useLayer(active)` primitive: every open overlay registers
while `active`, and the returned `isTop()` reports whether it is the topmost open layer (highest of a
module-level sequence set; cleanup runs after commit, so within one `Escape`/pointer event the just-closed child
is still registered and its parent correctly yields). Wiring:

- **Dialog / Drawer / CommandPalette** — their document `Escape` handler bails on `e.defaultPrevented` (a child
  React `onKeyDown` ran first) **or** `!isTop()`, and the backdrop `mousedown` is gated on `isTop()`.
- **Popover / Menu** — outside-pointer dismissal gates on `isTop()`; `Popover` also `preventDefault`s `Escape`
  so an enclosing Dialog stands down (`Menu` already `preventDefault`s it in its React handler).
- **Tooltip** — deliberately **not** a layer: a shown tooltip hides on `Escape` but does **not** consume it
  (no `preventDefault`), matching Radix/MUI, so the same `Escape` still closes an enclosing Dialog on the first
  press. A transient hover/focus tooltip isn't a modal layer.
- **Select / Combobox / MultiSelect** — `preventDefault` on `Escape` **only while the list is open**, so the
  enclosing Dialog's `defaultPrevented` guard sees it.

Tested in `tests/overlay-layer-stack.test.jsx` (nested Dialog Escape hits only the inner; an open Select inside
a Dialog closes the Select, not the Dialog; a lone Dialog still closes — no regression).

## The `trigger` contract (#447)

Popover and Menu **clone** the element you pass as `trigger` so a real `Button`/`IconButton` keeps its
own semantics, and inject `tabIndex`, `aria-expanded`, `aria-haspopup`, `aria-controls` and the open
handler onto it. **Pass a single focusable control.** Those attributes are only correct on something
that already is one: `aria-expanded` is not a global ARIA attribute, so on a `div`'s implicit
`role="generic"` it is *prohibited* (axe `aria-allowed-attr`, and it fires at rest because React
serializes `aria-expanded="false"`), and the element becomes a tab stop that announces nothing.

It is easy to hit, because wrapping is the natural way to overlay a badge on a button:

```jsx
/* two tab stops for one control, and an axe violation */
<Popover trigger={<Box sx={{ position: "relative" }}><IconButton …/><Badge>{n}</Badge></Box>} />

/* the control is the trigger; the decoration sits outside */
<Box sx={{ position: "relative" }}>
  <Popover trigger={<IconButton …/>} />
  <Badge>{n}</Badge>
</Box>
```

Since #447 the easy thing is at least *correct*: `triggerIsControl` (in `components/_overlay.js`)
detects a cloned non-control trigger, and both components then add `role="button"` - Popover also adds
Enter/Space activation, which its clone branch had never had, so such a trigger used to be focusable
but impossible to operate by keyboard. (Menu needed no handler: `span.twc-menu-wrap` carries
`onKeyDown` and Enter/Space/ArrowDown bubble to it.) An explicit `role` you set yourself always wins,
which is how `AvatarMenu` keeps its own `span role="button"`. Popover's injected handler bails on
`e.defaultPrevented` and when `e.target !== e.currentTarget`, so a real control nested inside the
trigger keeps its own activation instead of toggling twice.

A dev-only `useTriggerAudit` (also in `_overlay.js`) covers what static inspection cannot: a component
type like `Box`/`Stack` renders a div but `triggerIsControl` cannot see through it, so no role is
injected. In development it warns, naming the prop, when the trigger is a Tooltip, when it wraps a
focusable control (two tab stops for one control), or when it is a role-less non-control. It stays quiet
once the element carries a role - including the one this module injected - because by then there is
nothing left to report. `warnOnce` dedupes by key and no-ops in production.

### Tooltip goes OUTSIDE, not inside

Tooltip composes the other way round: it clones its child only to merge `aria-describedby` and spreads
everything else onto its own wrapper span. So `trigger={<Tooltip><IconButton/></Tooltip>}` *moves* the
problem onto `span.twc-tooltip-wrap` rather than fixing it, and the tooltip text stops being announced
on focus. Put Tooltip on the outside:

```jsx
<Tooltip label="Filters"><Popover trigger={<IconButton aria-label="Filters" …/>} …/></Tooltip>
```

That works because Popover/Menu forward a *received* `aria-describedby` to the cloned trigger (#420),
and it is what the `.twc-tooltip-wrap :is(.twc-menu-wrap, .twc-popover-wrap)` CSS from #398/#420
already assumes.

## Disabled triggers (#398)

A native `disabled` control swallows the pointer events a `Tooltip` opens from, so a disabled button's "why it's
disabled" tooltip often never showed. `Tooltip` CSS now sets `pointer-events: none` on a disabled/`aria-disabled`
child of `.twc-tooltip-wrap` (hover reaches the wrap) with a `not-allowed` cursor. `Button`/`IconButton` gained
`focusableWhenDisabled`, which renders `aria-disabled` instead of native `disabled` so the trigger stays
focusable (tooltip reachable by keyboard) while click + `Enter`/`Space` stay blocked.

### The form controls too — `Checkbox` / `Radio` / `Switch` (#585)

`CardGrid` with `selectionPlacement="none"` is an invitation to draw your own selection control, and #582
started handing `renderCard` the `selectable` / `disabledReason` verdict so a host could act on it. One
asymmetry survived: the grid's **own** refused checkbox is keyboard-reachable, because `CardGrid` hand-rolls
`aria-disabled` on it, but a host-drawn one could not be — `disabled` on `Checkbox`/`Radio`/`Switch` was
always the native attribute, and a natively disabled input is not focusable, so a `Tooltip` around it opens
on hover and never on focus. The refusal was pointer-only for anyone who drew the control themselves.

All three now take `focusableWhenDisabled`, with the semantics the buttons have carried since #398:

| | `disabled` | `disabled focusableWhenDisabled` |
| --- | --- | --- |
| attribute on the input | `disabled` | `aria-disabled="true"` |
| in the tab order | no | **yes** |
| toggles on click or Space | no | no |
| `onChange` fires | no | no |
| dimmed, `cursor: not-allowed` | yes | yes — `data-disabled` still comes from the prop |
| native `required` | dropped by the browser | dropped by the component |
| submitted with its form | no | `Radio`: **yes, when checked and named**. `Checkbox`/`Switch`: no — they withhold `name` (#641) |

**The attribute is a merge, not a raw write (#646).** On every carrier the rendered value is
`softDisabled ? true : (rest["aria-disabled"] ?? undefined)`, placed **after** `{...rest}`. Both halves
were measured on all eight:

- a caller could previously pass `aria-disabled={false}` to a soft-disabled control and have it render
  `"false"` — a control that refuses every interaction, carries no native attribute, and tells assistive
  tech it is enabled. Nobody reported this; it turned up while measuring the forge below.
- the pass-through is load-bearing and had to survive: `CardGrid` hands a `Checkbox` a bare
  `aria-disabled` for a refused card (#582), with no `disabled` prop. "Component state always wins" would
  have broken that, and an injection case pins it.

The mirror direction is the **forge**, and it is a question about CSS rather than about ARIA: anything
keyed on `[aria-disabled="true"]` can be painted onto a working control by a caller, because that
attribute is one `{...rest}` hands them. `Select` is where it bit (see `selects.md` §6.2) and the picker
family now keys every disabled appearance on `data-disabled`, computed from the prop. **Two exceptions,
both deliberate:** `Button`/`IconButton` keep theirs on the ARIA attribute, because there the rule carries
`pointer-events: none` with it, so a caller asserting it gets a control that is pointer-inert as well as
dimmed — a widely-used idiom rather than a lie the library invented (keyboard activation still reaches a
forged one: recorded, not fixed). And the toggles' press animation
(`.twc-check__input:active:not([aria-disabled="true"])`) keys on it **because** of #582 above — re-keying
that one to `data-disabled` would start the animation on a card `CardGrid` refuses.

Two implementation details are deliberate and both are guarded by a test that fails if they are undone.

**The `onChange` guard is load-bearing, not belt-and-braces.** Cancelling the click is what stops the
toggle — the DOM's cancelled activation steps put the previous checkedness back. React's `onChange` is
*not* part of that rollback: React synthesises it from the same native `click` and fires it with the
already-toggled value. With the click guard alone an *uncontrolled* control looks correct while a
*controlled* one flips the state it had just refused, which is the common case and the one that matters.

**`aria-disabled` is written before `{...rest}`.** `CardGrid` passes `aria-disabled` directly and never
passes `disabled`, so writing the new attribute after the spread would overwrite the grid's own `true` with
`undefined` and silently undo #582.

The native `required` goes out with the native `disabled` because a disabled control is barred from
constraint validation either way; leaving it on would make the form refuse to submit and aim its validation
bubble at a control the user is not allowed to check. `aria-required` is untouched, so what assistive tech
reports does not change.

#### Form submission: one divergence, and it belongs to `Radio` alone (#641)

The mechanism is real: on a native `<input>`, `disabled` is a **single** attribute governing
focusability, mutability, constraint validation *and* submission, so dropping it to buy focus also
drops the submission gate. The remedy is what was mis-stated. The gate can be bought back by
withholding `name` — an input whose name is null or empty is skipped when the form data set is
constructed — and whether that costs anything depends on the control:

| | `name` reaches the input via | is a group keyed on it? | soft-disabled submits |
| --- | --- | --- | --- |
| `Radio` | an explicit destructured prop | **yes** — exclusivity *and* Arrow-key membership | **yes** |
| `Checkbox` | `...rest` only, until #641 | no — two sharing a name are independent | no |
| `Switch` | `...rest` only, until #641 | no — it is a checkbox with `role="switch"` | no |

On `Radio` the cost is total: withhold the name and a controlled `checked` radio stays checked beside
a checked sibling (measured — two filled dots), and it leaves the group a keyboard user is arrow-keying
through, which is the opposite of what the prop is for. So `Radio` keeps its name and its divergence.
On the other two there was no cost at all, and `#641` withholds the name there.

Withholding `name` costs one thing beyond the payload, and it is worth stating because it is the half
that can *throw*: the control also leaves **name-keyed** form lookup. `form.elements.namedItem("tos")`
returns `null` and `form.tos` is `undefined`, where a *natively* disabled control still resolves through
both — so `form.tos.checked`, the ordinary way to read an uncontrolled toggle on submit, becomes a
`TypeError` on a control that previously answered. It stays checked, focusable and present in
`form.elements` **by index**, and `form.reset()` still restores its default. Measured in Edge 159 and
pinned in `tests/issue-641.test.jsx`. Only `Radio` is exempt, because it keeps its name.

This paragraph used to say the divergence was *forced* for all three, and the JSDoc said so on all
three props in **byte-identical** blocks — 9 lines, 801 bytes LF-normalised the way the guard compares
them (an earlier version of this sentence said "795 bytes", which is that block *trimmed* and counted
in **characters**; its two em dashes are 3 bytes each). One sentence written for `Radio`, copied onto
two controls whose structure does not support it, and #639's own write-up then repeated it rather than
checking which component it was true of. `tests/issue-641.test.jsx` measures both halves, and its
source guard fails if any two `focusableWhenDisabled` JSDoc blocks in `components/` become identical
again — **every** declaration, not one per file: `RadioGroup.d.ts` carries two (`RadioGroupOption` and
`RadioGroupProps`), and the guard's first version read only the first, so the newest block in the family
was the one it could not see. Measured: with a verbatim clone planted on the second declaration, the
old sweep reported 0 duplicates and the current one names the pair. The picker side is in
[selects.md](./selects.md) §4.

`Button` and `IconButton` were audited for the same shape and need no change, by a different route: a
`<button name value>` contributes to the payload only as the form's **submitter**, and the #398 click
guard cancels activation. Measured in Edge 159 with a trusted `Enter` keystroke — implicit submission
does fire a click at the default button (control: submitted, submitter `action`), the guard cancels it,
and a natively disabled first submit button receives no click at all. Same outcome either way.

`CardGrid` keeps its hand-rolled version on purpose. Its pick pad paints a translucent surface of its own,
so the 0.55 dimming has to sit on the **pad** rather than on the label inside it; passing
`disabled focusableWhenDisabled` there would dim both and take the pad to 0.30.

### And a text-entry control — `MultiSelect` (#636)

The sixth carrier (after `Button`, `IconButton`, `Checkbox`, `Radio` and `Switch`), and the first that
is a text field rather than a toggle or a button. The five are named rather than just counted so the
number stays checkable against `grep -rl 'focusableWhenDisabled = false' components/` (the destructure
default — the looser grep over-counts by three; see prop-conventions.md) — the first draft of this
sentence said "fifth" and nothing in the file contradicted it. That grep also matches `RadioGroup`
since #642, which **forwards** the prop to the `Radio`s it builds rather than carrying one of its own
(see below), so it is not a seventh here; `Select` and `Combobox` are, from #644. The reason is not a
tooltip this time: it
is `maxTagCount`'s `F2`, the only keyboard route to the `+N more` pill's hidden labels, which a natively
disabled input cannot receive because it takes no focus. Two things follow from
being a text field and a third from being a composite widget. `Combobox` (#644) is the next text-entry
carrier and needed the first two unchanged; the third did not apply, because it has no pill. It also
turned up a fourth that this list did not anticipate — see the end of the #644 section below.

- **It also renders `readonly`.** `aria-disabled` is a promise made to assistive tech, and the input is a
  live text field again — paste, drop, IME composition and the browser's own autofill all reach one
  without passing through a keydown handler. The `onChange` guard is still load-bearing for the same
  reason it is on `Checkbox`, just a different one: `readOnly` is written before `{...rest}` so a caller
  can switch it off, and the guard is what still holds then.
- **It needed a focus ring of its own.** Every focus indicator in that component belongs to
  `.twc-ms__control[data-open="true"]` — the input zeroes its own outline and box-shadow deliberately —
  and a soft-disabled field never opens, so the JS alone would have handed a keyboard user a tab stop
  with no visible focus. A toggle or a button has its own ring and never hits this.
- **Its form value does not come back with the focus (#639).** Here `name` renders *separate hidden
  fields* that were never focusable, so they keep the `disabled` gate while the visible input gives up
  its attribute, and a soft-disabled `MultiSelect` submits nothing. It did not even need the `name`
  trick the toggles use: the gate and the focus live on different elements.

Full write-up, with the Chromium measurements and what axe-core did and did not settle, in
[selects.md](./selects.md) §2d.

### And two more carriers — `Select` and `Combobox` (#644)

The seventh and eighth carriers, and the reason they came last is instructive: on exactly this pair the
*other* route to a disabled control's explanation was broken too. A caller's `aria-describedby` replaced the
control's own hint/error id instead of merging with it, so a `Tooltip` around a `Select` detached its hint
for a screen reader — while the natively disabled trigger took no focus, so the keyboard could not reach
the tooltip either. One issue, two routes, both shut. The ARIA half and the full shape are in
[selects.md](./selects.md) §5; the carrier-specific part:

| | `Select` | `Combobox` |
| --- | --- | --- |
| soft-disabled attributes | `aria-disabled` on the `<button role="combobox">` | `aria-disabled` **+ `readonly`** on the `<input role="combobox">` |
| disabled **appearance** | needed `[aria-disabled="true"]` beside `:disabled` — its dimming hung off the *native* attribute, so a soft-disabled trigger would have looked enabled | already on `data-disabled`, computed from the prop |
| focus ring | `[aria-disabled="true"]:focus` | `:has(.twc-cb__input[aria-disabled="true"]:focus)` |

No dev warning, unlike `MultiSelect`: #636 warns without `maxTagCount` because the prop buys an
in-component affordance with a checkable precondition. Here it buys a tab stop for a wrapping `Tooltip`,
which a component cannot see, so a warning would fire on every correct use.

And one rule the audit of this pair produced, which applies to every future carrier: **a refused control
must refuse without consuming the key.** With `Combobox`'s `handleKeyDown` guard removed, every branch
still refused — the mutators all test the `disabled` prop — but each called `e.preventDefault()` on the
way past. Measured, soft-disabled: `Enter`, `ArrowDown`, `ArrowUp` and `Backspace` all came back
`defaultPrevented`. Swallowing `Enter` on a control the prop just made keyboard-reachable cancels implicit
submission of the enclosing form, so the prop would have created a new problem for exactly the user it
exists to help. Found by injection, not by reading the diff.

### And a *forwarder* — `RadioGroup` (#642)

Not a carrier at all: `RadioGroup` renders no input of its own, it builds or clones `Radio`s. It now
declares `focusableWhenDisabled` as a **group-level default** and forwards it on both construction
paths, with a `perItem ?? groupLevel` precedence — an option or child wins in **both** directions.

Which is the same precedence as its neighbours on the `children` path and **stronger** than any of them
on `options`, a distinction the first draft of this section flattened into "the precedence its neighbours
already use". On `options`, `disabled` composes (`disabled || o.disabled`, so an option can add a disable
but never lift the group's) and `required`/`size`/`tone` are forwarded unconditionally with no per-option
field at all. The behaviour is the right one, but it means a single
`{ value, disabled: true, focusableWhenDisabled: false }` really does hard-disable one choice — out of
the tab order, skipped by Arrow keys — inside an otherwise arrow-reachable group, which the flattened
version implied was a no-op.

Before #642 there were three paths and only one of them worked:

| path | before | after |
| --- | --- | --- |
| `options` | **unreachable** — the group built each `Radio` from a fixed prop set, and `RadioGroupOption` had no such field | forwarded, and overridable per option |
| `children` | reachable, but only per child — `cloneElement` overrides a fixed set and leaves the rest alone, so a hand-written `<Radio focusableWhenDisabled />` survived | plus a group-level default a child can still override |
| the group itself | went nowhere: into `...rest`, onto the wrapper `div`, and React logged *"does not recognize the focusableWhenDisabled prop on a DOM element"* | declared and consumed |

The `options` gap is the one that mattered. A `RadioGroup` is usually disabled **as a group** — one
condition, one `disabled`, often with a `Tooltip` giving the reason — and that is exactly what `options`
is for, so the case the prop exists to serve was the case with no route to it. The shape of the
neighbours is what marks it as an omission rather than a decision: on the `children` path `disabled`,
`required`, `size` and `tone` all had a group default a child could override; this one had neither.

The third row needed a test file of its own — `tests/issue-642-wrapper-leak.test.jsx` — and the reason
generalises past this component. React latches its *"does not recognize"* warning per prop **name** in a
module-global table, and vitest isolates module state per **file**, not per test. The assertion first
sat at the end of `tests/issue-642.test.jsx`, after six tests that each render
`<RadioGroup … focusableWhenDisabled>`; measured against the exact pre-#642 source, the whole-file run
was 5 failed / 3 passed and **both** leak assertions were among the three that passed. The injection
test that certified them had been scoped to that one describe with `-t`, which skips the six earlier
renders — so the scoping is what made it fail, and CI, which runs whole files, would never have caught
the leak. The replacement is one `it` with two ordered steps: render the real component first while the
latch is cold and require silence, then leak the **same** prop name deliberately and require a warning.
Step 2 is what makes step 1's silence mean something; a positive control on a *different* prop name, as
the first version used, is always a first occurrence and cannot detect the latch at all. Both halves
were injection-tested, including pre-setting the latch before the spy so that step 1 passes and step 2
is the one that fails.

> **An injection test scoped to one describe can certify a test that cannot fail in CI.** `-t` is the
> right scope for proving *which* block owns a behaviour, and it is the wrong scope for proving the
> block still fails — the tests it skips are exactly the ones whose module-global side effects
> (React's warning latch here; a registry, a cache or a singleton elsewhere) make the assertion inert
> in a whole-file run. Run both scopes, and treat a case that fails under `-t` but passes whole-file as
> a failed injection rather than a passed one.

One correction to the report, measured both ways. It says the group-level attempt "typechecks". For a
TypeScript consumer writing it inline it does **not** — an undeclared prop on `RadioGroup` is a TS2322,
which is TypeScript correctly saying the prop does not exist. The genuinely silent routes are a
JavaScript consumer and a TypeScript consumer spreading a wider object, where excess-property checks do
not apply (both confirmed with throwaway fixtures, both deleted). That changes the symptom, not the
fix: `options` had no route at all, for anyone.

### The carrier audit is over — the invariant replaced it (#650, #652, #653)

Eight carriers were found one at a time, each by an issue naming it, and the audit above is the record of
that. It ended because the method did: #650 showed that fixing `aria-disabled` on `Select` while leaving
`data-disabled` ahead of the spread had moved the forge rather than closed it, and #653 found the same
ordering on `Dialog` and `Drawer`, which no carrier audit would ever have looked at because they are not
controls.

What replaced it is one rule — **an attribute a component derives from its own props is written after
`{...rest}`** — checked against every renderable export of `src/index.ts`, with the attribute vocabulary
read out of the component CSS rather than from a list. So a new overlay needs no entry here and no row in
any table: write its `data-state`, its `aria-modal`, its `aria-expanded` after the spread, and
`tests/attribute-ownership.test.jsx` covers it the moment it is exported. `Dialog` and `Drawer` also gained
the merge the carriers got, so a caller's `aria-describedby` now concatenates with the component's
`description` id instead of replacing it.

Two things that look like exceptions are not. `aria-modal="true"` is a single-valued fact about a modal
overlay, so it is written after the spread like any other state and a caller cannot deny it. `aria-label` is
in the guard's caller-owned set, because an overlay's label is the caller's to supply — that is a name, not
a state. See [attribute-ownership.md](./attribute-ownership.md).

## Handler composition: `{...rest}` must not delete an internal handler (#452)

Five components attached their own handler to the element they also spread `{...rest}` onto, with the spread
placed **after** the handler. Prop order wins in JSX, so a consumer passing the same-named prop silently replaced
the component's handler and the component stopped working with no warning at all:

| Component | Consumer prop | What it deleted |
| --- | --- | --- |
| `Menu` | `onKeyDown` | every bit of keyboard navigation (arrows, type-ahead, Escape, activation) |
| `TreeView` | `onKeyDown` | the whole WAI-ARIA tree keyboard pattern |
| `ToggleGroup` | `onKeyDown` | roving focus |
| `Carousel` | `onMouseEnter` | the autoplay hover-pause |
| `Tooltip` | `onMouseEnter` / `onFocus` | hover- and focus-open — the tooltip never appeared |

The fix is `compose(theirs, ours)` in `components/_compose.js`, with the composed handler wired **after** the
spread: the consumer's handler runs first, ours runs next unless they called `preventDefault()`, and the other
entries in `rest` still override our attributes exactly as before. Same contract as the Popover trigger
composition from #447. `tests/rest-spread-handler-composition.test.jsx` covers all three halves per component
(internal behaviour survives, consumer handler is called, `preventDefault` opts out).

## Menu follows the APG focus model, not roving activedescendant (#459)

`Menu` used to keep DOM focus on the trigger and advertise the highlighted item with `aria-activedescendant` on
it. That attribute is **not permitted on `role="button"`** — AT discards it — so for a keyboard user the
highlight was announced by nothing at all, and `aria-allowed-attr` fired as soon as they arrowed in. There is no
role that fixes it in place (`combobox` would allow the attribute but cannot carry `aria-haspopup="menu"`), so
`Menu` moves real DOM focus onto the highlighted item instead, as the APG menu-button pattern prescribes:

- focus follows **keyboard-driven** highlight changes only (an internal `kbdRef` flag), so hovering the menu
  with a pointer moves the highlight without stealing focus;
- items stay at `tabIndex={-1}`, so `Tab` still leaves the menu rather than walking the items;
- focus returns to the trigger on close, so `Escape`, `Tab` and activation never drop focus to `<body>`;
- the keydown handler stays on the wrapper — React portal events propagate up the React tree, not the DOM tree,
  so it keeps receiving keys once focus is inside the portaled menu.

`Select`'s trigger took the other route available to it: it is now the APG **select-only combobox**
(`role="combobox"`), a role that legally owns `aria-expanded`/`aria-controls`/`aria-activedescendant`, and it
claims `aria-activedescendant` only while it actually holds focus (i.e. when no search field is rendered).

That role prohibits **name-from-content**, so a `Select` with no `label` would have had no accessible name at
all (as a plain `<button>` it was named by its own value text). The fallback cannot simply be stamped: accname
resolves `aria-label` (step 2C) before a host-language `<label>` (step 2D) and these are labelable elements, so
an unconditional `aria-label` **overrode** a real `<label htmlFor>` or wrapping `<label>` — a WCAG 2.5.3 Label
in Name failure that broke call sites inside this repo. `components/_name.js` therefore asks the DOM
(`el.labels`, which knows both association forms *and* that a wrapping `<label>` labels only its FIRST
labelable descendant) and re-asks on every commit, because a one-shot probe went stale the moment a label
mounted later. `MultiSelect` uses the same hook: its input is a `role="combobox"` whose only name source is a
placeholder that blanks as soon as a chip exists, and its chip remove-buttons precede the input, so a wrapping
`<label>` genuinely labels a chip rather than the combobox.

## Menu width is a FLOOR on the trigger, never a cap

A portaled option list (`Select`, `MultiSelect`, `Combobox`) used to be pinned to its trigger's
**exact** width — `width: Math.max(r.width, minWidth)`. That reads as "the menu lines up with the
trigger", but it quietly gives the menu *less* usable width than the trigger has: an option row adds a
check column and wider padding than the trigger's value box, costing roughly **18px**. So the menu that
exists to let you read the options could not render text the trigger displayed in full.

Measured in a real browser on the Datatable filter panel, with the menus open:

| menu | trigger | label needed | label had | result |
| --- | --- | --- | --- | --- |
| connective (`Where` / `Where not`) | 84px | 42px / 65px | 24px / 50px | `Wher…`, `Where n…` |
| group match (`all` / `any`) | 78px | 23px | 18px | `a…` |
| join (`And` / `Or` / `Except` / `Or not`) | 84px | 26px | 24px | `An…` |

An 84px menu that cannot spell "Where" is not a sizing choice, so the trigger width is now a **floor**:
`{ width: "auto", minWidth: max(trigger, minWidth), maxWidth: <viewport clamp> }`. A menu whose content
fits still renders at exactly the trigger width (the floor wins), so only the menus that *were* clipping
change — measured again after the fix, 84→102, 78→83, 84→86, and the ones that already fit (118, 130)
did not move. This is also what MUI's `Select` does: its default `autoWidth={false}` sets the menu's
**minimum** width from the trigger rather than pinning it.

`MultiSelect` and `Combobox` had the same bug with **no escape hatch at all** — no `matchTriggerWidth`
prop — so they were fixed the same way rather than given a new prop.

### `matchTriggerWidth={false}` now means what its docs always said

Its documented behaviour was "size it to the widest option (clamped to the viewport)", but the
implementation also kept an undocumented `minWidth: trigger` floor — which, once `true` floors too,
would have made the prop a no-op. `false` now drops the floor and sizes the popover to its content
alone, which may leave it **narrower** than the trigger. Nobody who set it to avoid clipping is
affected: both modes clip nothing. Its one in-repo use (the Datatable combine editor's Layout select,
added for exactly this clipping) was removed — the default now does the job.

### The trap this opens: a search row will inflate the menu

A bare `<input>` has an intrinsic width around 160px, so the moment the popover is `width: auto` the
**search row**, not the options, decides how wide it gets. The Datatable operator menu went 130px →
208px while its widest label ("is not empty") needed nothing extra. The fix is `width: 0` alongside
`flex: 1` on `.twc-pop__search input`: its max-content contribution drops to nothing while it still
stretches to fill. Reach for the same trick before putting any other intrinsically-sized element in a
popover that sizes to content.

### Verifying this

jsdom performs no layout and applies no scoped stylesheet, so it cannot catch any of it — the unit
tests in `tests/dropdown-menu-width.test.jsx` assert the *style contract* (`width: auto` + a trigger
`minWidth` + a `maxWidth` clamp) and the CSS rule, and a real browser is what proves the pixels. The
measurement loop: open each menu, then compare `scrollWidth` with `clientWidth` on every
`.twc-opt__label` — they differ exactly when the text is ellipsised.

## Tests

- `tests/useFocusTrap.test.jsx` — focus-in, restore (and `restoreFocus:false`), and
  `Tab`/`Shift+Tab` wrapping (jsdom reports `offsetParent` as `null`, so the wrap test
  fakes it).
- `tests/usePortal.test.jsx` — portals to `<body>`, stable callback identity.
- `tests/rest-spread-handler-composition.test.jsx` — a consumer handler never deletes an internal one (#452).
- `tests/attribute-ownership.test.jsx` — and a consumer *attribute* never denies, forges or strands one the
  component derives from its own props, over all 97 exports (#650, #652, #653).
- `tests/menu-keyboard-activation.test.jsx` — Space activates the highlighted item (#457); the trigger carries
  no `aria-activedescendant`, focus follows the keyboard highlight, hover does not steal it, focus returns to
  the trigger on close, arrow keys and Escape still work when dispatched on the PORTALED item (React propagates
  through the React tree), and neither the keyboard intent nor the highlight survives a close into a controlled
  reopen (#459).
- `tests/select-combobox-aria.test.jsx` — the trigger's combobox role and `aria-activedescendant` ownership,
  that the listbox owns only options, and the full name precedence: the component's `label`, a consumer
  `aria-label`, a `label htmlFor`, a wrapping `<label>`, one that mounts *later*, one that goes away again, and
  the MultiSelect chip case where the wrapping label moves to a chip (#459).
- `tests/select-combobox-aria.test.jsx` — the trigger's combobox role + activedescendant ownership, and that the
  listbox owns only options (#459).
- `tests/overlays.test.jsx` — each overlay still portals, moves focus inside, closes
  on `Escape`/backdrop, and (CommandPalette) keeps Arrow/Enter navigation.
- `tests/Sidebar.test.jsx` — `overlay` mode renders a labelled `role="dialog"`, moves
  focus inside, and fires `onOpenChange(false)` on `Escape`/backdrop; `tests/AppShell.test.jsx`
  covers the shell forwarding overlay props to the sidebar (#138).
