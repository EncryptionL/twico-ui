# QA notes — Radio

- **Group:** inputs
- **Status:** clean
- **Reviewed:** 2026-06-17

## Open issues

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
