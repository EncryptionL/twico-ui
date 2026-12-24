import React from "react";
import { useScopedStyles } from "../_styles.js";
import { CURRENCIES, CURRENCY_OPTIONS, clampPrecision } from "./Currency.jsx";
import { Select } from "./Select.jsx";

const CURF_CSS = `
/* Shared input shell (self-contained — CurrencyField must not depend on the
   Currency component being rendered on the same page to get these styles). */
.twc-cur {
  --_h: var(--control-h-md);
  display: flex; align-items: stretch; height: var(--_h);
  background: var(--color-surface); border: var(--border-thin) solid var(--color-border);
  border-radius: var(--radius-md); overflow: hidden;
  transition: border-color var(--duration-fast) var(--ease-standard), box-shadow var(--duration-fast) var(--ease-standard);
}
.twc-cur[data-size="sm"] { --_h: var(--control-h-sm); }
.twc-cur[data-size="lg"] { --_h: var(--control-h-lg); }
.twc-cur:hover:not(:focus-within):not([data-disabled="true"]) { border-color: var(--color-border-strong); }
/* tone → focus/open accent (default primary; reproduces current look). */
.twc-cur { --_accent: var(--color-primary); --_ring: var(--ring); }
.twc-cur[data-tone="success"] { --_accent: var(--color-success); --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-success) 32%, transparent); }
.twc-cur[data-tone="warning"] { --_accent: var(--color-warning); --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-warning) 32%, transparent); }
.twc-cur[data-tone="danger"]  { --_accent: var(--color-danger);  --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-danger) 32%, transparent); }
.twc-cur[data-tone="info"]    { --_accent: var(--color-info);    --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-info) 32%, transparent); }
.twc-cur[data-tone="neutral"] { --_accent: var(--color-border-strong); --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-text) 14%, transparent); }
.twc-cur:focus-within { border-color: var(--_accent); box-shadow: var(--_ring); }
.twc-cur[data-invalid="true"] { border-color: var(--color-danger); }
.twc-cur[data-invalid="true"]:focus-within { box-shadow: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-danger) 28%, transparent); }
.twc-cur[data-disabled="true"] { background: var(--color-surface-sunken); opacity: 0.7; cursor: not-allowed; }
.twc-cur[data-readonly="true"] { background: var(--color-surface-sunken); }
.twc-cur__el:disabled { cursor: not-allowed; }
.twc-cur__sym, .twc-cur__code {
  display: inline-flex; align-items: center; padding: 0 var(--space-3);
  background: var(--color-surface-sunken); color: var(--color-text-muted);
  font-size: var(--text-sm); font-weight: var(--font-semibold); white-space: nowrap; flex: none;
}
.twc-cur__sym { border-inline-end: var(--border-thin) solid var(--color-border); }
.twc-cur__code { border-inline-start: var(--border-thin) solid var(--color-border); font-variant-numeric: tabular-nums; letter-spacing: 0.02em; }
.twc-cur__el {
  flex: 1; min-width: 0; border: none; outline: none; background: transparent;
  font-family: inherit; font-size: var(--text-sm); color: var(--color-text);
  text-align: end; padding: 0 var(--space-3); font-variant-numeric: tabular-nums;
}
.twc-cur__el:focus, .twc-cur__el:focus-visible { outline: none; box-shadow: none; }
.twc-cur__el::placeholder { color: var(--color-text-subtle); }
/* #462: a readonly field fills with --color-surface-sunken, where text-subtle is 4.34:1 - and
   readonly gets NO SC 1.4.3 exemption (unlike the sibling :disabled rules, which are exempt as
   inactive controls and additionally dim the wrapper). The readonly rules deliberately apply no
   opacity, which is exactly why the ratio lands on the failing value. An empty readonly field
   showing its placeholder is the reachable case. The affix beside it carries icons, so it clears
   its own 3:1 graphics floor and stays. */
.twc-cur[data-readonly="true"] .twc-cur__el::placeholder { color: var(--color-text-muted); }
.twc-cur__el::-webkit-outer-spin-button, .twc-cur__el::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.twc-curf__pick { flex: none; display: flex; align-items: stretch; border-inline-end: var(--border-thin) solid var(--color-border); }
.twc-curf__pick .twc-field { width: 132px; }
.twc-curf__pick .twc-sel__trigger { height: 100%; border: none; border-radius: 0; background: var(--color-surface-sunken); box-shadow: none; }
.twc-curf__pick .twc-sel__trigger:focus-visible { box-shadow: var(--ring); }
.twc-curf__pick .twc-sel__value { font-weight: var(--font-semibold); color: var(--color-text-muted); }
`;

/**
 * Currency input where the USER picks the currency from a dropdown. The chosen
 * currency drives the prefix symbol, suffix code, and the enforced precision.
 */
export function CurrencyField({
  label, hint, error, required = false, size = "md", tone = "primary",
  currency, defaultCurrency = "USD", onCurrencyChange, currencies,
  value, defaultValue = "", onChange, onValueChange,
  disabled = false, id, placeholder = "0.00", className = "", reserveFooter = false, ...rest
}) {
  const __twcStyles = useScopedStyles("twc-curf-styles", CURF_CSS);
  const autoId = React.useId();
  const fieldId = id || autoId;
  const invalid = Boolean(error);

  const curControlled = currency !== undefined;
  const [curInternal, setCurInternal] = React.useState(defaultCurrency);
  const cur = curControlled ? currency : curInternal;
  const meta = CURRENCIES[cur] || CURRENCIES.USD;
  const prec = meta.precision;

  const valControlled = value !== undefined;
  const [valInternal, setValInternal] = React.useState(() => clampPrecision(String(defaultValue ?? ""), prec));
  const shown = valControlled ? clampPrecision(String(value ?? ""), prec) : valInternal;

  // #72: single `${id}-desc` id (unified with the input family), merged with any consumer
  // aria-describedby; aria-invalid forced true on error.
  const descId = `${fieldId}-desc`;
  const describedBy = [error || hint ? descId : null, rest["aria-describedby"]]
    .filter(Boolean).join(" ") || undefined;
  const ariaInvalid = invalid ? true : (rest["aria-invalid"] ?? undefined);

  // #64/#65: reconcile the displayed (clamped) amount with what the parent holds when a
  // controlled value / precision / currency PROP change makes the render clamp diverge —
  // setCurrency only covers the user-driven picker path. Uncontrolled: re-clamp the internal
  // value to the active precision (e.g. when the `currency` prop flips USD→JPY). Converges.
  React.useEffect(() => {
    if (!valControlled) {
      const clamped = clampPrecision(valInternal, prec);
      if (clamped !== valInternal) {
        setValInternal(clamped);
        const n = Number(clamped);
        onValueChange?.(clamped === "" || Number.isNaN(n) ? null : n, clamped, cur);
      }
    } else {
      const raw = String(value ?? "");
      if (shown !== raw) {
        const n = Number(shown);
        onValueChange?.(shown === "" || Number.isNaN(n) ? null : n, shown, cur);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prec, cur, shown, value, valControlled, valInternal]);

  const options = React.useMemo(() => {
    if (!currencies) return CURRENCY_OPTIONS;
    return currencies.map((c) => (typeof c === "string" ? { value: c, label: `${c} — ${(CURRENCIES[c] || {}).label || c}` } : c));
  }, [currencies]);

  function setCurrency(next) {
    if (!curControlled) setCurInternal(next);
    onCurrencyChange?.(next);
    // re-clamp current value to the new currency's precision, and notify the consumer
    // so a controlled value (and any formatted display) stays in sync with what's shown.
    const reclamped = clampPrecision(shown, (CURRENCIES[next] || CURRENCIES.USD).precision);
    if (!valControlled) setValInternal(reclamped);
    const rn = Number(reclamped);
    onValueChange?.(reclamped === "" || Number.isNaN(rn) ? null : rn, reclamped, next);
  }
  function handleChange(e) {
    onChange?.(e); // consumer handler first, then internal clamping/state
    const next = clampPrecision(e.target.value, prec);
    if (!valControlled) setValInternal(next);
    // #63: guard Number() so a transient "-"/"-." never emits NaN (contract is number | null).
    const n = Number(next);
    onValueChange?.(next === "" || Number.isNaN(n) ? null : n, next, cur);
  }
  function handleBlur(e) {
    rest.onBlur?.(e); // consumer handler first, so it fires even when the value is empty/NaN
    if (shown === "" || shown == null) return;
    const n = Number(shown); if (Number.isNaN(n)) return;
    const fixed = n.toFixed(prec);
    if (!valControlled) setValInternal(fixed);
    onValueChange?.(Number(fixed), fixed, cur);
  }

  // #73: name the embedded currency picker after the field so multiple currency fields
  // don't all announce a generic "Currency, combobox". Falls back for non-string labels.
  const curLabel = typeof label === "string" && label ? `${label} currency` : "Currency";

  return (
    <div className={`twc-field ${className}`} data-reserve-footer={reserveFooter || undefined}>
      {__twcStyles}
      {label ? (<label className="twc-field__label" htmlFor={fieldId}>{label}{required ? <span className="twc-field__req">*</span> : null}</label>) : null}
      <div className="twc-cur" data-size={size} data-tone={tone} data-invalid={invalid || undefined} data-disabled={disabled || undefined} data-readonly={rest.readOnly || undefined}>
        <span className="twc-curf__pick">
          <Select size={size} value={cur} options={options} disabled={disabled} searchable portal minWidth={260}
            aria-label={curLabel} onChange={setCurrency} />
        </span>
        <span className="twc-cur__sym" aria-hidden="true">{meta.symbol}</span>
        <input
          id={fieldId} className="twc-cur__el" inputMode="decimal" type="text"
          value={shown} placeholder={placeholder} disabled={disabled} required={required || undefined}
          {...rest}
          onChange={handleChange} onBlur={handleBlur}
          aria-invalid={ariaInvalid} aria-describedby={describedBy}
        />
        <span className="twc-cur__code">{meta.code}</span>
      </div>
      {error ? <span id={descId} className="twc-field__error">{error}</span> : hint ? <span id={descId} className="twc-field__hint">{hint}</span> : null}
    </div>
  );
}
