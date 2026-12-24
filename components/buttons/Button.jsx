import React from "react";
import { useScopedStyles } from "../_styles.js";

const CSS = `
.twc-btn {
  --_h: var(--control-h-md);
  --_px: var(--space-4);
  --_fs: var(--text-sm);
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  height: var(--_h);
  padding-inline: var(--_px);
  
  font-size: var(--_fs);
  font-weight: var(--font-semibold);
  line-height: 1;
  letter-spacing: -0.01em;
  border: var(--border-thin) solid transparent;
  border-radius: var(--radius-md);
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
  overflow: hidden;
  text-decoration: none;
  transition: background-color var(--duration-fast) var(--ease-standard),
              border-color var(--duration-fast) var(--ease-standard),
              color var(--duration-fast) var(--ease-standard),
              box-shadow var(--duration-fast) var(--ease-standard),
              transform var(--duration-fast) var(--ease-spring);
}
.twc-btn:focus-visible { outline: none; box-shadow: var(--ring); }
.twc-btn:active:not(:disabled) { transform: scale(var(--press-scale)); }
.twc-btn:disabled { opacity: 0.5; cursor: not-allowed; }
/* #398: focusableWhenDisabled renders aria-disabled instead of native disabled — same look, pointer blocked
   (so :hover:not(:disabled) never fires), but the button stays focusable for a keyboard-reachable tooltip. */
.twc-btn[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; pointer-events: none; }
/* Hide the label/icons under the centered spinner via visibility on the content
   span — variant rules set \`color\` later in this sheet, so a color-based hide
   would lose the specificity tie and leave the label showing through. */
.twc-btn[data-loading="true"] { cursor: progress; }
.twc-btn[data-loading="true"] .twc-btn__content { visibility: hidden; }
.twc-btn[data-block="true"] { width: 100%; }
.twc-btn__content { display: inline-flex; align-items: center; gap: var(--space-2); min-width: 0; }

/* xs: ~26px tall — composed from space tokens (no global control-h-xs token). */
.twc-btn[data-size="xs"] { --_h: calc(var(--space-6) + var(--space-0-5)); --_px: var(--space-2-5); --_fs: var(--text-xs); }
.twc-btn[data-size="sm"] { --_h: var(--control-h-sm); --_px: var(--space-3); --_fs: var(--text-xs); }
.twc-btn[data-size="lg"] { --_h: var(--control-h-lg); --_px: var(--space-6); --_fs: var(--text-base); }

/* tone supplies the accent color set; variant decides how it's applied. Default tone is primary;
   danger reuses its (active-less) hover for the pressed state. */
.twc-btn {
  --_accent: var(--color-primary); --_accent-hover: var(--color-primary-hover); --_accent-active: var(--color-primary-active);
  --_accent-fg: var(--color-primary-fg); --_accent-subtle: var(--color-primary-subtle); --_accent-subtle-fg: var(--color-primary-subtle-fg);
}
.twc-btn[data-tone="danger"] {
  --_accent: var(--color-danger); --_accent-hover: var(--color-danger-hover); --_accent-active: var(--color-danger-hover);
  --_accent-fg: var(--color-danger-fg); --_accent-subtle: var(--color-danger-subtle); --_accent-subtle-fg: var(--color-danger-subtle-fg);
}
/* #504: the full Tone scale, not just primary|danger. A standalone affirmative action - a row-level
   confirm sitting next to a danger sibling, reading as "yes / no" - could not be green, so the colour
   that carried the distinction came out the same blue as every neutral action on the page.
   success/warning/info now have real -hover/-active tokens (added in tokens/colors.css on the same
   step rule as primary and danger: light goes darker, dark goes lighter), so hover always moves AWAY
   from the ink and contrast only improves. neutral has no accent tokens anywhere and is mapped the way
   Badge already maps it - --color-text on --color-surface solid, --color-surface-sunken soft - with its
   hover mixed from currentColor, since there is no --color-text-hover to point at. */
.twc-btn[data-tone="success"] {
  --_accent: var(--color-success); --_accent-hover: var(--color-success-hover); --_accent-active: var(--color-success-active);
  --_accent-fg: var(--color-success-fg); --_accent-subtle: var(--color-success-subtle); --_accent-subtle-fg: var(--color-success-subtle-fg);
}
.twc-btn[data-tone="warning"] {
  --_accent: var(--color-warning); --_accent-hover: var(--color-warning-hover); --_accent-active: var(--color-warning-active);
  --_accent-fg: var(--color-warning-fg); --_accent-subtle: var(--color-warning-subtle); --_accent-subtle-fg: var(--color-warning-subtle-fg);
}
.twc-btn[data-tone="info"] {
  --_accent: var(--color-info); --_accent-hover: var(--color-info-hover); --_accent-active: var(--color-info-active);
  --_accent-fg: var(--color-info-fg); --_accent-subtle: var(--color-info-subtle); --_accent-subtle-fg: var(--color-info-subtle-fg);
}
.twc-btn[data-tone="neutral"] {
  --_accent: var(--color-text); --_accent-hover: color-mix(in srgb, var(--color-text) 88%, var(--color-surface));
  --_accent-active: color-mix(in srgb, var(--color-text) 78%, var(--color-surface));
  --_accent-fg: var(--color-surface); --_accent-subtle: var(--color-surface-sunken); --_accent-subtle-fg: var(--color-text-muted);
}
/* solid */
.twc-btn[data-variant="solid"] { background: var(--_accent); color: var(--_accent-fg); }
.twc-btn[data-variant="solid"]:hover:not(:disabled) { background: var(--_accent-hover); box-shadow: var(--shadow-brand); }
.twc-btn[data-variant="solid"]:active:not(:disabled) { background: var(--_accent-active); }
/* soft */
.twc-btn[data-variant="soft"] { background: var(--_accent-subtle); color: var(--_accent-subtle-fg); }
.twc-btn[data-variant="soft"]:hover:not(:disabled) { background: var(--_accent-subtle); filter: brightness(0.97); }
.dark .twc-btn[data-variant="soft"]:hover:not(:disabled) { filter: brightness(1.25); }
/* outline — neutral at rest, accent on hover */
.twc-btn[data-variant="outline"] { background: transparent; color: var(--color-text); border-color: var(--color-border-strong); }
.twc-btn[data-variant="outline"]:hover:not(:disabled) { background: var(--color-surface-sunken); border-color: var(--_accent-subtle-fg); color: var(--_accent-subtle-fg); }
/* ghost — neutral at rest, accent on hover */
.twc-btn[data-variant="ghost"] { background: transparent; color: var(--color-text-muted); }
.twc-btn[data-variant="ghost"]:hover:not(:disabled) { background: var(--color-surface-sunken); color: var(--_accent-subtle-fg); }
/* #405: toggle "on" state (aria-pressed) — a soft tone fill + tone border, variant-agnostic (works over any variant). */
.twc-btn[aria-pressed="true"] { background: var(--_accent-subtle); color: var(--_accent-subtle-fg); border-color: var(--_accent); }
/* #411: pressed "on" fill can carry any status Tone (not just the ActionTone), so a toggle option shows its own
   meaning colour — success/warning/info/neutral; only the pressed fill props are remapped. */
/* #522: the missing member of the Tone scale. Without this, pressedTone="primary" selected
   NOTHING, so a pressed <Button tone="danger" pressedTone="primary"> kept resolving its accent
   trio from .twc-btn[data-tone="danger"] (0,2,0) and painted red - and ToggleGroup, which
   passes an item's tone straight through as pressedTone (ToggleGroup.jsx:96), lost the
   per-item meaning colour from #411 for exactly this one tone. 1 class + 2 attributes =
   (0,3,0), which outranks the (0,2,0) data-tone blocks just as the four rules below it do. */
.twc-btn[aria-pressed="true"][data-pressed-tone="primary"] { --_accent: var(--color-primary); --_accent-subtle: var(--color-primary-subtle); --_accent-subtle-fg: var(--color-primary-subtle-fg); }
.twc-btn[aria-pressed="true"][data-pressed-tone="success"] { --_accent: var(--color-success); --_accent-subtle: var(--color-success-subtle); --_accent-subtle-fg: var(--color-success-subtle-fg); }
.twc-btn[aria-pressed="true"][data-pressed-tone="warning"] { --_accent: var(--color-warning); --_accent-subtle: var(--color-warning-subtle); --_accent-subtle-fg: var(--color-warning-subtle-fg); }
.twc-btn[aria-pressed="true"][data-pressed-tone="info"] { --_accent: var(--color-info); --_accent-subtle: var(--color-info-subtle); --_accent-subtle-fg: var(--color-info-subtle-fg); }
.twc-btn[aria-pressed="true"][data-pressed-tone="danger"] { --_accent: var(--color-danger); --_accent-subtle: var(--color-danger-subtle); --_accent-subtle-fg: var(--color-danger-subtle-fg); }
/* #430: color-surface-sunken steps TOWARD the page background in dark mode (0b1222 under 0f172a), so a neutral
   pressed fill was invisible on a surface panel. Fill with color-border instead — it steps AWAY from the
   background in both themes (lighter in dark, darker in light) — and strengthen the edge with color-text-subtle
   so the outline carries the "on" state too (neutral has no meaning-colour to recolour the label). */
.twc-btn[aria-pressed="true"][data-pressed-tone="neutral"] { --_accent: var(--color-text-subtle); --_accent-subtle: var(--color-border); --_accent-subtle-fg: var(--color-text); }
/* #418: keep the pressed look under the pointer — the variant hover rules (0,4,0) otherwise beat the base
   pressed rule (0,2,0). This matching-specificity rule, source-ordered after them, restores the fill/fg/border
   (resetting the text colour too, so solid stays legible — incl. tone="danger"). */
.twc-btn[aria-pressed="true"]:hover:not(:disabled) { background: var(--_accent-subtle); color: var(--_accent-subtle-fg); border-color: var(--_accent); filter: brightness(0.97); }
.dark .twc-btn[aria-pressed="true"]:hover:not(:disabled) { filter: brightness(1.25); }

.twc-btn__spinner {
  position: absolute; inset: 0; margin: auto;
  width: 1.1em; height: 1.1em;
  border: 2px solid currentColor; border-right-color: transparent;
  border-radius: var(--radius-full);
  color: var(--_accent-fg);
  animation: twico-spin 0.6s linear infinite;
}
.twc-btn[data-variant="soft"] .twc-btn__spinner,
.twc-btn[data-variant="outline"] .twc-btn__spinner,
.twc-btn[data-variant="ghost"] .twc-btn__spinner { color: var(--_accent); }

.twc-ripple {
  position: absolute; border-radius: var(--radius-full);
  background: currentColor; opacity: 0.3;
  transform: scale(0); pointer-events: none;
  animation: twico-ripple var(--duration-slow) var(--ease-out) forwards;
}
/* WCAG 2.3.3: suppress the click ripple entirely under reduced motion (display:none, not
   animation:none, so no static scale(0) dot lingers for the 600ms cleanup window). */
@media (prefers-reduced-motion: reduce) { .twc-ripple { display: none; } }
`;

// Block javascript:/data:/vbscript: URLs (incl. whitespace/control-char obfuscation
// that browsers strip) from reaching a DOM href. Consumer hrefs are a trust boundary.
function safeHref(url) {
  if (url == null) return undefined;
  const s = String(url).replace(/[\x00-\x20]+/g, "").toLowerCase();
  return s.startsWith("javascript:") || s.startsWith("data:") || s.startsWith("vbscript:") ? undefined : url;
}

export const Button = /*#__PURE__*/ React.forwardRef(function Button({
  children,
  variant = "solid",
  tone = "primary",
  size = "md",
  leftIcon,
  rightIcon,
  loading = false,
  fullWidth = false,
  disabled = false,
  focusableWhenDisabled = false,
  pressed,
  pressedTone,
  as = "button",
  href,
  className = "",
  onClick,
  ...rest
}, ref) {
  const __twcStyles = useScopedStyles("twc-btn-styles", CSS);
  const [ripples, setRipples] = React.useState([]);
  const Tag = as;
  const inert = Tag === "a" && (disabled || loading);
  // #398: a disabled <button> can stay focusable (aria-disabled instead of native disabled) so a wrapping
  // Tooltip's "why it's disabled" reason is reachable from the keyboard. Click + keyboard activation stay off.
  const softDisabled = disabled && focusableWhenDisabled && !loading && Tag === "button";
  // #646: see the note at the attribute itself, below the spread.
  const ariaDisabled = (inert || softDisabled) ? true : (rest["aria-disabled"] ?? undefined);

  function handleClick(e) {
    if (disabled || loading) {
      if (inert || softDisabled) e.preventDefault();
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    // Keyboard activation (Enter/Space) has no pointer coords — clientX/Y are 0 and
    // e.detail is 0 — so center the ripple instead of pinning it to the corner.
    const keyboard = e.detail === 0 || (e.clientX === 0 && e.clientY === 0);
    const x = keyboard ? rect.width / 2 - size / 2 : e.clientX - rect.left - size / 2;
    const y = keyboard ? rect.height / 2 - size / 2 : e.clientY - rect.top - size / 2;
    const id = Date.now() + Math.random();
    setRipples((r) => [...r, { id, size, x, y }]);
    setTimeout(() => setRipples((r) => r.filter((x) => x.id !== id)), 600);
    onClick?.(e);
  }

  return (
    <Tag
      ref={ref}
      className={`twc-btn ${className}`}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      data-loading={loading || undefined}
      data-block={fullWidth || undefined}
      disabled={Tag === "button" ? (disabled || loading) && !softDisabled : undefined}
      type={Tag === "button" ? "button" : undefined}
      href={inert ? undefined : safeHref(href)}
      aria-pressed={pressed}
      /* #509: default to `tone`, which is what the prop has always been documented to do. It held for
         five of six: every other tone's pressed rule sets the same accent trio as its unpressed one,
         so the default was invisible. neutral is the exception and the reason this matters - #430
         deliberately gives it a DIFFERENT pressed fill (--color-border / --color-text-subtle, which
         step away from the page in dark mode) - so with the attribute absent a pressed neutral button
         fell through to its unpressed --color-text border: 17.85:1 against the surface, roughly three
         times its neighbours, reading as the loudest button in the row when it means "not yet".
         Only emitted for an actual toggle, so a plain button gains no attribute. */
      data-pressed-tone={pressedTone ?? (pressed !== undefined ? tone : undefined)}
      tabIndex={inert ? -1 : undefined}
      aria-busy={loading || undefined}
      onClick={handleClick}
      {...rest}
      /* #646: AFTER the spread, as a merge rather than a raw write. Before, a caller could switch this
         off on a button that refuses every activation - measured, `<Button disabled focusableWhenDisabled
         aria-disabled={false}>` announced itself ENABLED to assistive tech while carrying no native
         attribute either. twico's own POSITIVE state wins; a caller's value still passes through where
         twico has none to assert, which is the documented channel the [aria-disabled] CSS below serves
         and which CardGrid uses on a Checkbox for a refused card (#582).
           The APPEARANCE deliberately stays on this attribute here, unlike Select (#646), because on a
         button it carries `pointer-events: none` with it: a caller who asserts aria-disabled gets a
         control that is pointer-inert as well as dimmed, which is a widely-used idiom and not a lie the
         library invented. Keyboard activation still reaches a forged one - noted in
         docs/prop-conventions.md ("Two more things a carrier audit should check", point 3) rather than
         fixed, because fixing it means taking the idiom away. */
      aria-disabled={ariaDisabled}
    >
      {__twcStyles}
      <span className="twc-btn__content">
        {leftIcon ? <span className="twc-btn__icon" aria-hidden="true">{leftIcon}</span> : null}
        {children}
        {rightIcon ? <span className="twc-btn__icon" aria-hidden="true">{rightIcon}</span> : null}
      </span>
      {loading ? <span className="twc-btn__spinner" aria-hidden="true" /> : null}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="twc-ripple"
          style={{ width: r.size, height: r.size, left: r.x, top: r.y }}
        />
      ))}
    </Tag>
  );
});
