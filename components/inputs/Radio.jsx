import React from "react";
import { useScopedStyles } from "../_styles.js";
import { warnOnce } from "../_warn.js";

export const Radio = /*#__PURE__*/ React.forwardRef(function Radio({
  label,
  description,
  error,
  checked,
  defaultChecked,
  required = false,
  disabled = false,
  focusableWhenDisabled = false,
  size = "md",
  tone = "primary",
  id,
  name,
  value,
  className = "",
  onChange,
  onClick,
  ...rest
}, ref) {
  const __twcStyles = useScopedStyles("twc-radio-styles", `
.twc-radio { display: inline-flex; align-items: flex-start; gap: var(--space-2-5); cursor: pointer; }
/* tone → accent set (default primary). Mirrors Button's --_accent model; Badge's tone vocabulary. */
.twc-radio { --_accent: var(--color-primary); --_accent-fg: var(--color-primary-fg); --_accent-subtle: var(--color-primary-subtle); --_accent-subtle-fg: var(--color-primary-subtle-fg); --_accent-border: var(--color-primary-border); }
.twc-radio[data-tone="success"] { --_accent: var(--color-success); --_accent-fg: var(--color-success-fg); --_accent-subtle: var(--color-success-subtle); --_accent-subtle-fg: var(--color-success-subtle-fg); --_accent-border: var(--color-success); }
.twc-radio[data-tone="warning"] { --_accent: var(--color-warning); --_accent-fg: var(--color-warning-fg); --_accent-subtle: var(--color-warning-subtle); --_accent-subtle-fg: var(--color-warning-subtle-fg); --_accent-border: var(--color-warning); }
.twc-radio[data-tone="danger"]  { --_accent: var(--color-danger); --_accent-fg: var(--color-danger-fg); --_accent-subtle: var(--color-danger-subtle); --_accent-subtle-fg: var(--color-danger-subtle-fg); --_accent-border: var(--color-danger); }
.twc-radio[data-tone="info"]    { --_accent: var(--color-info); --_accent-fg: var(--color-info-fg); --_accent-subtle: var(--color-info-subtle); --_accent-subtle-fg: var(--color-info-subtle-fg); --_accent-border: var(--color-info); }
.twc-radio[data-tone="neutral"] { --_accent: var(--color-text); --_accent-fg: var(--color-surface); --_accent-subtle: var(--color-surface-sunken); --_accent-subtle-fg: var(--color-text-muted); --_accent-border: var(--color-border-strong); }
.twc-radio[data-disabled="true"] { cursor: not-allowed; opacity: 0.55; }
.twc-radio__input { position: absolute; opacity: 0; width: 0; height: 0; }
.twc-radio__dot {
  --_sz: 20px;
  flex: none; width: var(--_sz); height: var(--_sz); margin-top: 1px;
  display: grid; place-items: center;
  border: var(--border-medium) solid var(--color-control-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  transition: border-color var(--duration-fast) var(--ease-standard), transform var(--duration-fast) var(--ease-spring);
}
.twc-radio[data-size="sm"] .twc-radio__dot { --_sz: 16px; }
.twc-radio[data-size="lg"] .twc-radio__dot { --_sz: 25px; }
.twc-radio__dot::after {
  content: ""; width: 50%; height: 50%; border-radius: var(--radius-full);
  background: var(--_accent); transform: scale(0);
  transition: transform var(--duration-base) var(--ease-spring);
}
.twc-radio__input:checked + .twc-radio__dot { border-color: var(--_accent); }
.twc-radio__input:checked + .twc-radio__dot::after { transform: scale(1); }
/* #585: focusableWhenDisabled leaves the input live enough to focus, so :active still fires on a
   refused control - without this the press-squish would animate a toggle that cannot happen. */
.twc-radio__input:active:not([aria-disabled="true"]) + .twc-radio__dot { transform: scale(0.88); }
.twc-radio__input:focus-visible + .twc-radio__dot { box-shadow: var(--ring); }
.twc-radio[data-invalid="true"] .twc-radio__dot { border-color: var(--color-danger); }
.twc-radio__text { display: flex; flex-direction: column; gap: 2px; }
.twc-radio__label { font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text); line-height: 1.3; }
.twc-field__req { color: var(--color-danger); }
.twc-radio__desc { font-size: var(--text-xs); color: var(--color-text-muted); }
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
.twc-field__error { font-size: var(--text-xs); color: var(--color-danger-subtle-fg); font-weight: var(--font-medium); }
`);

  const autoId = React.useId();
  const fieldId = id || autoId;
  const errId = `${fieldId}-error`;
  const invalid = Boolean(error);

  // #76: a label-less control with no aria-label/labelledby is unnamed (WCAG 4.1.2).
  if (process.env.NODE_ENV !== "production" && !label && !description && !rest["aria-label"] && !rest["aria-labelledby"]) {
    warnOnce("Radio.no-name", "Radio: no accessible name — pass `label`, or `aria-label`/`aria-labelledby` for a label-less control (WCAG 4.1.2).");
  }

  const describedBy = [rest["aria-describedby"], error ? errId : null].filter(Boolean).join(" ") || undefined;

  // #585: a disabled control can stay focusable - aria-disabled instead of native disabled - so a
  // wrapping Tooltip's "why it is refused" reason is reachable from the keyboard. Same contract
  // Button and IconButton have carried since #398.
  //
  // Pointer and Space both reach the control as a click (Enter never toggles a checkbox), so
  // cancelling the click stops the toggle: the DOM's cancelled activation steps put the previous
  // checkedness back. React's onChange is NOT part of that rollback - React synthesises it from the
  // same native click and fires it with the already-toggled value - so it is guarded separately.
  // Without that second guard a controlled consumer would flip the state it had just refused.
  const softDisabled = disabled && focusableWhenDisabled;
  // #646/#647: twico's own POSITIVE state wins; a caller's value passes through only where twico has
  // none to assert. Same rule on all three attributes of this block now - see the notes at the JSX.
  const ariaDisabled = softDisabled ? true : (rest["aria-disabled"] ?? undefined);
  const ariaInvalid = invalid ? true : (rest["aria-invalid"] ?? undefined);

  function handleClick(e) {
    if (softDisabled) { e.preventDefault(); return; }
    onClick?.(e);
  }
  function handleChange(e) {
    if (softDisabled) return;
    onChange?.(e);
  }
  // Substitute a wrapper only when there is something to forward or something to block, so a
  // controlled `checked` with no onChange still earns React's "field without an onChange handler"
  // warning instead of having it swallowed by a no-op.
  const changeHandler = (onChange || softDisabled) ? handleChange : undefined;
  const clickHandler = (onClick || softDisabled) ? handleClick : undefined;

  const control = (
    <label className={`twc-radio ${className}`} data-size={size} data-tone={tone} data-invalid={invalid || undefined} data-disabled={disabled || undefined} htmlFor={fieldId}>
      {__twcStyles}
      <input
        ref={ref}
        id={fieldId}
        type="radio"
        className="twc-radio__input"
        /* #641: Radio is the ONE control that keeps its `name` while soft-disabled, and the only one
           the exclusivity argument was ever true of. The browser keys radio-group exclusivity and
           Arrow-key membership on this attribute: withhold it and a controlled `checked` radio stays
           checked beside a checked sibling - measured, two filled dots - and it leaves the group a
           keyboard user is navigating, which is the opposite of what focusableWhenDisabled is for.
           Checkbox and Switch carried the same sentence until #641 and have neither property. */
        name={name}
        value={value}
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled && !softDisabled}
        onChange={changeHandler}
        onClick={clickHandler}
        {...rest}
        /* #585: a natively disabled control is barred from constraint validation, so a soft-disabled
           one drops the native `required` as well - otherwise the form refuses to submit and points
           its validation bubble at a control the user is not allowed to check. `aria-required` is
           left alone, so what assistive tech reports is exactly what it reported before. */
        required={(required && !softDisabled) || undefined}
        aria-required={required || undefined}
        /* #647: a MERGE, not a raw write. This sat after the spread already, so twico's value won -
           and with no `error` that value is undefined, which dropped a caller's `aria-invalid` entirely:
           a host could not mark a toggle invalid from outside at all, where the eight controls built on
           the same shape all honour it. The direction was the safe one (an error can never be
           suppressed) and that half is unchanged - a real `error` still forces "true". */
        aria-invalid={ariaInvalid}
        aria-describedby={describedBy}
        /* #646: likewise a merge. It used to sit BEFORE the spread so a caller passing it directly would
           win - the #582 channel, which CardGrid uses on a refused card's Checkbox - but that also let a
           caller switch it OFF on a control that refuses every interaction, announcing "enabled" about a
           refused control. The pass-through keeps #582 working; what it can no longer do is contradict a
           soft-disabled state. The `:active:not([aria-disabled="true"])` rule in the CSS deliberately
           still keys on the attribute, BECAUSE #582 sets it with no `disabled` prop: re-keying that to
           data-disabled would start the press animation on a card CardGrid refuses. Measured. */
        aria-disabled={ariaDisabled}
      />
      <span className="twc-radio__dot" aria-hidden="true" />
      {(label || description) ? (
        <span className="twc-radio__text">
          {label ? <span className="twc-radio__label">{label}{required ? <span className="twc-field__req">*</span> : null}</span> : null}
          {description ? <span className="twc-radio__desc">{description}</span> : null}
        </span>
      ) : null}
    </label>
  );

  if (!error) return control;
  return (
    <div className="twc-field">
      {control}
      <span id={errId} className="twc-field__error">{error}</span>
    </div>
  );
});
