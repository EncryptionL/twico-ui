# QA notes — DateRangePicker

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
  in 1.67.0, 18 now, with 0 stranded. `docs/selects.md` §6.3. `DateRangePicker.jsx:167,194,399,421` - fixed 2026-12-24
- [x] **[P2] Selection logic doesn't prevent end < start** — User can select end date before start date; component doesn't enforce start <= end constraint. Current code likely just stores them but renders range selection logic might be fragile. _Fix:_ Add a callback or internal logic to ensure start <= end; swap if needed. `DateRangePicker.jsx`. — ✓ fixed 2026-06-17

- [x] **[P1] Preset buttons not keyboard accessible** — Not a defect (false positive): the presets are native `<button type="button">` elements (`DateRangePicker.jsx:224`), which are inherently focusable and Enter/Space-activatable; their visible text is their accessible name. No tabIndex/aria-label needed.

## Enhancements

- **[#105] Optional typed range entry** — `editable` renders the trigger as a text `<input>` accepting
  `"start – end"`. The string is split on `–`/`—`/`to`/`..` (never a bare hyphen, so ISO dates survive);
  each side parses via `parse(text) => Date | null` (defaults to `Date.parse`) and commits on Enter/blur,
  normalized so start ≤ end. Off by default. — added 2026-07-04

- **[#207/#206] Interactive header with month + year tiers** — the previously static
  `.twc-drp__title` is now a button that cycles a **3-tier** view machine (`mode`: `days → months →
  years`), mirroring DatePicker. Months view is a 12-cell short-name grid; years view is a 12-cell
  decade grid (padded ±1). A month/year is highlighted `data-selected` when either range endpoint
  falls in it. Prev/next arrows step by month/year/decade to match the view (labels update too), and
  both grids are arrow-key navigable via roving tabindex (`onMonthsKeyDown`/`onYearsKeyDown`). Min/max
  bounds gray out fully out-of-range months/years. — added 2026-07-10

- [x] **[#453] outside-month days were dimmed to 1.83:1** - same as DatePicker: `opacity: 0.45` on clickable days. Removed; the `:disabled` rule keeps its opacity. `DateRangePicker.jsx:75` - fixed 2026-10-07

- [x] **[#453 review] same as DatePicker, plus the in-range fill** - outside-month days also take a `--color-primary-subtle` background when inside the selected range, where text-subtle is 4.26:1. Now `--color-text-muted` (6.78:1 worst). `DateRangePicker.jsx:83,69` - fixed 2026-10-07

- [x] **[#465] the range-edge corner radii were physical, so they rounded the wrong side in RTL** - the only RTL rule in the file was the nav-chevron flip, so the day radii were never mirrored. Under `dir="rtl"` the grid mirrors and the range start sits at the RIGHT of its row, yet it stayed rounded on its left corners and square on its right: the selected pill read inside-out, rounded on its interior edge and squared against the empty cell beside it. Now `border-start-start-radius` / `border-end-end-radius` and friends, which mirror with no extra selector. Closes the publish-audit 'RTL polish: DateRangePicker corner radii' item. `DateRangePicker.jsx:87` - fixed 2026-10-07

## Verified OK

- Controlled/uncontrolled date range (value/defaultValue/onChange)
- Portal mode with fixed positioning and viewport flip
- Two-calendar side-by-side layout (presets on left, calendars on right)
- Month/year navigation on right calendar (left locked to current month)
- Preset shortcuts (Last 7 days, Last 30 days, etc.)
- Start/end date highlighting with different styles (line 52-55)
- In-range dates highlighted with primary-subtle background
- Start/end edges rounded correctly (line 53-55)
- Locale and weekStartsOn support (inherited from DatePicker)
- Clear functionality to reset range
- Format display shows "Jan 1 - Dec 31, 2026" style
- Required asterisk and error message support
- Label, hint, error rendering conditional
- Disabled state reduces opacity
- SSR-safe: useInsertionEffect
