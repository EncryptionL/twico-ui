import React from "react";
import { useScopedStyles } from "../_styles.js";
import { warnOnce } from "../_warn.js";

// #574: the intrinsic tags that are focusable on their own. Used only to WARN about `as` + `onRemove`
// (see below); a component passed as `as={Link}` renders who-knows-what and cannot be inspected here.
const FOCUSABLE_AS = new Set(["a", "button", "summary", "input", "select", "textarea"]);

const TAG_CSS = `
.twc-tag {
  display: inline-flex; align-items: center; gap: 6px;
  padding-block: 4px; padding-inline: 11px 6px; height: 28px;
  font-size: var(--text-xs); font-weight: var(--font-medium);
  border: var(--border-thin) solid transparent;
  border-radius: var(--radius-full); white-space: nowrap;
  transition: background-color var(--duration-fast) var(--ease-standard);
}
.twc-tag[data-no-remove="true"] { padding-inline-end: 11px; }

/* tone → accent set (default neutral; mirrors Badge's tone vocabulary). neutral's
   subtle-fg is full --color-text and its border is --color-border so the default
   soft+neutral tag reproduces the original bordered chip exactly. */
.twc-tag { --_accent: var(--color-text); --_accent-fg: var(--color-surface); --_accent-subtle: var(--color-surface-sunken); --_accent-subtle-fg: var(--color-text); --_accent-border: var(--color-border); }
.twc-tag[data-tone="primary"] { --_accent: var(--color-primary); --_accent-fg: var(--color-primary-fg); --_accent-subtle: var(--color-primary-subtle); --_accent-subtle-fg: var(--color-primary-subtle-fg); --_accent-border: var(--color-primary-border); }
.twc-tag[data-tone="success"] { --_accent: var(--color-success); --_accent-fg: var(--color-success-fg); --_accent-subtle: var(--color-success-subtle); --_accent-subtle-fg: var(--color-success-subtle-fg); --_accent-border: var(--color-success); }
.twc-tag[data-tone="warning"] { --_accent: var(--color-warning); --_accent-fg: var(--color-warning-fg); --_accent-subtle: var(--color-warning-subtle); --_accent-subtle-fg: var(--color-warning-subtle-fg); --_accent-border: var(--color-warning); }
.twc-tag[data-tone="danger"]  { --_accent: var(--color-danger); --_accent-fg: var(--color-danger-fg); --_accent-subtle: var(--color-danger-subtle); --_accent-subtle-fg: var(--color-danger-subtle-fg); --_accent-border: var(--color-danger); }
.twc-tag[data-tone="info"]    { --_accent: var(--color-info); --_accent-fg: var(--color-info-fg); --_accent-subtle: var(--color-info-subtle); --_accent-subtle-fg: var(--color-info-subtle-fg); --_accent-border: var(--color-info); }

.twc-tag[data-variant="soft"]    { background: var(--_accent-subtle); color: var(--_accent-subtle-fg); border-color: var(--_accent-border); }
.twc-tag[data-variant="solid"]   { background: var(--_accent); color: var(--_accent-fg); border-color: transparent; }
.twc-tag[data-variant="outline"] { background: transparent; color: var(--_accent-subtle-fg); border-color: var(--_accent-border); }
.twc-tag__remove {
  display: inline-grid; place-items: center;
  width: 18px; height: 18px; border: none; padding: 0; margin: 0;
  border-radius: var(--radius-full); background: transparent;
  color: var(--color-text-subtle); cursor: pointer;
  transition: background-color var(--duration-fast) var(--ease-standard), color var(--duration-fast) var(--ease-standard), transform var(--duration-fast) var(--ease-spring);
}
/* Intentionally danger-tinted regardless of tone: this signals the destructive REMOVE
   action, not the tag's color (matches the per-item destructive-affordance convention). */
.twc-tag__remove:hover { background: var(--color-danger-subtle); color: var(--color-danger-subtle-fg); }
.twc-tag__remove:active { transform: scale(0.85); }
.twc-tag__remove svg { width: 13px; height: 13px; }

/* #574: as with Badge, Tag can now BE the link, so the resets and the ring belong to it. */
.twc-tag { text-decoration: none; }
a.twc-tag, button.twc-tag, .twc-tag[role="button"], .twc-tag[role="link"] { cursor: pointer; }
/* Family only - see the note in Badge.jsx: 'font: inherit' outranks .twc-tag and wiped its own
   font-size and weight. */
/* line-height too, because .twc-tag - unlike .twc-badge - never sets one, so the default <span>
   inherits the page's while a <button> would take the UA 'normal'. Same computed box either way
   (the chip is a fixed 28px with centred content), but as= must not change the box model at all. */
button.twc-tag { font-family: inherit; line-height: inherit; appearance: none; -webkit-appearance: none; text-align: inherit; }
.twc-tag:focus-visible { outline: none; box-shadow: var(--ring); }
.twc-tag__remove:focus-visible { outline: none; box-shadow: var(--ring); }
`;

// Strip the scheme classes that turn a consumer URL into script (and the control characters browsers
// strip before parsing one) before it reaches a DOM href. Consumer hrefs are a trust boundary, and
// `as` made this component able to BE the anchor - every other polymorphic primitive carries the same
// local copy. React blocks `javascript:` itself; `data:` and `vbscript:` it does not.
function safeHref(url) {
  if (url == null) return undefined;
  const s = String(url).replace(/[\x00-\x20]+/g, "").toLowerCase();
  return s.startsWith("javascript:") || s.startsWith("data:") || s.startsWith("vbscript:") ? undefined : url;
}

export const Tag = /*#__PURE__*/ React.forwardRef(function Tag({
  as: El = "span",
  children,
  onRemove,
  leftIcon,
  tone = "neutral",
  variant = "soft",
  removeLabel,
  className = "",
  ...rest
}, ref) {
  const __twcStyles = useScopedStyles("twc-tag-styles", TAG_CSS);
  // Tie the remove button's name to the tag content (matches MultiSelect/FileUpload/Datatable).
  const _removeLabel = removeLabel ?? (typeof children === "string" ? `Remove ${children}` : "Remove");
  // #574: Tag already renders a nested <button> for onRemove, so a focusable `as` nests interactive
  // content - invalid HTML, and a tab stop inside a tab stop. We WARN rather than refuse: refusing
  // would turn a working-looking call site into a runtime hole, and the pairing still renders. The
  // link case is the common one and composes; `as="button"` with onRemove is the one to avoid.
  if (onRemove && typeof El === "string" && FOCUSABLE_AS.has(El)) {
    warnOnce(`tag-as-${El}-onRemove`, `twico-ui: <Tag as="${El}"> with onRemove nests a <button> inside a focusable element, which is invalid HTML and creates a tab stop inside a tab stop. Use a non-focusable \`as\` with onRemove, or drop onRemove and let the host own removal.`);
  }

  if (El === "a" && rest.href != null) rest.href = safeHref(rest.href);
  const elType = El === "button" ? "button" : undefined; // see Badge.jsx - do not submit the form

  return (
    <El ref={ref} className={`twc-tag ${className}`} data-tone={tone} data-variant={variant} data-no-remove={!onRemove || undefined}
      type={elType} {...rest}>
      {__twcStyles}
      {leftIcon}
      {children}
      {onRemove ? (
        <button className="twc-tag__remove" onClick={(e) => { e.stopPropagation(); onRemove(e); }} aria-label={_removeLabel} type="button">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      ) : null}
    </El>
  );
});
