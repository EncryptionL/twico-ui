import React from "react";
import { useScopedStyles } from "../_styles.js";
import { DatePicker } from "./DatePicker.jsx";
import { TimePicker } from "./TimePicker.jsx";

const FIELD_CSS = `
.twc-field { display: flex; flex-direction: column; gap: var(--space-1-5); }
/* #494: reserve the footer lane. A row of fields aligned with align="flex-end" splits in two the
   moment ONE of them has a hint, because that field grows a footer and the others do not - and the
   caption then moves a DIFFERENT control, which nothing in the JSX suggests. align= cannot fix it:
   flex-start lines up the labels instead, so the controls part company as soon as one label wraps.
   The lane is held open by generated content rather than a fixed height so it matches the real
   footer by construction - same font metrics, same flex gap - instead of by a number that drifts.
   Whitespace-only generated content is not announced, and :has() lets the CSS tell on its own
   whether a footer is already there, so no component has to report it. */
.twc-field[data-reserve-footer]:not(:has(> .twc-field__footer, > .twc-field__hint, > .twc-field__error))::after,
[data-reserve-footer] .twc-field:not(:has(> .twc-field__footer, > .twc-field__hint, > .twc-field__error))::after {
  content: "\\00a0"; font-size: var(--text-xs); user-select: none; }
.twc-field__label { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); display: flex; gap: 4px; align-items: center; }
.twc-field__req { color: var(--color-danger); }
.twc-field__hint { font-size: var(--text-xs); color: var(--color-text-muted); }
.twc-field__error { font-size: var(--text-xs); color: var(--color-danger-subtle-fg); font-weight: var(--font-medium); }
`;

const DTP_CSS = `
.twc-dtp { display: flex; flex-direction: column; gap: var(--space-1-5); }
.twc-dtp__row { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: flex-start; }
.twc-dtp__date { flex: 1 1 11rem; min-width: 9rem; }
.twc-dtp__time { flex: 0 1 8rem; min-width: 7rem; }
`;

// DateTimePicker = DatePicker (calendar) + TimePicker (columns) over a single Date value.
// Composite by design (§5): it reuses the two sibling pickers rather than re-implementing
// the calendar or the time columns. min/max bound the DATE via DatePicker; the time is free.
export function DateTimePicker({
  label,
  hint,
  error,
  required = false,
  value,
  defaultValue = null,
  disabled = false,
  tone = "primary",
  size = "md",
  clearable = true,
  min,
  max,
  disabledDate,
  minuteStep = 5,
  secondStep = 5,
  granularity = "minute",
  hourCycle = 24,
  locale,
  weekStartsOn = 0,
  dateFormat,
  timeFormat,
  datePlaceholder = "Select date",
  timePlaceholder = "Time",
  onChange,
  id,
  className = "",
  reserveFooter = false,
  /* #647: pulled OUT of `...rest`, which goes to the ROOT wrapper - a div with no role - while this
     component's own descId sits on the role="group" row below, so a caller's value landed on a
     non-focusable ancestor of the group that already owns the description. Merged onto the group
     instead. Full note in ColorPicker.jsx; population in docs/selects.md §5.
       #651: that merge was still one element ABOVE the two that take focus. Measured over Chrome's
     own accessibility tree (CDP Accessibility.getFullAXTree): both `role="button"` controls computed
     an EMPTY description while the `role="group"` node carried the whole string. The accname
     algorithm is per-element and never walks up. Both keys are now handed to the child pickers as
     well, each of which merges them onto its own focusable control; the group keeps its copy, the
     way React Aria keeps the group's on a role="radiogroup" wrapper.
       aria-invalid is pulled out here too now. The note this replaces said it deliberately was not,
     because "this component asserts no invalid state of its own to merge with" - an accurate reading
     of the DOM as it stood and the wrong conclusion drawn from it. Measured: a real `error` left
     NOTHING in the tree carrying aria-invalid="true", and a caller's `aria-invalid={false}` published
     "false" on the role-less root beside a visible error message. The children already accept the key
     and already force `true` on an error of their own, so asserting it through them costs nothing,
     changes no styling (the recolour runs off `data-tone`, not `[aria-invalid]`), and joins this
     component to the other 17. */
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalidProp,
  ...rest
}) {
  const __twcStyles0 = useScopedStyles("twc-field-styles", FIELD_CSS);
  const __twcStyles1 = useScopedStyles("twc-datetimepicker-styles", DTP_CSS);

  const autoId = React.useId();
  const fieldId = id || autoId;
  const descId = `${fieldId}-desc`;
  // #647: aria-describedby is an additive id list, so the caller value concatenates with the group's own.
  const describedBy = [error || hint ? descId : null, ariaDescribedBy].filter(Boolean).join(" ") || undefined;
  // #651: aria-invalid is single-valued, so the same rule as the other 17 - this component's own
  // POSITIVE state wins and a caller's passes through only where there is none to assert.
  const invalid = Boolean(error);
  const ariaInvalid = invalid ? true : (ariaInvalidProp ?? undefined);
  const [internal, setInternal] = React.useState(defaultValue);
  const selected = value !== undefined ? value : internal;

  const commitVal = (d) => { if (value === undefined) setInternal(d); onChange?.(d); };

  // Merge a newly-picked date part with the existing time (or midnight when none yet).
  const onDateChange = (d) => {
    if (!d) return commitVal(null);
    const b = selected;
    commitVal(new Date(d.getFullYear(), d.getMonth(), d.getDate(), b ? b.getHours() : 0, b ? b.getMinutes() : 0, b ? b.getSeconds() : 0, 0));
  };
  // Merge a newly-picked time with the existing date (or the time's own date when none yet).
  const onTimeChange = (t) => {
    if (!t) return;
    const b = selected;
    commitVal(new Date(b ? b.getFullYear() : t.getFullYear(), b ? b.getMonth() : t.getMonth(), b ? b.getDate() : t.getDate(), t.getHours(), t.getMinutes(), t.getSeconds(), 0));
  };

  // On error, recolor both controls via tone (red border/ring) while the message shows once
  // on the wrapper — avoids a duplicated error string under each control.
  const childTone = error ? "danger" : tone;

  return (
    <div className={`twc-dtp twc-field ${className}`} id={fieldId} {...rest} data-reserve-footer={reserveFooter || undefined}>
      {__twcStyles0}
      {__twcStyles1}
      {label ? (
        <label className="twc-field__label" id={`${fieldId}-label`}>
          {label}{required ? <span className="twc-field__req">*</span> : null}
        </label>
      ) : null}
      <div className="twc-dtp__row" role="group" aria-labelledby={label ? `${fieldId}-label` : undefined} aria-describedby={describedBy}>
        <div className="twc-dtp__date">
          <DatePicker value={selected} onChange={onDateChange} disabled={disabled} tone={childTone} size={size}
            clearable={clearable} min={min} max={max} disabledDate={disabledDate} locale={locale} weekStartsOn={weekStartsOn}
            format={dateFormat} placeholder={datePlaceholder} aria-label="Date"
            /* #651: onto the element that takes focus. DatePicker merges an incoming
               aria-describedby with its own descId (it has none here) and forces aria-invalid true
               on its own error (it has none here), so both arrive unchanged on its control. */
            aria-describedby={describedBy} aria-invalid={ariaInvalid} />
        </div>
        <div className="twc-dtp__time">
          <TimePicker value={selected} onChange={onTimeChange} disabled={disabled} tone={childTone} size={size}
            clearable={false} minuteStep={minuteStep} secondStep={secondStep} granularity={granularity} hourCycle={hourCycle}
            locale={locale} referenceDate={selected || undefined} format={timeFormat} placeholder={timePlaceholder} aria-label="Time"
            /* #651: as on the date half above - this is the second element that takes focus, and a
               single-control write would have left the other one undescribed. */
            aria-describedby={describedBy} aria-invalid={ariaInvalid} />
        </div>
      </div>
      {error ? <span id={descId} className="twc-field__error">{error}</span> : hint ? <span id={descId} className="twc-field__hint">{hint}</span> : null}
    </div>
  );
}
