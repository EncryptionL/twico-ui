import React from "react";
import { useScopedStyles } from "../_styles.js";

const BADGE_CSS = `
.twc-badge {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 2px 9px; height: 22px;
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  line-height: 1; letter-spacing: 0.01em; border-radius: var(--radius-full);
  border: var(--border-thin) solid transparent; white-space: nowrap;
}
.twc-badge[data-size="sm"] { height: 18px; gap: 4px; font-size: var(--text-xs); padding: 1px 7px; }
.twc-badge[data-size="lg"] { height: 26px; font-size: var(--text-sm); padding: 3px 12px; }
.twc-badge__dot { width: 6px; height: 6px; border-radius: var(--radius-full); background: currentColor; }

/* soft (default) */
.twc-badge[data-variant="soft"][data-tone="primary"] { background: var(--color-primary-subtle); color: var(--color-primary-subtle-fg); }
.twc-badge[data-variant="soft"][data-tone="success"] { background: var(--color-success-subtle); color: var(--color-success-subtle-fg); }
.twc-badge[data-variant="soft"][data-tone="warning"] { background: var(--color-warning-subtle); color: var(--color-warning-subtle-fg); }
.twc-badge[data-variant="soft"][data-tone="danger"]  { background: var(--color-danger-subtle); color: var(--color-danger-subtle-fg); }
.twc-badge[data-variant="soft"][data-tone="info"]    { background: var(--color-info-subtle); color: var(--color-info-subtle-fg); }
.twc-badge[data-variant="soft"][data-tone="neutral"] { background: var(--color-surface-sunken); color: var(--color-text-muted); }

/* solid */
.twc-badge[data-variant="solid"][data-tone="primary"] { background: var(--color-primary); color: var(--color-primary-fg); }
.twc-badge[data-variant="solid"][data-tone="success"] { background: var(--color-success); color: var(--color-success-fg); }
.twc-badge[data-variant="solid"][data-tone="warning"] { background: var(--color-warning); color: var(--color-warning-fg); }
.twc-badge[data-variant="solid"][data-tone="danger"]  { background: var(--color-danger); color: var(--color-danger-fg); }
.twc-badge[data-variant="solid"][data-tone="info"]    { background: var(--color-info); color: var(--color-info-fg); }
.twc-badge[data-variant="solid"][data-tone="neutral"] { background: var(--color-text); color: var(--color-surface); }

/* outline */
.twc-badge[data-variant="outline"] { background: transparent; }
.twc-badge[data-variant="outline"][data-tone="primary"] { color: var(--color-primary-subtle-fg); border-color: var(--color-primary-border); }
.twc-badge[data-variant="outline"][data-tone="success"] { color: var(--color-success-subtle-fg); border-color: var(--color-success); }
.twc-badge[data-variant="outline"][data-tone="warning"] { color: var(--color-warning-subtle-fg); border-color: var(--color-warning); }
.twc-badge[data-variant="outline"][data-tone="danger"]  { color: var(--color-danger-subtle-fg); border-color: var(--color-danger); }
.twc-badge[data-variant="outline"][data-tone="info"]    { color: var(--color-info-subtle-fg); border-color: var(--color-info); }
.twc-badge[data-variant="outline"][data-tone="neutral"] { color: var(--color-text-muted); border-color: var(--color-border-strong); }

/* #574: Badge is polymorphic, so it can BE the link or the button instead of sitting inside one.
   That makes these the component's job rather than every call site's. A wrapper had to hand-write
   'display: inline-flex' and 'text-decoration: none' - both required, neither obvious until you see
   it wrong - and could not give the badge a focus ring at all, because the focusable element was the
   wrapper, not the badge. Owning :focus-visible here is the whole point of the change. */
.twc-badge { text-decoration: none; }
a.twc-badge, button.twc-badge, .twc-badge[role="button"], .twc-badge[role="link"] { cursor: pointer; }
/* Only the FAMILY is inherited. 'font: inherit' here outranks .twc-badge (0,1,1 beats 0,1,0) and so
   reset the badge's own font-size, weight and line-height to the page's - a button badge came out at
   body size in body weight, spilling out of a 22px pill. .twc-badge already sets size/weight/
   line-height, which beat the UA button styles on their own; the family is the only thing it does not
   set, and a <button> otherwise falls back to the browser's UI font. */
button.twc-badge { font-family: inherit; appearance: none; -webkit-appearance: none; text-align: inherit; }
.twc-badge:focus-visible { outline: none; box-shadow: var(--ring); }
`;

// #574: polymorphic via `as`, like the layout and typography primitives. A badge is very often the
// clickable thing in a cell - a version chip, a record id, a status that links to what it describes -
// and `<span>`-only meant every such site grew a wrapper: an extra DOM node per badge in cells that
// already hold several, two non-obvious CSS resets, and no way for the badge to own its focus ring.
// Strip the scheme classes that turn a consumer URL into script (and the control characters browsers
// strip before parsing one) before it reaches a DOM href. Consumer hrefs are a trust boundary, and
// `as` made this component able to BE the anchor - every other polymorphic primitive carries the same
// local copy. React blocks `javascript:` itself; `data:` and `vbscript:` it does not.
function safeHref(url) {
  if (url == null) return undefined;
  const s = String(url).replace(/[\x00-\x20]+/g, "").toLowerCase();
  return s.startsWith("javascript:") || s.startsWith("data:") || s.startsWith("vbscript:") ? undefined : url;
}

export const Badge = /*#__PURE__*/ React.forwardRef(function Badge({
  as: El = "span",
  children,
  tone = "primary",
  variant = "soft",
  size = "md",
  dot = false,
  className = "",
  ...rest
}, ref) {
  const __twcStyles = useScopedStyles("twc-badge-styles", BADGE_CSS);
  if (El === "a" && rest.href != null) rest.href = safeHref(rest.href);
  // A <button> defaults to type="submit", so a badge-as-button inside a form submitted it on click.
  // Button and IconButton both default this for the same reason. It goes BEFORE {...rest} so a
  // consumer who actually wants a submit chip can still say so.
  const elType = El === "button" ? "button" : undefined;

  return (
    <El ref={ref} className={`twc-badge ${className}`} data-tone={tone} data-variant={variant} data-size={size}
      type={elType} {...rest}>
      {__twcStyles}
      {dot ? <span className="twc-badge__dot" /> : null}
      {children}
    </El>
  );
});
