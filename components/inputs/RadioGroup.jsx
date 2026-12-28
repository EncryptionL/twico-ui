import React from "react";
import { useScopedStyles } from "../_styles.js";
import { Radio } from "./Radio.jsx";

const RADIO_GROUP_CSS = `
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
.twc-radio-group__items { display: flex; flex-direction: column; gap: var(--space-2-5); }
.twc-radio-group__items[data-orientation="horizontal"] { flex-direction: row; flex-wrap: wrap; gap: var(--space-4); }
`;

/**
 * Grouped radios with one controlled value, a role="radiogroup" container, a hoisted
 * group label/error, and a shared `name`. Because the children are real
 * `<input type="radio">` sharing a name, the browser provides roving tabindex +
 * Arrow-key selection natively — no custom key handling needed.
 */
export function RadioGroup({
  name,
  value,
  defaultValue,
  onChange,
  options,
  children,
  label,
  hint,
  error,
  orientation = "vertical",
  disabled = false,
  /* #642: group-level default for Radio's #585 prop. Until this existed it fell into `rest`, was
     spread onto the wrapper div, and React warned about an unrecognised DOM prop - so the natural
     `<RadioGroup disabled focusableWhenDisabled>` silently did nothing and then complained about
     something else. The `options` path had no route to it at all, which is the path a group that is
     disabled wholesale usually uses. */
  focusableWhenDisabled = false,
  required = false,
  size = "md",
  tone = "primary",
  id,
  className = "",
  reserveFooter = false,
  ...rest
}) {
  const __twcStyles = useScopedStyles("twc-radio-group-styles", RADIO_GROUP_CSS);
  const autoId = React.useId();
  const fieldId = id || autoId;
  const labelId = `${fieldId}-label`;
  const descId = `${fieldId}-desc`;
  const groupName = name || `${fieldId}-name`;
  const invalid = Boolean(error);
  // #644: the same late-spread defect the two selects had, in the same family. `aria-describedby` is
  // additive by specification - a space-separated id list - so a caller's value has to MERGE with the
  // group's own hint/error id, and `aria-invalid` is forced true by a real `error`, which is the
  // contract RadioGroup.d.ts already promised ("Error text below the group; sets `aria-invalid`").
  // Both keys were written BEFORE `{...rest}`, so a caller's value did not drop, it WON - and the
  // damaging shape is a CLOSED `Tooltip`, whose clone passes `aria-describedby: undefined`, which
  // still overrode `descId` and left the group's hint announced by nothing. Measured on the group
  // element itself. Same shape as Input/Select/Combobox; the keys move after the spread to match.
  const describedBy = [(error || hint) ? descId : null, rest["aria-describedby"]]
    .filter(Boolean).join(" ") || undefined;
  const ariaInvalid = invalid ? true : (rest["aria-invalid"] ?? undefined);

  // Hand-rolled controlled/uncontrolled (no hook import), passing the VALUE not the event.
  const [internal, setInternal] = React.useState(defaultValue);
  const current = value !== undefined ? value : internal;
  const select = (v) => { if (value === undefined) setInternal(v); onChange?.(v); };

  const radios = options
    ? options.map((o) => (
        <Radio
          key={o.value}
          name={groupName}
          value={o.value}
          label={o.label}
          description={o.description}
          checked={current === o.value}
          onChange={() => select(o.value)}
          disabled={disabled || o.disabled}
          focusableWhenDisabled={o.focusableWhenDisabled ?? focusableWhenDisabled}
          required={required}
          size={size}
          tone={tone}
          /* #651: the merged value also has to reach the element that takes FOCUS. The group's own
             key sits on the role="radiogroup" container, which is not focusable, so Chrome computes
             an EMPTY accessible description for every radio - measured over CDP's accessibility
             tree: 0 of 3 radios carried it, while the container node carried the whole string. The
             accname algorithm is per-element and never walks up to an ancestor.
               React Aria does BOTH halves, which is why the container keeps its copy: useRadioGroup
             spreads the field props onto the role="radiogroup" wrapper, and useRadio merges the
             group's descriptionId into each input's own aria-describedby. So a screen reader that
             announces a group's description on entry still gets it, and one that only reads the
             focused element now gets it too. */
          aria-describedby={describedBy}
        />
      ))
    : React.Children.map(children, (child) => {
        if (!React.isValidElement(child)) return child;
        const v = child.props.value;
        return React.cloneElement(child, {
          name: child.props.name ?? groupName,
          checked: child.props.checked ?? (current === v),
          onChange: child.props.onChange ?? (() => select(v)),
          disabled: child.props.disabled ?? disabled,
          focusableWhenDisabled: child.props.focusableWhenDisabled ?? focusableWhenDisabled,
          required: child.props.required ?? required,
          size: child.props.size ?? size,
          tone: child.props.tone ?? tone,
          /* #651, as on the `options` path above - merged rather than assigned, because a child
             `Radio` may carry an aria-describedby of its own that must not be dropped. */
          "aria-describedby": [child.props["aria-describedby"], describedBy].filter(Boolean).join(" ") || undefined,
        });
      });

  return (
    <div
      className={`twc-field ${className}`}
      role="radiogroup"
      aria-labelledby={label ? labelId : undefined}
      data-orientation={orientation}
      {...rest}
      aria-required={required || undefined}
      data-reserve-footer={reserveFooter || undefined}
      /* #644: after the spread, as on the other nine controls - both values already contain the
         caller's, and letting `rest` re-apply the raw one is the whole defect. */
      aria-invalid={ariaInvalid}
      aria-describedby={describedBy}
    >
      {__twcStyles}
      {label ? (
        <span id={labelId} className="twc-field__label">{label}{required ? <span className="twc-field__req">*</span> : null}</span>
      ) : null}
      <div className="twc-radio-group__items" data-orientation={orientation === "horizontal" ? "horizontal" : undefined}>
        {radios}
      </div>
      {error ? <span id={descId} className="twc-field__error">{error}</span> : hint ? <span id={descId} className="twc-field__hint">{hint}</span> : null}
    </div>
  );
}
