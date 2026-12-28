# The select family — `options` vs `value`, and observing the query

Covers `Select`, `Combobox` and `MultiSelect`, and the three 2026-12-17/18 issues that all turned out
to be the same misunderstanding wearing different clothes — **`options` is a pool, not the display** —
plus the 2026-12-21 follow-up that closed the one route #610's fix did not reach.

| Issue | One line |
| --- | --- |
| [#609] | A selected value with no matching option rendered **nothing** — and the placeholder showed. |
| [#610] | The `+N more` pill carried its labels in a native `title` only: no keyboard, no screen reader, no touch. |
| [#611] | `onInputChange` is typing-only; the component's own four query clears were silent. |
| [#624] | #610's fix reached keyboard and AT but not **touch** — the pill was still a `<span>` with no handler. |

---

## 1. The contract, stated once

Two props, two jobs, and they had been quietly conflated:

- **`options` is the option *pool*** — what the user can pick from — **and a label *lookup***.
- **`value` is the source of truth for what is *displayed*.**

`options` need **not** contain an option for every selected value. Where it doesn't, the control falls
back to the raw value as the label. That is now true of all three components, and it is the sentence
that was missing: nothing in the old API suggested `options` was also the label source for the current
value, so every host that reached for async options had to rediscover it.

### What #609 actually was

`MultiSelect` built its chips from the pool:

```js
const selectedOpts = flat.filter((o) => selected.includes(o.value));   // before
```

and then drove *every* part of the display from that list — the chips, the `+N more` summary, **and
the placeholder** (`placeholder={selectedOpts.length ? "" : placeholder}`). So a selected value whose
option was absent was invisible three times over: no chip, no entry in `+N more`, and — because the
placeholder was gated on the derived list rather than on `selected` — a control whose selection was
*entirely* unknown rendered its **placeholder**, exactly as if nothing were selected. The value stayed
in the host's `value` array and still submitted.

A host reading its own state saw one selection; the user saw none. They disagreed silently, in the
direction where the user ships a value they believe they removed.

`Select` had the same shape (`{selected ? selected.label : placeholder}`) and `Combobox` the same again
(`displayValue = open ? query : (selected ? selected.label : "")` — an empty input).

### This was not only the async case

Three *in-repo* paths reach it with no async anywhere, which is why the fix belongs in the components
rather than in a note telling hosts to merge their pools:

- **`Datatable.optionsForField`** ([Datatable.jsx:3716](../components/data-display/Datatable.jsx#L3716))
  derives the "is any of" pool from `rows` and **caps it at 80 distinct values** (`if (seen.size > 80) break;`).
  A filter on the 81st value filtered invisibly.
- **`FilterBar`** passes a pool that may be a *function of the current values* (cascading), so picking in
  field A can delete an option that field B has selected.
- **`Datatable.AsyncFilterValue`** ([Datatable.jsx:1517-1521](../components/data-display/Datatable.jsx#L1517-L1521))
  already shipped this exact synthesis as a local workaround — *"Keep already-selected values labelled
  even when they're outside the current result page"*, with `{ value: v, label: String(v) }`. The library
  hit the bug itself and patched around it in one consumer. The fix is that workaround moved into the
  component, where every consumer gets it.

> `AsyncFilterValue`'s `merged` prepend is **deliberately left in place**. It is now redundant for
> labelling, but it also injects the unknown value as a *checkable row in the option list*, which this
> fix does not do. Removing it would silently drop those rows.

### Chip order flipped, on purpose

Chips now render in **selection order** (`value` order), not option order:

```js
const byValue = React.useMemo(() => new Map(flat.map((o) => [o.value, o])), [flat]);
const selectedOpts = React.useMemo(() => {
  const out = [], seen = new Set();
  for (const v of selected) {
    if (seen.has(v)) continue;          // dedupe: selected.map over a repeat emits two chips, one key
    seen.add(v);
    out.push(byValue.get(v) || { value: v, label: String(v) });
  }
  return out;
}, [selected, byValue]);
```

The alternative — keep option order and append unknowns at the end — only half-fixes the reported
scenario. When the option finally arrives, the chip would do **two** things at once: re-label *and*
teleport from the end of the row into its sorted slot. Under `maxTagCount` it can teleport straight into
`+N more` and vanish a second time.

Selection order makes the chip set a **pure function of `value`**, so option-pool churn can never
reorder or hide a chip. It also puts the display in step with three things that already used selection
order: the hidden `<input name=…>`s this component submits, `Backspace` removing the last element, and
`toggle()` appending picks. (Before, an uncontrolled MultiSelect *stored* click order while *displaying*
option order.) And `Backspace` now removes the chip the user can see is last.

**The honest cost:** `Datatable`'s "is any of" filter chips and `FilterBar`'s go from alphabetical
(`optionsForField` sorts by label) to click order. Any consumer who sorts `options` while `value` holds
click order sees their chip row reshuffle once. No test asserted chip order, and MultiSelect has no
pixel baseline.

### `data-placeholder` must not be set for an unknown value

`Select`'s value box paints `data-placeholder="true"` in `--color-text-subtle`. A real value in
placeholder grey reads as "nothing selected" — the bug restated rather than fixed. So:

```js
const hasValue = current != null && current !== "";
const shownLabel = selected ? selected.label : hasValue ? String(current) : null;
```

`""` is excluded because an option with an empty value is how the library's own `FilterBar` spells
"Any".

This also closed an existing split: `Select`'s `handleKeyDown` already cleared on Delete/Backspace gated
on `current != null`, so an unknown value *was* clearable by keyboard while showing no ✕. The ✕ now
renders on `(selected || hasValue)`.

### Deliberately **not** built

- **`renderUnknownTag` / `getOptionLabel`** (the issue's option 3). Unknown-*only* labelling is a special
  case of a label pipeline that no major library models. If twico ever wants host-owned labels, the
  correctly-named props already exist in the ecosystem — `renderValue` (owns the whole display, MUI
  `Select`) or `getOptionLabel` (owns the whole label, MUI `Autocomplete`). Shipping the narrow name
  burns the naming space and guarantees a future overlap. Every host that *can* label an unfetched value
  already can: put it in `options`, as `AsyncFilterValue` does in four lines.
- **A dev `warnOnce`** (the issue's option 4). There is no predicate that separates "host bug" from
  "options haven't arrived yet": `options={[]}` with a seeded `value` is the *correct* SSR/async mount,
  and narrowing it to `options.length > 0 && !byValue.has(v)` still fires on the issue's own repro.
  `warnOnce` fires once per key per process, so one false positive silences the channel for good. MUI
  Autocomplete's "None of the options match" is the cautionary precedent.
- **A `data-unknown` chip style.** It would need specifying across six tones and three densities, and it
  would make the legitimate "label hasn't arrived" state *look* like an error. An unknown chip should be
  indistinguishable from a labelled one.

### Prior art

**Ant Design / rc-select is the model**: `getLabeledValue` falls back to the raw `value`, and
`displayValues` map over `value`, so chips are in selection order. **MUI `Select multiple` is the
counter-example** and the thing being fixed *away from*: it iterates `React.Children`, renders nothing
for an unrecognised value, and answers with a dev warning ("You have provided an out-of-range value…")
rather than a fallback — note it deliberately excludes `value === ''`, which is where the `!== ""` guard
comes from. **MUI `Autocomplete`** sidesteps the bug structurally because its `value` holds option
*objects*; twico's `value?: string[]` is a key list, MUI `Select multiple`'s shape, which is precisely
why the bug exists here.

---

## 2. The `+N more` pill (#610)

With `maxTagCount` set, the chips past the cap collapse into a summary pill whose only carrier for the
hidden labels was a native `title`. No `tabIndex`, no `role`, no `aria-label`, and not in the field's
accessible description either — `describedBy` was `error || hint ? descId : undefined`. A keyboard user
could not reach it (no focus, so no tooltip and nothing announced); a screen reader got a bare "+3"; a
touch user had no affordance at all. Opening the popover is not the escape hatch it looks like: the
hidden values are *selected*, so finding them means scrolling the list hunting for ticks.

### Why the pill cannot be the carrier

Two structural facts rule out making it focusable:

1. **The input is deliberately this control's only tab stop.** `.twc-ms__chip-x`, `.twc-ms__clear` and
   `.twc-ms__chev` are all `tabIndex={-1}` — that is what closed #99, and the issue explicitly warns any
   fix here must not add N more stops.
2. **`.twc-ms__control`'s `onClick` focuses the input on any click inside it.** A focusable pill would
   hand focus away the instant it was activated.

And a `Tooltip` does not help: Tooltip associates its text by cloning its child with `aria-describedby`,
so on a **non-focusable** child the focused control never carries it. That is the #582 lesson, recorded
verbatim in [CardGrid.jsx:506-511](../components/data-display/CardGrid.jsx#L506-L511). On a pill that is
non-focusable by design, a Tooltip is hover-only — exactly what `title` already does, for a portal and a
measurement pass.

### So: give it content, not a name

```
.twc-ms__sr { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
  overflow: hidden; clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; border: 0; }
```

```jsx
{hiddenOpts.length ? (
  <>
    <span className="twc-ms__more" title={hiddenOpts.map((o) => o.label).join(", ")}>+{hiddenOpts.length} more</span>
    <span id={tagsId} className="twc-ms__sr">{`${selectedOpts.length} selected: ${…}`}</span>
  </>
) : null}
```

No naming rule applies to text *content*, which sidesteps the `role=generic` problem rather than working
around it. (HTML-AAM maps a bare `<span>` to `generic`; WAI-ARIA 1.2 §5.2.8.6 lists `generic` under
"roles which cannot be named", and axe-core flags `aria-label` there via `aria-prohibited-attr`.) One
node does two jobs: it sits in browse-mode reading order — restoring values that are currently **not in
the DOM at all** — and it is the `aria-describedby` target for forms mode.

The summary counts the **whole** selection and lists every label, because "+3 more: D, E, F" read on its
own never says three more than *what*.

The summary is a **sibling** of the pill, not a child, and the visible glyph is **not** `aria-hidden`.
Nesting it would have put the whole summary inside `.twc-ms__more`'s `textContent` (fragile for
consumers asserting on the pill) and would have relied on `aria-hidden` falling through correctly under
VoiceOver direct-touch, which could not be verified without a device. Browse mode now reads
"+3 more" then the summary — mildly redundant, never wrong.

`.twc-ms__sr` is `position: absolute`, so it is out of flow, is not a flex item of the control, and
consumes none of its `gap`. **No layout shift.** It is written as a local rule rather than by importing
`VisuallyHidden`, because CLAUDE.md §5 enumerates the cross-component imports a component may make and
MultiSelect is not on that list.

### A latent bug found on the way

MultiSelect set `aria-describedby` **before** `{...rest}`. Spreading last meant a consumer's own
`aria-describedby` *replaced* the library's — silently dropping the error/hint association. Now composed
and placed after the spread, exactly as [Input.jsx:180-182](../components/inputs/Input.jsx#L180-L182)
already does:

```js
const ariaInvalid = error ? true : (rest["aria-invalid"] ?? undefined);
const describedBy = [error || hint ? descId : null, hiddenOpts.length ? tagsId : null, rest["aria-describedby"]]
  .filter(Boolean).join(" ") || undefined;
```

`aria-describedby` is an ID *reference list*; these compose rather than compete. `aria-label` stays
*before* the spread — `useFallbackName` already accounts for `rest["aria-label"]`, and moving it after
would overwrite a consumer's value with `undefined`.

### Where this degrades

A filter cell with `maxTagCount={1}` over 40 selected values produces a ~400-character description the
user cannot step through per item. There the issue's own option 2 is the better answer — a `Popover`
behind the pill listing the hidden options with remove controls, which also fixes the separate gap that
over-cap chips have no remove affordance at all. This recommendation assumes the single-digit N that
`maxTagCount` is designed for. The enumeration is deliberately **not** capped, because capping recreates
the exact hole #610 reports.

## 2b. Touch, the route #610 left open (#624)

The table #610 left behind:

| Route | before #610 | after #610 | after #624 |
| --- | --- | --- | --- |
| Mouse hover | native `title` | native `title` | native `title` |
| Keyboard | ✗ | `aria-describedby` | `aria-describedby` |
| Screen reader | ✗ | `aria-describedby` | `aria-describedby` |
| **Touch** | ✗ | ✗ | **tap to expand** |

A finger has no hover, so the `title` never fires; the pill was a `<span>` with no `role` and no handler,
so tapping it did nothing. The labels were in the DOM and unreachable — the field read as *"3 selected,
+4 more"* with no gesture that expanded the four. It matters more than one row of a table suggests,
because `maxTagCount` is most attractive on narrow viewports, which is exactly where the pointer *is* a
finger: the prop's best case was the one where its overflow could not be read at all.

**The pill is a `<button type="button" tabIndex={-1}>` now**, and tapping it expands the hidden chips in
place, relabelling itself "Show less". Note what that does and does not change about §2 above:

- **Fact 1 survives.** `tabIndex={-1}` is the same treatment `.twc-ms__chip-x`, `.twc-ms__clear` and
  `.twc-ms__chev` already get. The input is still the control's only tab stop, which is what closed #99,
  and a test counts the stops rather than trusting the attribute.
- **Fact 2 is handled, not avoided.** `e.stopPropagation()` on the pill's `onClick` keeps the tap from
  reaching `.twc-ms__control`'s handler, so expanding does not also open the listbox — asserted.
  **It also needed `onMouseDown` preventDefault, which the first cut lacked.** The same stop that
  suppressed the open also cancelled that handler's `inputRef.current?.focus()`, and nothing put focus
  back, so a mouse click parked DOM focus on a `tabIndex={-1}` button. The field's only `onKeyDown` is
  bound to `.twc-ms__input`, which is the pill's **sibling** — not an ancestor — so from there Escape
  stopped closing the listbox, the arrows stopped moving the active option, typing stopped reaching the
  filter, and Tab resumed from the pill into this field's own input, whose `onFocus` reopens the listbox
  the user was trying to leave. Preventing the default on mousedown means focus never moves at all; it
  is the guard `.twc-opt`, `Input`'s adornments and `Textarea`'s already use.
- **The expanded state needs a reset, which the first cut also lacked.** The pill unmounting does not
  unmount the control, so `moreOpen` survived the selection dropping back under the cap — via Clear all,
  Backspace on the empty input, a chip's ✕, or a controlled host resetting `value` to `[]`. The *next*
  overflowing selection then mounted the pill already reading "Show less" with `aria-expanded="true"`,
  rendering every chip and silently ignoring `maxTagCount` on a selection the user had never expanded.
  An effect keyed on `hiddenOpts.length` collapses it, matching the #463 `active` clamp above; keying it
  on the length rather than on `selected` means raising and lowering `maxTagCount` heals too.
- **The pill is still not the name carrier.** `hiddenOpts` stays derived from `maxTagCount` alone and
  *not* from the expansion, so `tagsId` never leaves `aria-describedby` and §2's answer is untouched for
  the users who never see the button. That is pinned: the injection that gates `tagsId` on `!moreOpen`
  fails a test.

**Rejected, again:** a `Popover` (the reporter's first choice, and still the right answer for the
degenerate N above) would put a second portal inside a control that already portals its listbox, for a
payload of four words — and a `Tooltip` is ruled out by the same `aria-describedby`-cloning fact as in
§2, which a tap cannot work around. Expansion is deliberately **sticky**: once someone has asked to see
the whole selection, folding it back under the pill on the next keystroke is the same problem again. It
stays available while `disabled`, because reading a read-only selection is not a mutation.

The pill also grew from ~18px to **24px** tall, matching `.twc-ms__chip`. That is the WCAG 2.5.8 minimum
on the block axis, and the short pill had always sat visibly low beside the chips it summarises.

## 2c. The fourth modality, and a focus ring nothing could trigger (#632)

#624 closed touch and left one route open, which the reporter found by auditing the shipped 1.64.0 bundle
rather than the release note. Rotate the table in §2 one modality further:

| route | before #632 | why |
| --- | --- | --- |
| Mouse | yes | `title` on hover, and a click expands |
| Touch | yes (1.63.0) | the pill is a `<button>` with an `onClick` |
| Screen reader | yes (#610) | the visually-hidden summary, via `aria-describedby` |
| **Sighted keyboard** | **no** | none of the three above is a keyboard gesture |

The reporter also noticed the tell: `.twc-ms__more:focus-visible { … box-shadow: var(--ring) }` shipped in
the same release that made the element unfocusable — `tabIndex={-1}` *and* `onMouseDown` preventDefault.
A focus ring nothing can trigger is either dead code or the trace of an intention the rest of the patch
ruled out, and the bundle carried both answers at once.

**It is a 2.1.1 failure on its own terms.** Once the pill became a `<button>` with an `onClick`, it became
a control; that the labels are *recoverable* by opening the listbox and reading the ticks does not make
the control operable. "Open a different widget and count" is not the one-keystroke affordance a pointer
user got in 1.63.0.

**What was NOT done, and why.** Making the pill focusable is the obvious fix and it is the one thing §2
rules out: `#99` closed by making the input this control's only tab stop and, as recorded there, *"the
issue explicitly warns any fix here must not add N more stops"* — a test counts them. Tab-ing out of every
`maxTagCount` field would also cost a second keypress, which is a regression in the common path to serve a
rare one. A roving tabindex over the chips — the reporter's own option 3, and the complete answer, since it
would make chip removal keyboard-reachable too — is a separate and much larger change; they said so when
filing it.

**So the key goes on the input, where this control's only `onKeyDown` already lives.** `F2` toggles
`moreOpen`, gated on `hiddenOpts.length` so it is inert with nothing hidden. Every other candidate was
eliminated by a collision, not by taste:

| candidate | collides with |
| --- | --- |
| any printable | the filter query — the input is a text field |
| `Home` / `End` / `Delete` | native caret editing inside that text field |
| `Arrow*` / `Enter` / `Escape` | the listbox, and `Backspace` removes the last chip |
| `Alt`+`Arrow` | APG's optional open/close-the-popup gesture for a combobox |
| `Shift`+`Arrow` | native text-selection extension in a single-line input |
| `PageUp` / `PageDown` | "step coarsely" across this library (Slider, Menu, DatePicker, Datatable's grips) — and `Menu`'s listbox already pages with them, so a `virtualized` option list is where MultiSelect would want them next |

`F2` has no native behaviour in an `<input>`, appears nowhere in the combobox pattern, and is already this
library's key for *"operate the control embedded here"* (`Datatable`'s `cellNavigation="widget"`). The
dead `:focus-visible` rule is **deleted** rather than made reachable, since reachable means the tab stop
`#99` forbids.

**One limit, stated rather than papered over.** `F2` does not work while `disabled`: a disabled `<input>`
takes no focus, so no keydown arrives, and nothing else in the control is focusable to receive one. The
pill stays pointer- and hover-readable there. The prop doc says this, in place of #610's "every route in
reaches the hidden labels", which was the overclaim that let this gap sit for two releases.

---

## 2d. The limit §2c stated, and the state it lands on (#636)

§2c closed with a limit it chose to state rather than fix: `F2` does not work while `disabled`, because a
disabled `<input>` takes no focus. The same reporter came back with *which* state that lands on, and the
answer is the one the pill is most for.

| route | works while `disabled`? | why |
| --- | --- | --- |
| hover → `title` | yes | the pill carries no `disabled` of its own |
| tap / click the pill | yes | same |
| screen reader → `aria-describedby` | yes | #610's summary is on the input, still in the a11y tree |
| **`F2`** | **no** | a disabled input takes no focus, so no keydown |

So three of the four routes survive `disabled` and the fourth does not — and the fourth is the only one a
sighted keyboard-only user has. The `maxTagCount` doc already said the pill *"stays readable while
`disabled`, since reading a read-only selection is not a mutation"*, which is the right principle; the gap
is its only counterexample, and not a marginal one. "Show the selection, don't let it be changed" is the
usual reason to disable a multi-select at all, so "disabled" and "has chips worth expanding" overlap
heavily rather than incidentally — the filer's case was a batch-upload surface that disables each row's
pickers for the duration of the upload, capping the chips describing what is being uploaded at exactly the
moment someone might want to check them.

**The fix is a prop this library already has.** `focusableWhenDisabled` renders `aria-disabled` instead of
the native attribute, which keeps the control focusable; it is on `Button`/`IconButton` (#398) and
`Checkbox`/`Radio`/`Switch` (#585), both times for this same reason — a disabled control whose explanation
is unreachable by keyboard. (The issue credited it to `Tooltip`; `Tooltip` is the thing #398's buttons were
made focusable *for*, and carries no such prop itself.) MultiSelect is the first **text-entry** control in
the library to take it, which is the only part that needed new thinking.

Opt-in, not automatic, for the reason every other carrier is opt-in: re-entering the tab order is a real
change to what `disabled` means, and a host that disabled a field to take it out of the way should not
find it back.

### What keeps it safe is `disabled`, not the gates

`disabled` stays `true` throughout — `focusableWhenDisabled` only changes how it is *rendered*. `commit()`
is gated on it (#342), so no path reachable from a soft-disabled field can change the value even if a gate
is missed. The gates on top of that are about the field's own behaviour, not its value:

| gate | why it exists |
| --- | --- |
| `if (softDisabled && e.key !== "F2") return` in `handleKeyDown` | every other branch opens the listbox, edits the value, or edits the filter text. F2 only moves chips the user already has between "behind the pill" and "on screen". One guard rather than a second F2 branch, so the two cannot drift apart |
| `if (!open && !softDisabled)` in `onFocus` | an enabled field opens its listbox on focus. A read-only one must not |
| `readOnly` on the input | `aria-disabled` is a promise made to assistive tech. The input is a live text field again, and paste, drop, IME composition and the browser's own autofill all reach one without passing through `handleKeyDown` — autofill with no key event at all |
| `if (softDisabled) return` in `onChange` | `readOnly` is placed *before* `{...rest}` so a caller can still override it; this is what holds "the filter text cannot change" when they do |

Both attributes sit before the spread deliberately, the same placement `Checkbox` uses so `CardGrid`'s
refused card (#582) can pass `aria-disabled` directly. A consumer who overrides them gets a field they can
type into — and a value that still cannot change, because of the paragraph above.

### The part the issue did not anticipate: there was no focus ring to return to

**Every** focus indicator in this component belongs to `.twc-ms__control[data-open="true"]`, and
`.twc-ms__input` zeroes its own `outline` and `box-shadow` on purpose — the ring belongs to the control,
not to the box inside it. A soft-disabled field never opens. So the JS alone would have handed a sighted
keyboard user a tab stop with **no visible focus at all**: a 2.4.7 failure created by the prop meant to
help them, in a component that had no such failure before.

Measured in Chromium against this component's real stylesheet, sampling after the control's `box-shadow`
transition settles (sampling immediately reads ~3.9% of the way in — `rgba(99, 102, 241, 0.04) 0 0 0
0.115725px` — which looks like a broken ring and is just a transition):

| state | control `box-shadow` | control `border-color` |
| --- | --- | --- |
| soft-disabled, blurred | `none` | `rgb(226, 232, 240)` |
| soft-disabled, focused, **without** the new rule | `none` | `rgb(226, 232, 240)` — *nothing changes* |
| soft-disabled, focused, **with** it | `rgb(99, 102, 241) 0 0 0 3px` | `rgb(226, 232, 240)` |
| for reference: the ring the control paints when **open** | `rgb(99, 102, 241) 0 0 0 3px` | — |
| invalid + soft-disabled, blurred | `none` | `rgb(225, 29, 72)` |
| invalid + soft-disabled, focused | `rgb(99, 102, 241) 0 0 0 3px` | `rgb(225, 29, 72)` — kept |

Rows 3 and 4 are byte-identical in the column that matters, which is the point: the soft-disabled ring is
the library's own designed ring, not a new one.

**The rule sets `box-shadow` only, and the last two rows are why.** The open-state rule also tints the
border, but it ties with `[data-invalid="true"]` on specificity and loses to it on source order — so an
invalid field keeps its danger border while open. This rule carries one pseudo-class more and would
therefore *win* that tie, repainting an invalid disabled field's border accent the instant it took focus.
Dropping the border declaration costs nothing measurable (rows 3 and 4 above are the ring either way) and
leaves the invalid border exactly where the open state leaves it.

`:focus-within` on the disabled control, rather than `:has(…:focus)`, because nothing else inside a
disabled control can trigger it falsely — chip-`✕` and clear are not rendered while disabled, the chevron
and the pill are both `tabIndex={-1}`, and the pill cancels its own `mousedown`.

### What axe did and did not settle

Five hand-written candidates for the input — native `disabled`, `aria-disabled`, `aria-disabled` +
`readonly`, `readonly` alone, `aria-disabled` + `aria-readonly` — were run through axe-core 4.14.1. All
five **pass** `aria-allowed-attr`, `aria-required-attr` and `aria-valid-attr-value` on the combobox, and
the rules were confirmed to *run* on that input rather than being inapplicable. Axe reports nothing that
separates the five.

So axe cleared `aria-disabled` on `role="combobox"` and did **not** choose the shape. The choice of
`aria-disabled` + `readonly` is argued (the table above), not measured — recorded that way on purpose,
because a confident write-up explaining why axe endorsed it would be a reason invented after the fact.

### Still one tab stop

#99's constraint is unchanged and re-tested: the input remains this control's only tab stop. The obvious
cheap route to a keyboard-reachable pill — making the pill focusable while disabled, the filer's own
option 3 — is still the one thing §2 rules out, and `focusableWhenDisabled` reaches the same place without
touching the tab sequence inside the field.

### A tab stop that leads nowhere, and the one case that warns

`hiddenOpts` is derived from `maxTagCount` alone. So `focusableWhenDisabled` **without** `maxTagCount`
buys a tab stop whose one surviving key can never do anything: there is no pill for `F2` to open, on any
render, for any value. That is a static misconfiguration, and it warns:

```
twico-ui MultiSelect: `focusableWhenDisabled` keeps a disabled field in the tab order so `F2` can open
the `+N more` pill, but without `maxTagCount` there is no pill to open — F2 is inert and the tab stop
leads nowhere. Set `maxTagCount`, or drop the prop.
```

The neighbouring case deliberately does **not** warn. A field with `maxTagCount={2}` and two chips has no
pill *right now*, but is one selection away from needing one — warning on the current value would fire on
correct code. The guard is keyed on the static prop, not on today's `hiddenOpts.length`, and it is not
gated on `disabled` either: the missing prop is the error, and it does not stop being one when the field
is enabled.

With `maxTagCount` set and nothing currently hidden, `F2` is a **safe no-op** rather than an empty pill —
the branch is gated on `hiddenOpts.length`, so it does not even `preventDefault`, which leaves the key
free for whatever wraps the field on a render where this one has no use for it.

### Found while auditing this: disabling a field left an open listbox open

Pre-existing, and not something #636 introduced — every route that *opens* the listbox is gated on
`disabled`, but nothing closed one that was already open when a host flips the prop mid-interaction. A
form that disables its fields on submit is the ordinary way to reach it. `commit()` has been gated on
`disabled` since #342, so the value was never at risk; it showed up as a floating, inert popup over a
dimmed field.

Fixed in the idiom the file already had for this shape (`moreOpen` self-heals the same way when the
overflow disappears):

```js
React.useEffect(() => { if (disabled) setOpen(false); }, [disabled]);
```

`moreOpen` is pointedly left alone. The pill stays readable while disabled — that is the whole of #636 —
so only the **operable** surface closes, and an expansion the user opened before the field dimmed is
still on screen. The test for this asserts the chip count, `aria-expanded` and the pill's label rather
than the pill's existence: the element renders whenever `hiddenOpts` is non-empty, so an existence check
passes with `setMoreOpen(false)` wrongly added to the effect, and the first draft of that test did.

---

## 3. Observing the query (#611)


`onInputChange` fired from exactly one place — the input's own `onChange`. But MultiSelect cleared
`query` itself in **four** others, and none notified:

| site | when |
| --- | --- |
| `toggle()` | after every pick **and** un-pick (and the chip ✕) |
| `handleKeyDown` | Escape |
| outside-mousedown effect | click-away |
| the Clear-all ✕ | **the fourth site, which the issue's own table misses** |

So a host keeping its own copy of the query desynced on the commonest gesture there is: the user picks,
our box empties, and the host still believes the old text is in it. Anything rendered from that copy — a
"showing results for…" line, a narrowed list, a clear button — now describes a query that is not on
screen.

### Why `onInputChange` could not simply be made to fire on the clears

Because twico's **own** Datatable is written as the handler the issue predicts.
[`AsyncFilterValue`](../components/data-display/Datatable.jsx#L1499-L1524):

```js
const onInput = React.useCallback((q) => {
  clearTimeout(debRef.current);
  debRef.current = setTimeout(() => load(q), 250);
}, [load]);
```

Fire `onInputChange("")` on the clears and every Datatable with a `loadValueOptions` column issues a
server request after every pick, every Escape and every click-away — and the response **replaces `opts`
under the user's cursor mid-multi-pick**, which is the exact gesture an "is any of" filter exists for.
That is breaking by *frequency* rather than by signature, shipped silently to every third party who
followed our own documented recipe. Adding a `reason` argument to the existing prop does not help: a
host already written `(q) => search(q)` never reads it and still gets the extra fetches.

### The shape

```ts
export type MultiSelectQueryReason = "input" | "select" | "clear" | "close";
export type ComboboxQueryReason    = "input" | "select" | "close" | "seed";

onQueryChange?: (query: string, reason: …QueryReason) => void;
```

`onInputChange` keeps its exact signature and its exact firing times, and its doc now says **"typing
only"** in so many words — the issue is right that that single sentence is most of the value here.
`onQueryChange` ⊇ `onInputChange`; that set relation is the whole disambiguation and is stated in both
prop docs, along with *use one or the other, not both* (a handler fed by both fetches twice per
keystroke).

The unions are per-component on purpose: each `.d.ts` is a standalone contract, and the emitted sets
genuinely differ — Combobox has `"seed"` and no `"clear"`, MultiSelect the reverse. A shared union would
promise members a component never emits.

**The change-guard is not an optimisation.** Without it, Escape on an already-empty box and a pick with
nothing typed would each emit a phantom `("")`:

```js
const setQ = React.useCallback((next, reason) => {
  if (queryRef.current === next) return;
  queryRef.current = next;
  setQuery(next);
  onQueryChangeRef.current?.(next, reason);
}, []);
```

The ref mirror matters too: never call the host from inside a `setState` updater, which StrictMode
double-invokes.

### Why `onOpenChange` is not the fix — and why MultiSelect got it anyway

The issue's shape #4 (infer the clears from the popover closing) fails on MultiSelect for a reason worth
recording: **the chevron toggles `open` without clearing the query.** Type `samb`, click the chevron, and
the box is closed *with `samb` still visible in it*. A host treating `onOpenChange(false)` as "the query
is now empty" would report a clear that never happened. It also covers only 2 of the 4 clear sites, and
not the headline gesture.

`Combobox` is different, and the issue is wrong to say it has the same hole: #425 already closed it. The
invariant there is `query === "" whenever open === false` (`openMenu` sets query *and* opens; typing sets
query *and* opens; `close()` clears *and* closes), so every non-typed change is paired with an `open`
transition — and a pick is distinguishable (`onChange` then `onOpenChange(false)`) from a dismissal
(`onOpenChange(false)` alone). Combobox gets `onQueryChange` for **parity and directness**, not because
anything was broken.

MultiSelect additionally gains **`onOpenChange`**, a straight copy of Combobox's #425 effect. That is
*parity work*, justified by its own use case (commit-on-close for a cell editor) — **not** the #611 fix,
and it is described that way in the release note.

### `Select` is out of scope, and the issue's closing claim is refuted

`Select` has **no `onInputChange` at all**: its search box is `onChange={(e) => setQuery(e.target.value)}`,
it has no `filter` prop (the local matcher is hard-coded), and it clears on close. There is no
server-search host to desync, so *"same shape in … Select"* is wrong. Adding an observation hook there
without a `filter={false}` escape hatch would be a trap — it invites "so can I do remote search in
Select?", and the answer is no. The real `Select` ask is a `filter` prop; nobody has filed it.

### Deliberately **not** built

- **Controlled `query` + `onQueryChange`** (shape #3). The reported failure is *observation*, not
  control. With four internal clear sites a controlled `query` only helps if each clear is *refusable*,
  which is a retention prop, not this one — and MUI warns at runtime about the uncontrolled→controlled
  `inputValue` transition for exactly this reason.
- **`keepQueryOnSelect`** (Ant's `autoClearSearchValue`, Ark's `selectionBehavior: "preserve"`). This is
  the live risk in the recommendation: if the filer's real workflow is *multi-pick from one search*
  rather than the "showing results for…" line in their repro, `onQueryChange` closes #611 on paper and
  leaves them where they started. The tell would be a follow-up asking for retention. Observation ships
  first because it changes no behaviour the library currently guarantees; retention would.
- **Migrating `AsyncFilterValue` to `onQueryChange`.** It would fix the stale-list bug still live in
  twico's own UI *and* add a `loadValueOptions("")` round-trip per pick for every consumer of that
  column feature. That is a Datatable UX judgement; shipping it inside #611 would smuggle a behaviour
  change for Datatable consumers under a MultiSelect bug fix.

## 4. `disabled` and the form payload (#639)

A `disabled` Select, Combobox or MultiSelect with a `name` still put its value in the submitted form
data. That is not what `disabled` means: a disabled control is barred from the form data set, so the
payload carried a field the user could not have set — which reads as the server's bug, not the
control's, and is found by a payload diff months later.

### The scope is three components, not one — the issue's body and title disagree

Six call sites in the library render an `<input type="hidden">` so a non-native widget's value
participates in native submission. Read out of the shipped `dist/index.mjs` of 1.66.0:

| Emitted | Count | Component | Gate |
| --- | --- | --- | --- |
| `value: current ?? ""` | 2 | `Select`, `Combobox` | **missing** |
| `value: v` | 1 | `MultiSelect` | **missing** |
| `value: val, disabled: disabled \|\| void 0` | 2 | `Rating` (its two render branches) | present |
| `value: v, disabled: disabled \|\| void 0` | 1 | `Slider` | present |

The issue quotes the first gated pair as "Select (x2)" and, on that reading, proposes a
MultiSelect-only fix. `val` is `Rating`'s variable; `Select`'s is `current`. The issue's **title** has
the accurate list, and that is the one this follows: the body's fix would have closed the divergence
under two names and left it live under two others, in the component the title names first.

Worth stating plainly because the suggested patch was correct *as a patch* — applied verbatim it fixes
MultiSelect and passes review. Nothing about it signals that two siblings need the same line.

### `focusableWhenDisabled` does **not** opt back in

The call the issue leaves open, and it goes the way the issue guessed, for a reason it did not give.

[`docs/overlays.md`](./overlays.md) records a divergence for the #585 toggles: a *checked* soft-disabled
control **is** submitted. On a real `<input>`, `disabled` is a single attribute governing focusability,
mutability, constraint validation *and* submission, so buying focus costs the submission gate.

> **Corrected by #641, and this paragraph is where the error was.** The sentence that stood here said
> the only way to buy the gate back would be dropping `name`, "which breaks radio-group exclusivity" —
> copied from a JSDoc block that was byte-identical on `CheckboxProps`, `RadioProps` and `SwitchProps`,
> and true of exactly one of them. Withholding `name` **is** the way to buy it back (an input with no
> name is skipped when the form data set is constructed), and it costs nothing on a `Checkbox` or a
> `Switch`: neither has a group keyed on the name, and two checkboxes sharing one are independent.
> Only `Radio` has a reason to keep it, because the browser keys exclusivity *and* Arrow-key membership
> on it. The tell was in the signatures: `Radio` destructured `name` explicitly, while `Checkbox` and
> `Switch` took it through `...rest` and never touched it — **until #641**, which is when both of them
> grew the destructure they needed in order to withhold it. So `Checkbox` and `Switch` now withhold it
> and submit nothing, `Radio` keeps its divergence, and the mechanism below is still the right account
> of why the pickers differ.
> See [overlays.md](./overlays.md) → "Form submission: one divergence".

MultiSelect has no such constraint. Its hidden inputs are *separate elements* that were never
focusable — the prop swaps the attribute on the **visible** input only. So the gate is free, and the
prop stays what its own docs say it is: a route to the `+N more` pill for a sighted keyboard user, not
a switch that makes a refused field live again. A payload that changed with an accessibility
affordance would be the worse surprise of the two.

The consequence is a documented asymmetry *within* `focusableWhenDisabled`, and after #641 it is a
three-way one rather than the two-way one this section first claimed: the prop costs the submission
gate only where the gate and the focus are the **same** attribute on the **same** element *and* a
browser-enforced group is keyed on the name — which is `Radio`, and only `Radio`. On `Checkbox` and
`Switch` the name can simply be withheld; on a widget with separate hidden fields the gate was never
at risk. The table in `overlays.md` now says which, per component.

### If you were relying on the old payload

This changes what a form sends, so it is worth naming the migration. A host that disabled its pickers
on submit and still expected the values is the realistic case. Two ways out, and no new prop:

- Stop disabling the control. If the value is meant to be sent, the field is not disabled — it is
  read-only to the user, which is the host's own styling decision, not a `disabled` field.
- Render your own `<input type="hidden">` next to the picker. One line, explicit, and it says in the
  markup that the value is being sent on purpose.

No `submitWhenDisabled` escape hatch was added. Nobody asked for one, neither `Rating` nor `Slider`
has ever had one, and MUI's `Select` passes `disabled` straight through to its own native input with
no way to opt out — a prop whose only job is to restore a spec violation is not worth the surface.

**#641 is the same migration for `Checkbox` and `Switch`**, with one extra consequence the pickers do
not have, because those two withhold `name` rather than adding `disabled`. A soft-disabled toggle also
leaves **name-keyed** form lookup: `form.elements.namedItem("tos")` is `null` and `form.tos` is
`undefined`, so `form.tos.checked` — the ordinary way to read an uncontrolled toggle on submit — throws
rather than returning a stale value. The control is still in `form.elements` by index, still checked,
still focusable, and `form.reset()` still restores its default (measured in Edge 159 and pinned in
`tests/issue-641.test.jsx`). The same two ways out apply, and a controlled toggle is unaffected because
its state lives in React, not in the form. Only `disabled focusableWhenDisabled` together reach this;
`disabled` alone is unchanged, and so is `Radio`.

### `readOnly` is not a substitute, and is not a gate here either

`readonly` has no effect on `<input type="hidden">`, and readonly fields submit by design — the
attribute means "cannot be edited", not "is not part of this form". MultiSelect's soft-disabled input
carries `readonly` for immutability (§2d) and that is all it does. `Rating readOnly` without
`disabled` still submits, deliberately, and has a test saying so.

### Measured, not assumed: jsdom implements the rule

These are payload assertions (`new FormData(form).getAll(name)`), not attribute assertions, which is
only worth doing if the environment actually honours the attribute. Measured first, in a throwaway
fixture: jsdom omits a disabled hidden input when constructing the form data set, and does not treat
`readOnly` as a gate. So reverting any one of the six gates turns a payload assertion red on its own —
confirmed by reverting each, one at a time.

### A source guard, because the behaviour tests name only five components

Five components are covered by name. A sixth picker added next year would not be in that list and
would ship the same bug with CI green — the blind spot `tests/control-token-call-sites.test.js` was
written for. So `tests/issue-639.test.jsx` also asserts the **source**: every `<input type="hidden">`
under `components/` carries a `disabled=` attribute.

It asserts a floor (`found.length >= 6`) as well as the verdict. A guard that scans for a pattern can
pass by matching *nothing* — rewriting one tag to `type='hidden'` makes the sweep find five sites,
still finds no offenders, and would report success while blind to a sixth. The floor is what fails
there, and that case is one of the ten injections.

---

---

## 5. `aria-describedby` is additive, and three controls were overwriting it (#644)

`aria-describedby` takes a **space-separated list of ids**. A component that owns one id and a caller
who supplies another are both right, so the only correct composition is a merge.

**The population, stated, because the first draft of this section did not.** It said "eight of the
family's ten" without defining *family*, and a pre-release review caught the gap: the figure quietly
excluded `RadioGroup`, which carried the identical defect, and seven further controls of a different
shape. Measured over `components/**/*.jsx` — 18 components in `components/inputs/` compose a hint/error
`descId`, and they split in two:

| | merges `rest["aria-describedby"]` | writes the key **after** `{...rest}` |
| --- | --- | --- |
| `Checkbox`, `Currency`, `CurrencyField`, `Input`, `MultiSelect`, `Radio`, `Switch`, `Textarea` | yes | yes |
| **`Select`**, **`Combobox`**, **`RadioGroup`** | **no** | **no** |

Eight for eight on both columns, three for zero — and eleven for eleven after this change. The other
seven (`ColorPicker`, `DatePicker`, `DateRangePicker`, `DateTimePicker`, `FileUpload`, `Slider`,
`TimePicker`) were **out of this population and not fixed here**: their `{...rest}` lands on a role-less
wrapper `div` while the `descId` goes on an inner focusable node, so a caller's value is not overwritten,
it is written somewhere a screen reader never reads it. A different defect (#420-class), pre-existing, and
merging in place would not have fixed it. It was recorded here so the figure above could not be read as
"every control in the library".

> **#647 closed that gap, and the figure above is now 18 for 18.** All seven were fixed by pulling the two
> keys out of `{...rest}` and merging them onto the element that actually takes focus — see
> [§6](#6-finishing-the-class-646-647-648). The sentence above is kept as written because it is the record
> of what #644 chose to leave, and because the reason it had to be revisited is the point of §6: a fix
> that stops at the components named in the issue is a fix that gets re-filed.

`RadioGroup` is the one the original count missed. It is in the same directory, takes the same
`hint`/`error`/`required`, renders the same `descId`, and wrote both keys before `{...rest}` exactly as
the two selects did — and its own `RadioGroup.d.ts` promised "Error text below the group; sets
`aria-invalid`", a promise a caller could silently revoke. Fixed in the same shape.

Both halves are load-bearing and neither fixes it alone:
merging while `rest` is still spread last leaves the raw value re-applied over the merged one, and moving
the write without merging would discard the *caller's* id instead of the control's. The injection sweep
catches each half separately for each component.

### The shape that made it invisible: a closed `Tooltip`

`Tooltip` clones its child with

```js
"aria-describedby": [children.props["aria-describedby"], show ? id : undefined].filter(Boolean).join(" ") || undefined
```

so while the tooltip is **closed** the whole expression is `undefined` — and `undefined` written after the
spread still overrides the control's own `descId`. So wrapping a `Select` or `Combobox` *that has a `hint`
or an `error`* detached that hint from the control for assistive tech, in both tooltip states, and the
closed state is the one that spends most of its life on screen. Nothing looked wrong: the hint still
rendered in the right place, it was simply no longer linked to anything.

Measured in jsdom, before and after, against `Input` as the control:

| | before | after |
| --- | --- | --- |
| `Select` bare, with a hint | the hint | the hint |
| `Select` in a **closed** `Tooltip` | **nothing** | the hint |
| `Combobox` in a **closed** `Tooltip` | **nothing** | the hint |
| either in an **open** `Tooltip` | the tooltip text only | the hint **and** the tooltip text |
| `Select` + a caller's `aria-describedby` | the caller's only | both, caller's last |
| `Input` in a closed `Tooltip` (control) | the hint | the hint |

The tests assert on the **resolved text** of each id rather than on the id string, so an id that points at
no element fails loudly instead of passing as a plausible-looking list.

### The same cause, one attribute over: `aria-invalid`

#72's rule is that a real `error` forces `aria-invalid="true"` and a consumer value wins only where there
is no error. On these same two components the late spread broke it in the dangerous direction: measured,
`<Select error="Bad" aria-invalid={false}>` rendered `aria-invalid="false"` on a control displaying an
error message, where `Input` and `MultiSelect` both forced `true`. Fixed with the same two-part change,
because fixing only the attribute in the issue's title would have left the other half of one defect sitting
in the same attribute block — the mistake [overlays.md](./overlays.md) records for #641.

> **Note which half of a late-spread fix each test actually pins.** The injection sweep found that
> reverting the `aria-invalid` *merge* on `Combobox` changed nothing observable, because writing the value
> after the spread already forces `true` on the error case by itself. What the merge buys is the other
> direction — **no** error plus a consumer value, which the late write would otherwise clobber with
> `undefined`. `Select` had that row; `Combobox` did not, so one real mutation survived the whole suite
> until the sweep named it.

### And the second half of the issue: `focusableWhenDisabled` on the pair (#644)

The report filed both together, and the reason is that on exactly these two components *both* routes to a
disabled control's explanation were shut: no tab stop for a keyboard user, and the description link
replaced for a screen reader. Neither `SelectProps` nor `ComboboxProps` declared the prop and neither
component computed a `softDisabled`, so a disabled picker was natively disabled and took no focus at all.

They are the library's seventh and eighth carriers, after `Button`/`IconButton` (#398), the toggles (#585),
`MultiSelect` (#636) and `RadioGroup` as a forwarder (#642). The shape follows #636 exactly:

| | `Select` | `Combobox` |
| --- | --- | --- |
| focusable element | the `<button role="combobox">` trigger | the `<input role="combobox">` |
| soft-disabled attributes | `aria-disabled` | `aria-disabled` **+ `readonly`** |
| why `readonly` | — | it is a live text field again, and paste, drop, IME composition and browser autofill all reach one without passing through a key handler |
| open gate added | `onClick` (a native-disabled button never fires click, so the guard only matters once the attribute is gone) | none needed — `openMenu` already refused on the `disabled` prop |
| value gate | `handleKeyDown` already returned on `disabled` | `onChange`, plus a top-level `handleKeyDown` return |
| disabled **appearance** | the rule was keyed on `:disabled`, so it needed `[aria-disabled="true"]` beside it | already keyed on `data-disabled`, computed from the prop |
| focus ring | `[aria-disabled="true"]:focus` | `:has(.twc-cb__input[aria-disabled="true"]:focus)` |

> **Both CSS rows were re-keyed by #646** to `[data-disabled="true"]`, because an `aria-` attribute is one
> a caller can hand the component through `{...rest}` and a `data-` attribute computed from the prop is
> not. The table above is left as the #644 record; [§6](#6-finishing-the-class-646-647-648) has the
> measurement that forced the change.

Every refusal is unchanged because the guards test the `disabled` **prop**, which the new prop does not
touch — only the rendered attribute changes. One exception, stated because a review found the sentence
over-general: `Combobox`'s new `onChange` gate tests `softDisabled`, not `disabled`. That is deliberate
and it is the MultiSelect (#636) shape. (At the time, `readOnly` was written *before* the spread so a
caller could switch it back off, and the gate was what kept "a disabled field's query cannot change" true
when they did. #646 closed that override — see [§6](#6-finishing-the-class-646-647-648) — so the gate is
now belt-and-braces rather than the only thing holding the invariant. It stays: `readonly` is the
platform's refusal and the gate is the component's.) A
plain `disabled` field has no live input to fire `onChange` at all, so keying that one gate on the prop
would be dead code. The full four-row truth table is asserted on both components
(`{enabled, prop alone, hard, soft}`), because the gate is `disabled && focusableWhenDisabled` and keying
it on either input alone is a live mutation the soft row cannot see by itself.

Two things the shape gets that are not obvious:

- **The appearance hazard is worst on `Select`.** Its disabled styling hung off `:disabled`, the native
  attribute — take that away and a soft-disabled trigger would have looked fully *enabled* while refusing
  every interaction. `MultiSelect` never had the hazard because its disabled look hangs off
  `data-disabled`, a data attribute computed from the prop. `Combobox` is in between, which the first
  draft of this bullet got wrong by lumping it in: its *control* chrome keys on `data-disabled`, but the
  inner input's `cursor: not-allowed` keyed on `:disabled` alone, so this change had to add
  `[aria-disabled="true"]` there too — a smaller version of the same hazard, visible in the diff of this
  very commit. Both states measured on both components.
    `[aria-disabled="true"]` was the wrong place to put it, and #646 moved every one of these rules onto
  `data-disabled`. The sentence "`MultiSelect` never had the hazard" was also still too generous: its own
  soft-disabled focus ring keyed on `aria-disabled`, and so did `Combobox`'s. [§6](#6-finishing-the-class-646-647-648).
- **A refused control must refuse without *consuming*.** Found by injection: with the `handleKeyDown`
  guard removed, every branch still refused — `openMenu` and `commit` both test the prop — but each one
  called `e.preventDefault()` on the way past. Measured, soft-disabled: `Enter`, `ArrowDown`, `ArrowUp`
  and `Backspace` all came back `defaultPrevented`, `Escape` did not. `Enter` is the one that matters,
  because the prop's whole purpose is to let a keyboard user *reach* this control — and swallowing `Enter`
  there cancels implicit submission of the enclosing form. The prop would have created a new problem for
  precisely the user it exists to help. Pinned, with a positive control proving an enabled combobox does
  still own `ArrowDown`.
- **And it must not run the caller's handler either.** The mirror of the point above, on `Select`, found
  by the same pre-release review. The first version of the click gate read
  `onClick?.(e); if (!e.defaultPrevented && !disabled) setOpen(...)` — the open was refused, but the
  *consumer's* `onClick` ran, on a control that natively would never have fired click at all. All four
  reference carriers return before calling it: `Button.jsx` (`if (disabled || loading) { …; return; }`)
  and `Checkbox`/`Switch` (`if (softDisabled) { e.preventDefault(); return; }`). Running it would make
  the prop change observable **behaviour**, not just reachability, which is the one thing it must not do.
  Now `if (disabled) { e.preventDefault(); return; }` first, matching them.
    The line between the two bullets is which event would have happened anyway: `onFocus` **is**
  forwarded on a soft-disabled control by both `MultiSelect` and `Combobox`, because focus genuinely
  occurs — that is the whole point of the prop — while a click on a disabled control does not. Forward
  the real event; swallow the one the attribute would have eaten.

No dev warning was added, and that is a deliberate difference from `MultiSelect`. #636 warns when the prop
is set without `maxTagCount`, because there the prop buys an in-component affordance (`F2` to the
`+N more` pill) and `maxTagCount` is a precondition the component can check. Here it buys a tab stop whose
only purpose is a wrapping `Tooltip`, which a component cannot see — so there is no precondition to test
and a warning would fire on every correct use.

Carried over verbatim from #636 rather than re-litigated: both `aria-disabled` and `readonly` carry a
state and a screen reader may announce both, which is true of the field. Exactly how that *sounds* in NVDA
or VoiceOver is **not** measured here either — axe-core has no rule separating the shapes, and nothing in
this repo drives a real screen reader. Recorded as unverified, not as a weighed trade-off.

## 6. Finishing the class (#646, #647, #648)

Three issues filed against 1.67.0, all follow-ups to §5, all the same underlying mistake: **§5 fixed the
components the issue named rather than the class the defect belonged to.** This section is the class.

### 6.1 The one rule, on all three attributes

`{...rest}` is a channel the caller owns. Anything the component writes on the same element is either
*before* the spread (the caller wins, always) or *after* it (the component wins, always). Both absolutes
are wrong, and §5 picked the right answer for two attributes and left the third behind:

```js
const describedBy  = [error || hint ? descId : null, rest["aria-describedby"]].filter(Boolean).join(" ") || undefined;
const ariaInvalid  = error ? true : (rest["aria-invalid"] ?? undefined);
const ariaDisabled = softDisabled ? true : (rest["aria-disabled"] ?? undefined);   // #646
const readOnlyAttr = softDisabled ? true : (rest.readOnly ?? undefined);           // #646, text carriers
```

One sentence covers all four: **the component's own positive state wins; a caller's value passes through
only where the component has none to assert.** `aria-describedby` concatenates because it is an id
*reference list*; the other three are single-valued, so the caller's value passes through or it does not.

### 6.2 #646 — the attribute that drives an appearance

1.67.0 moved `aria-describedby` and `aria-invalid` after the spread on `Select` **and**, in the same
release, made `[aria-disabled="true"]` load-bearing for the trigger's appearance. `aria-disabled` stayed
before the spread. Measured in Chromium on the shipped bundle, `<Select aria-disabled="true">` with no
`disabled` prop:

| | forged | plain enabled (control) |
| --- | --- | --- |
| native `disabled` | absent | absent |
| `opacity` | **0.7** | 1 |
| `cursor` | **not-allowed** | pointer |
| `background` | **`rgb(241,245,249)`** | `rgb(255,255,255)` |
| opens on a pointer gesture | **yes** | yes |

A control that looked disabled in all three respects the rule sets, and opened. Neither change introduced
it; they composed into it.

**The direction nobody reported is worse.** Measuring the forge turned up its mirror, on all eight carriers
of `focusableWhenDisabled`: `<X disabled focusableWhenDisabled aria-disabled={false}>` rendered
`aria-disabled="false"` on a control that refuses every interaction and carries no native attribute
either. Assistive tech was told *enabled* about a refused control — a real failure, where the forge needs
a caller to assert something false about their own UI. The merge rule in §6.1 fixes both at once, and
`readOnly` with them: a soft-disabled `Combobox`/`MultiSelect` can no longer be made writable again.

**The appearance moved too, which the merge alone does not fix.** Because a caller's `aria-disabled` still
passes through where the component asserts none, the attribute can still *reach the DOM* — so anything
keyed on it is still forgeable. Every disabled-appearance rule in the picker family now keys on
`data-disabled`, computed from the prop:

| rule | was | now |
| --- | --- | --- |
| `Select` trigger, disabled look | `:disabled, [aria-disabled="true"]` | `[data-disabled="true"]` |
| `Select` trigger, hover | `:not(:disabled):not([aria-disabled="true"])` | `:not([data-disabled="true"])` |
| `Select` trigger, soft focus ring | `[aria-disabled="true"]:focus` | `[data-disabled="true"]:focus` |
| `Combobox` not-allowed cursor | `.twc-cb__input[aria-disabled="true"]` | `.twc-cb__control[data-disabled="true"] :is(…)` |
| `Combobox` / `MultiSelect` soft focus ring | `:has(.twc-xx__input[aria-disabled="true"]:focus)` | `[data-disabled="true"]:has(.twc-xx__input:focus)` |

Re-measured after: the forged `Select` reads `opacity: 1`, `cursor: pointer`, `rgb(255,255,255)` —
byte-identical to a plain enabled trigger — while both genuinely disabled states keep the full look. The
`:has(… :focus)` precision #636 was written for survives, because a *plainly* disabled input carries the
native attribute and so can never match `:focus` at all.

**Two places this was deliberately not applied, each for a measured reason.**

- `Button` / `IconButton` keep their appearance on `[aria-disabled="true"]`, because there the rule
  carries `pointer-events: none` with it. A caller who asserts `aria-disabled` gets a control that is
  pointer-inert as well as dimmed — a widely-used idiom, not a lie the library invented. Keyboard
  activation still reaches a forged one; recorded in
  [prop-conventions.md](./prop-conventions.md#field-props) rather than fixed, because fixing it
  means taking the idiom away. The suppression half *was* fixed on both.
- The toggles' press animation (`.twc-check__input:active:not([aria-disabled="true"])`) also stays on the
  ARIA attribute, because `CardGrid` passes a bare `aria-disabled` to a `Checkbox` for a refused card
  (#582) with no `disabled` prop. Re-keying it to `data-disabled` would start the animation on a card
  `CardGrid` refuses. That same consumer is why the merge rule had to keep the pass-through at all: a rule
  of "component state always wins" would have broken it, and an injection case pins that.

### 6.3 #647 — the population, re-counted by behaviour

§5's count and the issue's both came from grepping for `const describedBy` — a local that only the
already-merging controls happen to declare. **The search term defined the population, and the population
excluded the defect.** Measured instead by rendering all 18 and reading the DOM:

| what the control does with a caller's `aria-describedby` | 1.66.2 | 1.67.0 | now |
| --- | --- | --- | --- |
| merges it onto the element that takes focus | 8 | 11 | **18** |
| writes before `{...rest}` → caller **wins**, hint lost | 3 | 0 | 0 |
| writes it on an **inner** element while `rest` goes to the root → caller's value **never arrives** | 7 | 7 | **0** |

> **Correction (#651).** The first row counted the wrong thing until 1.67.2. Its census asserted that
> every element carrying a control's own description id also carries the caller's — *co-location*, not
> focus — and two controls satisfy co-location while putting both ids on a container that cannot take
> focus: `RadioGroup` (its `role="radiogroup"` div) and `DateTimePicker` (its `.twc-dtp__row`
> `role="group"` div). On the criterion the row actually states, 1.67.1 was **16**, not 18. Measured in
> Chrome over CDP `Accessibility.getFullAXTree`: every radio and both picker controls computed an
> **empty** accessible description while the container node carried the whole string. The `18` is true
> from 1.67.2, where both controls hand the merged list to their focusable children as well — §6.6.

The seven wrapper-shaped controls now pull both keys out of the destructuring, so nothing is left on the
role-less root, and merge them onto the focusable element. `aria-invalid` was the same split one line up,
and in a nastier form: `<DatePicker error="E" aria-invalid="false">` put `"true"` on the control **and**
`"false"` on its own ancestor — #72's contradiction, one element over.

Three details the shape forced:

- **`Slider` merges onto both thumbs.** In range mode `indices.map` renders two, each already carrying the
  same `descId`. `aria-describedby` is announced when its own element takes focus, so two thumbs means one
  announcement each, not two at once; putting it on one thumb would leave the other undescribed.
- **`FileUpload` needs two different merges.** Its dropzone renders a hint span *and* an error span, both
  carrying `descId`; its headless `trigger` branch renders the error span only. Referencing `descId` there
  without an `error` would point `aria-describedby` at an id that is not in the document — the one shape
  axe-core does flag (`aria-valid-attr-value`). The headless branch forwards onto the caller's trigger,
  which is the focusable control in that mode, keeping the trigger's own value first.
- **`DateTimePicker` asserts `aria-invalid` through its two children** — changed in 1.67.2. This bullet
  used to say it keeps a caller's value on the root, alone of the seven, because it "asserts no invalid
  state of its own". That was an accurate reading of the DOM and the wrong conclusion drawn from it: with
  a real `error` **nothing** in its tree carried `aria-invalid="true"`, and
  `<DateTimePicker error="E" aria-invalid={false}>` published `"false"` on the role-less root beside a
  visible error message — #72's contradiction again, with the positive half simply absent. The child
  pickers already accept the key and already force `true` on an error of their own, so the component now
  hands it to both of them. It changes no styling: the recolour runs off `data-tone`, never
  `[aria-invalid]` (#651).

**And three toggles dropped `aria-invalid` entirely.** `Checkbox`, `Radio` and `Switch` wrote
`aria-invalid={invalid || undefined}` *after* the spread, so the component won — and with no `error` that
value is `undefined`, so a caller's value was discarded and a host could not mark a toggle invalid from
outside at all. The direction was the safe one (an error can never be suppressed) and that half is
unchanged; **all 18** now force `true` on a real error. `DateTimePicker` was the single exception until
1.67.2, when it stopped recolouring in silence and began asserting the state on the two controls that take
focus (#651).

### 6.4 #648 — the chevron, and three siblings nobody filed

`Combobox`'s chevron had no disabled guard of any kind. `openMenu` refuses on the `disabled` prop so the
menu stayed shut, but `inputRef.current?.focus()` ran unconditionally — and once §5 gave the field a
soft-disabled focus ring, that call finally had something to paint. Measured: a refused `Combobox`
answered a chevron click with the same `rgb(99,102,241) 0 0 0 3px` ring as a working one, differing only in
that no list appeared. `MultiSelect` has guarded the same button since #636; `Combobox` now carries the
same pair (`onMouseDown` preventing default on `disabled`, `if (!disabled)` around the body). `onMouseDown`
is the half that matters for a pointer, because focus lands on mousedown; `tabIndex={-1}` removes a button
from the tab *sequence* only.

**The census found the same class in three components no issue named.** Of six field controls with a hover
rule, two already excluded the disabled state and `Select` gained the exclusion in §5 — leaving
`Combobox` (filed), plus `MultiSelect`, `DatePicker` and `TimePicker` (not filed) brightening their border
under the pointer while disabled. All four fixed. And the `not-allowed` cursor lived on the *input* alone,
so the chevron and the padding beside it still advertised themselves as ordinary — including on
`MultiSelect`, the component #648 holds up as the reference. Both now declare it on the control and
re-declare it on the two children that set a cursor of their own (`input: text`, `chev: pointer`), because
neither inherits past its own rule.

### 6.5 What the guard had to become

§5's source guard named those seven wrapper-shaped controls as exemptions and said in its own comment that
if one were ever fixed the list would have to shrink. All seven are fixed — **and the guard went on
passing**, because its merge detection looked for the literal `rest["aria-describedby"]` and the seven
merge through a destructured key instead. A guard that keeps passing while the thing it describes stops
being true is worse than no guard, and it is the same failure as the census: a check keyed on a spelling
rather than on a behaviour.

The library-wide sweep is now a **rendered** census (`tests/issue-646-647-648.test.jsx`): every control is
rendered with a real error and a caller id, the element carrying the control's own id is found *by the
visible text of the message*, and the caller's id is required to be on that same element and nowhere else.
Nothing in it is computed from the component's internals, so it cannot agree with itself about an empty
result. The source guard that remains in `issue-644.test.jsx` is narrowed to the three controls that issue
was actually about.

39 injected mutations, 39 caught — and the sweep earned its keep twice. It found that **two** of the
claims this section makes had no test that could fail: both headless-`FileUpload` assertions passed an
`error`, so reverting the clone condition to `&& error`, or dropping the `error ?` gate on `descId`,
changed nothing any test could see. The cases were enumerated from the *claims*, not from the diff, which
is the only reason those two showed up at all.

### 6.6 And it happened again, one layer down (#650, #651, #652, #653)

This section did the same thing §5 did. It fixed the components the issues named.

Re-keying the disabled appearance to `data-disabled` (§6.2) **moved the forge rather than closing it**:
`data-disabled` is written before `{...rest}` on the same element, so `<Select data-disabled="true">` with
no `disabled` prop still takes the sunken background, the 0.7 opacity and the not-allowed cursor, and still
opens — byte-identical to a genuinely disabled trigger (#650). `Rating` and `Slider` were already in that
position before this release. The §6.4 hover census missed `Currency` and `CurrencyField` (#652); the keys
§6.3 merged onto a `role="group"` container sit one element above what takes focus on `RadioGroup` and
`DateTimePicker` (#651); and `Dialog`/`Drawer` carried the original #644 defect the whole time, in a family
none of this ever looked at (#653).

> The counting claim in §6.3 needed the lenient reading — an ARIA container's description is announced
> when focus enters a child — while the `Slider` two-thumb justification in the same release needed the
> strict one. Both were defensible; only one can be the library's position, and #651 is right that **17 is
> the number no consistent test produces.**

**#651 is settled — strictly — in 1.67.2.** It was held open for one release on purpose: the other three
were placement defects with one correct answer each, and this one was a *decision*. It was decided by
measurement rather than by argument.

- **The browser.** Chrome's accessibility tree (CDP `Accessibility.getFullAXTree`) computes an **empty**
  description for all three radios and for both `role="button"` picker controls, while the container node
  carries the whole string. The APG's description calculation opens with "the `aria-describedby` property
  is used if present" and no step walks up to an ancestor.
- **The library's own position, already in writing.** `Slider.jsx` had the strict reading as the stated
  reason range mode mirrors the merge onto both thumbs: *"aria-describedby is announced when its own
  element takes focus."*
- **The cross-reference.** MUI — checked first, as always here — sets no `aria-describedby` on a
  RadioGroup at all and gives `FormHelperText` no id, so it cannot settle the question either way.
  **React Aria does both**, and that is the shape adopted: `useRadioGroup` spreads the field props onto
  the `role="radiogroup"` wrapper, and `useRadio` merges the group's `descriptionId` into each input's
  own `aria-describedby`. Read in its source rather than inferred from its docs.

So both placements are kept. The container copy keeps working for a screen reader that announces a group's
description on entry; the per-child copy is what the accname algorithm actually reads. `DateTimePicker`
gets the same shape — its two children already merge an incoming `aria-describedby` onto their own
focusable control, so passing it down costs nothing. `aria-invalid` stays on the `radiogroup` container
only, also as in React Aria, which carries the error *text* to each input and the invalid *state* on the
group.

And a fourth number, from my own first probe: **13**, a false negative on `Checkbox`, `Radio` and `Switch`
— those three link an *error* id and never a hint, so a hint-only fixture found no own description to look
for. Four counts of one thing: 18 (co-location), 16 (focus), 17 (a selector-keyed list) and 13 (a
hint-only fixture). That is why [`tests/issue-651.test.jsx`](../tests/issue-651.test.jsx) states exactly
**one** criterion and derives focusability from HTML — natively focusable tags and `tabindex` — rather than
from any list of this library's roles or class names.

The replacement is not another census. One rule, enforced over the whole barrel from inputs the library
itself declares: **[attribute-ownership.md](./attribute-ownership.md)**. Run over 97 components it found 34
forgeable, 190 suppressible state pairs, 14 stranded descriptions (every chart) and 3 hover gaps — against
the 3, 2 and 2 components these four issues were able to name by hand.

## Verified in a browser, on the built docs site

Two new variations on `/#/components/multiselect` carry #609 and #610, measured in Chromium against
`site/dist` at 1320x900:

| Check | Result |
| --- | --- |
| `maxTagCount={2}` over 5 selections | pill `textContent` is exactly `"+3 more"` |
| the input's `aria-describedby` target | `"5 selected: Apple, Banana, Cherry, Mango, Orange"` |
| the SR summary's `tabIndex` | no element with `tabIndex >= 0` - it adds no tab stop |
| `defaultValue={["react", "ember"]}` with no `ember` option | chips read `["React", "ember"]` |

The last row is #609 end to end: the known value takes its option's label, the unknown value falls back
to its raw text instead of vanishing, and both sit in `value` order. The pill assertion is the one that
protects `select-family.test.jsx:108` - the SR summary is a *sibling* of `.twc-ms__more`, not a child,
precisely so the pill's own text stays `"+3 more"` and nothing is read twice.

---

## What an adversarial review of the shipped commit found: the chevron was a dead toggle

Adding `onOpenChange` to MultiSelect made a pre-existing bug observable, and the review pass found it
by asking the obvious question — *does this handler actually report every transition?*

```jsx
onFocus={(e) => { onFocus?.(e); setOpen(true); }}                      // before
onClick={(e) => { … setOpen((o) => !o); inputRef.current?.focus(); }}  // the chevron
```

`HTMLElement.focus()` dispatches `focus` **synchronously**, inside the same React event. So the
chevron's queued `setOpen(o => !o)` and the focus handler's `setOpen(true)` landed in one batch, and
`true` always won. Measured in Chromium before the fix — three consecutive chevron clicks:

| click | `aria-expanded` | `onOpenChange` log |
| --- | --- | --- |
| 1 | `true` | `true` |
| 2 | `true` | `true` |
| 3 | `true` | `true` |

The chevron could open the overlay and never close it, in any state. Combobox has always had the
guard (`if (!open) openMenu()`); MultiSelect now matches it. The guard works because the handler reads
the **current render's** `open`, which is still `true` while the toggle is merely queued. After:

| click | `aria-expanded` | `onOpenChange` log |
| --- | --- | --- |
| 1 | `true` | `true` |
| 2 | `false` | `true, false` |
| 3 | `true` | `true, false, true` |

---

## Generalisations worth keeping

> **A derived list must not gate the "is it empty?" question.** The placeholder was wrong because it
> asked `selectedOpts.length` instead of `selected.length`. Gate emptiness on the *raw* input, so the
> gate can never again inherit a bug from the derivation.

> **`aria-label` on a bare `<span>` is not merely ignored — it is prohibited.** `role=generic` does not
> support name-from-author. Reach for text content plus `aria-describedby` instead of trying to name an
> element that cannot be named.

> **Breaking by frequency is still breaking.** `onInputChange(query)` → `onInputChange(query, reason)`
> is arity-compatible and looks free. The signature is not what breaks; *when it fires* is.

> **Adding an observer is a test of the thing observed.** `onOpenChange` did not create the dead
> chevron; it made it legible. When you expose a state transition as an event, walk every path that
> should fire it — the one that never does is a bug you have been shipping blind.

> **`.focus()` is a synchronous dispatch, not a scheduling hint.** Calling it inside a handler runs the
> focus handler before your own returns, so a later unconditional `setState` in that handler silently
> overrides the one you just queued.

> **A report's quoted evidence can be misattributed and still be right about the bug.** #639 named the
> wrong two components as the working precedent and proposed a one-line fix for one of the three broken
> ones; its own title had the accurate list. The quote came from a minified bundle, where two
> components' emissions differ only by a variable name. Check the claim against the source, not against
> the quote — and when a title and a body disagree, find out which is right before picking one.

> **An accessibility affordance must not change the payload.** Where a prop trades a native attribute
> for an ARIA one, ask what else that attribute was doing. On a real input `disabled` also governs
> submission, so the trade has a cost; on a widget with a separate hidden field it has none, and taking
> the cost anyway for symmetry would be copying a constraint instead of an intent. **Amended by #641:**
> the first version of this entry stopped at "a cost that has to be documented". Documenting a cost is
> not the same as establishing that it cannot be avoided, and here it could be — withholding `name`
> buys the gate back, for free on every carrier but one.

> **A shared rationale is not shared evidence.** The same sentence on three props reads as a settled
> contract and hides that it was only ever checked against one of them. Before copying a reason onto a
> second component, name the property it appeals to and confirm *that component* has it — `grep` for
> the mechanism, not for the wording. The tell here was structural and visible in the signatures all
> along: `Radio` destructured `name` because something is keyed on it; `Checkbox` and `Switch` took it
> through `...rest` and never touched it. A guard that fails when any two JSDoc blocks in a family
> become byte-identical is cheap, and catches the next one — but write it to read **every** declaration
> in a file, not just the first. `RadioGroup.d.ts` carries two, and the first version of this guard
> read one per file, so the newest block in the family was the one block it could not see. Measured:
> with a verbatim clone planted on that second declaration, it reported no duplicates at all.

[#609]: https://github.com/EncryptionL/twico-ui/issues/609
[#610]: https://github.com/EncryptionL/twico-ui/issues/610
[#611]: https://github.com/EncryptionL/twico-ui/issues/611
[#624]: https://github.com/EncryptionL/twico-ui/issues/624
