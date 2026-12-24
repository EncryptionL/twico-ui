import React from "react";
import { useScopedStyles } from "../_styles.js";
import { useSx } from "../_sx.js";

const CARD_CSS = `
.twc-card {
  display: flex; flex-direction: column;
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  color: var(--color-text);
  overflow: hidden;
  transition: box-shadow var(--duration-base) var(--ease-standard),
              transform var(--duration-base) var(--ease-spring),
              border-color var(--duration-base) var(--ease-standard);
}
.twc-card[data-variant="elevated"] { box-shadow: var(--shadow-md); border: var(--border-thin) solid transparent; }
.twc-card[data-variant="outline"] { border: var(--border-thin) solid var(--color-border); }
.twc-card[data-variant="soft"] { background: var(--color-surface-sunken); border: var(--border-thin) solid transparent; }
.twc-card[data-interactive="true"] { cursor: pointer; }
.twc-card[data-interactive="true"]:hover { transform: translateY(-3px); box-shadow: var(--shadow-lg); border-color: var(--color-primary-border); }
/* Fill the parent cell - equal-height cards in a grid/flex row.
   min-height, NOT height: an explicit height CANCELS a flex parent's align-items: stretch and then
   resolves against an indefinite height, so a fullHeight card in a plain flex row collapsed to its own
   content and left the rest of the row empty - worse than not passing the prop at all, since flex
   stretch alone would have filled it. Measured in Chromium: beside a 300px sibling in a display:flex
   row the card rendered 98px under height:100% and 300px under min-height:100%, while the grid cases
   the rule was written for (auto rows, fixed rows) and a definite-height block parent are
   byte-identical under both. min-height also stops content TALLER than a definite parent being eaten
   by the root's overflow: hidden - a 90px parent used to swallow 108px of card. FileUpload's
   data-full carries the same rule for the same reason. */
.twc-card[data-full="true"] { min-height: 100%; }
/* #612: the sm step. Card was the odd one out - every other sized component in the library runs
   sm | md | lg, and a card is the thing you render a grid of, so it is where density bites hardest:
   at four columns, md's 20px a side spends ~64px of surface per row on inner margin. The only way
   down was padding="none" plus an sx that re-states a token by hand, which also made the JSX lie.
   var(--space-3) is the step directly below md on the spacing scale. md stays the default. */
.twc-card[data-pad="sm"] { padding: var(--space-3); }
.twc-card[data-pad="md"] { padding: var(--space-5); }
.twc-card[data-pad="lg"] { padding: var(--space-6); }
.twc-card[data-pad="none"] { padding: 0; }
.twc-card__header { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-3); margin-bottom: var(--space-3); }
.twc-card__heading { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.twc-card__actions { flex: none; display: flex; align-items: center; gap: var(--space-2); }
.twc-card__title { font-size: var(--text-lg); font-weight: var(--font-bold); letter-spacing: -0.01em; }
.twc-card__subtitle { font-size: var(--text-sm); color: var(--color-text-muted); }
.twc-card__body { font-size: var(--text-sm); color: var(--color-text-muted); line-height: var(--leading-normal); }
.twc-card__footer { margin-top: var(--space-4); display: flex; gap: var(--space-2); align-items: center; }
`;

export function Card({
  children,
  title,
  subtitle,
  actions,
  footer,
  variant = "elevated",
  padding = "md",
  interactive = false,
  fullHeight = false,
  sx,
  className = "",
  style,
  ...rest
}) {
  const __twcStyles = useScopedStyles("twc-card-styles", CARD_CSS);
  const { flatStyle, styleNode, sxAttr } = useSx(sx);

  return (
    <div
      className={`twc-card ${className}`}
      data-twc-sx={sxAttr}
      style={(style || flatStyle) ? { ...style, ...flatStyle } : undefined}
      {...rest}
      data-variant={variant}
      data-pad={padding}
      data-interactive={interactive || undefined}
      data-full={fullHeight || undefined}
    >
      {__twcStyles}
      {styleNode}
      {(title || subtitle || actions) ? (
        <div className="twc-card__header">
          <div className="twc-card__heading">
            {title ? <div className="twc-card__title">{title}</div> : null}
            {subtitle ? <div className="twc-card__subtitle">{subtitle}</div> : null}
          </div>
          {actions ? <div className="twc-card__actions">{actions}</div> : null}
        </div>
      ) : null}
      {children ? <div className="twc-card__body">{children}</div> : null}
      {footer ? <div className="twc-card__footer">{footer}</div> : null}
    </div>
  );
}
