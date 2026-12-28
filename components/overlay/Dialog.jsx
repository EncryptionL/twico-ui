import React from "react";
import { useScopedStyles } from "../_styles.js";
import { useFocusTrap, usePortal, useScrollLock, useInertBackground, useLayer } from "../_overlay.js";

const DIALOG_CSS = `
.twc-dialog__overlay {
  position: fixed; inset: 0; z-index: var(--z-modal);
  display: grid; place-items: center; padding: var(--space-4);
  background: var(--color-overlay); backdrop-filter: blur(3px);
}
.twc-dialog__overlay[data-state="open"] { animation: twico-fade-in var(--duration-base) var(--ease-out); }
.twc-dialog__overlay[data-state="closed"] { animation: twc-dialog-fade-out var(--duration-exit) var(--ease-in) forwards; pointer-events: none; }
.twc-dialog {
  position: relative; width: 100%; max-width: var(--_mw, 480px);
  max-height: calc(100vh - 48px); overflow: auto;
  background: var(--color-surface); color: var(--color-text);
  border: var(--border-thin) solid var(--color-border);
  border-radius: var(--radius-2xl); box-shadow: var(--shadow-xl);
  
}
.twc-dialog[data-state="open"] { animation: twico-pop-in var(--duration-base) var(--ease-spring); }
.twc-dialog[data-state="closed"] { animation: twc-dialog-pop-out var(--duration-exit) var(--ease-in) forwards; }
@keyframes twc-dialog-fade-out { from { opacity: 1; } to { opacity: 0; } }
@keyframes twc-dialog-pop-out { from { opacity: 1; transform: none; } to { opacity: 0; transform: translateY(8px) scale(0.985); } }
@media (prefers-reduced-motion: reduce) {
  .twc-dialog__overlay[data-state], .twc-dialog[data-state] { animation-duration: 1ms; }
}
.twc-dialog[data-size="sm"] { --_mw: 380px; }
.twc-dialog[data-size="lg"] { --_mw: 640px; }
/* Near-fullscreen: fill the overlay's padded area (overlay already pads --space-4 each side). */
.twc-dialog[data-size="full"] {
  --_mw: none;
  width: calc(100vw - var(--space-8));
  height: calc(100vh - var(--space-8));
  max-height: calc(100vh - var(--space-8));
  border-radius: var(--radius-2xl);
}
/* Scroll-body: header + footer stay fixed, only the body scrolls. */
.twc-dialog[data-scroll-body="true"] { display: flex; flex-direction: column; overflow: hidden; }
.twc-dialog[data-scroll-body="true"] .twc-dialog__header { flex: none; }
.twc-dialog[data-scroll-body="true"] .twc-dialog__body { flex: 1 1 auto; min-height: 0; overflow: auto; }
.twc-dialog[data-scroll-body="true"] .twc-dialog__footer { flex: none; }
.twc-dialog__header { display: flex; align-items: flex-start; gap: var(--space-3); padding: var(--space-5) var(--space-5) 0; }
.twc-dialog__titles { flex: 1; min-width: 0; }
.twc-dialog__title { font-size: var(--text-xl); font-weight: var(--font-bold); letter-spacing: -0.01em; }
.twc-dialog__desc { font-size: var(--text-sm); color: var(--color-text-muted); margin-top: 4px; line-height: var(--leading-snug); }
.twc-dialog__close {
  flex: none; display: inline-grid; place-items: center; width: 32px; height: 32px;
  border: none; background: transparent; color: var(--color-text-subtle); cursor: pointer;
  border-radius: var(--radius-md); transition: background-color var(--duration-fast), color var(--duration-fast);
}
.twc-dialog__close:hover { background: var(--color-surface-sunken); color: var(--color-text); }
.twc-dialog__close svg { width: 18px; height: 18px; }
.twc-dialog__body { padding: var(--space-4) var(--space-5); font-size: var(--text-sm); color: var(--color-text-muted); line-height: var(--leading-normal); }
.twc-dialog__footer { display: flex; gap: var(--space-2); justify-content: flex-end; padding: 0 var(--space-5) var(--space-5); }
/* #372: header/body and body/footer rules (on by default). Per-region data-divider so the rule is
   suppressed when the region is empty (no footer; a header with only a close button and no title/description). */
.twc-dialog__header[data-divider="true"] { padding-bottom: var(--space-4); border-bottom: var(--border-thin) solid var(--color-divider); }
.twc-dialog__footer[data-divider="true"] { padding-top: var(--space-4); border-top: var(--border-thin) solid var(--color-divider); }
`;

export function Dialog({
  open,
  onClose,
  title,
  description,
  footer,
  children,
  size = "md",
  scrollBody = true,
  dividers = true,
  closeOnBackdrop = true,
  className = "",
  ...rest
}) {
  const autoId = React.useId();
  const titleId = `${autoId}-title`;
  const descId = `${autoId}-desc`;
  // #653: both of these are id-reference LISTS, and both used to be written before `{...rest}`, so a
  // caller supplying either replaced the overlay's own link to its title or description rather than
  // being added beside it - the #644 defect, in the family that fix never looked at. Merged and
  // written after the spread, exactly as the field controls do it: the overlay's own id comes first,
  // the caller's is appended, and with neither present the attribute is absent rather than empty.
  const labelledBy = [title ? titleId : null, rest["aria-labelledby"]].filter(Boolean).join(" ") || undefined;
  const dialogDescribedBy = [description ? descId : null, rest["aria-describedby"]].filter(Boolean).join(" ") || undefined;
  const dialogRef = React.useRef(null);

  const __twcStyles = useScopedStyles("twc-dialog-styles", DIALOG_CSS);
  const renderPortal = usePortal();

  // Stay mounted through the exit animation so closing is smooth, then unmount.
  const [mounted, setMounted] = React.useState(open);
  React.useEffect(() => {
    if (open) { setMounted(true); return; }
    const t = setTimeout(() => setMounted(false), 170);
    return () => clearTimeout(t);
  }, [open]);

  // Lock body scroll (shared refcounted lock, #116) and mark the background inert (#115).
  useScrollLock(open);
  useInertBackground(dialogRef, open && mounted);

  // Modal a11y (1/2): move focus into the dialog on open, trap Tab/Shift+Tab inside
  // it, and restore focus to the trigger on close. Gate on `mounted` too — the panel
  // renders one render AFTER `open` flips, so dialogRef only exists once mounted.
  useFocusTrap(dialogRef, open && mounted);

  // #389: register on the dismissable-layer stack so Escape / backdrop only act when this dialog is topmost
  // (a nested Menu/Select/Popover/Tooltip or a dialog opened on top consumes them first).
  const isTop = useLayer(open && mounted);

  // Modal a11y (2/2): Escape closes. Kept here (not in useFocusTrap) because closing
  // is component-specific; the trap owns only Tab/Shift+Tab.
  React.useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      // #389: a nested layer already handled it (defaultPrevented), or this dialog isn't the top layer.
      if (e.defaultPrevented || !isTop()) return;
      if (e.key === "Escape") { e.preventDefault(); onClose?.(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose, isTop]);

  if (!mounted) return null;
  const state = open ? "open" : "closed";

  const overlay = (
    <div className="twc-dialog__overlay" data-state={state} onMouseDown={(e) => { if (closeOnBackdrop && e.target === e.currentTarget && isTop()) onClose?.(); }}>
      {__twcStyles}
      <div ref={dialogRef} className={`twc-dialog ${className}`} role="dialog" tabIndex={-1} aria-label={!title ? "Dialog" : undefined} {...rest} aria-labelledby={labelledBy} aria-describedby={dialogDescribedBy} aria-modal="true" data-scroll-body={scrollBody ? "true" : undefined} data-size={size} data-state={state}>
        {(title || description || onClose) ? (
          <div className="twc-dialog__header" data-divider={dividers && (title || description) && (children || footer) ? "true" : undefined}>
            <div className="twc-dialog__titles">
              {title ? <div className="twc-dialog__title" id={titleId}>{title}</div> : null}
              {description ? <div className="twc-dialog__desc" id={descId}>{description}</div> : null}
            </div>
            {onClose ? (
              <button className="twc-dialog__close" onClick={onClose} aria-label="Close" type="button">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            ) : null}
          </div>
        ) : null}
        {children ? <div className="twc-dialog__body">{children}</div> : null}
        {footer ? <div className="twc-dialog__footer" data-divider={dividers && children ? "true" : undefined}>{footer}</div> : null}
      </div>
    </div>
  );

  // Portal to <body> so the overlay escapes any transformed / backdrop-filtered
  // ancestor that would otherwise become its containing block. usePortal renders
  // null on the server (no document); portal output is client-only (no hydration mismatch).
  return renderPortal(overlay);
}
