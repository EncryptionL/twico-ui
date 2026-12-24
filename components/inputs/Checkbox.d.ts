import * as React from "react";
import type { Tone } from "../_types";

/**
 * Checkbox with animated checkmark, label, description, and indeterminate state.
 */
export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  /** Error message shown below the control; tints the box red and forces `aria-invalid="true"`, and its id
   *  **merges** into a consumer `aria-describedby` rather than replacing it. With no `error`, a consumer
   *  `aria-invalid` now passes through — before #647 it was discarded, so a host could not mark this
   *  control invalid from outside at all. @default undefined */
  error?: React.ReactNode;
  /** Render the dash (mixed) state. */
  indeterminate?: boolean;
  size?: "sm" | "md" | "lg";
  /** Color intent. @default "primary" */
  tone?: Tone;
  /** #585: when `disabled`, stay in the tab order — render `aria-disabled` instead of native
   *  `disabled` — so a wrapping `Tooltip` explaining *why* the control is refused is reachable by
   *  keyboard. The toggle is still blocked from pointer and Space, `onChange` never fires, and the
   *  disabled styling is unchanged. The native `required` attribute is dropped with `disabled` (a
   *  disabled control is barred from constraint validation either way) while `aria-required` is
   *  kept, so assistive tech reports what it always did. The `name` goes out with the native
   *  `disabled` too (#641), so a control presented as disabled submits nothing — which is what
   *  `disabled` means in HTML. Until then this was a documented divergence, resting on a reason
   *  inherited verbatim from `Radio`: dropping `name` *there* breaks group exclusivity and Arrow-key
   *  membership, because the browser keys both on that attribute. A checkbox has neither — two
   *  sharing a `name` are independent — so the gate was free here all along. `Radio` is still the
   *  exception, and the only control the argument was ever true of.
   *  Same contract as `Button`/`IconButton` (#398).
   *
   *  The rendered `aria-disabled` is a MERGE written after `{...rest}` (#646): this state forces `"true"`,
   *  and a consumer value passes through only where the control is not soft-disabled. Before that fix a
   *  consumer could pass `aria-disabled={false}` and have a control that refuses every interaction — and
   *  carries no native attribute either — announce itself ENABLED to assistive tech. The pass-through is load-bearing: `CardGrid`
   *  hands this control a bare `aria-disabled` for a refused card (#582). @default false */
  focusableWhenDisabled?: boolean;
}

/**
 * #490: forwards `ref` to the native `<input type="checkbox">`, merged with the internal ref that drives `indeterminate`.
 *
 * Declared rather than left to React 19's implicit pass-through: on React 19 `ref` is an ordinary
 * prop, so `{...rest}` would land one on the element anyway, but React 18 strips it and the type
 * denied it on both. `forwardRef` works on both majors — see #488.
 */
export declare const Checkbox: React.ForwardRefExoticComponent<
  CheckboxProps & React.RefAttributes<HTMLInputElement>
>;
