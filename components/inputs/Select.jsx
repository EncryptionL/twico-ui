import React from "react";
import { useScopedStyles } from "../_styles.js";
import { useMergedRef } from "../_ref.js";
import { useFallbackName } from "../_name.js";
import { warnOnce } from "../_warn.js";
import { createPortal } from "react-dom";

const SELECT_CSS = `
.twc-field { display: flex; flex-direction: column; gap: var(--space-1-5); }
/* #494: reserve the footer lane. A row of fields aligned with align="flex-end" splits in two the
   moment ONE of them has a hint, because that field grows a footer and the others do not - and the
   caption then moves a DIFFERENT control, which nothing in the JSX suggests. align= cannot fix it:
   flex-start lines up the labels instead, so the controls part company as soon as one label wraps.
   The lane is held open by generated content rather than a fixed height so it matches the real
   footer by construction - same font metrics, same flex gap - instead of by a number that drifts.
   Whitespace-only generated content is not announced, and :has() lets the CSS tell on its own
   whether a footer is already there, so no component has to report it. */
.twc-field[data-reserve-footer]:not(:has(> .twc-field__footer, > .twc-field__hint, > .twc-field__error))::after,
[data-reserve-footer] .twc-field:not(:has(> .twc-field__footer, > .twc-field__hint, > .twc-field__error))::after {
  content: "\\00a0"; font-size: var(--text-xs); user-select: none; }
.twc-field__label { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); display: flex; gap: 4px; align-items: center; }
.twc-field__req { color: var(--color-danger); }
.twc-field__hint { font-size: var(--text-xs); color: var(--color-text-muted); }
.twc-field__error { font-size: var(--text-xs); color: var(--color-danger-subtle-fg); font-weight: var(--font-medium); }

.twc-sel { position: relative; }
.twc-sel__trigger {
  --_h: var(--control-h-md);
  display: flex; align-items: center; gap: var(--space-2); width: 100%;
  min-height: var(--_h); padding: 0 var(--space-3); cursor: pointer;
  background: var(--color-surface); color: var(--color-text); text-align: start;
  border: var(--border-thin) solid var(--color-border); border-radius: var(--radius-md);
  font-family: inherit; font-size: var(--text-sm);
  transition: border-color var(--duration-fast) var(--ease-standard), box-shadow var(--duration-fast) var(--ease-standard);
}
.twc-sel__trigger[data-size="sm"] { --_h: var(--control-h-sm); }
.twc-sel__trigger[data-size="lg"] { --_h: var(--control-h-lg); }
.twc-sel__trigger:hover:not([data-open="true"]):not([data-disabled="true"]) { border-color: var(--color-border-strong); }
/* tone → focus/open accent (default primary; reproduces current look). */
.twc-sel__trigger { --_accent: var(--color-primary); --_ring: var(--ring); }
.twc-sel__trigger[data-tone="success"] { --_accent: var(--color-success); --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-success) 32%, transparent); }
.twc-sel__trigger[data-tone="warning"] { --_accent: var(--color-warning); --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-warning) 32%, transparent); }
.twc-sel__trigger[data-tone="danger"]  { --_accent: var(--color-danger);  --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-danger) 32%, transparent); }
.twc-sel__trigger[data-tone="info"]    { --_accent: var(--color-info);    --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-info) 32%, transparent); }
.twc-sel__trigger[data-tone="neutral"] { --_accent: var(--color-border-strong); --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-text) 14%, transparent); }
.twc-sel__trigger[data-open="true"] { border-color: var(--_accent); box-shadow: var(--_ring); }
.twc-sel__trigger[data-invalid="true"] { border-color: var(--color-danger); }
/* #646: keyed on data-disabled, computed from the 'disabled' PROP, which no caller can reach.
   #644 wrote this as ':disabled, [aria-disabled="true"]' because focusableWhenDisabled trades the native
   attribute for the ARIA one, so keying on the native one alone left a soft-disabled trigger looking
   fully enabled while it refused everything. That much was right, but it put the disabled APPEARANCE on
   an attribute '{...rest}' hands to the caller: measured, '<Select aria-disabled="true">' with no
   'disabled' prop took the sunken background, the 0.7 opacity and the not-allowed cursor, and still
   opened its listbox on a pointer gesture - a disabled-looking, fully operable control that no single
   change introduced. One data attribute covers both states, because it is set from the prop whether or
   not focusableWhenDisabled traded the native attribute away, and it cannot be forged.
     The claim this comment used to carry about the siblings - "MultiSelect/Combobox never had this
   hazard" - held only for their background and opacity. Combobox's not-allowed cursor and BOTH
   controls' soft-disabled focus rings were keyed on aria-disabled too; all of them are on
   data-disabled now. */
.twc-sel__trigger[data-disabled="true"] { background: var(--color-surface-sunken); opacity: 0.7; cursor: not-allowed; }
/* #644: the one state in which this trigger holds focus and is NOT open. Every focus indicator here
   belongs to [data-open="true"] below, and a soft-disabled trigger never opens - so without this rule
   the prop would hand a sighted keyboard user a tab stop with no visible focus, a 2.4.7 failure created
   by the prop meant to help them. Same shape and same reasoning as MultiSelect's #636 rule; box-shadow
   only, so an invalid trigger keeps its danger border.
     #646 widened the selector from soft-disabled to any data-disabled trigger, which changes nothing
   reachable: a plainly disabled trigger carries the native attribute and so can never take focus, and
   soft-disabled stays the only state that gets here. */
.twc-sel__trigger[data-disabled="true"]:focus { box-shadow: var(--_ring); }
.twc-sel__value { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.twc-sel__value[data-placeholder="true"] { color: var(--color-text-subtle); }
.twc-sel__chevron { flex: none; color: var(--color-text-subtle); display: inline-flex; transition: transform var(--duration-base) var(--ease-spring); }
.twc-sel__trigger[data-open="true"] .twc-sel__chevron { transform: rotate(180deg); }
.twc-sel__chevron svg { width: 16px; height: 16px; }
.twc-sel__clear { flex: none; display: inline-grid; place-items: center; width: 20px; height: 20px; border-radius: var(--radius-full); color: var(--color-text-subtle); cursor: pointer; }
.twc-sel__clear:hover { background: var(--color-surface-sunken); color: var(--color-text); }
.twc-sel__clear svg { width: 14px; height: 14px; }

.twc-pop {
  position: absolute; z-index: var(--z-dropdown); top: calc(100% + 6px); inset-inline-start: 0; inset-inline-end: 0;
  background: var(--color-surface-raised); border: var(--border-thin) solid var(--color-border);
  border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); overflow: hidden;
  transform-origin: top;
}
.twc-pop[data-state="open"] { animation: twico-scale-in var(--duration-fast) var(--ease-spring); }
.twc-pop[data-state="closed"] { animation: twc-select-out var(--duration-exit) var(--ease-in) forwards; pointer-events: none; }
@keyframes twc-select-out { from { opacity: 1; transform: scale(1); } to { opacity: 0; transform: scale(0.97); } }
@media (prefers-reduced-motion: reduce) { .twc-pop[data-state] { animation-duration: 1ms; } }
.twc-pop[data-placement="top"] { top: auto; bottom: calc(100% + 6px); transform-origin: bottom; }
.twc-pop__search { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2) var(--space-3); border-bottom: var(--border-thin) solid var(--color-divider); }
.twc-pop__search svg { width: 15px; height: 15px; color: var(--color-text-subtle); flex: none; }
.twc-pop__search input { flex: 1; width: 0; min-width: 0; border: none; outline: none; background: transparent; font-family: inherit; font-size: var(--text-sm); color: var(--color-text); -webkit-appearance: none; appearance: none; border-radius: 0; box-shadow: none; padding: 2px 0; }
.twc-pop__search input:focus, .twc-pop__search input:focus-visible { outline: none; box-shadow: none; border: none; }
.twc-pop__search input::placeholder { color: var(--color-text-subtle); }
.twc-pop__list { max-height: 260px; overflow-y: auto; padding: var(--space-1-5); }
.twc-pop__group { padding: 8px 10px 4px; font-size: var(--text-xs); font-weight: var(--font-bold); letter-spacing: var(--tracking-wide); text-transform: uppercase; color: var(--color-text-subtle); }
.twc-pop__group:not(:first-child) { margin-top: 4px; border-top: var(--border-thin) solid var(--color-divider); padding-top: 10px; }
.twc-opt {
  display: flex; align-items: center; gap: var(--space-2-5); width: 100%; padding: 8px 10px;
  border: none; background: transparent; cursor: pointer; text-align: start;
  font-family: inherit; font-size: var(--text-sm); color: var(--color-text); border-radius: var(--radius-md);
  transition: background-color var(--duration-fast) var(--ease-standard);
}
.twc-opt:hover, .twc-opt[data-active="true"] { background: var(--color-surface-sunken); }
.twc-opt[data-selected="true"] .twc-opt__label { color: var(--color-primary-subtle-fg); font-weight: var(--font-semibold); }
.twc-opt__main { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1; }
.twc-opt__label { line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.twc-opt__desc { font-size: var(--text-xs); color: var(--color-text-muted); line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
/* #326: optional leading icon/swatch + trailing (right-aligned) hint on an option. */
.twc-opt__icon { flex: none; display: inline-flex; align-items: center; color: var(--color-text-muted); }
.twc-opt__icon svg { width: 16px; height: 16px; }
.twc-opt__hint { flex: none; margin-inline-start: auto; padding-inline-start: var(--space-2); color: var(--color-text-muted); font-size: var(--text-xs); white-space: nowrap; }
.twc-opt__check { flex: none; color: var(--color-primary); display: inline-flex; }
.twc-opt__check svg { width: 16px; height: 16px; }
.twc-pop__empty { padding: 14px 12px; text-align: center; font-size: var(--text-sm); color: var(--color-text-subtle); }
.twc-opt[data-disabled="true"] { opacity: 0.45; cursor: not-allowed; pointer-events: none; }
.twc-pop__loading { display: flex; align-items: center; justify-content: center; gap: var(--space-2); padding: 14px 12px; font-size: var(--text-sm); color: var(--color-text-muted); }
.twc-pop__spinner { width: 15px; height: 15px; border-radius: var(--radius-full); border: 2px solid var(--color-border); border-top-color: var(--color-primary); animation: twico-spin 0.7s linear infinite; }
.twc-pop__search-clear { flex: none; display: inline-grid; place-items: center; width: 18px; height: 18px; border: none; background: transparent; color: var(--color-text-subtle); cursor: pointer; border-radius: var(--radius-full); }
.twc-pop__search-clear:hover { background: var(--color-surface-sunken); color: var(--color-text); }
.twc-pop__search-clear svg { width: 13px; height: 13px; }
.twc-sel__sr { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
`;

function toOpt(o) { return typeof o === "string" ? { value: o, label: o } : o; }
function normalizeGroups(options) {
  const groups = []; let cur = null;
  (options || []).forEach((o) => {
    if (o && typeof o === "object" && Array.isArray(o.options)) {
      groups.push({ group: o.group, options: o.options.map(toOpt) }); cur = null;
    } else {
      if (!cur) { cur = { group: null, options: [] }; groups.push(cur); }
      cur.options.push(toOpt(o));
    }
  });
  return groups;
}
function ensureVisible(list, el) {
  if (!list || !el) return;
  const top = el.offsetTop, bottom = top + el.offsetHeight;
  if (top < list.scrollTop) list.scrollTop = top - 4;
  else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight + 4;
}

export const Select = /*#__PURE__*/ React.forwardRef(function Select({
  label, hint, error, required = false, size = "md", tone = "primary",
  placeholder = "Select…", searchPlaceholder = "Search…", searchable, options, value, defaultValue = null,
  onChange, clearable = false, disabled = false, focusableWhenDisabled = false,
  placement = "bottom", portal = true, minWidth = 0,
  matchTriggerWidth = true, loading = false, emptyText = "No results found", name,
  virtualized: virtualizedProp = false, overscan = 8, renderOption,
  id, className = "",
  reserveFooter = false,
  onClick, onKeyDown, ...rest
}, ref) {
  const __twcStyles = useScopedStyles("twc-select-styles", SELECT_CSS);
  // #326: custom-rendered rows are variable-height, which the fixed-row-height virtualization can't measure.
  if (virtualizedProp && renderOption) warnOnce("select-renderoption-virtualized", "twico-ui Select: `renderOption` disables `virtualized` — custom rows aren't a fixed height.");
  const virtualized = virtualizedProp && !renderOption;
  const bufferRef = React.useRef("");
  const bufferTimerRef = React.useRef(null);

  const groups = React.useMemo(() => normalizeGroups(options), [options]);
  const flat = React.useMemo(() => groups.flatMap((g) => g.options), [groups]);
  const autoId = React.useId();
  const fieldId = id || autoId;
  const [internal, setInternal] = React.useState(defaultValue);
  const current = value !== undefined ? value : internal;
  const [open, setOpen] = React.useState(false);
  const [render, setRender] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const [coords, setCoords] = React.useState(null);
  const [query, setQuery] = React.useState("");
  const [scrollTop, setScrollTop] = React.useState(0); // #92: virtualization scroll offset
  const [listH, setListH] = React.useState(260);
  const wrapRef = React.useRef(null);
  const triggerRef = React.useRef(null);
  // #490: triggerRef drives focus-return and the accessible-name probe; merge rather than displace it.
  const setTriggerRef = useMergedRef(triggerRef, ref);
  const popRef = React.useRef(null);
  const listRef = React.useRef(null);
  const activeRef = React.useRef(null);
  const searchRef = React.useRef(null);

  // Auto-enable search for longer lists unless the caller forces it on/off.
  const showSearch = searchable === undefined ? flat.length > 5 : searchable;
  const fGroupsLive = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => ({ group: g.group, options: g.options.filter((o) => o.label.toLowerCase().includes(q) || (o.description && o.description.toLowerCase().includes(q))) }))
      .filter((g) => g.options.length);
  }, [groups, query]);
  // #463 (review): the popover stays mounted for ~170ms after close for its exit animation, so
  // clearing the search on close recomputed this mid-fade - the rows jumped from the filtered set to
  // the full one at its 260px max-height, and the role="status" region announced the full count
  // ("50 results") straight after the user had chosen something. Freeze the filtered set at whatever
  // was last shown while open; the next open recomputes from the (now empty) query. Clearing on close
  // itself has to stay: that is what stops the [query] reset clobbering the on-open highlight one
  // commit later, which is the actual #463 bug.
  // The snapshot is taken in an effect rather than written during render: a render-phase ref write is
  // a documented React smell (and under concurrent rendering a discarded render could write it), while
  // an effect gives exactly what is wanted here - the last COMMITTED open content.
  const fGroupsFrozen = React.useRef(fGroupsLive);
  React.useEffect(() => { if (open) fGroupsFrozen.current = fGroupsLive; }, [open, fGroupsLive]);
  const fGroups = open ? fGroupsLive : fGroupsFrozen.current;
  const visible = React.useMemo(() => fGroups.flatMap((g) => g.options), [fGroups]);

  // #92: option-list virtualization (opt-in). Build a flat row model (group headers +
  // options) with estimated heights and cumulative offsets, keyed by the option's index
  // in `visible` so aria-activedescendant / keyboard indexing stays over the FULL list.
  const rowH = React.useMemo(() => (visible.some((o) => o.description) ? 48 : 36), [visible]);
  const GROUP_H = 30;
  const { rows, totalH } = React.useMemo(() => {
    if (!virtualized) return { rows: [], totalH: 0 };
    const rows = []; let off = 0; let optIdx = -1;
    fGroups.forEach((g, gi) => {
      if (g.group) { rows.push({ kind: "group", gi, label: g.group, top: off, h: GROUP_H }); off += GROUP_H; }
      g.options.forEach((o) => { optIdx += 1; rows.push({ kind: "option", o, idx: optIdx, top: off, h: rowH }); off += rowH; });
    });
    return { rows, totalH: off };
  }, [virtualized, fGroups, rowH]);

  const selected = flat.find((o) => o.value === current);
  // #609: a value with no matching option used to render the PLACEHOLDER - identical to "nothing
  // selected", while the value stayed in the host's state and still submitted. Fall back to the raw
  // value so the control can never claim to be empty when it is not. `hasValue` deliberately excludes
  // "" because an option with an empty value is how the library's own FilterBar spells "Any", and
  // handleKeyDown's Delete/Backspace clear is already gated on `current != null` - so today an unknown
  // value is clearable from the keyboard while showing no clear button, a split this closes too.
  const hasValue = current != null && current !== "";
  const shownLabel = selected ? selected.label : hasValue ? String(current) : null;
  const nextEnabled = (from, dir) => {
    // #463: self-healing from an OUT-OF-RANGE `from`. `active` is only reset by the [query] (and
    // [open]) effects, so an `options` prop that shrinks while the list is open - the documented
    // server-ranked pattern does this on every refetch - leaves `active` past the end of `visible`.
    // Starting at `from + dir` then made the guard false immediately, so this returned `from`
    // unchanged in BOTH directions: arrows dead, Enter a no-op, and aria-activedescendant undefined
    // until the user typed or reopened. Re-enter the list from its nearest end instead.
    let i = from >= visible.length ? (dir > 0 ? visible.length - 1 : 0) : from + dir;
    while (i >= 0 && i < visible.length) { if (!visible[i]?.disabled) return i; i += dir; }
    return from;
  };

  // Portal mode: measure the trigger and pin the popover with fixed positioning so
  // it escapes any clipping/scrolling ancestor (e.g. a config panel). Auto-flips up
  // when there isn't enough room below.
  const place = React.useCallback(() => {
    const el = triggerRef.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    const below = vh - r.bottom;
    const flip = placement === "top" || (below < 260 && r.top > below);
    // #47 + menu-width floor: the trigger width is a FLOOR on the menu, never an exact cap. An option row carries more
    // horizontal chrome than the trigger does - a check column and wider padding - so a menu pinned to the
    // trigger's EXACT width has ~18px less room for the label than the trigger itself. Text that rendered
    // fine in the trigger was then ellipsised in the menu that exists to let you read it: an 84px menu
    // could not spell "Where", a 78px one turned "any" into "a...". Floor it and let it grow to the widest
    // option, clamped to the viewport. MUI's Select does the same - autoWidth={false}, its default, sets
    // the menu's MIN width from the trigger rather than pinning it.
    const clamp = Math.max(160, window.innerWidth - r.left - 8);
    const widthStyle = matchTriggerWidth
      ? { width: "auto", minWidth: Math.max(r.width, minWidth), maxWidth: clamp }
      : { width: "auto", minWidth, maxWidth: clamp };
    setCoords({ left: r.left, ...widthStyle,
      top: flip ? undefined : Math.round(r.bottom + 6),
      bottom: flip ? Math.round(vh - r.top + 6) : undefined, flip });
  }, [placement, minWidth, matchTriggerWidth]);

  React.useEffect(() => {
    if (!open || !portal) return;
    place();
    const onMove = () => place();
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    // Re-place when the TRIGGER itself resizes (e.g. a resized Datatable filter field or table column while
    // the menu is open) — no window event fires for that, so the portaled menu's trigger-matched width and
    // position would otherwise go stale.
    let ro;
    const rt = triggerRef.current;
    if (rt && typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(onMove); ro.observe(rt); }
    return () => { window.removeEventListener("scroll", onMove, true); window.removeEventListener("resize", onMove); ro?.disconnect(); };
  }, [open, portal, place]);

  React.useEffect(() => {
    if (!open) return;
    const idx = flat.findIndex((o) => o.value === current);
    setActive(idx >= 0 ? idx : 0);
    // #463: the query is cleared on CLOSE, not here. Clearing it here meant that in the commit where
    // `open` flips true the [query] effect still saw the OLD query (so it did not run), React then
    // re-rendered with query === "", and THAT commit ran it and called setActive(0) - clobbering the
    // highlight this line just set. So "on open, highlight the selected option" worked only on the
    // very first open, and after any prior search the list opened at the top instead of at the
    // selection. Combobox fixed the same ordering hazard under #425.
    if (showSearch) { setTimeout(() => searchRef.current?.focus(), 20); }
    const onDown = (e) => {
      if (wrapRef.current && wrapRef.current.contains(e.target)) return;
      if (popRef.current && popRef.current.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  React.useEffect(() => { setActive(0); }, [query]);
  // #463: belt and braces alongside the nextEnabled self-heal - clamp `active` as soon as the list
  // shrinks, so `visible[active]` (Enter) and aria-activedescendant recover without the user having
  // to press an arrow key first. (It deliberately does NOT touch an empty list - see below.)
  React.useEffect(() => {
    // #463 (review): SKIP an empty list. The first version clamped unconditionally, so on an empty
    // list Math.min(a, -1) drove `active` to -1 and the `a < 0 ? a` guard then kept it there for the
    // life of the component - the list refilling could not recover it. That strands every async path
    // the library itself documents: a MultiSelect whose options arrive after mount (Datatable's own
    // AsyncFilterValue starts at []) never highlighted anything again, and a Combobox whose host
    // blanks `options` while a fetch is in flight lost Enter-to-accept for as long as it stayed open.
    // Leaving `active` alone while there is nothing to point at is both safe (no option renders, so
    // nothing is announced) and recoverable (the next non-empty render clamps it into range).
    // Math.min already preserves a deliberate -1, so no separate negative branch is needed.
    if (visible.length === 0) return;
    setActive((a) => Math.min(a, visible.length - 1));
  }, [visible.length]);

  // Measure the list viewport height for the virtualization window (falls back to the
  // 260px max-height when layout is unavailable, e.g. before paint / in jsdom).
  React.useEffect(() => {
    if (!open || !virtualized) return;
    const el = listRef.current; if (el && el.clientHeight) setListH(el.clientHeight);
  }, [open, virtualized, render]);

  React.useEffect(() => {
    if (!open) return;
    if (!virtualized) { ensureVisible(listRef.current, activeRef.current); return; }
    // Virtualized: the active option may be unrendered, so scroll by its computed offset
    // (not the DOM node) and sync scrollTop state so the window re-includes it.
    const el = listRef.current; if (!el) return;
    const row = rows.find((r) => r.kind === "option" && r.idx === active);
    if (!row) return;
    const vh = el.clientHeight || listH;
    let next = el.scrollTop;
    if (row.top < el.scrollTop) next = row.top;
    else if (row.top + row.h > el.scrollTop + vh) next = row.top + row.h - vh;
    if (next !== el.scrollTop) el.scrollTop = next;
    setScrollTop(next);
  }, [active, open, virtualized, rows, listH]);

  // Keep the listbox mounted through the close animation, then unmount.
  React.useEffect(() => {
    if (open) { setRender(true); return; }
    // #463: the search resets on CLOSE rather than on open, so the [query] effect cannot clobber the
    // on-open highlight one commit later.
    // The reset stays on the close COMMIT, not on the unmount timeout: a close-and-reopen inside
    // those 170ms would otherwise reopen with the stale query still in place, and the [query] effect
    // would then fire mid-session and clobber the highlight - the bug this was fixing. The mid-fade
    // repaint it used to cause is handled by freezing the filtered set instead (see fGroupsFrozen).
    setQuery("");
    const t = setTimeout(() => setRender(false), 170);
    return () => clearTimeout(t);
  }, [open]);

  // On close, return focus to the trigger if it's still inside the (closing) popover —
  // e.g. a searchable Select moves focus into the search input on open, which would
  // otherwise drop to <body> when the popover unmounts. Never steals focus the user moved.
  const prevOpen = React.useRef(false);
  React.useEffect(() => {
    if (prevOpen.current && !open) {
      const ae = typeof document !== "undefined" ? document.activeElement : null;
      if (popRef.current && ae && popRef.current.contains(ae)) triggerRef.current?.focus();
    }
    prevOpen.current = open;
  }, [open]);

  function commit(v) {
    const o = flat.find((x) => x.value === v);
    if (o && o.disabled) return; // #90: never select a disabled option
    if (value === undefined) setInternal(v);
    onChange?.(v); setOpen(false);
  }
  function clear() {
    if (value === undefined) setInternal(null);
    onChange?.(null);
  }
  function handleKeyDown(e) {
    if (disabled) return;
    if (!open && clearable && current != null && (e.key === "Delete" || e.key === "Backspace")) { e.preventDefault(); clear(); return; }
    if (!open && (e.key === "Enter" || e.key === " " || e.key === "ArrowDown")) { e.preventDefault(); setOpen(true); return; }
    // #93: printable-character type-ahead on the closed trigger (native <select> behavior).
    if (!open && !showSearch && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      bufferRef.current += e.key.toLowerCase();
      clearTimeout(bufferTimerRef.current);
      bufferTimerRef.current = setTimeout(() => { bufferRef.current = ""; }, 500);
      const b = bufferRef.current;
      const match = flat.find((o) => !o.disabled && o.label.toLowerCase().startsWith(b))
        || flat.find((o) => !o.disabled && o.label.toLowerCase().includes(b));
      if (match) commit(match.value);
      return;
    }
    if (!open) return;
    if (e.key === "Tab") { setOpen(false); return; }
    if (e.key === "Escape") { e.preventDefault(); setOpen(false); } // #389: preventDefault so an enclosing Dialog/Drawer doesn't also close
    else if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => nextEnabled(a, 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => nextEnabled(a, -1)); }
    else if (e.key === "Enter") { e.preventDefault(); if (visible[active]) commit(visible[active].value); }
  }

  const listboxId = `${fieldId}-listbox`;
  const optionId = (i) => `${fieldId}-opt-${i}`;
  const activeId = open && visible[active] ? optionId(active) : undefined;
  // #459: role="combobox" PROHIBITS name-from-content, and as a plain button the trigger was named by
  // its own value text - so without a `label` it would have no accessible name at all, and we fall back
  // to the placeholder (a better name than the current value: the APG select-only combobox is named by
  // its label and announces its CONTENTS as the value).
  //
  // #459 (review): but that fallback MUST NOT be stamped blindly. accname resolves aria-label (step 2C)
  // BEFORE a host-language <label> (step 2D), and <button> is labelable - so an aria-label here beat a
  // perfectly good <label htmlFor> or wrapping <label>, renaming a correctly-labelled control to
  // "Select...". That is a WCAG 2.5.3 Label in Name failure and it broke an in-repo call site:
  // Datatable's Combine panel wraps its Select in <label><span>Layout</span>...</label>, whose name went
  // from "Layout" to "Select...". The props cannot see a host label, so the fallback is decided AFTER
  // mount by asking the DOM, and only when the consumer supplied no name of their own. The first render
  // stamps nothing, which also keeps SSR and hydration identical.
  const hasOwnName = Boolean(label || rest["aria-label"] || rest["aria-labelledby"]);
  const fallbackName = useFallbackName(triggerRef, hasOwnName) ? placeholder : undefined;
  const descId = `${fieldId}-desc`;
  // #644: `aria-describedby` is additive by specification - a space-separated id list - so a caller's
  // value has to MERGE with the hint/error id rather than stand in for it. Of the controls built on this
  // shape, eight already did; Select, Combobox and RadioGroup were the three that did not (the original
  // count said "two of ten" and missed RadioGroup - see docs/selects.md §5 for the measured population
  // and for the seven wrapper-shaped controls it does NOT cover), and because `{...rest}`
  // is spread AFTER the explicit key the caller's value did not drop, it WON. The worst shape is a
  // Tooltip, which clones its child with `[child.props["aria-describedby"], show ? id : undefined]`:
  // that collapses to undefined while the tooltip is closed, so wrapping a Select that has a hint
  // detached the hint from the control for assistive tech with nothing at all visibly wrong.
  const describedBy = [error || hint ? descId : null, rest["aria-describedby"]]
    .filter(Boolean).join(" ") || undefined;
  // #644, same cause one attribute over, and #72's rule: a real `error` forces aria-invalid true, and a
  // consumer value wins only where there is no error. Measured before the fix - `<Select error="Bad"
  // aria-invalid={false}>` rendered "false" on a visibly invalid control, where Input and MultiSelect
  // both forced "true". Fixing only the describedby half would have left the other half of one
  // late-spread defect in the same attribute block.
  const ariaInvalid = error ? true : (rest["aria-invalid"] ?? undefined);
  // #644: `focusableWhenDisabled` (the library prop from #398/#585/#636) reaches the last two form
  // controls that lacked it. A natively disabled trigger takes no focus, so a `Tooltip` explaining why
  // the Select is refused was reachable by pointer only - and on exactly this pair the other route was
  // shut too, because a caller's `aria-describedby` replaced the control's own (above). With the prop,
  // the trigger renders `aria-disabled` instead of the native attribute and keeps its tab stop; every
  // refusal still holds, because the guards below all test the `disabled` PROP, which is unchanged.
  // Unlike MultiSelect (#636) this buys no in-component affordance - there is nothing to open - so
  // there is no dev warning to give: the precondition is a wrapping Tooltip, which a component cannot
  // see. Plain `disabled` is untouched.
  const softDisabled = disabled && focusableWhenDisabled;
  // #646: the third attribute in this block, and the one 1.67.0 left before the spread while moving the
  // other two after it. Same merge rule as `ariaInvalid` above, for the same reason: twico's own POSITIVE
  // state wins, and a caller's value passes through only where twico has no state to assert. That fixes
  // both directions, which were measured on all eight carriers of this prop:
  //   forge       - `<Select aria-disabled="true">` with no `disabled` rendered the attribute, and 1.67.0
  //                 had just made `[aria-disabled="true"]` drive the trigger's background, opacity and
  //                 cursor, so a caller could hand a Select the disabled LOOK while every guard below
  //                 (which tests the `disabled` prop) kept it fully operable.
  //   suppression - `<Select disabled focusableWhenDisabled aria-disabled={false}>` rendered
  //                 aria-disabled="false" on a control that refuses every interaction and carries no
  //                 native attribute either: assistive tech was told "enabled" about a refused control.
  //                 The worse of the two, and neither issue reported it.
  // The pass-through half is not cosmetic: CardGrid passes a bare `aria-disabled` to a Checkbox for a
  // refused card (#582), so a rule of "component state always wins" would have broken that channel.
  // The APPEARANCE no longer hangs off this attribute at all - see the data-disabled note in the CSS.
  const ariaDisabled = softDisabled ? true : (rest["aria-disabled"] ?? undefined);

  // #326: renamed from renderOption so the new prop of that name controls the row BODY.
  const renderRow = (o, idx) => {
    const isSel = o.value === current;
    return (
      <button key={o.value} id={optionId(idx)} type="button" className="twc-opt" role="option" aria-selected={isSel}
        ref={idx === active ? activeRef : null}
        disabled={o.disabled || undefined} aria-disabled={o.disabled || undefined} data-disabled={o.disabled || undefined}
        data-selected={isSel || undefined} data-active={idx === active || undefined}
        // #269: reveal the full option label when it's clipped by the (ellipsised) option width — a
        // native title, since options live in a portaled, virtualized listbox where a Tooltip per option
        // is impractical. Only for a plain string label (a custom node gets none).
        title={typeof o.label === "string" ? o.label : undefined}
        onMouseEnter={() => { if (!o.disabled) setActive(idx); }} onClick={() => commit(o.value)}>
        {renderOption ? (
          <span className="twc-opt__main">{renderOption(o, { selected: isSel, active: idx === active })}</span>
        ) : (
          <>
            {o.icon != null ? <span className="twc-opt__icon" aria-hidden="true">{o.icon}</span> : null}
            <span className="twc-opt__main">
              <span className="twc-opt__label">{o.label}</span>
              {o.description ? <span className="twc-opt__desc">{o.description}</span> : null}
            </span>
            {o.hint != null ? <span className="twc-opt__hint">{o.hint}</span> : null}
          </>
        )}
        {isSel ? <span className="twc-opt__check" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span> : null}
      </button>
    );
  };

  // Virtualized window: only the rows intersecting [scrollTop, scrollTop+listH] padded by
  // `overscan`, with spacer divs standing in for the rest so scroll height is preserved.
  let vTop = 0, vBottom = 0, vShown = rows;
  if (virtualized && rows.length) {
    const winTop = scrollTop - overscan * rowH;
    const winBottom = scrollTop + listH + overscan * rowH;
    vShown = rows.filter((r) => r.top + r.h > winTop && r.top < winBottom);
    vTop = vShown.length ? vShown[0].top : 0;
    vBottom = vShown.length ? totalH - (vShown[vShown.length - 1].top + vShown[vShown.length - 1].h) : totalH;
  }

  let counter = -1;
  const popInner = (
    <>
      {showSearch ? (
        <div className="twc-pop__search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input ref={searchRef} value={query} placeholder={searchPlaceholder} onKeyDown={handleKeyDown}
            onChange={(e) => setQuery(e.target.value)} aria-label="Search options"
            role="combobox" aria-expanded={open} aria-controls={open ? listboxId : undefined} aria-activedescendant={activeId} />
          {query ? (
            <button type="button" className="twc-pop__search-clear" aria-label="Clear search" onClick={() => { setQuery(""); searchRef.current?.focus(); }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          ) : null}
        </div>
      ) : null}
      {/* #459: the listbox role lives on the options list, not on the popover wrapper. On the wrapper it
          owned the search field (itself a role="combobox") and a role="status" live region - neither is a
          permitted child of a listbox - and the input's aria-controls resolved to its own ancestor.
          MultiSelect.jsx already places it this way. */}
      <div className="twc-pop__list" id={listboxId} role="listbox" ref={listRef} onScroll={virtualized ? (e) => setScrollTop(e.currentTarget.scrollTop) : undefined}>
        {loading ? (
          <div className="twc-pop__loading" role="status"><span className="twc-pop__spinner" aria-hidden="true" />Loading…</div>
        ) : visible.length === 0 ? <div className="twc-pop__empty">{emptyText}</div> :
          virtualized ? (
            <>
              {vTop > 0 ? <div aria-hidden="true" style={{ height: vTop }} /> : null}
              {vShown.map((r) => r.kind === "group"
                ? /* #468: role="presentation" - a listbox owns option/group only, and these bare label divs
                   were neither, so a screen reader walked them as list content. Wrapping each
                   group in a real role="group" + aria-labelledby (as CommandPalette now does)
                   is the fuller fix, but the virtualized path renders a FLAT row list with no
                   nesting to hang it on - deferred, see docs/qa-notes. */
                  <div key={`g${r.gi}`} className="twc-pop__group" role="presentation">{r.label}</div>
                : renderRow(r.o, r.idx))}
              {vBottom > 0 ? <div aria-hidden="true" style={{ height: vBottom }} /> : null}
            </>
          ) :
          fGroups.map((g, gi) => (
            <React.Fragment key={gi}>
              {g.group ? <div className="twc-pop__group" role="presentation">{g.group}</div> : null}
              {g.options.map((o) => {
                counter += 1; const idx = counter;
                return renderRow(o, idx);
              })}
            </React.Fragment>
          ))}
      </div>
      {/* #97: announce the filtered result count to screen readers. */}
      <div className="twc-sel__sr" role="status" aria-live="polite">
        {loading ? "Loading…" : visible.length === 0 ? emptyText : `${visible.length} result${visible.length === 1 ? "" : "s"}`}
      </div>
    </>
  );

  const RD = { createPortal: (typeof createPortal === "function" ? createPortal : (typeof window !== "undefined" && window.ReactDOM && window.ReactDOM.createPortal)) };
  const canPortal = portal && RD && RD.createPortal;

  const popState = open ? "open" : "closed";
  let popEl = null;
  if (render) {
    if (canPortal && coords) {
      popEl = RD.createPortal(
        <div className="twc-pop twc-pop--portal" ref={popRef}
          data-state={popState} data-placement={coords.flip ? "top" : "bottom"}
          style={{ position: "fixed", left: coords.left, top: coords.top, bottom: coords.bottom, width: coords.width, minWidth: coords.minWidth, maxWidth: coords.maxWidth, right: "auto", zIndex: "var(--z-floating)" }}>
          {popInner}
        </div>, document.body);
    } else if (!portal) {
      popEl = (
        <div className="twc-pop" ref={popRef} data-state={popState} data-placement={placement === "top" ? "top" : "bottom"}>
          {popInner}
        </div>
      );
    }
  }

  return (
    <div className={`twc-field ${className}`} ref={wrapRef} data-reserve-footer={reserveFooter || undefined}>
      {__twcStyles}
      {/* #639: a disabled control is barred from form submission (the native rule), so the hidden
          input that carries this value has to carry the attribute too. Rating and Slider always did;
          Select, Combobox and MultiSelect did not, and submitted a field the user could not set. */}
      {name ? <input type="hidden" name={name} value={current ?? ""} disabled={disabled || undefined} /> : null}
      {label ? (<label className="twc-field__label" htmlFor={fieldId}>{label}{required ? <span className="twc-field__req">*</span> : null}</label>) : null}
      <div className="twc-sel">
        <button type="button" id={fieldId} ref={setTriggerRef} className="twc-sel__trigger"
          disabled={disabled && !softDisabled}
          role="combobox"
          aria-activedescendant={showSearch ? undefined : activeId}
          aria-label={fallbackName}
          /* #644: the open gate. A natively disabled button never fires click at all, so these guards
             only ever matter once the attribute is gone - without them the prop would turn a refused
             control into a working one, which is #398's mistake to avoid rather than repeat.
               The consumer handler is swallowed too, not just the open: a natively disabled trigger
             never ran it, and all four reference carriers return before calling it (Button.jsx, and
             Checkbox/Switch's `if (softDisabled) { e.preventDefault(); return; }`). Running it here
             would make the prop change observable BEHAVIOUR rather than only reachability, which is
             the one thing it must not do. preventDefault matches those carriers; on type="button" it
             is inert, so it is for consistency rather than effect. */
          onClick={(e) => { if (disabled) { e.preventDefault(); return; } onClick?.(e); if (!e.defaultPrevented) setOpen((o) => !o); }}
          onKeyDown={(e) => { onKeyDown?.(e); if (!e.defaultPrevented) handleKeyDown(e); }} {...rest}
          /* #644/#646: these three go AFTER the spread, as they do on the other eight controls. Each
             value already contains the caller's - letting `rest` re-apply the raw one is the whole
             defect. aria-disabled was the one #644 left behind, on the one attribute #644 simultaneously
             gave a visual consequence; see the note on `ariaDisabled` above. */
          aria-invalid={ariaInvalid} aria-describedby={describedBy} aria-disabled={ariaDisabled}
          data-size={size} data-tone={tone} data-open={open || undefined}
          data-invalid={Boolean(error) || undefined} data-disabled={disabled || undefined}
          aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? listboxId : undefined}>
          {/* #609: data-placeholder must NOT be set for an unknown value - it paints the text in
              --color-text-subtle, and a real value in placeholder grey reads as "nothing selected",
              which is the bug restated rather than fixed. */}
          <span className="twc-sel__value" data-placeholder={shownLabel == null || undefined}>{shownLabel == null ? placeholder : shownLabel}</span>
          {clearable && (selected || hasValue) && !disabled ? (
            <span className="twc-sel__clear" aria-hidden="true" onClick={(e) => { e.stopPropagation(); clear(); }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </span>
          ) : null}
          <span className="twc-sel__chevron" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </span>
        </button>
        {popEl}
      </div>
      {error ? <span id={descId} className="twc-field__error">{error}</span> : hint ? <span id={descId} className="twc-field__hint">{hint}</span> : null}
    </div>
  );
});
