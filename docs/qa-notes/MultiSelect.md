# QA notes — MultiSelect

- **Group:** inputs
- **Status:** clean
- **Reviewed:** 2026-12-22

> **The chevron was a dead toggle** (found while adding `onOpenChange`, which could therefore never
> report `false` for it). Its `onClick` queued `setOpen(o => !o)` and then called
> `inputRef.current.focus()`; `.focus()` dispatches synchronously, so the unguarded
> `onFocus={setOpen(true)}` landed in the same batch and re-opened every time - three clicks left
> `aria-expanded="true"` throughout. The focus handler now carries Combobox's `if (!open)` guard.
> See [selects.md](../selects.md). - fixed 2026-12-18

## Open issues

- [x] **[#646/#648, found by census not by a report] this file was the reference the Combobox fix was
  measured against, and it had three of the same holes** - #648 holds `MultiSelect` up as the component
  that guards its chevron twice, which is true. But (1) its hover rule
  `.twc-ms__control:hover:not([data-open])` had no disabled exclusion, so a disabled control still
  brightened its border under the pointer; (2) `cursor: not-allowed` sat on the control while
  `.twc-ms__input` (`text`) and `.twc-ms__chev` (`pointer`) each re-declared their own, so the chevron a
  disabled field refuses still looked clickable; and (3) the #636 soft-disabled focus ring keyed on the
  input's `aria-disabled`, an attribute a caller can forge through `{...rest}`. All three fixed; the ring
  is now `[data-disabled="true"]:has(.twc-ms__input:focus)`, which keeps #636's precision - a plainly
  disabled input carries the native attribute and so can never match `:focus`. `MultiSelect.jsx:36,46,51,83`
  - fixed 2026-12-24
- [x] **[#646] `aria-disabled` and `readOnly` could be switched off on a refused field** - #636 wrote both
  before the spread deliberately, and `tests/issue-636.test.jsx` asserted exactly that a direct prop wins.
  Measured cost: a caller could pass `aria-disabled={false}` to a field that refuses every interaction and
  carries no native attribute either, telling assistive tech it was enabled. Both are merges after the
  spread now; that test is inverted and its `onInputChange` gate assertions (with their positive control)
  are unchanged. `MultiSelect.jsx:235-236,712` - fixed 2026-12-24
- [x] **[#636] `F2` was dead on the one state the `+N more` pill is most for** - #632's `F2` is the only
  route a sighted keyboard user has to the hidden chip labels, and a natively `disabled` input takes no
  focus, so it is also the only one of the pill's four routes that `disabled` closes (hover, tap and
  #610's `aria-describedby` summary all survive it). `focusableWhenDisabled` - the library's existing
  prop, from Button/IconButton (#398) and Checkbox/Radio/Switch (#585), here on its first text-entry
  carrier - renders `aria-disabled` + `readonly` instead, restoring `F2` and nothing else. What keeps it
  safe is that `disabled` itself stays true, so `commit()`'s own gate (#342) still refuses every value
  change; the keydown/focus/change guards are about the field's behaviour, not its value.
  **The part the issue did not anticipate:** every focus indicator in this component belongs to
  `.twc-ms__control[data-open="true"]` and `.twc-ms__input` zeroes its own outline and box-shadow on
  purpose, so a soft-disabled field - which never opens - would have been a tab stop with *no visible
  focus at all*, a 2.4.7 failure created by the prop meant to fix a 2.1.1 one. Measured in Chromium
  against the component's real stylesheet: focused soft-disabled paints
  `rgb(99, 102, 241) 0 0 0 3px`, byte-identical to the control's open-state ring, and without the new
  rule neither `box-shadow` nor `border-color` changes on focus. The rule sets
  `box-shadow` **only** — the open-state rule also tints the border, but it ties with
  `[data-invalid="true"]` on specificity and loses on source order, while this one carries an extra
  pseudo-class and would win that tie, repainting an invalid disabled field's border accent on focus.
  Measured both ways: an invalid soft-disabled field keeps `rgb(225, 29, 72)` through focus and gains
  the ring on top. (Sample *after* the
  control's transition settles - sampling immediately reads ~3.9% in, `rgba(99, 102, 241, 0.04) 0 0 0
  0.115725px`, which looks like a broken ring and is only a transition.)
  axe-core 4.14.1 cleared the attribute but did not choose the shape: five candidates - native
  `disabled`, `aria-disabled`, `aria-disabled`+`readonly`, `readonly` alone,
  `aria-disabled`+`aria-readonly` - all pass `aria-allowed-attr`, `aria-required-attr` and
  `aria-valid-attr-value` on the combobox, with the rules confirmed to run rather than be inapplicable,
  and nothing in the report separates them. See [selects.md](../selects.md) section 2d.
  **Selector, after an adversarial review of the shipped commit:** the rule is keyed on
  `.twc-ms__control:has(.twc-ms__input[aria-disabled="true"]:focus)`, **not** on the control's own
  `[data-disabled="true"]:focus-within`, which was the first version. `tabIndex={-1}` removes an element
  from the TAB sequence only - a click still focuses it - and the chevron had no `onMouseDown`
  preventDefault (the pill has carried one since #624), so clicking the chevron of a **plain** disabled
  field parked focus inside the control and painted the full ring on a field that refuses focus. The
  comment justifying the first selector asserted the opposite, 560 lines above the code that records it,
  and three of four independent auditors found it. Measured in Edge: old rule correct in 2 of 4 states,
  new rule 4 of 4. The chevron also gained the missing guard.
  - fixed 2026-12-22

- [x] **[#636 follow-up] `focusableWhenDisabled` with no `maxTagCount` is a dead tab stop** - `hiddenOpts`
  derives from `maxTagCount` alone, so without it `F2` can never open anything on any render and the prop
  buys a tab stop that leads nowhere. Now warns (`multiselect-focusable-without-maxtagcount`), keyed on
  the **static** prop rather than on the current `hiddenOpts.length`: a field with `maxTagCount={2}` and
  two chips has no pill right now but is one selection away from needing one, so warning on today's value
  would fire on correct code. Not gated on `disabled` either. With `maxTagCount` set and nothing hidden,
  `F2` stays a safe no-op and does not even `preventDefault`, leaving the key to whatever wraps the field.
  - fixed 2026-12-22

- [x] **[pre-existing, found auditing #636] disabling a field left an open listbox open** - every route
  that opens the listbox is gated on `disabled`, but nothing closed one already open when a host flips
  the prop mid-interaction (a form disabling its fields on submit is the ordinary way there). `commit()`
  has been gated on `disabled` since #342 so the value was never at risk - it showed as a floating, inert
  popup over a dimmed field. Fixed with `useEffect(() => { if (disabled) setOpen(false); }, [disabled])`,
  the same idiom the neighbouring `moreOpen` self-heal already uses. `moreOpen` is left alone on purpose:
  the pill stays readable while disabled, so only the operable surface closes. The test asserts the chip
  count, `aria-expanded` and the pill's label, not the pill's existence - the element renders whenever
  `hiddenOpts` is non-empty, so an existence check passes with `setMoreOpen(false)` wrongly added, and the
  first draft of that test did exactly that.
  - fixed 2026-12-22

- [x] **[#624 follow-up, review] the pill stranded focus, and the expanded state** - two defects in the
  #624 fix itself, both found reviewing the landed diff. (a) The `e.stopPropagation()` the pill needs to
  keep a tap from opening the listbox *also* cancelled `.twc-ms__control`'s `inputRef.current?.focus()`,
  and nothing put focus back, so a mouse click parked DOM focus on a `tabIndex={-1}` button whose
  **sibling** carries the field's only `onKeyDown`: Escape stopped closing the listbox, the arrows
  stopped moving the active option, typing stopped reaching the filter, and Tab resumed from the pill
  into this field's own input, whose `onFocus` reopens the listbox the user was leaving. Fixed with
  `onMouseDown` preventDefault - the guard `.twc-opt`, `Input` and `Textarea` already use - so focus
  never moves. (b) `moreOpen` had no reset; the pill unmounting does not unmount the control, so the
  flag survived the selection dropping under the cap (Clear all, Backspace, a chip's remove, or a
  controlled `value` reset) and the *next* overflowing selection mounted already reading "Show less",
  rendering every chip and ignoring `maxTagCount`. Fixed with an effect keyed on `hiddenOpts.length`,
  matching the #463 `active` clamp. 4 tests in `tests/issue-624.test.jsx`; both reverts fail.
  See [selects.md](../selects.md) 2b. - fixed 2026-12-21

- [x] **[#632] the pill reached touch and AT but not the KEYBOARD, and shipped a focus ring nothing could
  trigger** - the fourth modality, found by the reporter auditing the shipped 1.64.0 bundle. After #624 a
  sighted keyboard-only user still had no gesture: the pill is `tabIndex={-1}` (#99), its `onMouseDown`
  preventDefault stops even a pointer focusing it, and no branch of `handleKeyDown` touched `moreOpen`.
  The hover route (`title`) and the AT route (#610's summary) are both invisible to someone who can see
  the screen and has no pointer, and a `<button>` carrying an `onClick` no key can fire is a WCAG 2.1.1
  failure on its own terms - that the labels are *recoverable* by opening the listbox and reading the
  ticks does not make the control operable. The reporter also spotted the tell:
  `.twc-ms__more:focus-visible { box-shadow: var(--ring) }` shipped in the same release that made the
  element unfocusable, so the bundle carried both answers at once.
  **`F2` on the focused field toggles the expansion**, gated on `hiddenOpts.length` so it is inert with
  nothing hidden; the dead rule is deleted rather than made reachable, because reachable means the second
  tab stop #99 forbids. Every other key was eliminated by a collision, not by taste - printables are the
  filter, `Home`/`End`/`Delete` edit its text, the arrows and `Enter`/`Escape` are the listbox,
  `Alt`+`Arrow` is APG's open-the-popup, `Shift`+`Arrow` extends the text selection, and
  `PageUp`/`PageDown` mean "step coarsely" library-wide (and `Menu`'s listbox already pages with them, so
  a `virtualized` option list wants them next). The reporter's option 3 (a roving tabindex over the chips)
  is the complete answer and deliberately not taken here: it is a much larger change that also makes chip
  removal keyboard-reachable, which they filed as separate. One limit is **stated** rather than papered
  over: `F2` cannot work while `disabled`, because a disabled `<input>` takes no focus and nothing else in
  the control is focusable - the pill stays pointer-readable there. That replaces #610's "every route in
  reaches the hidden labels" in the prop doc, which was the overclaim that hid this gap for two releases.
  9 tests in `tests/issue-632.test.jsx`; 10/10 reverts fail, including the two that only *look* covered
  (an `aria-describedby` assertion that checked the attribute rather than whether the id still resolves).
  See [selects.md](../selects.md) 2c. - fixed 2026-12-21

- [x] **[#624] the `+N more` pill was still unreadable on TOUCH after #610** - #610 closed the keyboard and
  screen-reader routes (a visually-hidden summary of the whole selection, joined into the input's
  `aria-describedby`) and left the third one open. The pill was a `<span>` with no `tabIndex`, no `role`
  and no `onClick`, so its only affordance was the native `title` - and a finger has no hover. The labels
  were in the DOM and unreachable: the field read as "3 selected, +4 more" with no gesture that expanded
  the four. It matters more than the count of routes suggests, because `maxTagCount` is most attractive on
  narrow viewports, which is exactly where the pointer IS a finger - the prop's best case was the one
  where its overflow could not be read at all.
  Fixed by making the pill a `<button type="button" tabIndex={-1}>` that expands the hidden chips in
  place and relabels itself "Show less". `tabIndex={-1}` like chip-x, Clear and the chevron, because the
  input is deliberately this control's only tab stop (#99) and `.twc-ms__control`'s `onClick` focuses it
  on any click inside; `e.stopPropagation()` keeps a tap on the pill from also opening the listbox.
  Height went 18px → 24px to match `.twc-ms__chip` - the WCAG 2.5.8 minimum on the block axis, and the
  short pill had always sat visibly low beside the chips it summarises.
  **Rejected:** a `Popover` (the filer's first choice) would put a second portal inside a control that
  already portals its listbox, for a payload of four words; a `Tooltip` cannot work here at all, because
  it associates its text by cloning its child with `aria-describedby` and a non-focusable child never
  carries it - the #582/#610 lesson. Expansion is deliberately sticky, and deliberately still available
  while `disabled`: reading a read-only selection is not a mutation. `hiddenOpts` stays derived from
  `maxTagCount` alone and NOT from the expansion, so expanding cannot pull `tagsId` out of
  `aria-describedby` and undo #610 for the users who never see the button - pinned by a test.
  `components/inputs/MultiSelect.jsx`, `tests/issue-624.test.jsx` - fixed 2026-12-21

- [x] **[#389] Escape closing an open MultiSelect inside a Dialog also closed the Dialog** — MultiSelect now preventDefaults Escape when open. `MultiSelect.jsx` — ✓ fixed 2026-09-22

None identified.

## Enhancements

- **[#639] a `disabled` MultiSelect submitted every selected value** - one hidden form field per selection
  and not one of them carried `disabled`. Keyed on plain `disabled`, **not** `disabled && !softDisabled`:
  `focusableWhenDisabled` deliberately does not opt back in. **`Radio`** re-enters the payload when
  soft-disabled, because `disabled` is one native attribute governing focus *and* submission there and
  its shared `name` - the only way to buy the gate back - is what the browser keys group exclusivity and
  Arrow-key membership on; these hidden fields are separate elements that were never focusable, so the
  gate is free and the prop stays what it is documented to be - a route to the `+N more`
  pill, not a switch that makes a refused field live. A payload that changed with an accessibility
  affordance would be the worse surprise. Also found: the issue's suggested one-line fix is correct **for
  this component** and leaves `Select` and `Combobox` broken. `tests/issue-639.test.jsx` pins both halves
  of the asymmetry, including a soft-disabled `Radio` that still submits - **corrected by #641**, which
  found that this entry (and `MultiSelect.d.ts`, and #639's own write-up) had stated of all three #585
  toggles what is true of `Radio` alone: `Checkbox` and `Switch` withhold `name` and submit nothing. See
  [selects.md](../selects.md) §4 and [overlays.md](../overlays.md). - fixed 2026-12-23

- **[#342] `disabled` suppresses per-chip remove + popover open** — only the main "Clear all" ✕ guarded
  `!disabled`; the **per-chip remove ✕** and the **chevron** did not, so a disabled MultiSelect still let you
  remove chips and — via the chevron, which called `setOpen` directly (unlike the `!disabled`-guarded control
  body) — open the popover to add/remove options, all firing `onChange`. Now the per-chip ✕ isn't rendered
  when disabled (symmetric chip padding restored via `.twc-ms__control[data-disabled="true"] .twc-ms__chip`),
  the chevron onClick is `!disabled`-guarded (no open), and `commit()` early-returns on `disabled` as a sink
  guard covering every path (chip ✕, option toggle, Backspace, Clear-all). Tests in
  `tests/disabled-clear-affordance.test.jsx`. — fixed 2026-08-11

- **[#326] Richer options — `renderOption` + option `icon`/`hint`** — options may add `icon` (leading, in
  `.twc-opt__icon`) and `hint` (trailing muted, in `.twc-opt__hint`); `renderOption(option, { selected, active })
  => node` replaces the row body while twico keeps the `.twc-opt` chrome **including the selection checkbox**
  (`.twc-opt__box` stays outside the custom body). `renderOption` wins over `icon`/`hint` and **disables
  `virtualized`** (variable-height rows; `warnOnce` key `multiselect-renderoption-virtualized`). Mirrors
  Combobox/Select. Shared tests in `tests/select-family-render-option.test.jsx`. — added 2026-08-04

- **[#92] Opt-in option-list virtualization** — `virtualized` (+ `overscan`, default 8) windows the
  checkable option list to the visible slice for long lists; aria-activedescendant / keyboard indexing
  spans the full list and nav scrolls unrendered options into view. Off by default. — added 2026-07-04

- [x] **[#463] the active option index was never clamped** - see Select: `nextEnabled` now re-enters the list from its nearest end when `from` is out of range, plus a `[visible.length]` clamp effect. `MultiSelect.jsx:181` - fixed 2026-10-07
- [x] **[#468] group label divs are `role="presentation"`** - see Select. `MultiSelect.jsx:334,341` - fixed 2026-10-07

- [x] **[#459 review 2] the sibling case was left standing: the combobox lost its name as soon as it had a value** - the input is a `role="combobox"` whose only name source is its placeholder (HTML-AAM: label -> title -> placeholder), and `placeholder={selectedOpts.length ? "" : placeholder}` blanks it the moment one chip exists. In-repo failure: Datatable's pivot panel captions are plain `<span>`s, not `<label>`s, so "Add row fields" / "Add column fields" / "Any of..." all went unnamed once used. It now uses the shared `useFallbackName` hook. Note the chip remove-buttons precede the input, so a consumer's wrapping `<label>` genuinely labels a CHIP rather than the combobox - which is exactly when the fallback has to step in, and why `el.labels` is the right test rather than `closest("label")`. `MultiSelect.jsx:411` - fixed 2026-10-07

## #609 / #610 / #611 (2026-12-18) - see [selects.md](../selects.md)

- **[#609] a selected value with no matching option rendered NOTHING** - no chip, no entry in `+N more`,
  and because the placeholder was gated on the derived `selectedOpts` rather than on `selected`, a control
  whose selection was *entirely* unknown showed its **placeholder** while still submitting every value. A
  host reading its own state saw one selection; the user saw none. Chips now derive from `value`, falling
  back to `String(value)`, in **selection order** and deduped. Not only the async case: `Datatable
  .optionsForField` caps its derived pool at 80 distinct values, `FilterBar` can pass a pool that is a
  function of the current values, and `Datatable.AsyncFilterValue` already shipped this exact synthesis as
  a local workaround - the fix is that workaround moved into the component. The ordering change is
  deliberate and visible: Datatable's "is any of" filter chips go from alphabetical to click order.
  Declined: `renderUnknownTag` (no library models unknown-only labelling; `renderValue`/`getOptionLabel`
  are the correctly-named supersets) and a dev `warnOnce` (no predicate separates "host bug" from
  "options haven't arrived", and one false positive burns the channel permanently). - fixed 2026-12-18

- **[#610] the `+N more` pill carried its labels in a native `title` only** - no focus, no role, not in
  the field's accessible description. The pill **cannot** be the carrier: the input is deliberately this
  control's only tab stop (chip-x / clear / chevron are all `tabIndex={-1}`, which closed #99), and
  `.twc-ms__control`'s `onClick` focuses the input on any click inside it, so a focusable pill would hand
  focus away the instant it was activated - and it renders *before* the input, so it would become the
  field's FIRST stop. A `Tooltip` is dead weight too: it associates its text by cloning its child with
  `aria-describedby`, so on a non-focusable child the focused control never carries it (the #582 lesson,
  recorded in CardGrid.jsx). Fixed by giving the pill **content** instead of trying to name it - a
  `.twc-ms__sr` visually-hidden sibling carrying "N selected: ..." for the WHOLE selection, referenced
  from the input's `aria-describedby`. No naming rule applies to text content, which sidesteps
  `role=generic` being un-nameable entirely. Out of flow, so it cannot move a pixel. - fixed 2026-12-18

- **Latent bug found on the way:** `aria-describedby` was set BEFORE `{...rest}`, so a consumer's own
  value *replaced* the library's and silently dropped the error/hint association. Now composed and placed
  after the spread, exactly as `Input.jsx` already does, along with `aria-invalid`. `aria-label` stays
  before the spread - `useFallbackName` already accounts for `rest["aria-label"]`, and moving it would
  overwrite a consumer's value with `undefined`. - fixed 2026-12-18

- **[#611] `onInputChange` is typing-only** and the component's own **four** query clears were silent -
  a pick or un-pick, Escape, click-away, and the Clear-all button (the issue's own table lists three).
  Making `onInputChange` fire on them was **rejected on in-repo evidence**: `Datatable.AsyncFilterValue`
  is written as exactly the handler the issue predicts (debounced `loadValueOptions`), so it would issue
  a server request after every pick and replace the option list under the user's cursor mid-multi-pick -
  breaking by *frequency*, not by signature, for everyone who followed our documented recipe. Shipped
  `onQueryChange?: (query, reason)` as the superset, with a change-guard so an already-empty box stays
  silent. `onOpenChange` was ALSO added, as Combobox parity - but it is **not** the #611 fix: the chevron
  toggles `open` *without* clearing the query, so on MultiSelect a close does not imply an empty box, and
  it misses the pick, the chip-x and Clear-all entirely. - fixed 2026-12-18

## Verified OK

- Controlled/uncontrolled multi-select (value/defaultValue/onChange)
- Type-to-filter behavior works among chips
- Portal mode with fixed positioning and auto-flip (lines 146-164)
- Chips render as selected indicators with remove buttons (lines 257-264)
- Backspace on empty input removes last chip (line 193)
- Keyboard navigation: ArrowDown/Up navigate, Enter toggles, Escape closes (lines 188-192)
- Checkbox options show checked state (line 217)
- Clearable button removes all selections (line 272)
- aria-multiselectable correctly set on listbox (line 205)
- aria-expanded, aria-autocomplete, aria-activedescendant wired (lines 265-267)
- Placeholder hides when chips present (line 268)
- Input focuses on chip removal (line 186)
- Empty state message renders when no results
- Grouped options with descriptions render
- RTL-safe: uses inset-inline-start/end
- SSR-safe: portal fallback detection
