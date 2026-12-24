import * as React from "react";
import type { Tone } from "../_types";

/**
 * Radio button with label and description. Group several with the same `name`.
 */
export interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  /** Error message shown below the control; tints the dot red and forces `aria-invalid="true"`, and its id
   *  **merges** into a consumer `aria-describedby` rather than replacing it. With no `error`, a consumer
   *  `aria-invalid` now passes through — before #647 it was discarded, so a host could not mark this
   *  control invalid from outside at all. @default undefined */
  error?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  /** Color intent. @default "primary" */
  tone?: Tone;
  /** #585: when `disabled`, stay in the tab order — render `aria-disabled` instead of native
   *  `disabled` — so a wrapping `Tooltip` explaining *why* the control is refused is reachable by
   *  keyboard. The toggle is still blocked from pointer and Space, `onChange` never fires, and the
   *  disabled styling is unchanged. The native `required` attribute is dropped with `disabled` (a
   *  disabled control is barred from constraint validation either way) while `aria-required` is
   *  kept, so assistive tech reports what it always did. One divergence from native `disabled`, and
   *  `Radio` is the **only** control that has it: a *checked* soft-disabled radio is still submitted
   *  with its form. Its `name` is what the browser keys group exclusivity and Arrow-key membership
   *  on, so withholding it would leave a controlled `checked` radio checked beside a checked sibling
   *  (measured: two filled dots) and drop it out of the group a keyboard user is navigating — the
   *  opposite of what this prop is for. `Checkbox` and `Switch` carried this same sentence until
   *  #641 and have neither property, so they withhold `name` and submit nothing.
   *  Same contract as `Button`/`IconButton` (#398).
   *
   *  The rendered `aria-disabled` is a MERGE written after `{...rest}` (#646): this state forces `"true"`,
   *  and a consumer value passes through only where the control is not soft-disabled. Before that fix a
   *  consumer could pass `aria-disabled={false}` and have a control that refuses every interaction — and
   *  carries no native attribute either — announce itself ENABLED to assistive tech. @default false */
  focusableWhenDisabled?: boolean;
}

/**
 * #490: forwards `ref` to the native `<input type="radio">`.
 *
 * Declared rather than left to React 19's implicit pass-through: on React 19 `ref` is an ordinary
 * prop, so `{...rest}` would land one on the element anyway, but React 18 strips it and the type
 * denied it on both. `forwardRef` works on both majors — see #488.
 */
export declare const Radio: React.ForwardRefExoticComponent<
  RadioProps & React.RefAttributes<HTMLInputElement>
>;
