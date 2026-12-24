import * as React from "react";
import type { Tone } from "../_types";

/**
 * Square (or circular) button for a single icon. Always provide an aria-label.
 *
 * @startingPoint section="Buttons" subtitle="Icon-only button" viewport="700x120"
 */
export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** The icon node to render (e.g. a Lucide SVG). */
  icon?: React.ReactNode;
  /** Fill style (same axes as Button). @default "ghost" */
  variant?: "solid" | "soft" | "outline" | "ghost";
  /**
   * Color/intent, orthogonal to `variant` (mirrors Button). A destructive icon button is
   * `tone="danger"` with any variant. @default "primary"
   *
   * #504: the full {@link Tone} scale, widened from `ActionTone` (`primary | danger`), so an
   * affirmative icon action can be green beside a destructive one. `ActionTone` is still exported
   * and still names the two intents most actions want; it is no longer the ceiling. `neutral`
   * follows Badge's mapping rather than an accent ramp of its own.
   */
  tone?: Tone;
  /** Control size; "xs" (~26px) is smaller than "sm". @default "md" */
  size?: "xs" | "sm" | "md" | "lg";
  /** Fully rounded (circular). @default false */
  round?: boolean;
  /** #398: when `disabled`, stay focusable (render `aria-disabled` instead of native `disabled`) so a wrapping
   *  `Tooltip` explaining *why* it's disabled is reachable by keyboard. Click and Enter/Space stay blocked and
   *  the disabled styling still applies.
   *
   *  The rendered `aria-disabled` is a MERGE written after `{...rest}` (#646): this state forces `"true"`,
   *  and a consumer value passes through only where the control is not soft-disabled. Before that fix a
   *  consumer could pass `aria-disabled={false}` and have a control that refuses every interaction — and
   *  carries no native attribute either — announce itself ENABLED to assistive tech. The appearance deliberately still keys on the
   *  attribute here, because that rule carries `pointer-events: none` with it. @default false */
  focusableWhenDisabled?: boolean;
  /** #405: toggle "on" state — sets `aria-pressed` and shows a soft fill + border in the current `tone`
   *  (works with any `variant`), e.g. a pin/unpin or bold/italic icon toggle. @default undefined */
  pressed?: boolean;
  /** #411: tone of the pressed ("on") fill, so a toggle can carry a different selected-state meaning
   *  from its unpressed look. Both are the full `Tone` scale since #504. Defaults to `tone`.
   *  @default undefined */
  pressedTone?: Tone;
  /** #342: render as a different element — use `"a"` for an icon **link** (GitHub icon, external nav, …) so
   *  navigation is a real link, not a button. @default "button" */
  as?: "button" | "a";
  /** Link destination — only used with `as="a"`; scheme-sanitized (javascript:/data:/vbscript: drop the href). */
  href?: string;
  /** Anchor target — only used with `as="a"` (e.g. "_blank"). */
  target?: React.HTMLAttributeAnchorTarget;
  /** Anchor rel — only used with `as="a"`; pair "noopener noreferrer" with target="_blank". */
  rel?: string;
  /** Accessible label — required for icon-only buttons. */
  "aria-label": string;
}

/**
 * #490: forwards `ref` to the `<button>` (or the `<a>` when `as="a"`, as with `Button`).
 *
 * Declared rather than left to React 19's implicit pass-through: on React 19 `ref` is an ordinary
 * prop, so `{...rest}` would land one on the element anyway, but React 18 strips it and the type
 * denied it on both. `forwardRef` works on both majors — see #488.
 */
export declare const IconButton: React.ForwardRefExoticComponent<
  IconButtonProps & React.RefAttributes<HTMLButtonElement>
>;
