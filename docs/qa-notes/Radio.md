# QA notes — Radio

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
  correctly scoped to that attribute and this half went unnoticed on both sides. `Radio.jsx:102,151` - fixed 2026-12-24
- [x] **[#646] `aria-disabled` could be switched off on a soft-disabled control** - it was written before
  the spread so a caller passing it directly would win, which is the #582 channel `CardGrid` uses for a
  refused card. That pass-through is kept; what is gone is the ability to contradict a genuine
  soft-disabled state. The `:active:not([aria-disabled="true"])` CSS deliberately still keys on the ARIA
  attribute, **because** #582 sets it with no `disabled` prop: re-keying that one to `data-disabled` would
  start the press animation on a card `CardGrid` refuses. Measured. `Radio.jsx:101,160` - fixed 2026-12-24
- [x] **[#641] the exclusivity reason was right here and wrong on its two neighbours** - no behaviour
  change on `Radio`: it keeps its `name` while soft-disabled and a *checked* one is still submitted,
  because the browser keys radio-group exclusivity **and** Arrow-key group membership on that attribute.
  Withholding it leaves a controlled `checked` radio checked beside a checked sibling (measured: two
  filled dots) and drops it out of the group a keyboard user is navigating - the opposite of what the
  prop is for. What changed is that the JSDoc no longer claims this on `Checkbox` and `Switch`, which
  carried the same 801-byte block verbatim and have neither property. `Radio.d.ts` - narrowed
  2026-12-23. See `tests/issue-641.test.jsx`, which measures the cost rather than asserting it.

None identified.

- [x] **[#454] the unchecked radio border was 1.49:1** - now `--color-control-border` (see Checkbox). `Radio.jsx:37` - fixed 2026-10-07

- [x] **[#585] same as Checkbox** - `focusableWhenDisabled` added for parity; a refused radio in a group now takes focus so its reason can be announced. `name` is deliberately kept when soft-disabled, because dropping it would break the group's mutual exclusivity. `Radio.jsx:98` - fixed 2026-12-09

## Verified OK

- Controlled/uncontrolled with value/name/defaultChecked/onChange
- Required grouping via shared name attribute works (line 77)
- Indeterminate state NOT supported (not a native radio feature, correct)
- All tone variants render with correct accent colors (primary/success/warning/danger/info/neutral)
- aria-required and aria-invalid wired when props present (lines 84-86)
- Error state displays below radio with aria-describedby linking (lines 69, 102)
- Size variants (sm/md) scale appropriately
- Disabled state with reduced opacity and cursor:not-allowed
- Label and description rendering conditional and correct
- Focus ring visible on :focus-visible (line 53)
- Group layout via flex with proper gap
- SSR-safe: window checks in useInsertionEffect
- RTL-safe: no physical left/right, uses align-items/gap
