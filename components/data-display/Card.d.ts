import * as React from "react";
import type { Sx } from "../_types";

/**
 * Surface container for grouped content. Supports header (title/subtitle),
 * body, footer, three variants, and an interactive hover-lift.
 *
 * @startingPoint section="Data display" subtitle="Content card with header & footer" viewport="700x260"
 */
export interface CardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Bold title in the card header. */
  title?: React.ReactNode;
  /** Muted subtitle under the title. */
  subtitle?: React.ReactNode;
  /** Header actions rendered top-right, opposite the title/subtitle (e.g. a button or menu). */
  actions?: React.ReactNode;
  /** Footer content (e.g. action buttons). */
  footer?: React.ReactNode;
  /** Visual style. @default "elevated" */
  variant?: "elevated" | "outline" | "soft";
  /** Inner padding, on the library's usual step scale: `sm` 12px, `md` 20px, `lg` 24px (#612).
   *  @default "md" */
  padding?: "none" | "sm" | "md" | "lg";
  /** Adds a hover-lift + pointer cursor. */
  interactive?: boolean;
  /** Stretch to fill the parent cell — equal-height cards in a grid/flex row. Applied as
   *  `min-height: 100%`, not `height: 100%`: an explicit height cancels a flex parent's
   *  `align-items: stretch`, which made a `fullHeight` card in a plain flex row collapse to its own
   *  content instead of filling the row. A card whose content is taller than a definite-height parent
   *  now grows past it rather than being clipped by the root's `overflow: hidden`. */
  fullHeight?: boolean;
  /** Style escape hatch: flat CSS goes inline; nested selectors/at-rules (`"&:hover"`, `"@media …"`) compile to a scoped stylesheet. */
  sx?: Sx;
  children?: React.ReactNode;
}

export function Card(props: CardProps): React.JSX.Element;
