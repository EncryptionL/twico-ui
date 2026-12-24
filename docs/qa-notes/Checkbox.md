# QA notes — Checkbox

- **Group:** inputs
- **Status:** clean
- **Reviewed:** 2026-06-17

## Open issues

- [x] **[#647] a caller could not mark this control invalid from outside at all** - `aria-invalid={invalid
  || undefined}` was written *after* the spread, so the component won; and with no `error` that value is
  `undefined`, so the caller's value was discarded rather than merged. The direction was the safe one - an
  error can never be suppressed - and that half is unchanged: a real `error` still forces `"true"`. Now
  `invalid ? true : (rest["aria-invalid"] ?? undefined)`, matching the eight controls that already did it.
  Not reachable through `Tooltip`, which clones `aria-describedby` only, which is why #644's rule was
  correctly scoped to that attribute and this half went unnoticed on both sides. `Checkbox.jsx:112,161` - fixed 2026-12-24
- [x] **[#646] `aria-disabled` could be switched off on a soft-disabled control** - it was written before
  the spread so a caller passing it directly would win, which is the #582 channel `CardGrid` uses for a
  refused card. That pass-through is kept; what is gone is the ability to contradict a genuine
  soft-disabled state. The `:active:not([aria-disabled="true"])` CSS deliberately still keys on the ARIA
  attribute, **because** #582 sets it with no `disabled` prop: re-keying that one to `data-disabled` would
  start the press animation on a card `CardGrid` refuses. Measured. `Checkbox.jsx:111,170` - fixed 2026-12-24
- [x] **[#641] a soft-disabled Checkbox still submitted its value** - `focusableWhenDisabled` swaps the
  native `disabled` for `aria-disabled`, and with the native attribute goes the only submission gate a
  real input has, so a *checked* soft-disabled checkbox stayed in the payload. The JSDoc defended that
  as forced, "because dropping `name` would break radio-group exclusivity" - a sentence that was
  **byte-identical** on `CheckboxProps`, `RadioProps` and `SwitchProps` (9 lines, 801 bytes LF-normalised;
  an earlier note said 795, which is the block trimmed and counted in characters) and true of exactly
  one of them. A checkbox has no group keyed on its name: two sharing one are independent, measured, and
  this component had never destructured the prop - `name` arrived through `...rest`. So the gate was
  free all along, and the input now withholds `name` while soft-disabled (after the spread, for the same
  reason `required` is). Hard-disabled is unchanged and keeps its name, matching native shape. `Radio` is
  the one real exception. `Checkbox.jsx` - fixed 2026-12-23. See [overlays.md](../overlays.md) and
  `tests/issue-641.test.jsx`.

None identified.

- [x] **[#454] the unchecked box border was 1.49:1** - the boundary is the only indication the control exists, so SC 1.4.11 asks 3:1 of it, and `--color-border-strong` (tuned for card/divider edges) did not deliver. Added `--color-control-border` (4.76:1 on white, 6.96:1 on the dark surface) and used it here. `Checkbox.jsx:36` - fixed 2026-10-07

- [x] **[#585] a disabled Checkbox could not carry a keyboard-reachable reason** - `disabled` was always the native attribute, so an input refused by a host-drawn selection control (CardGrid with `selectionPlacement="none"`) could not be focused and a wrapping Tooltip's reason was pointer-only. Added `focusableWhenDisabled` (aria-disabled + click/onChange guards + native `required` dropped), matching Button/IconButton since #398. `Checkbox.jsx:106` - fixed 2026-12-09

## Verified OK

- Controlled/uncontrolled dual mode works correctly (checked + defaultChecked + onChange)
- Indeterminate state properly managed via ref.current.indeterminate (line 69)
- All tone variants render with correct accent colors (primary/success/warning/danger/info/neutral)
- aria-required and aria-invalid wired when props present (lines 85-86)
- Error state displays below checkbox with aria-describedby linking (lines 70-71, 107-108)
- Size variants (sm/md) scale appropriately
- Disabled state with reduced opacity and cursor:not-allowed
- Label and description rendering conditional and correct
- Focus ring visible on :focus-visible (line 53)
- RTL-safe: uses logical class naming, no physical positioning
- SSR-safe: window checks in useInsertionEffect, no window at module scope
- prefers-reduced-motion respected (animation timings available via CSS variables)
