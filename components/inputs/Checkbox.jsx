import React from "react";
import { useScopedStyles } from "../_styles.js";
import { useMergedRef } from "../_ref.js";
import { warnOnce } from "../_warn.js";

export const Checkbox = /*#__PURE__*/ React.forwardRef(function Checkbox({
  label,
  description,
  error,
  checked,
  defaultChecked,
  indeterminate = false,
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
}, forwardedRef) {
  const __twcStyles = useScopedStyles("twc-checkbox-styles", `
.twc-check { display: inline-flex; align-items: flex-start; gap: var(--space-2-5); cursor: pointer; }
/* tone → accent set (default primary). Mirrors Button's --_accent model; Badge's tone vocabulary. */
.twc-check { --_accent: var(--color-primary); --_accent-fg: var(--color-primary-fg); --_accent-subtle: var(--color-primary-subtle); --_accent-subtle-fg: var(--color-primary-subtle-fg); --_accent-border: var(--color-primary-border); }
.twc-check[data-tone="success"] { --_accent: var(--color-success); --_accent-fg: var(--color-success-fg); --_accent-subtle: var(--color-success-subtle); --_accent-subtle-fg: var(--color-success-subtle-fg); --_accent-border: var(--color-success); }
.twc-check[data-tone="warning"] { --_accent: var(--color-warning); --_accent-fg: var(--color-warning-fg); --_accent-subtle: var(--color-warning-subtle); --_accent-subtle-fg: var(--color-warning-subtle-fg); --_accent-border: var(--color-warning); }
.twc-check[data-tone="danger"]  { --_accent: var(--color-danger); --_accent-fg: var(--color-danger-fg); --_accent-subtle: var(--color-danger-subtle); --_accent-subtle-fg: var(--color-danger-subtle-fg); --_accent-border: var(--color-danger); }
.twc-check[data-tone="info"]    { --_accent: var(--color-info); --_accent-fg: var(--color-info-fg); --_accent-subtle: var(--color-info-subtle); --_accent-subtle-fg: var(--color-info-subtle-fg); --_accent-border: var(--color-info); }
.twc-check[data-tone="neutral"] { --_accent: var(--color-text); --_accent-fg: var(--color-surface); --_accent-subtle: var(--color-surface-sunken); --_accent-subtle-fg: var(--color-text-muted); --_accent-border: var(--color-border-strong); }
.twc-check[data-disabled="true"] { cursor: not-allowed; opacity: 0.55; }
.twc-check__input { position: absolute; opacity: 0; width: 0; height: 0; }
.twc-check__box {
  --_sz: 20px;
  flex: none; width: var(--_sz); height: var(--_sz); margin-top: 1px;
  display: grid; place-items: center;
  border: var(--border-medium) solid var(--color-control-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--_accent-fg);
  transition: background-color var(--duration-fast) var(--ease-standard),
              border-color var(--duration-fast) var(--ease-standard),
              transform var(--duration-fast) var(--ease-spring);
}
.twc-check[data-size="sm"] .twc-check__box { --_sz: 16px; }
.twc-check[data-size="lg"] .twc-check__box { --_sz: 24px; }
.twc-check__svg { width: 70%; height: 70%; stroke-dasharray: 24; stroke-dashoffset: 24; transition: stroke-dashoffset var(--duration-base) var(--ease-out); }
.twc-check__input:checked + .twc-check__box,
.twc-check__input:indeterminate + .twc-check__box { background: var(--_accent); border-color: var(--_accent); }
.twc-check__input:checked + .twc-check__box .twc-check__svg,
.twc-check__input:indeterminate + .twc-check__box .twc-check__svg { stroke-dashoffset: 0; }
/* #585: focusableWhenDisabled leaves the input live enough to focus, so :active still fires on a
   refused control - without this the press-squish would animate a toggle that cannot happen. */
.twc-check__input:active:not([aria-disabled="true"]) + .twc-check__box { transform: scale(0.88); }
.twc-check__input:focus-visible + .twc-check__box { box-shadow: var(--ring); }
.twc-check[data-invalid="true"] .twc-check__box { border-color: var(--color-danger); }
.twc-check__text { display: flex; flex-direction: column; gap: 2px; }
.twc-check__label { font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text); line-height: 1.3; }
.twc-field__req { color: var(--color-danger); }
.twc-check__desc { font-size: var(--text-xs); color: var(--color-text-muted); }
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
  const ref = React.useRef(null);
  // #490: the internal ref drives the indeterminate property; merge rather than displace it.
  const setRef = useMergedRef(ref, forwardedRef);
  // #85: keep the DOM indeterminate property in sync with BOTH props — checked wins, so the
  // partial→all "select all" flip clears the mixed state (effect re-runs on `checked` too).
  const mixed = indeterminate && !checked;
  React.useEffect(() => { if (ref.current) ref.current.indeterminate = mixed; }, [mixed]);

  // #76: a label-less control with no aria-label/labelledby is unnamed (WCAG 4.1.2).
  if (process.env.NODE_ENV !== "production" && !label && !description && !rest["aria-label"] && !rest["aria-labelledby"]) {
    warnOnce("Checkbox.no-name", "Checkbox: no accessible name — pass `label`, or `aria-label`/`aria-labelledby` for a label-less control (WCAG 4.1.2).");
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
    <label className={`twc-check ${className}`} data-size={size} data-tone={tone} data-invalid={invalid || undefined} data-disabled={disabled || undefined} htmlFor={fieldId}>
      {__twcStyles}
      <input
        ref={setRef}
        id={fieldId}
        type="checkbox"
        className="twc-check__input"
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
           submits nothing - which is what `disabled` means in HTML. This used to be a documented
           divergence, on a reason inherited verbatim from Radio: dropping `name` THERE breaks group
           exclusivity and Arrow-key membership, because the browser keys both on it. A checkbox has
           neither - two sharing a name are independent, measured - so the gate was free here all
           along. After the spread, for the same reason `required` is. */
        name={softDisabled ? undefined : name}
        aria-checked={mixed ? "mixed" : undefined}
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
      <span className="twc-check__box" aria-hidden="true">
        <svg className="twc-check__svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          {mixed ? <path d="M5 12h14"/> : <path d="M20 6 9 17l-5-5"/>}
        </svg>
      </span>
      {(label || description) ? (
        <span className="twc-check__text">
          {label ? <span className="twc-check__label">{label}{required ? <span className="twc-field__req">*</span> : null}</span> : null}
          {description ? <span className="twc-check__desc">{description}</span> : null}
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
