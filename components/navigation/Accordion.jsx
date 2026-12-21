import React from "react";
import { useScopedStyles } from "../_styles.js";

const ACCORDION_CSS = `
.twc-accordion { display: flex; flex-direction: column; 
  border: var(--border-thin) solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; background: var(--color-surface); }
/* #614: the size scale, as ONE custom property per axis rather than six literal overrides. The panel's
   inline padding MUST equal the trigger's or the body text stops lining up under the label, so sharing
   a variable makes that a structural guarantee instead of a comment someone has to honour at the next
   refactor. md resolves to var(--space-4) on both axes - character for character today's values, so
   nothing moves. The steps follow Table, not Button: Table is the library's other padding-sized (rather
   than --control-h-* height-sized) container, and its sm is var(--space-2) var(--space-3). The issue
   asked for 8px inline too; it gets 12px, because 8px inside a 1px border is cramped and every other
   sm in the library lands on var(--space-3) inline.
   Font size deliberately does NOT scale. The trigger is wrapped in an <h1>-<h6>, so --text-xs at sm
   would put a 12px semibold heading directly above its own 14px panel body. The whole input family
   (Input, Select, Combobox, MultiSelect, the pickers) likewise holds --text-sm across all three sizes;
   only Button and Table-lg scale type. size is a padding knob, which is what the issue asked for.
   Note sm's ~34px trigger clears WCAG 2.5.8 Target Size (Minimum, AA, 24px) but not 2.5.5 (AAA, 44px);
   md and lg clear both. */
/* Prefixed --_acc-*, NOT the bare --_pad-* these started life as. Custom properties INHERIT, and
   FileUpload reads padding: var(--_pad-y, var(--space-8)) var(--_pad-x, var(--space-6)) - a fallback
   that only applies while nobody has set the property. Declaring --_pad-* on this root silently
   captured every default FileUpload rendered inside an accordion panel: measured 32px/24px standalone
   but 16px/16px inside a default accordion, 8px/12px inside size="sm". A --_* name is private to a
   component only by convention; inheritance does not honour the convention. */
.twc-accordion { --_acc-pad-y: var(--space-4); --_acc-pad-x: var(--space-4); }
.twc-accordion[data-size="sm"] { --_acc-pad-y: var(--space-2); --_acc-pad-x: var(--space-3); }
.twc-accordion[data-size="lg"] { --_acc-pad-y: var(--space-5); --_acc-pad-x: var(--space-6); }
/* #614: variant="ghost" - no border, no radius, no surface, for a disclosure that lives INSIDE an
   already-outlined container (a Card), where the default reads as a box in a box. ghost is the word
   Button and IconButton already use for exactly "no border, no background"; plain exists nowhere in
   the library, and bordered={false} is a name the repo is actively retiring (EmptyState deprecated
   it in 1.4) besides being a negative-default boolean that cannot express "border off, surface on".
   overflow goes visible because its only job was clipping item backgrounds to the radius - which also
   un-clips the first and last trigger's focus ring, --ring being an outward box-shadow on a root with
   no padding. The per-item divider and the trigger hover STAY: the divider is the only thing grouping
   a trigger with its panel in a multi-item stack (and a single-item accordion has none anyway), and a
   borderless disclosure still needs a hover affordance. Known hole: inside Card variant="soft" the
   hover token and the card's own background are the same colour, so ghost has no visible hover there. */
.twc-accordion[data-variant="ghost"] { border: none; border-radius: 0; background: transparent; overflow: visible; }
/* #625: inset={false} zeroes the INLINE padding of the trigger and the panel while keeping the BLOCK
   padding, which is the hit area - size="sm" already sits at the WCAG 2.5.8 minimum and must not
   shrink. A ghost disclosure by definition lives inside a container that already pads its own
   content, so the size scale's inline inset is double-padding by construction: inside a
   Card padding="sm" the label and the panel sat 12px to the inline-start of the title above them and
   the footer below, an indent nothing else on the card shared. The host workaround was a negative
   marginInline restating the PARENT's padding token in a second file, which silently misaligns the
   other way the moment that card becomes padding="md".
   A prop rather than the ghost default, because ghost shipped in 1.62.0 and flipping it would move
   every disclosure that has already adopted it.
   This selector ties with [data-size] on specificity (0,2,0), so it has to stay BELOW the size rules:
   on a tie the cascade falls back to source order. 0px and not 0, because the value is substituted as
   a token and a bare 0 is invalid inside a calc(). */
.twc-accordion[data-inset="false"] { --_acc-pad-x: 0px; }
.twc-accordion__item { border-bottom: var(--border-thin) solid var(--color-divider); }
.twc-accordion__item:last-child { border-bottom: none; }
.twc-accordion__trigger {
  display: flex; align-items: center; gap: var(--space-3); width: 100%;
  padding: var(--_acc-pad-y) var(--_acc-pad-x); border: none; background: transparent; cursor: pointer;
  font-family: inherit; font-size: var(--text-sm); font-weight: var(--font-semibold);
  color: var(--color-text); text-align: start;
  transition: background-color var(--duration-fast) var(--ease-standard);
}
.twc-accordion__heading { margin: 0; font: inherit; }
.twc-accordion__trigger:hover:not(:disabled) { background: var(--color-surface-sunken); }
.twc-accordion__trigger:disabled { opacity: 0.45; cursor: not-allowed; }
.twc-accordion__trigger:focus-visible { outline: none; box-shadow: var(--ring); }
.twc-accordion__label { flex: 1; }
.twc-accordion__chevron { flex: none; color: var(--color-text-subtle); transition: transform var(--duration-base) var(--ease-spring); }
.twc-accordion__chevron svg { width: 18px; height: 18px; display: block; }
.twc-accordion__trigger[data-open="true"] .twc-accordion__chevron { transform: rotate(180deg); color: var(--color-primary); }
.twc-accordion__panel { display: grid; grid-template-rows: 0fr; visibility: hidden;
  transition: grid-template-rows var(--duration-base) var(--ease-standard), visibility 0s var(--duration-base); }
.twc-accordion__panel[data-open="true"] { grid-template-rows: 1fr; visibility: visible;
  transition: grid-template-rows var(--duration-base) var(--ease-standard), visibility 0s; }
.twc-accordion__panel-inner { overflow: hidden; }
.twc-accordion__content { padding: 0 var(--_acc-pad-x) var(--_acc-pad-y); font-size: var(--text-sm); color: var(--color-text-muted); line-height: var(--leading-normal); }
/* WCAG 2.3.3: panels expand/collapse (and the chevron rotates) instantly under reduced motion
   — visibility still toggles, so open/closed state is unchanged. */
@media (prefers-reduced-motion: reduce) {
  .twc-accordion__panel, .twc-accordion__panel[data-open="true"] { transition: none; }
  .twc-accordion__chevron { transition: none; }
}
`;

export function Accordion({
  items,
  multiple = false,
  defaultOpen = [],
  open: openProp,
  onOpenChange,
  headingLevel = 3,
  size = "md",
  variant = "outline",
  inset = true,
  mountOnOpen = false,
  unmountOnClose = false,
  className = "",
  onKeyDown: onKeyDownProp,
  ...rest
}) {
  const __twcStyles = useScopedStyles("twc-accordion-styles", ACCORDION_CSS);
  const rootRef = React.useRef(null);

  const [internal, setInternal] = React.useState(() => new Set(defaultOpen));
  const open = openProp !== undefined ? new Set(openProp) : internal;
  const baseId = React.useId();

  // #446: a collapsed panel used to mount its whole subtree (hooks, effects and all) just to hide it
  // with grid-template-rows: 0fr. `mountOnOpen` renders an item's content only once it has first been
  // opened, then keeps it mounted so the CLOSE animation still has something to interpolate against
  // (0fr -> 1fr resolves from the row's real content, so an emptied panel collapses instantly).
  // `ever` is seeded from the already-derived `open`, which covers a restored "these were open last
  // time" set - otherwise those panels would paint open-but-blank.
  const [ever, setEver] = React.useState(() => new Set(open));
  const defer = mountOnOpen || unmountOnClose;
  let mounted = ever;
  if (defer) {
    const add = [...open].filter((v) => !ever.has(v));
    // Adjusting state during render (React's sanctioned pattern): content and data-open="true" land
    // in the SAME commit, so there is no blank frame and the open transition still runs.
    if (add.length) { mounted = new Set(ever); add.forEach((v) => mounted.add(v)); setEver(mounted); }
  }
  // `open` is a fresh Set every render, so key the unmount effect on a stable signature.
  const openKey = defer ? JSON.stringify([...open].sort()) : "";
  React.useEffect(() => {
    if (!unmountOnClose) return undefined;
    const drop = [...ever].filter((v) => !open.has(v));
    if (!drop.length) return undefined;
    // Stay mounted through the collapse, then drop it. In lockstep with --duration-base (220ms).
    const t = setTimeout(() => setEver((p) => { const n = new Set(p); drop.forEach((v) => n.delete(v)); return n; }), 240);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openKey, unmountOnClose]);

  function toggle(val) {
    const item = items.find((x) => x.value === val);
    if (item?.disabled) return;
    const next = new Set(open);
    if (next.has(val)) next.delete(val);
    else { if (!multiple) next.clear(); next.add(val); }
    if (openProp === undefined) setInternal(next);
    onOpenChange?.([...next]);
  }

  // Roving focus between the header buttons (WAI-ARIA APG). Real DOM focus — the
  // headers are already tab-order <button>s.
  function handleKeyDown(e) {
    onKeyDownProp?.(e);
    if (!(e.target instanceof HTMLElement) || !e.target.classList.contains("twc-accordion__trigger")) return;
    const triggers = Array.from(rootRef.current.querySelectorAll(".twc-accordion__trigger")).filter((b) => !b.disabled);
    const i = triggers.indexOf(e.target);
    if (i < 0) return;
    const len = triggers.length;
    let next;
    switch (e.key) {
      case "ArrowDown": next = (i + 1) % len; break;
      case "ArrowUp": next = (i - 1 + len) % len; break;
      case "Home": next = 0; break;
      case "End": next = len - 1; break;
      default: return;
    }
    e.preventDefault();
    triggers[next].focus();
  }

  // #625: data-inset is emitted only when inset is OFF. The default IS the inline padding, so a
  // positive attribute would land on every accordion ever rendered for the sake of the exception.
  return (
    <div ref={rootRef} className={`twc-accordion ${className}`} data-size={size} data-variant={variant} data-inset={inset ? undefined : "false"} onKeyDown={handleKeyDown} {...rest}>
      {__twcStyles}
      {items.map((it, i) => {
        const isOpen = open.has(it.value);
        const triggerId = `${baseId}-trigger-${i}`;
        const panelId = `${baseId}-panel-${i}`;
        const lvl = Math.min(6, Math.max(1, it.headingLevel ?? headingLevel));
        const Heading = `h${lvl}`;
        return (
          <div className="twc-accordion__item" key={it.value}>
            <Heading className="twc-accordion__heading">
              <button type="button" id={triggerId} className="twc-accordion__trigger" data-open={isOpen || undefined} disabled={it.disabled || undefined} aria-disabled={it.disabled || undefined} data-disabled={it.disabled || undefined} aria-expanded={isOpen} aria-controls={panelId} onClick={() => toggle(it.value)}>
                {it.icon}
                <span className="twc-accordion__label">{it.label}</span>
                <span className="twc-accordion__chevron" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                </span>
              </button>
            </Heading>
            <div className="twc-accordion__panel" id={panelId} role="region" aria-labelledby={triggerId} data-open={isOpen || undefined}>
              <div className="twc-accordion__panel-inner">
                <div className="twc-accordion__content">{defer && !mounted.has(it.value) ? null : it.content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
