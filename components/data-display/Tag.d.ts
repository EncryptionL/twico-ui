import * as React from "react";
import type { Tone, PolymorphicComponent, PolymorphicPropsWithRef } from "../_types";

/**
 * Tag's own (non-polymorphic) props. The rendered element's intrinsic attributes — and `ref` — are
 * added by the polymorphic wrapper based on `as`.
 */
export interface TagOwnProps {
  /**
   * Show a remove (×) button and handle its click.
   *
   * Note the one pairing to avoid (#574): Tag renders the remove control as a nested `<button>`, so a
   * **focusable** `as` — `as="button"` above all — nests interactive content, which is invalid HTML
   * and puts a tab stop inside a tab stop. A dev-only warning fires for the intrinsic cases; it is not
   * refused, because the pairing still renders and refusing would turn a working-looking call site
   * into a runtime hole. `as={Link}` is the common case and composes with the remove button.
   */
  onRemove?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  /** Accessible label for the remove (×) button. Defaults to `Remove {children}` when children is a string, else "Remove". */
  removeLabel?: string;
  /** Optional leading icon. */
  leftIcon?: React.ReactNode;
  /** Fill style. @default "soft" */
  variant?: "soft" | "solid" | "outline";
  /** Color intent. @default "neutral" */
  tone?: Tone;
  children?: React.ReactNode;
}

/**
 * Tag props for a given element `C` (defaults to `"span"`). `TagProps` with no type argument still
 * resolves to the `"span"` form, so existing annotations keep compiling.
 */
export type TagProps<C extends React.ElementType = "span"> = PolymorphicPropsWithRef<C, TagOwnProps>;

/**
 * Removable chip for filters, selected items, and keywords. Polymorphic via `as` (#574) — the same
 * reasoning as Badge: a linked chip should own its own focus ring rather than need a styled wrapper.
 * It carries the same two runtime guarantees — `safeHref` on a consumer `href`, and `type="button"`
 * when `as="button"`.
 */
export declare const Tag: PolymorphicComponent<TagOwnProps, "span">;
