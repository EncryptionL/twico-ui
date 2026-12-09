import * as React from "react";
import type { Tone, PolymorphicComponent, PolymorphicPropsWithRef } from "../_types";

/**
 * Badge's own (non-polymorphic) props. The rendered element's intrinsic attributes — and `ref` —
 * are added by the polymorphic wrapper based on `as` (e.g. `as="a"` contributes `href`/`target`/`rel`
 * and a `Ref<HTMLAnchorElement>`).
 */
export interface BadgeOwnProps {
  /** Semantic color. @default "primary" */
  tone?: Tone;
  /** Fill style. @default "soft" */
  variant?: "soft" | "solid" | "outline";
  /** Size scale. @default "md" */
  size?: "sm" | "md" | "lg";
  /** Show a leading status dot. */
  dot?: boolean;
  children?: React.ReactNode;
}

/**
 * Badge props for a given element `C` (defaults to `"span"`) — Badge's own props plus `C`'s intrinsic
 * attributes and a matching `ref`. Name it directly when wrapping Badge in your own typed component.
 *
 * `BadgeProps` with no type argument still resolves to the `"span"` form, so existing annotations keep
 * compiling.
 */
export type BadgeProps<C extends React.ElementType = "span"> = PolymorphicPropsWithRef<C, BadgeOwnProps>;

/**
 * Small status label / count. Six tones × three variants. Polymorphic via `as` (#574).
 *
 * A badge is very often the clickable thing in a cell — a version chip, a record id, a status that
 * links to the thing it describes — so `<Badge as={Link} href=…>` and `<Badge as="button" onClick=…>`
 * are first-class. Before `as`, each such site needed a wrapper element: an extra DOM node per badge,
 * two non-obvious resets (`display: inline-flex` and `text-decoration: none`, or the anchor's own
 * layout and underline leak through), and — the one that is hard to get right by hand — no focus ring
 * of its own, because the focusable element was the wrapper. Badge now owns its `:focus-visible`.
 *
 * Two runtime guarantees come with `as`, matching the rest of the library:
 * - a consumer `href` is run through the same `safeHref` scheme guard every other primitive uses, so
 *   `data:text/html,…` and `vbscript:` never reach the DOM (React blocks `javascript:` itself);
 * - `as="button"` is given `type="button"`, because a bare `<button>` defaults to `type="submit"` and
 *   a badge-as-button inside a form submitted it. Pass `type` yourself to override.
 */
export declare const Badge: PolymorphicComponent<BadgeOwnProps, "span">;
