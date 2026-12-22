import * as React from "react";
import type { PolymorphicComponent, PolymorphicPropsWithRef, Sx } from "../_types";

/** Responsive column counts per breakpoint (base + sm/md/lg/xl at 640/768/1024/1280px). */
export type ResponsiveColumns = { base?: number; sm?: number; md?: number; lg?: number; xl?: number };

/**
 * Grid's own props. Intrinsic attributes of the rendered element (and `ref`) are
 * added by the polymorphic wrapper based on `as`.
 */
export interface GridOwnProps {
  /** Fixed column count, or a responsive object `{ base, sm, md, lg, xl }` (ignored when `minChildWidth` is set). */
  columns?: number | ResponsiveColumns;
  /**
   * Responsive auto-fill: minimum child width (number = px, or any CSS length).
   * `null` is accepted and means "no minimum", which is how a caller hands precedence back to
   * `columns` — relevant on `CardGrid`, which always supplies a default here.
   */
  minChildWidth?: number | string | null;
  /**
   * Upper bound for each track, alongside `minChildWidth` (number = px, or any CSS length).
   * Switching it on also switches the template to `auto-fit`, so tracks no one filled collapse and
   * `justifyContent` can place the leftover space — with the default `1fr` max the tracks absorb all
   * of it and `justifyContent` has nothing to distribute. No effect without `minChildWidth`, and a
   * value below it is floored by it; both cases warn in development.
   */
  maxChildWidth?: number | string;
  /** Gap (both axes) as a spacing-scale step (number) or any CSS length. @default 4 */
  gap?: number | string;
  /** Row gap — falls back to `gap`. */
  rowGap?: number | string;
  /** Column gap — falls back to `gap`. */
  columnGap?: number | string;
  /** Aligns each cell's content on the block (row) axis → `align-items`. */
  align?: React.CSSProperties["alignItems"];
  /**
   * Aligns each cell's content on the inline (column) axis → `justify-items`. Prefer the
   * explicit `justifyItems`; this stays as its backward-compatible alias.
   *
   * ⚠️ On **Grid** `justify` = `justify-items` (per-cell), but on **Stack** `justify` =
   * `justify-content` (distribution). For content distribution on a Grid, use `justifyContent`.
   */
  justify?: React.CSSProperties["justifyItems"];
  /** Aligns each cell's content on the inline axis → `justify-items` (the explicit name for `justify`; wins over it). */
  justifyItems?: React.CSSProperties["justifyItems"];
  /** Distribute the grid's rows within extra block space. */
  alignContent?: React.CSSProperties["alignContent"];
  /** Distribute the grid's columns within extra inline space. */
  justifyContent?: React.CSSProperties["justifyContent"];
  /** Style escape hatch: flat CSS goes inline (wins over base); nested selectors/at-rules (`"&:hover"`, `"@media …"`) compile to a scoped stylesheet. */
  sx?: Sx;
}

/** Grid props for a given element `C` (defaults to `"div"`). */
export type GridProps<C extends React.ElementType = "div"> = PolymorphicPropsWithRef<C, GridOwnProps>;

/** CSS grid primitive — fixed columns or a responsive auto-fill grid. Polymorphic via `as`. */
export declare const Grid: PolymorphicComponent<GridOwnProps, "div">;
