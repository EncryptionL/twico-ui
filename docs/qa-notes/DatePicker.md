# QA notes — DatePicker

- **Group:** inputs
- **Status:** clean
- **Reviewed:** 2026-06-17

## Open issues

- [x] **[#647] a caller's `aria-describedby` landed on the role-less root wrapper, where assistive tech
  never read it** - `{...rest}` goes to the root while this component writes its own `descId` on the
  element that takes focus, so the caller's id and the component's never met. Not #644's defect, which was
  the caller's value *winning*: here it arrives and is simply ignored. `aria-invalid` was the same split
  one line up and worse, because it is not additive - with a real `error` the DOM carried `"true"` on the
  control **and** the caller's `"false"` on its own ancestor, which is #72's contradiction one element over.
  Both keys are now destructured out of `rest` by name and merged onto the focusable element. Measured by
  rendering all 18 controls that compose a `descId` and reading the DOM: 8 merged correctly in 1.66.2, 11
  in 1.67.0, 18 now, with 0 stranded. `docs/selects.md` §6.3. `DatePicker.jsx:166,179,391,423` - fixed 2026-12-24
- [x] **[P2] Month/year navigation doesn't constrain to current date bounds** — User can navigate calendar forward indefinitely but there's no maxDate prop to prevent selection outside a valid range. Consider adding min/maxDate constraints if the use case requires it. Currently only enforces disabledDates. `DatePicker.jsx`. — ✓ fixed 2026-06-17

## Enhancements

- **[#105] Optional typed date entry** — `editable` renders the trigger as a real text `<input>`
  with a trailing calendar toggle button. Typed text commits on Enter/blur via `parse(text) => Date | null`
  (defaults to a lenient `Date.parse`); invalid or out-of-range input reverts to the formatted value,
  an empty string clears. Off by default (zero change for existing consumers). — added 2026-07-04

- **[#206] Year/decade view tier** — the header title now cycles a **3-tier** view machine
  (`mode`: `days → months → years`). The years tier is a 12-cell decade grid (`Math.floor(y/10)*10`,
  padded ±1); picking a year drills to that year's months, picking a month drills to its days. Prev/next
  arrows step by decade in years view (±10y), and their `aria-label` reflects the active view
  ("Previous/Next decade|year|month"). Each grid has roving-tabindex arrow-key nav (`onYearsKeyDown`,
  ±1 horizontal / ±3 vertical / Home–End to the decade edges). — added 2026-07-10

- [x] **[#453] outside-month days were dimmed to 1.97:1** - `opacity: 0.5` over `--color-text-subtle`, on days that are clickable (they jump to the adjacent month), so WCAG's inactive-control exemption does not apply. The opacity is gone - `--color-text-subtle` alone clears AA and still reads as de-emphasised - while the `:disabled` rule keeps its own. `DatePicker.jsx:76` - fixed 2026-10-07

- [x] **[#453 review] the first version of this fix landed on the one pairing the token rules forbid** - outside-month days kept `--color-text-subtle`, but `.twc-dp__day:hover` paints `--color-surface-sunken` underneath them, and text-subtle on sunken is **4.34:1** in light (the structural rule `tests/tokens-a11y.test.js` and `docs/colors.md` both already encode). They now use `--color-text-muted`, which clears AA on every background these cells can take (6.78:1 worst) and still reads a step quieter than an in-month day. The year cells two rules below had the same sunken hover and the same fix. `DatePicker.jsx:84,97` - fixed 2026-10-07

- [x] **[#467] the non-editable trigger left the tab order when disabled but never announced it** - the trigger is a `<div role="button" tabIndex={disabled ? -1 : 0}>` and a div has no native `disabled` to map from, so `<DatePicker disabled />` silently vanished from the tab order while the a11y tree still reported an ordinary enabled 'collapsed button'. A browse-mode screen-reader user landed on it, activated it, and nothing happened - both handlers early-return on `disabled`. Now `aria-disabled`, matching DateRangePicker and ColorPicker, which already did this on the identical construct. `DatePicker.jsx:393` - fixed 2026-10-07

## Verified OK

- Controlled/uncontrolled date (value/defaultValue/onChange)
- Portal mode with fixed positioning and viewport flip
- Calendar grid renders correctly with proper day layout
- Month/year navigation buttons functional
- Today highlighted with border indicator
- Selected date highlighted with accent background
- Locale-aware month/day names via Intl API (lines 77-91)
- weekStartsOn prop allows Sunday/Monday as first column (line 90)
- Format options (locale, format string support)
- Disabled state reduces opacity and prevents interaction
- Required asterisk and error message support
- Label, hint, error rendering conditional
- Clear button appears when value selected
- Keyboard navigation through calendar
- aria-label and role="dialog" on popover
- SSR-safe: useInsertionEffect guards styles
