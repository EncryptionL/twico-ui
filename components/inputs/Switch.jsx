import React from "react";
import { useScopedStyles } from "../_styles.js";
import { warnOnce } from "../_warn.js";

export const Switch = /*#__PURE__*/ React.forwardRef(function Switch({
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
  /* #641: destructured out of `rest` so the soft-disabled gate below can withhold it. */
  name,
  className = "",
  onChange,
  onClick,
  ...rest
}, ref) {
  const __twcStyles = useScopedStyles("twc-switch-styles", `
/* tone → accent set (default primary). Mirrors Button's --_accent model; Badge's tone vocabulary. */
.twc-switch { --_accent: var(--color-primary); --_accent-fg: var(--color-primary-fg); --_accent-subtle: var(--color-primary-subtle); --_accent-subtle-fg: var(--color-primary-subtle-fg); --_accent-border: var(--color-primary-border); }
.twc-switch[data-tone="success"] { --_accent: var(--color-success); --_accent-fg: var(--color-success-fg); --_accent-subtle: var(--color-success-subtle); --_accent-subtle-fg: var(--color-success-subtle-fg); --_accent-border: var(--color-success); }
.twc-switch[data-tone="warning"] { --_accent: var(--color-warning); --_accent-fg: var(--color-warning-fg); --_accent-subtle: var(--color-warning-subtle); --_accent-subtle-fg: var(--color-warning-subtle-fg); --_accent-border: var(--color-warning); }
.twc-switch[data-tone="danger"]  { --_accent: var(--color-danger); --_accent-fg: var(--color-danger-fg); --_accent-subtle: var(--color-danger-subtle); --_accent-subtle-fg: var(--color-danger-subtle-fg); --_accent-border: var(--color-danger); }
.twc-switch[data-tone="info"]    { --_accent: var(--color-info); --_accent-fg: var(--color-info-fg); --_accent-subtle: var(--color-info-subtle); --_accent-subtle-fg: var(--color-info-subtle-fg); --_accent-border: var(--color-info); }
.twc-switch[data-tone="neutral"] { --_accent: var(--color-text); --_accent-fg: var(--color-surface); --_accent-subtle: var(--color-surface-sunken); --_accent-subtle-fg: var(--color-text-muted); --_accent-border: var(--color-border-strong); }
.twc-switch { display: inline-flex; align-items: center; gap: var(--space-3); cursor: pointer; --_tx: 1; }
[dir="rtl"] .twc-switch { --_tx: -1; }
.twc-switch[data-disabled="true"] { cursor: not-allowed; opacity: 0.55; }
.twc-switch__input { position: absolute; opacity: 0; width: 0; height: 0; }
.twc-switch__track {
  --_w: 44px; --_h: 24px; --_pad: 3px;
  position: relative; flex: none; width: var(--_w); height: var(--_h);
  background: var(--color-control-track); border-radius: var(--radius-full);
  transition: background-color var(--duration-base) var(--ease-standard);
}
.twc-switch[data-size="sm"] .twc-switch__track { --_w: 36px; --_h: 20px; }
.twc-switch[data-size="lg"] .twc-switch__track { --_w: 52px; --_h: 28px; --_pad: 4px; }
.twc-switch__thumb {
  position: absolute; top: var(--_pad); inset-inline-start: var(--_pad);
  width: calc(var(--_h) - var(--_pad) * 2); height: calc(var(--_h) - var(--_pad) * 2);
  background: var(--color-control-thumb); border-radius: var(--radius-full); box-shadow: var(--shadow-sm);
  /* #454 (review 2): background-color is transitioned because the thumb's colour now CHANGES between
     off and on (static thumb -> tone ink). With only a transform transition it snapped at the end of the
     220ms slide, so for most of every toggle the moving thumb was still painted the old colour. */
  transition: transform var(--duration-base) var(--ease-spring),
              background-color var(--duration-base) var(--ease-standard);
}
.twc-switch__input:checked + .twc-switch__track { background: var(--_accent); }
/* #454 (review): the tone ink applies only ON, where it is paired with its own fill. */
.twc-switch__input:checked + .twc-switch__track .twc-switch__thumb { background: var(--_accent-fg); }
.twc-switch__input:checked + .twc-switch__track .twc-switch__thumb { transform: translateX(calc((var(--_w) - var(--_h)) * var(--_tx))); }
.twc-switch__input:focus-visible + .twc-switch__track { box-shadow: var(--ring); }
/* #585: focusableWhenDisabled leaves the input live enough to focus, so :active still fires on a
   refused control - without this the press-squish would animate a toggle that cannot happen. */
.twc-switch__input:active:not([aria-disabled="true"]) + .twc-switch__track .twc-switch__thumb { width: calc(var(--_h) - var(--_pad) * 2 + 4px); }
.twc-switch[data-invalid="true"] .twc-switch__track { box-shadow: inset 0 0 0 var(--border-medium) var(--color-danger); }
/* Pre-existing, found while reviewing #454: the rule above and the :focus-visible rule both set
   box-shadow at (0,3,0) and this one is later, so an invalid Switch lost its focus ring entirely - a
   keyboard user in a form with an error could not see which control held focus (SC 2.4.7). Checkbox
   and Radio paint their invalid state with border-color, so only Switch was affected. Both shadows
   are composited here, at a specificity that beats either rule alone. */
.twc-switch[data-invalid="true"] .twc-switch__input:focus-visible + .twc-switch__track {
  box-shadow: var(--ring), inset 0 0 0 var(--border-medium) var(--color-danger);
}
.twc-switch__text { display: flex; flex-direction: column; gap: 2px; }
.twc-switch__label { font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text); line-height: 1.3; }
.twc-field__req { color: var(--color-danger); }
.twc-switch__desc { font-size: var(--text-xs); color: var(--color-text-muted); }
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
    warnOnce("Switch.no-name", "Switch: no accessible name — pass `label`, or `aria-label`/`aria-labelledby` for a label-less control (WCAG 4.1.2).");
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
    <label className={`twc-switch ${className}`} data-size={size} data-tone={tone} data-invalid={invalid || undefined} data-disabled={disabled || undefined} htmlFor={fieldId}>
      {__twcStyles}
      <input
        ref={ref}
        id={fieldId}
        type="checkbox"
        role="switch"
        className="twc-switch__input"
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
        /* #641: and the `name` goes out with the native `disabled`, so a control presented as disabled
           submits nothing. A Switch is a checkbox with role="switch": it has no group exclusivity and
           no Arrow-key group membership, which is the whole of the reason Radio keeps its name, so
           the gate is free here. After the spread, for the same reason `required` is. */
        name={softDisabled ? undefined : name}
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
      <span className="twc-switch__track" aria-hidden="true">
        <span className="twc-switch__thumb" />
      </span>
      {(label || description) ? (
        <span className="twc-switch__text">
          {label ? <span className="twc-switch__label">{label}{required ? <span className="twc-field__req">*</span> : null}</span> : null}
          {description ? <span className="twc-switch__desc">{description}</span> : null}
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
