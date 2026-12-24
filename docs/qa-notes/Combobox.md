# QA notes — Combobox

- **Group:** inputs
- **Status:** open
- **Reviewed:** 2026-12-18

## Open issues

- [x] **[#648] the chevron had no disabled guard, so it focused a refused field and painted the new focus
  ring** - `openMenu` refuses on the `disabled` prop so the menu stayed shut, but `inputRef.current?.focus()`
  ran unconditionally. Harmless until #644 gave this field a soft-disabled ring; after that a refused
  `Combobox` answered a chevron click with the same ring as a working one, differing only in that no list
  appeared. `MultiSelect` has guarded the same button since #636. Measured in Chromium, click the chevron:
  soft-disabled `Combobox` focused the input and painted `rgb(99,102,241) 0 0 0 3px`; `MultiSelect`
  soft-disabled did neither. After the fix both do neither, and an **enabled** `Combobox` still focuses,
  rings and opens - the positive control, because a guard that killed the enabled path would pass the
  other two tests just as well. `Combobox.jsx:519-528` - fixed 2026-12-24
- [x] **[#648] the hover rule had no disabled exclusion at all** - `.twc-cb__control:hover:not([data-open])`
  set `--color-border-strong` on a disabled control too. Census found the same gap on `MultiSelect`,
  `DatePicker` and `TimePicker`, which no issue named, while `ColorPicker` and `DateRangePicker` already
  excluded it. All four fixed; measured in Chromium, all four now hold `rgb(226,232,240)` through a hover.
  `Combobox.jsx:36` - fixed 2026-12-24
- [x] **[#648] `cursor: not-allowed` covered the text area only** - it was declared on `.twc-cb__input`, so
  the chevron and the padding around it advertised themselves as ordinary. Measured: the control read
  `auto` where `MultiSelect`'s read `not-allowed`. It is on the control now and re-declared on the two
  children that set a cursor of their own (input `text`, chevron `pointer`), because neither inherits past
  its own rule - which also fixed `MultiSelect`, the component #648 cites as the reference and which had
  the identical hole one level in. Chromium after: chevron and control both `not-allowed` on all four
  disabled cases, `pointer`/`auto` when enabled. `Combobox.jsx:46,50-57,71` - fixed 2026-12-24
- [x] **[#646] `aria-disabled` and `readOnly` could both be switched off on a refused field** - #636's shape
  wrote both before the spread so a caller passing either directly would win. Measured: `<Combobox disabled
  focusableWhenDisabled aria-disabled={false} readOnly={false}>` rendered `aria-disabled="false"` and no
  `readonly`, on a field that refuses everything. Both are merges written after the spread now
  (`softDisabled ? true : (caller ?? undefined)`), so the component's positive state cannot be contradicted
  while `readOnly` still works as an ordinary prop on an enabled field. The `onChange` gate stays: `readonly`
  is the platform's refusal and the gate is the component's. `Combobox.jsx:391-392,512` - fixed 2026-12-24
- [x] **[#644] a caller's `aria-describedby` REPLACED the hint/error link, and `aria-invalid` could be
  overridden on a control showing an error** - identical to Select's entry, same cause: no merge of
  `rest["aria-describedby"]`, and the explicit key written before `{...rest}` so the caller's raw value won.
  Worst with a closed `Tooltip`, whose merged value is `undefined` and still overrode `descId`. Also in this
  issue: **`focusableWhenDisabled`** reaches Combobox as the eighth carrier and the second text-entry one, so
  it renders `readonly` beside the `aria-disabled` for the #636 reason - paste, drop, IME composition and
  autofill all reach a live text field without passing through a key handler - plus a focus ring via
  `:has(.twc-cb__input[aria-disabled="true"]:focus)`, because every indicator in the control hangs off
  `[data-open="true"]` and a soft-disabled field never opens. `openMenu` and `commit` test the `disabled`
  PROP, so every refusal is unchanged; the new onChange gate tests `softDisabled` instead, deliberately
  and for MultiSelect's reason - `readOnly` sits before the spread so a caller can switch it off, and the
  gate is what holds the invariant when they do (a plain disabled field has no live input to fire it). **Found by injection, not by reading the diff:**
  with the new `handleKeyDown` guard removed every branch still *refused* - the mutators are all guarded -
  but each called `e.preventDefault()` on the way past, so a soft-disabled field swallowed `Enter`,
  `ArrowDown`, `ArrowUp` and `Backspace` (measured; `Escape` did not). Swallowing `Enter` on a control the
  prop just made keyboard-reachable cancels implicit submission of the enclosing form - the prop creating a
  new problem for exactly the user it exists to help. A refused control must refuse without consuming.
  `Combobox.jsx` - fixed 2026-12-23. See [selects.md](../selects.md) §5 and [overlays.md](../overlays.md).

- [x] **[#425] Lossy as a datatable cell editor — no `defaultQuery`, and `close()` reset the typed query with no signal** — the field owns its input: the typed query is internal state, `close()` (chevron / Escape / outside click) reset it **without firing `onInputChange`**, and there was no way to pre-fill the box. A host staging the query (a `renderEditCell` that mirrors what the user types into the grid draft) had no signal on the silent reset, so a click-away committed text the field no longer showed; and a Combobox cell editor always opened empty, so a one-character correction meant retyping the whole value. Two additive props close both holes: **`onOpenChange?: (open: boolean) => void`** fires on every open↔close transition — a small effect on `[open]` (skips mount via `prevOpenRef`, reads `onOpenChange` through a ref so its identity doesn't re-fire) catches every path (openMenu, typing, `close()`, chevron), so the host can withdraw a staged draft on close; **`defaultQuery?: string`** seeds the input each time the menu opens (`openMenu()` sets `setQuery(defaultQuery || "")` then a `requestAnimationFrame` puts the caret at the end via `setSelectionRange`). Because the seed goes through `setQuery` (state), not the input's `onChange`, it is **never** emitted as an `onInputChange` — it's a seed, not a user-typed change. It is the search **text** (matched against option labels/descriptions like any typed query, not the option `value`), so a cell editor pre-fills with the current option's *label*. **Regression caught in adversarial review:** because `openMenu()` now seeds a (possibly filtering) query, the `#95` on-open highlight effect — which set `active` from `flat.findIndex(current)` (an index into the *unfiltered* list) — desynced `active` from the filtered `visible` list when a value was selected *and* the seed narrowed the list, breaking `aria-activedescendant`, arrow-key bounds, and Enter (which reads `visible[active]`) — and could silently commit the wrong option. Fixed by indexing `visible` instead of `flat` (falls back to 0 when the selection isn't in the filtered list; reduces to prior behavior when the seed doesn't filter). Tests in `tests/combobox-default-query.test.jsx` (14, incl. the selected-value + filtering-seed regression). `Combobox.jsx` — ✓ 2026-09-23

- [x] **[#412] Escape blurred the input (and cancelled an enclosing editor)** — Escape now closes the list keeping focus (WAI-ARIA); a closed-list Escape bubbles. `Combobox.jsx` — ✓ 2026-09-23

- [x] **[#389] Escape closing an open Combobox inside a Dialog also closed the Dialog** — Combobox now preventDefaults Escape when its list is open. `Combobox.jsx` — ✓ fixed 2026-09-22

- [ ] **[P2] Backspace with selected item keeps selection** — Line 182 has a comment "keep selection; user can clear" but the logic does nothing — just returns early. User expects Backspace to be able to clear the field when empty. Consider allowing a second press to clear, or document this behavior. `Combobox.jsx:182`.

## Enhancements

- **[#639] a `disabled` Combobox with a `name` still submitted its value** - the hidden form field carried no
  `disabled`, so the payload included a field the user could not have set, which reads as the server's bug
  rather than the control's. HTML bars a disabled control from the form data set; `Rating` and `Slider`
  already passed the attribute and `Select`, `Combobox` and `MultiSelect` did not. One line each. The
  issue's body proposes a MultiSelect-only fix because it reads Rating's bundle emission as Select's
  (`value: val` vs `value: current`) - its title has the accurate list. Tests assert the **payload**
  (`new FormData(form).getAll(name)`), not the attribute, with an enabled positive control in each, plus a
  source guard over every hidden input under `components/`. `tests/issue-639.test.jsx`. See
  [selects.md](../selects.md) §4. - fixed 2026-12-23

- **[#609] an unknown value rendered an EMPTY input** - indistinguishable from nothing selected, while
  the value stayed in the host's state. `shownLabel` now falls back to the raw value and feeds all four
  sites: `displayValue`, the `placeholder` (that line exists to *name* the input, so it has to carry the
  fallback too), the clear button's gate, and Backspace-to-clear - which previously refused to clear a
  value it was also refusing to show. `""` is excluded, as in Select. See [selects.md](../selects.md).
  - fixed 2026-12-18

- **[#611] `onQueryChange` added, for parity rather than because anything was broken.** Combobox hosts
  were already covered: #425's `onOpenChange` fires on every open-close transition, and the invariant here
  is `query === "" whenever open === false`, so every non-typed change is paired with an open transition -
  and a pick (`onChange` then `onOpenChange(false)`) is distinguishable from a dismissal (`onOpenChange
  (false)` alone). So the issue is wrong to say Combobox has MultiSelect's hole. `onQueryChange` lands
  anyway because a stated reason beats an inference and the pair should not differ. It reports the
  `defaultQuery` seed as `reason: "seed"` - `onInputChange` still does not, per #425's decision that a
  seed is not a user-typed change. - added 2026-12-18


- **[#342] `disabled` fully suppresses the clear ✕** — the clear "✕" render condition
  (`clearable && selected && !open`) lacked a `!disabled` term, so a disabled Combobox still rendered a
  clickable clear that fired `onChange(null)` — a disabled (read-only) control could be value-wiped
  (`.twc-cb__control[data-disabled]` sets only opacity, no `pointer-events: none`). Added `!disabled` to the
  render (matching Select/DatePicker) **and** a `if (disabled) return;` sink guard at the top of `commit()`,
  so no path (clear ✕, Backspace-to-clear) mutates value while disabled. Tests in
  `tests/disabled-clear-affordance.test.jsx`. — fixed 2026-08-11

- **[#326] Richer options — `renderOption` + option `icon`/`hint`** — the shared `Option` type gains optional
  `icon` (leading node, rendered in `.twc-opt__icon`) and `hint` (trailing muted node in `.twc-opt__hint`, e.g.
  a shortcut/count) for a lift with no custom render. For full control, `renderOption(option, { selected, active })
  => node` replaces the row **body** while twico keeps the row chrome (the `.twc-opt` button, keyboard nav, ARIA
  `aria-selected`/active, and the clear affordance). `renderOption` takes precedence over `icon`/`hint`. Like
  `wrapOptions`, it **disables `virtualized`** (custom/variable-height rows can't be windowed by the fixed
  `rowH`) and `warnOnce`s in dev if both are set (`combobox-var-height-virtualized`). Mirrored on Select +
  MultiSelect (same `.twc-opt` markup; MultiSelect keeps its checkbox around the custom body). Shared tests in
  `tests/select-family-render-option.test.jsx`. — added 2026-08-04

- **[#92] Opt-in option-list virtualization** — `virtualized` (+ `overscan`, default 8) windows the
  option list to the visible slice for long client-side sets; keyboard nav scrolls unrendered options
  into view. Off by default. For server-backed sets, prefer the async `onInputChange` + `filter={false}`
  path (#88). — added 2026-07-04

- **[#300] `wrapOptions` — multi-line option text** — `.twc-opt__label`/`__desc` truncate to one line
  (`white-space: nowrap` + ellipsis), so options sharing a long common prefix (e.g. catalog descriptions that
  share a leading code) were indistinguishable when the differing tail was cut off. `wrapOptions`
  (default false) flips a `data-wrap` attribute on each option row; scoped CSS then sets
  `white-space: normal` + `overflow-wrap: anywhere` (the latter also breaks a single very long token so it
  can't overflow the popover edge) and top-aligns the check icon. **Takes precedence over `virtualized`**
  — wrapped rows are variable-height, which the fixed-`rowH` (36/48) windowing can't measure; passing both
  disables virtualization and `warnOnce`s in dev. Default single-line behavior is unchanged. 4 tests in
  `tests/combobox-wrap-options.test.jsx`. Not (yet) mirrored on Select/MultiSelect (same `.twc-opt` markup,
  could be added if requested). — added 2026-07-30

- [x] **[#459] `role="listbox"` sat on the popover wrapper rather than the options list** - same placement problem as Select: the input's `aria-controls` named a plain container instead of the element it controls. Moved onto `.twc-pop__list`. `Combobox.jsx:320,353,360` - fixed 2026-10-07

- [x] **[#463] the active option index was never clamped** - see Select: same `nextEnabled` self-heal and `[visible.length]` clamp effect. `Combobox.jsx:169` - fixed 2026-10-07
- [x] **[#468] group label divs are `role="presentation"`** - see Select. `Combobox.jsx:345,352` - fixed 2026-10-07

## Verified OK

- Controlled/uncontrolled single-select (value/defaultValue/onChange)
- Type-to-filter behavior works (displays query while open)
- Portal mode with fixed positioning and viewport flip (lines 138-156)
- Keyboard navigation: ArrowDown/Up navigate, Enter selects, Escape closes (lines 177-180)
- Grouped options with descriptions render correctly
- Clearable button shows when value selected (line 257)
- aria-expanded, aria-autocomplete, aria-activedescendant wired (lines 247-249)
- Focus management: opens menu on focus if not already open (line 252)
- Visible options list auto-scrolls to keep active option visible (line 169)
- Selected label shows when menu closed (line 185)
- Empty state message renders when no results (line 195)
- RTL-safe: uses inset-inline-start/end (line 46)
- SSR-safe: portal fallback detection
