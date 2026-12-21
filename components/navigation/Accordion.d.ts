import * as React from "react";

/**
 * Vertically stacked, expandable disclosure panels with smooth height animation.
 *
 * @startingPoint section="Navigation" subtitle="Expandable disclosure panels" viewport="700x300"
 */
export interface AccordionProps extends React.HTMLAttributes<HTMLDivElement> {
  items: AccordionItem[];
  /** Allow multiple panels open at once. @default false */
  multiple?: boolean;
  /** Values open on first render. */
  defaultOpen?: string[];
  /** Controlled open panel values; pair with `onOpenChange`. */
  open?: string[];
  /** Called with the next open values whenever a panel is toggled. */
  onOpenChange?: (values: string[]) => void;
  /** Heading level wrapping each trigger button (document-outline semantics). @default 3 */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Padding scale for the trigger and the panel, on the library's usual steps (#614): `sm` 8/12px,
   *  `md` 16px, `lg` 20/24px (block/inline). Font size does NOT scale with it — the trigger is inside
   *  a heading element, so shrinking the type would leave the heading smaller than the body it heads.
   *  `sm` puts the trigger at about 34px, which meets WCAG 2.5.8 Target Size (Minimum, AA) but not the
   *  44px of 2.5.5 (AAA); `md` and `lg` meet both. @default "md" */
  size?: "sm" | "md" | "lg";
  /** Chrome (#614). `outline` is today's look — a hairline border, rounded corners and a surface
   *  background. `ghost` drops all three (and the corner clipping with them), for a disclosure nested
   *  inside an already-outlined container such as a `Card`, where the default reads as a box in a box.
   *  The per-item divider and the trigger's hover tint are kept in both. One caveat: inside
   *  `<Card variant="soft">` the hover tint and the card's own background resolve to the same token, so
   *  `ghost` has no visible hover state there. @default "outline" */
  variant?: "outline" | "ghost";
  /** Keep the trigger's and panel's **inline** padding (#625). Set `false` and the inline inset drops
   *  to 0 while the **block** padding — the hit area — is untouched, so the label, the chevron and the
   *  panel body all align with the inline edges of whatever contains the accordion. That is what a
   *  `ghost` disclosure nested in an already-padded container wants: inside a `<Card padding="sm">` the
   *  default indents the disclosure 12px past the title above it and the footer below it, and the usual
   *  workaround (a negative `marginInline`) makes the host restate the card's own padding token.
   *  Note that the trigger's hover tint then spans the container's **content** width, not its bleed
   *  edge. That is the trade, and the negative `marginInline` is **not** a companion to it — the two are
   *  alternatives (#634). The margin lined the label up *because* the inline padding was still there to
   *  push the text back in; `inset={false}` sets `--_acc-pad-x` to 0, and that variable is the only
   *  inline-padding source either consumer has, so applying both moves the **label** out as well as the
   *  box and it lands past the container's content edge — further out than the indent #625 was filed
   *  about, just in the other direction. Pick one: `inset={false}` for a flush label with a
   *  content-width tint, or the default padding plus a negative `marginInline` for a flush label with a
   *  full-bleed tint. Not the default for `ghost`, which shipped in 1.62.0: flipping it would move
   *  existing layouts. @default true */
  inset?: boolean;
  /** #446: render each panel's `content` only once the item has first been opened, then keep it
   *  mounted so BOTH the open and close animations still have something to animate (the panel
   *  interpolates `grid-template-rows: 0fr -> 1fr` from its real content, so an emptied panel would
   *  collapse instantly). Cuts the DOM/hook cost of a page full of collapsed panels. Seeded from
   *  `open`/`defaultOpen`, so a restored "these were open last time" set is never open-but-blank.
   *  @default false */
  mountOnOpen?: boolean;
  /** #446: additionally unmount a panel's `content` again when it closes, trading the memory back
   *  for a slightly cheaper page. Implies `mountOnOpen`. The unmount waits out the collapse
   *  transition (in lockstep with `--duration-base`), so the close animation still plays. The wait is
   *  a fixed 240 ms matching the DEFAULT `--duration-base` (220 ms); if you override that token to
   *  something materially longer, the content is dropped before the panel finishes collapsing.
   *  @default false */
  unmountOnClose?: boolean;
}

export interface AccordionItem {
  value: string;
  label: React.ReactNode;
  content: React.ReactNode;
  icon?: React.ReactNode;
  /** Disable this section — its trigger can't be opened, activated, or focused. @default false */
  disabled?: boolean;
  /** Override the accordion's `headingLevel` for this item. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
}

export function Accordion(props: AccordionProps): React.JSX.Element;
