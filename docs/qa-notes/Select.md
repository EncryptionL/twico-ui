# QA notes — Select

- **Group:** inputs
- **Status:** open
- **Reviewed:** 2026-12-18

## Open issues

- [x] **[#646] `aria-disabled` was the one attribute #644 left before the spread, and #644 had just given it
  a visual consequence** - the same release moved `aria-describedby`/`aria-invalid` after `{...rest}` and
  made `[aria-disabled="true"]` drive the trigger's background, opacity and cursor, so a caller could hand
  a `Select` the disabled *look* while every guard (all of which test the `disabled` **prop**) kept it
  operable. Measured in Chromium on the shipped 1.67.0 bundle, `<Select aria-disabled="true">` with no
  `disabled`: `opacity 0.7`, `cursor: not-allowed`, `background rgb(241,245,249)`, and `data-open="true"`
  after a pointer gesture - against `1 / pointer / rgb(255,255,255)` for a plain enabled trigger.
  Re-measured after the fix: `1 / pointer / rgb(255,255,255)`, byte-identical to the control, while
  `disabled` and `disabled focusableWhenDisabled` both keep the full look. The appearance now keys on
  `data-disabled`, computed from the prop; the attribute itself is a merge written after the spread
  (`softDisabled ? true : (rest["aria-disabled"] ?? undefined)`). `Select.jsx:38,61,70,599,618` - fixed 2026-12-24
- [x] **[#646, measured not reported] the opposite direction was worse: a refused control could be made to
  announce itself ENABLED** - `<Select disabled focusableWhenDisabled aria-disabled={false}>` rendered
  `aria-disabled="false"` on a trigger that refuses every interaction and carries no native attribute
  either. Reproduced on all eight carriers of `focusableWhenDisabled`; nobody filed it. The merge rule
  fixes both directions at once, and keeps a caller's value passing through where the component asserts
  none - which `CardGrid` relies on (#582). `Select.jsx:468,618` - fixed 2026-12-24
- [x] **[#644 regression check, after the #646 re-key] the soft-disabled focus ring still paints** - the
  2.4.7 guarantee #644 added hangs off the same selector that was re-keyed, so it was re-measured rather
  than assumed. Chromium, `.focus()` on each state: soft-disabled trigger focusable with
  `rgba(99,102,241,.98) 0 0 0 2.95px`; plainly disabled trigger takes neither focus nor ring; soft-disabled
  stays in the tab order, plain disabled carries the native attribute. Same three-way check passed on
  `Combobox` and `MultiSelect`. - verified 2026-12-24
- [x] **[#644] a caller's `aria-describedby` REPLACED the hint/error link, and `aria-invalid` could be
  overridden on a control showing an error** - `aria-describedby` is a space-separated id list, so the only
  correct composition is a merge. Of the 18 controls in `components/inputs/` that compose a hint/error
  `descId`, the 11 built on this shape split eight-correct to three-wrong (the other seven spread onto a
  role-less wrapper - a different, pre-existing defect, see selects.md §5); Select, Combobox and
  `RadioGroup` were the three, so a caller's value did not drop, it
  won. The invisible shape is a `Tooltip`: it clones its child with
  `[child.props["aria-describedby"], show ? id : undefined]`, which collapses to `undefined` while CLOSED -
  and that still overrode `descId`. Measured, Select in a closed Tooltip: `aria-describedby=null`, the hint
  rendered and linked to nothing, where `Input` kept its hint. Same cause one attribute over: `<Select
  error="Bad" aria-invalid={false}>` rendered "false", against #72's rule. Both halves of the fix are needed
  and the injection sweep separates them. Also in this issue: **`focusableWhenDisabled`** (the prop from
  #398/#585/#636) reaches Select as the library's seventh carrier - a natively disabled trigger took no
  focus, so the Tooltip was unreachable by keyboard *and* unlinked for a screen reader, both routes shut on
  the same pair. One hazard unique to this component: its disabled dimming hung off `:disabled`, the NATIVE
  attribute, so taking it away would have left a soft-disabled trigger looking fully enabled while refusing
  everything - the rule now carries `[aria-disabled="true"]` beside it, and a focus ring of its own, because
  every indicator here otherwise hangs off `[data-open="true"]` and a soft-disabled trigger never opens.
  `Select.jsx` - fixed 2026-12-23. See [selects.md](../selects.md) §5, [overlays.md](../overlays.md), and
  `tests/issue-644.test.jsx` + `tests/issue-644-focusable.test.jsx` (20 tests, 15/15 injections caught at
  whole-file scope).

- [x] **[#389] Escape closing an open Select inside a Dialog also closed the Dialog** — Select now preventDefaults Escape when the listbox is open, so an enclosing Dialog/Drawer stands down. `Select.jsx` — ✓ fixed 2026-09-22

- [x] **[P1] Portal z-index string vs numeric mismatch** — Portal popover uses CSS var `z-index: "var(--z-tooltip)"` (line 263) but this should be just the CSS variable without quotes in the style object. Fix: change to `zIndex: "var(--z-tooltip)"` in camelCase JS prop. `Select.jsx:263`. — ✓ fixed 2026-06-17

- [ ] **[P2] Popover viewport flip animation mismatch** — When menu flips to top, transform-origin is set to bottom (CSS line 53) but animation timing remains the same (line 52). During the flip-and-open transition, the visual effect might feel jerky. Consider adding a CSS animation-delay or transform-origin class based on data-placement. `Select.jsx:52-53`.

## Enhancements

- **[#639] a `disabled` Select with a `name` still submitted its value** - the hidden form field carried no
  `disabled`, so the payload included a field the user could not have set, which reads as the server's bug
  rather than the control's. HTML bars a disabled control from the form data set; `Rating` and `Slider`
  already passed the attribute and `Select`, `Combobox` and `MultiSelect` did not. One line each. The
  issue's body proposes a MultiSelect-only fix because it reads Rating's bundle emission as Select's
  (`value: val` vs `value: current`) - its title has the accurate list. Tests assert the **payload**
  (`new FormData(form).getAll(name)`), not the attribute, with an enabled positive control in each, plus a
  source guard over every hidden input under `components/`. `tests/issue-639.test.jsx`. See
  [selects.md](../selects.md) §4. - fixed 2026-12-23

- **[#609] an unknown value rendered the PLACEHOLDER** - identical to "nothing selected", while the value
  stayed in the host's state and still submitted. Now falls back to the raw value, and crucially does
  **not** set `data-placeholder`: that paints the text in `--color-text-subtle`, and a real value in
  placeholder grey reads as "nothing selected", which is the bug restated rather than fixed. `""` is
  excluded from the fallback because an option whose value is `""` is how the library's own FilterBar
  spells "Any". This also closed an existing split - `handleKeyDown` already cleared on Delete/Backspace
  gated on `current != null`, so an unknown value was clearable from the keyboard while showing no clear
  button; the x now renders on `(selected || hasValue)`. See [selects.md](../selects.md).
  - fixed 2026-12-18

- **#611 is out of scope here, and the issue's closing claim is refuted.** Select has **no**
  `onInputChange` at all - its search box is a local `setQuery`, it has no `filter` prop (the matcher is
  hard-coded) and it clears on close. There is no server-search host to desync. Adding an observation
  hook without a `filter={false}` escape hatch would be a trap: it invites "so can I do remote search in
  Select?", and the answer is no. The real ask would be a `filter` prop; nobody has filed it. - 2026-12-18


- **[#326] Richer options — `renderOption` + option `icon`/`hint`** — options may add `icon` (leading, in
  `.twc-opt__icon`) and `hint` (trailing muted, in `.twc-opt__hint`); `renderOption(option, { selected, active })
  => node` replaces the row body while twico keeps the `.twc-opt` chrome (keyboard nav, ARIA, the selected
  checkmark). `renderOption` wins over `icon`/`hint` and **disables `virtualized`** (variable-height rows;
  `warnOnce` key `select-renderoption-virtualized`). Mirrors Combobox/MultiSelect. Shared tests in
  `tests/select-family-render-option.test.jsx`. — added 2026-08-04

- **Portaled menu tracks trigger resize** — the positioning effect re-placed only on window `scroll`/`resize`,
  measuring the trigger once. When the **trigger itself** resized while the menu was open (a resized Datatable
  filter field from #292, or a table column during a cell edit) no window event fired, so a portaled,
  trigger-width-matched menu kept its stale width/position. Fixed by adding a `ResizeObserver` on the trigger
  in the positioning effect (guarded `typeof ResizeObserver`, disconnected on cleanup). The same one-line fix
  was applied to **every** portaled dropdown that anchors to its trigger — `Select`, `MultiSelect`, `Combobox`,
  and the `DatePicker` / `DateRangePicker` / `TimePicker` / `ColorPicker` popovers. Guarded (source + a DOM
  re-track test with a mocked ResizeObserver) in `tests/dropdown-trigger-resize.test.jsx`. — fixed 2026-07-29
- **[#269] Full option label on hover** — each option button carries a native `title` equal to its label
  (plain-string labels only), so a name clipped by the option's `text-overflow: ellipsis` stays
  discoverable. Native `title` rather than a twico `Tooltip` because options live in a portaled,
  virtualized listbox where a Tooltip per option is impractical. Surfaced via the Datatable filter
  builder's column dropdown. — added 2026-07-23
- **[#92] Opt-in option-list virtualization** — `virtualized` (+ `overscan`, default 8) windows
  `.twc-pop__list`, rendering only the option rows intersecting the viewport (plus spacer divs) so a
  250/500/1000-item list opens without mounting every button. aria-activedescendant / keyboard indexing
  still spans the full list, and keyboard nav scrolls an unrendered active option into view by its
  computed offset. Off by default (small/grouped lists render byte-identically). — added 2026-07-04

- [x] **[#459] `aria-activedescendant` on a `<button>` trigger made arrow-key highlighting silent** - with 5 or fewer options no search field is rendered and the option rows are never focused, so the attribute was the ONLY announcement channel, and `role="button"` cannot own it. The trigger is now the APG select-only combobox (`role="combobox"`), and it claims `aria-activedescendant` only when it actually holds focus (i.e. when no search field is rendered). `Select.jsx:436` - fixed 2026-10-07
- [x] **[#459] the search input and a live region were rendered inside the `role="listbox"` element** - the role sat on the popover wrapper, so it owned a nested `role="combobox"` and a `role="status"` region (neither is permitted list content) and the input's `aria-controls` resolved to its own ancestor. Moved onto `.twc-pop__list`, as MultiSelect already did. `Select.jsx:376,410,417` - fixed 2026-10-07

- [x] **[#459 review] `role="combobox"` removed the trigger's accessible name when no `label` was given** - that role prohibits name-from-content, and as a plain `<button>` the trigger had been named by its own value text. It now falls back to naming itself after the `placeholder` (a better name than the current value, and the APG select-only combobox is named by its label while its CONTENTS are announced as the value); a consumer's `aria-label`/`aria-labelledby` still wins. The role change is also observable: the trigger is no longer exposed as a `button`, so four test files and the prompt doc were updated. `Select.jsx:436` - fixed 2026-10-07

- [x] **[#463] `active` was never clamped to `visible.length`, and `nextEnabled` could not walk back from an out-of-range index** - `active` is reset only by the `[query]` and `[open]` effects, so an `options` prop that shrinks while the list is open (the documented server-ranked pattern does this on every refetch) left it past the end. `nextEnabled` started at `from + dir`, so the `while` guard was false immediately and it returned `from` unchanged in BOTH directions: arrows dead, `visible[active]` undefined so Enter did nothing, and `aria-activedescendant` dropped to undefined - keyboard navigation stayed dead until the user typed or reopened. `nextEnabled` now re-enters from the nearest end, and a `[visible.length]` effect clamps so Enter and the announcement recover without needing a keypress. Same fix in MultiSelect and Combobox. `Select.jsx:176` - fixed 2026-10-07
- [x] **[#463] the on-open 'highlight the selected option' was clobbered by the `[query]` reset** - the `[open]` effect called `setActive(idx)` and then `setQuery("")` in the same body. The query is never cleared on close, so after a search it was still non-empty at the next open, and effect ordering did the rest: in the commit where `open` flips true the `[query]` effect still saw the OLD query (so it did not run), React re-rendered with `query === ""`, and THAT commit ran it and called `setActive(0)`. So the feature worked only on the very first open - after any search the list opened at the top instead of at the selection. The query is now cleared on CLOSE, one commit before the next open reads it. Combobox fixed the same ordering hazard under #425. `Select.jsx:222` - fixed 2026-10-07
- [x] **[#468] the `.twc-pop__group` label divs are `role="presentation"`** - a listbox owns `option`/`group` only, and these bare label divs were neither, so a screen reader walked them as list content. Wrapping each group in a real `role="group"` + `aria-labelledby` (as CommandPalette now does) is the fuller fix, but the virtualized path renders a FLAT row list with no nesting to hang it on - deferred. `Select.jsx:409,416` - fixed 2026-10-07

- [x] **[#459 review 2] the accessible-name fallback outranked a consumer's own `<label>`** - accname resolves `aria-label` (step 2C) BEFORE a host-language `<label>` (step 2D), and `<button>` is labelable, so stamping the placeholder as `aria-label` renamed correctly-labelled controls. It broke an in-repo call site: Datatable's Combine panel wraps its Select in `<label><span>Layout</span>...</label>`, whose accessible name went from "Layout" to "Select..." - a WCAG 2.5.3 Label in Name failure, and speech control ("click Layout") could no longer reach it. Props cannot see a host label, so the fallback is now decided after mount by asking the DOM (`label[for]` by attribute comparison, plus `closest('label')`), and only when the consumer supplied no name of their own. The first render stamps nothing, which keeps SSR and hydration identical. `Select.jsx:358` - fixed 2026-10-07
- [x] **[#463 review 2] clearing the search on close repainted the popover mid-fade** - the popover stays mounted ~170ms for its exit animation, so the reset recomputed the filtered set while it was fading: the rows jumped from the filtered few to the full list at its 260px max-height (upward, when flipped), and the `role="status"` live region re-announced the full count ("50 results") straight after the user had chosen something. Moving the reset to the unmount timeout fixed the flash but broke the actual #463 fix - a close-and-reopen inside those 170ms reopened with the stale query. The reset stays on the close commit; the CLOSING list is frozen to what it last showed while open instead. `Select.jsx:160,287` - fixed 2026-10-07
- [x] **[#463 review 2] a stale comment described the behaviour that caused the regression as intentional** - the text above the clamp still read "Collapses to -1 on an empty list and leaves an already-negative active alone", which is precisely what was removed because it stranded `active` at -1 for the component's life. A maintainer reading the comment above the effect would have believed the empty-list clamp was deliberate. Same stale text in MultiSelect and Combobox. `Select.jsx:245` - fixed 2026-10-07

- [x] **[#459 review 2] the name probe was one-shot, so it shipped the bug it was added to prevent** - the layout effect had deps `[hasOwnName, fieldId]`, so the DOM answer was captured at first commit and never revisited. A label that arrives later - `{schema ? <label htmlFor="country">Country</label> : null}` beside a `<Select id="country" />`, with the schema fetched - left the fallback stamped over it, so the accessible name stayed "Select..." while the visible label read "Country". It now re-probes every commit (cheap, and `setState` bails when unchanged), which also covers a label unmounting. `Select.jsx:376` - fixed 2026-10-07
- [x] **[#459 review 2] the probe's label test was hand-rolled and wrong** - `closest("label")` treats any ancestor label as naming the control, but a wrapping `<label>` labels only its FIRST labelable descendant. The DOM already answers this exactly: `el.labels` covers both association forms and knows about the first-descendant rule. The logic moved into `components/_name.js` so Select and MultiSelect share one implementation. `components/_name.js` - fixed 2026-10-07

## Verified OK

- Controlled/uncontrolled mode works (value/defaultValue/onChange)
- Portal mode with fixed positioning escapes scrolling ancestors (lines 145-163)
- Auto-flip placement when insufficient space below (line 150)
- Keyboard navigation: ArrowUp/Down move focus, Enter selects, Escape closes (lines 199-207)
- Search box auto-enables for >5 options, can be forced on/off (lines 129-130)
- Grouped options with descriptions render properly (lines 229-248)
- Selected item shows checkmark icon (line 243)
- Clearable mode with Delete/Backspace on closed trigger (line 201)
- aria-haspopup + aria-expanded correctly wired; `aria-controls` is open-guarded. **Correction (#459):** this line previously claimed `aria-activedescendant` was correctly wired too. It was not - it sat on a `<button>`, a role that cannot own it, so AT discarded it and the highlight was announced to nobody. The trigger is now `role="combobox"` (the APG select-only pattern) and only claims the attribute while it holds focus.
- Focus management: search input auto-focused when menu opens (line 170)
- Visible options list scrolls to keep active option in view (line 182)
- aria-invalid, aria-describedby wired for error/hint (line 282)
- RTL-safe: uses inset-inline-start/end (line 44)
- SSR-safe: portal detection and fallback (lines 253-254)
