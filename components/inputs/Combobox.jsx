import React from "react";
import { useScopedStyles } from "../_styles.js";
import { useMergedRef } from "../_ref.js";
import { warnOnce } from "../_warn.js";
import { createPortal } from "react-dom";

const COMBO_CSS = `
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

.twc-cb { position: relative; }
.twc-cb__control {
  --_h: var(--control-h-md);
  display: flex; align-items: center; gap: var(--space-2); width: 100%;
  min-height: var(--_h); padding: 0 var(--space-3);
  background: var(--color-surface);
  border: var(--border-thin) solid var(--color-border); border-radius: var(--radius-md);
  transition: border-color var(--duration-fast) var(--ease-standard), box-shadow var(--duration-fast) var(--ease-standard);
}
.twc-cb__control[data-size="sm"] { --_h: var(--control-h-sm); }
.twc-cb__control[data-size="lg"] { --_h: var(--control-h-lg); }
.twc-cb__control:hover:not([data-open="true"]):not([data-disabled="true"]) { border-color: var(--color-border-strong); }
/* tone → focus/open accent (default primary; reproduces current look). */
.twc-cb__control { --_accent: var(--color-primary); --_ring: var(--ring); }
.twc-cb__control[data-tone="success"] { --_accent: var(--color-success); --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-success) 32%, transparent); }
.twc-cb__control[data-tone="warning"] { --_accent: var(--color-warning); --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-warning) 32%, transparent); }
.twc-cb__control[data-tone="danger"]  { --_accent: var(--color-danger);  --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-danger) 32%, transparent); }
.twc-cb__control[data-tone="info"]    { --_accent: var(--color-info);    --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-info) 32%, transparent); }
.twc-cb__control[data-tone="neutral"] { --_accent: var(--color-border-strong); --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-text) 14%, transparent); }
.twc-cb__control[data-open="true"] { border-color: var(--_accent); box-shadow: var(--_ring); }
.twc-cb__control[data-invalid="true"] { border-color: var(--color-danger); }
.twc-cb__control[data-disabled="true"] { background: var(--color-surface-sunken); opacity: 0.7; cursor: not-allowed; }
.twc-cb__input { flex: 1; min-width: 0; border: none; outline: none; background: transparent; font-family: inherit; font-size: var(--text-sm); color: var(--color-text); height: calc(var(--_h) - 2px); cursor: text; }
.twc-cb__input:focus, .twc-cb__input:focus-visible { outline: none; box-shadow: none; }
.twc-cb__input::placeholder { color: var(--color-text-subtle); }
/* #648: the not-allowed cursor used to live on the INPUT alone, so the chevron and the padding beside
   it still advertised themselves as ordinary (measured: this control read 'auto' where MultiSelect's
   read 'not-allowed'). It is on the control now, and re-declared on the two children that set a cursor
   of their own - the input 'text', the chevron 'pointer' - because neither inherits past its own rule.
     #646: keyed on the control's data-disabled, computed from the PROP, rather than on the input's
   aria-disabled, which a caller can forge through {...rest}. A forged attribute must not be able to
   paint a disabled appearance onto a field that still works. */
.twc-cb__control[data-disabled="true"] :is(.twc-cb__input, .twc-cb__chev) { cursor: not-allowed; }
/* #644: the one state in which this field holds focus and is NOT open. Every focus indicator in this
   component belongs to [data-open="true"] above - the input kills its own outline one rule up, because
   the ring belongs to the control rather than the box inside it - and a soft-disabled field never opens,
   so without this rule 'focusableWhenDisabled' would hand a sighted keyboard user a tab stop with no
   visible focus. Keyed on the INPUT holding focus, not :focus-within: #636 measured that the looser
   selector paints the ring when the tabIndex={-1} chevron is clicked on a PLAIN disabled field, since
   tabIndex={-1} removes an element from the tab sequence only and a click still focuses it. #648 has
   since given that chevron the mousedown guard, so the premise holds as well as being unrelied-upon.
     #646: the disabled half is the control's data-disabled, computed from the PROP - it used to be the
   input's aria-disabled, which a caller can forge through {...rest}, and a forged attribute must not be
   able to paint a soft-disabled focus ring onto a field that still works. :has(.twc-cb__input:focus)
   keeps the precision above either way: a PLAIN disabled input carries the native attribute, so it can
   never match :focus at all. */
.twc-cb__control[data-disabled="true"]:has(.twc-cb__input:focus) { box-shadow: var(--_ring); }
.twc-cb__clear, .twc-cb__chev { flex: none; display: inline-grid; place-items: center; border: none; background: transparent; color: var(--color-text-subtle); cursor: pointer; padding: 0; }
.twc-cb__clear { width: 20px; height: 20px; border-radius: var(--radius-full); }
.twc-cb__clear:hover { background: var(--color-surface-sunken); color: var(--color-text); }
.twc-cb__clear svg { width: 14px; height: 14px; }
.twc-cb__chev { transition: transform var(--duration-base) var(--ease-spring); }
.twc-cb__control[data-open="true"] .twc-cb__chev { transform: rotate(180deg); }
.twc-cb__chev svg { width: 16px; height: 16px; }

.twc-pop {
  position: absolute; z-index: var(--z-dropdown); top: calc(100% + 6px); inset-inline-start: 0; inset-inline-end: 0;
  background: var(--color-surface-raised); border: var(--border-thin) solid var(--color-border);
  border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); overflow: hidden;
  transform-origin: top; animation: twico-scale-in var(--duration-fast) var(--ease-spring);
}
.twc-pop[data-placement="top"] { top: auto; bottom: calc(100% + 6px); transform-origin: bottom; }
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
/* #300: wrapOptions — let long labels/descriptions wrap onto multiple lines instead of truncating.
   overflow-wrap: anywhere also breaks a single very long token so it can't overflow the popover edge. */
.twc-opt[data-wrap="true"] { align-items: flex-start; }
.twc-opt[data-wrap="true"] .twc-opt__label, .twc-opt[data-wrap="true"] .twc-opt__desc { overflow: visible; text-overflow: clip; white-space: normal; overflow-wrap: anywhere; }
.twc-opt__check { flex: none; color: var(--color-primary); display: inline-flex; }
.twc-opt__check svg { width: 16px; height: 16px; }
.twc-pop__empty { padding: 14px 12px; text-align: center; font-size: var(--text-sm); color: var(--color-text-subtle); }
.twc-opt[data-disabled="true"] { opacity: 0.45; cursor: not-allowed; pointer-events: none; }
.twc-pop__loading { display: flex; align-items: center; justify-content: center; gap: var(--space-2); padding: 14px 12px; font-size: var(--text-sm); color: var(--color-text-muted); }
.twc-pop__spinner { width: 15px; height: 15px; border-radius: var(--radius-full); border: 2px solid var(--color-border); border-top-color: var(--color-primary); animation: twico-spin 0.7s linear infinite; }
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
function matches(o, q) {
  if (!q) return true;
  const s = q.toLowerCase();
  return o.label.toLowerCase().includes(s) || (o.description && o.description.toLowerCase().includes(s));
}
function ensureVisible(list, el) {
  if (!list || !el) return;
  const top = el.offsetTop, bottom = top + el.offsetHeight;
  if (top < list.scrollTop) list.scrollTop = top - 4;
  else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight + 4;
}

export const Combobox = /*#__PURE__*/ React.forwardRef(function Combobox({
  label, hint, error, required = false, size = "md", tone = "primary",
  placeholder = "Select…", options, value, defaultValue = null, defaultQuery,
  onChange, clearable = false, disabled = false, focusableWhenDisabled = false,
  placement = "bottom", portal = true, minWidth = 0,
  onInputChange, onQueryChange, onOpenChange, filter, loading = false, emptyText = "No results found", name,
  virtualized: virtualizedProp = false, overscan = 8, wrapOptions = false, renderOption,
  id, className = "", onFocus, onKeyDown, reserveFooter = false, ...rest
}, ref) {
  const __twcStyles = useScopedStyles("twc-combo-styles", COMBO_CSS);
  // #300/#326: wrapped OR custom-rendered option rows are variable-height, which the fixed-row-height
  // virtualization can't measure — so both take precedence over virtualized (and we flag the conflict in dev).
  if (virtualizedProp && (wrapOptions || renderOption)) warnOnce("combobox-var-height-virtualized", "twico-ui Combobox: `wrapOptions`/`renderOption` disable `virtualized` — those rows aren't a fixed height.");
  const virtualized = virtualizedProp && !wrapOptions && !renderOption;

  const groups = React.useMemo(() => normalizeGroups(options), [options]);
  const flat = React.useMemo(() => groups.flatMap((g) => g.options), [groups]);
  const autoId = React.useId();
  const fieldId = id || autoId;
  const [internal, setInternal] = React.useState(defaultValue);
  const current = value !== undefined ? value : internal;
  const selected = flat.find((o) => o.value === current);

  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const [coords, setCoords] = React.useState(null);
  const [scrollTop, setScrollTop] = React.useState(0); // #92: virtualization scroll offset
  const [listH, setListH] = React.useState(260);
  const wrapRef = React.useRef(null);
  const controlRef = React.useRef(null);
  const inputRef = React.useRef(null);
  // #490: inputRef drives focus and caret handling; merge rather than displace it.
  const setInputRef = useMergedRef(inputRef, ref);
  const popRef = React.useRef(null);
  const listRef = React.useRef(null);
  const activeRef = React.useRef(null);

  // #611: parity with MultiSelect. Combobox hosts were already covered - #425's onOpenChange fires on
  // every open-close transition and the query invariant here is that query === "" whenever open is
  // false, so every non-typed change is paired with an open transition and a pick is distinguishable
  // (onChange then onOpenChange(false)) from a dismissal (onOpenChange(false) alone). onQueryChange
  // lands anyway because a stated reason beats an inference, and because the pair should not differ.
  // onInputChange is untouched: it still means "the user typed".
  const queryRef = React.useRef(query); queryRef.current = query;
  const onQueryChangeRef = React.useRef(onQueryChange); onQueryChangeRef.current = onQueryChange;
  const setQ = React.useCallback((next, reason) => {
    if (queryRef.current === next) return;
    queryRef.current = next;
    setQuery(next);
    onQueryChangeRef.current?.(next, reason);
  }, []);

  // Filtered groups + flat visible list. #88: `filter === false` skips client filtering
  // (server-ranked); a function replaces the default `matches`.
  const fGroups = React.useMemo(() => {
    const q = query.trim();
    const fn = filter === false ? null : (typeof filter === "function" ? filter : matches);
    return groups.map((g) => ({ group: g.group, options: fn ? g.options.filter((o) => fn(o, q)) : g.options })).filter((g) => g.options.length);
  }, [groups, query, filter]);
  const visible = React.useMemo(() => fGroups.flatMap((g) => g.options), [fGroups]);

  // #92: option-list virtualization (opt-in). Flat row model (group headers + options)
  // with estimated heights + cumulative offsets, keyed by the option's index in `visible`
  // so aria-activedescendant / keyboard indexing spans the FULL list.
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

  // #90: next non-disabled option index (no wrap), else stay.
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

  // Portal mode: measure the control and pin the popover with fixed positioning so
  // it escapes any clipping/scrolling ancestor. Auto-flips up when there isn't
  // enough room below (same logic as Select).
  const place = React.useCallback(() => {
    const el = controlRef.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    const below = vh - r.bottom;
    const flip = placement === "top" || (below < 260 && r.top > below);
    // Menu width is a FLOOR, not an exact cap - see Select. An option row's check column and padding leave the
    // menu less room for a label than the trigger has, so an exactly-matched menu ellipsised text the
    // trigger itself displayed in full.
    setCoords({ left: r.left, width: "auto", minWidth: Math.max(r.width, minWidth),
      maxWidth: Math.max(160, window.innerWidth - r.left - 8),
      top: flip ? undefined : Math.round(r.bottom + 6),
      bottom: flip ? Math.round(vh - r.top + 6) : undefined, flip });
  }, [placement, minWidth]);

  React.useEffect(() => {
    if (!open || !portal) return;
    place();
    const onMove = () => place();
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    // Re-place when the trigger itself resizes (a resized Datatable cell/column while the menu is open) —
    // no window event fires for that, so the portaled menu's matched width/position would go stale.
    let ro;
    const rt = controlRef.current;
    if (rt && typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(onMove); ro.observe(rt); }
    return () => { window.removeEventListener("scroll", onMove, true); window.removeEventListener("resize", onMove); ro?.disconnect(); };
  }, [open, portal, place]);

  React.useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (wrapRef.current && wrapRef.current.contains(e.target)) return;
      if (popRef.current && popRef.current.contains(e.target)) return;
      close();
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
  // #425: fire onOpenChange on every open↔close transition (an effect catches every path — openMenu, typing,
  // close(), chevron), so a host staging the typed query as a cell-editor draft can withdraw it when close()
  // silently resets the query. Skips the mount (no spurious `false`).
  const onOpenChangeRef = React.useRef(onOpenChange); onOpenChangeRef.current = onOpenChange;
  const prevOpenRef = React.useRef(open);
  React.useEffect(() => { if (prevOpenRef.current !== open) { prevOpenRef.current = open; onOpenChangeRef.current?.(open); } }, [open]);
  // #95: on open, highlight the currently-selected option (runs after the [query] reset so it wins).
  // #425: index into the FILTERED `visible` list, not the unfiltered `flat` — a seeded `defaultQuery` may
  // narrow `visible`, and `active` is a `visible` index everywhere it's read (Enter commits `visible[active]`,
  // aria-activedescendant, arrow-key bounds). Falls back to 0 when the selected option isn't in the filtered list.
  React.useEffect(() => {
    if (!open) return;
    const idx = visible.findIndex((o) => o.value === current);
    setActive(idx >= 0 ? idx : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  React.useEffect(() => {
    if (!open || !virtualized) return;
    const el = listRef.current; if (el && el.clientHeight) setListH(el.clientHeight);
  }, [open, virtualized]);

  React.useEffect(() => {
    if (!open) return;
    if (!virtualized) { ensureVisible(listRef.current, activeRef.current); return; }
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

  function openMenu() {
    if (disabled) return;
    // #425: seed the input with defaultQuery on open (caret at end) so a host can pre-fill the search
    // (e.g. a cell editor opening with the current value staged). This is not the input's onChange, so
    // it still never emits onInputChange - it's a seed, not a user-typed change. #611's onQueryChange
    // DOES report it, with reason "seed", because the box really does now read defaultQuery.
    const seed = defaultQuery || "";
    setQ(seed, "seed"); // #611: onQueryChange DOES report the seed - the box really does now read it
    setOpen(true);
    if (seed) requestAnimationFrame(() => { const el = inputRef.current; if (el) el.setSelectionRange(seed.length, seed.length); });
  }
  function close(reason = "close") { setOpen(false); setQ("", reason); }
  function commit(v) {
    if (disabled) return; // #342: a disabled control must never clear/change its value
    const o = flat.find((x) => x.value === v);
    if (o && o.disabled) return; // #90
    if (value === undefined) setInternal(v);
    onChange?.(v); close("select");
  }
  function handleKeyDown(e) {
    // #644: a natively disabled input receives no keydown at all, so this guard only ever matters once
    // `focusableWhenDisabled` has taken the attribute off - and then every key must still be refused.
    if (disabled) return;
    if (e.key === "ArrowDown") { e.preventDefault(); if (!open) { openMenu(); return; } setActive((a) => nextEnabled(a, 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => nextEnabled(a, -1)); }
    else if (e.key === "Enter") { e.preventDefault(); if (open && visible[active]) commit(visible[active].value); }
    else if (e.key === "Escape") { if (open) { e.preventDefault(); close(); } } // #389/#412: close the list (keeping focus in the input, WAI-ARIA combobox); never blur; when closed let Escape bubble
    // #94: Backspace on an empty input clears the current selection (parity with MultiSelect).
    else if (e.key === "Backspace" && !query && shownLabel != null) { e.preventDefault(); commit(null); } // #609: an unknown value is clearable too
  }

  // #609: a value with no matching option used to render an EMPTY input - indistinguishable from
  // nothing selected, while the value stayed in the host's state. Fall back to the raw value. ""
  // is excluded because an option whose value is "" is how FilterBar spells "Any".
  const shownLabel = selected ? selected.label : (current != null && current !== "" ? String(current) : null);
  const displayValue = open ? query : (shownLabel == null ? "" : shownLabel);
  const listboxId = `${fieldId}-listbox`;
  const optionId = (i) => `${fieldId}-opt-${i}`;
  const activeId = open && visible[active] ? optionId(active) : undefined;
  const descId = `${fieldId}-desc`;
  // #644: as in Select - `aria-describedby` is a space-separated id list, so a caller's value merges
  // with the hint/error id instead of replacing it, and the merged value is written AFTER `{...rest}`.
  // See the longer note in Select.jsx; these two were the only controls of ten that did neither.
  const describedBy = [error || hint ? descId : null, rest["aria-describedby"]]
    .filter(Boolean).join(" ") || undefined;
  // #644/#72: and aria-invalid, which had the identical cause here - a real `error` forces true.
  const ariaInvalid = error ? true : (rest["aria-invalid"] ?? undefined);
  // #644: `focusableWhenDisabled` reaches the second of the two controls that lacked it, so a `Tooltip`
  // explaining why a disabled Combobox is refused is reachable from the keyboard. Shaped exactly like
  // MultiSelect's #636 - this is also a text-entry carrier, so it needs `readOnly` beside the
  // `aria-disabled`: paste, drop, IME composition and the browser's own autofill all reach a live text
  // field without passing through a keydown. Every refusal is unchanged: `openMenu` and `commit` test
  // the `disabled` PROP, which this prop does not touch. The `onChange` gate below is the one exception
  // and tests `softDisabled` on purpose - `readOnly` is written before the spread so a caller can switch
  // it off, and the gate is what holds "a disabled field's query cannot change" when they do; a plain
  // disabled field has no live input to fire onChange at all, so keying it on the prop would be dead code.
  const softDisabled = disabled && focusableWhenDisabled;
  // #646: both of these used to sit BEFORE the spread so a caller passing either directly would win,
  // which also let a caller switch them off on a field that refuses everything - measured, `<Combobox
  // disabled focusableWhenDisabled aria-disabled={false}>` announced itself ENABLED to assistive tech
  // while carrying no native attribute either. Same merge rule as `ariaInvalid` above: twico's own
  // POSITIVE state wins, a caller's value passes through only where twico has no state to assert. See
  // the longer note in MultiSelect.jsx. The onChange gate below is unchanged and still tests
  // `softDisabled`: `readonly` is the platform's refusal, the gate is this component's, and a live text
  // field that paste, drop, IME and autofill all reach without a keydown is worth guarding twice.
  const ariaDisabled = softDisabled ? true : (rest["aria-disabled"] ?? undefined);
  const readOnlyAttr = softDisabled ? true : (rest.readOnly ?? undefined);

  // #326: renamed from renderOption to free that name for the new prop (which controls the row BODY).
  const renderRow = (o, idx) => {
    const isSel = o.value === current;
    return (
      <button key={o.value} id={optionId(idx)} type="button" className="twc-opt" role="option" aria-selected={isSel}
        ref={idx === active ? activeRef : null}
        disabled={o.disabled || undefined} aria-disabled={o.disabled || undefined} data-disabled={o.disabled || undefined}
        data-selected={isSel || undefined} data-active={idx === active || undefined} data-wrap={wrapOptions || undefined}
        onMouseEnter={() => { if (!o.disabled) setActive(idx); }} onMouseDown={(e) => e.preventDefault()} onClick={() => commit(o.value)}>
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

  // #92: window the rows intersecting [scrollTop, scrollTop+listH] padded by `overscan`.
  let vTop = 0, vBottom = 0, vShown = rows;
  if (virtualized && rows.length) {
    const winTop = scrollTop - overscan * rowH;
    const winBottom = scrollTop + listH + overscan * rowH;
    vShown = rows.filter((r) => r.top + r.h > winTop && r.top < winBottom);
    vTop = vShown.length ? vShown[0].top : 0;
    vBottom = vShown.length ? totalH - (vShown[vShown.length - 1].top + vShown[vShown.length - 1].h) : totalH;
  }

  let counter = -1;
  // #459: the listbox role sits on the options list itself, not on the popover wrapper - so the
  // input's aria-controls names the element it genuinely controls (on the wrapper it resolved to a
  // plain container) and the listbox owns only list content. Matches Select and MultiSelect.
  const popInner = (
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
  );

  const RD = { createPortal: (typeof createPortal === "function" ? createPortal : (typeof window !== "undefined" && window.ReactDOM && window.ReactDOM.createPortal)) };
  const canPortal = portal && RD && RD.createPortal;

  let popEl = null;
  if (open) {
    if (canPortal && coords) {
      popEl = RD.createPortal(
        <div className="twc-pop twc-pop--portal" ref={popRef}
          data-placement={coords.flip ? "top" : "bottom"}
          style={{ position: "fixed", left: coords.left, top: coords.top, bottom: coords.bottom, width: coords.width, minWidth: coords.minWidth, maxWidth: coords.maxWidth, right: "auto", zIndex: "var(--z-floating)" }}>
          {popInner}
        </div>, document.body);
    } else if (!portal) {
      popEl = (
        <div className="twc-pop" ref={popRef} data-placement={placement === "top" ? "top" : undefined}>
          {popInner}
        </div>
      );
    }
  }

  return (
    <div className={`twc-field ${className}`} ref={wrapRef} data-reserve-footer={reserveFooter || undefined}>
      {__twcStyles}
      {/* #639: as in Select - a disabled control is barred from submission, so the hidden input
          carrying the value is disabled with it. */}
      {name ? <input type="hidden" name={name} value={current ?? ""} disabled={disabled || undefined} /> : null}
      {label ? (<label className="twc-field__label" htmlFor={fieldId}>{label}{required ? <span className="twc-field__req">*</span> : null}</label>) : null}
      <div className="twc-cb">
        <div className="twc-cb__control" ref={controlRef} data-size={size} data-tone={tone} data-open={open || undefined} data-invalid={Boolean(error) || undefined} data-disabled={disabled || undefined}
             onClick={() => { if (!disabled) { inputRef.current?.focus(); if (!open) openMenu(); } }}>
          <input
            ref={setInputRef} id={fieldId} className="twc-cb__input" role="combobox"
            aria-activedescendant={activeId}
            placeholder={shownLabel != null && !open ? shownLabel : placeholder} /* #609: names the input, so it carries the fallback too */
            value={displayValue} disabled={disabled && !softDisabled}
            onFocus={(e) => { onFocus?.(e); if (!open) openMenu(); }}
            onChange={(e) => { if (softDisabled) return; setQ(e.target.value, "input"); setOpen(true); onInputChange?.(e.target.value); }}
            onKeyDown={(e) => { onKeyDown?.(e); if (!e.defaultPrevented) handleKeyDown(e); }}
            {...rest}
            /* #644/#646: all four after the spread, so the merged values win - see the note on
               `describedBy` above. `openMenu` already refuses on the `disabled` prop, so focus does not
               open a soft-disabled field. Both aria-disabled and readOnly carry a state and a screen
               reader may announce both, which is true of this field; exactly how that sounds in NVDA or
               VoiceOver is NOT measured here either - axe-core has no rule separating the shapes. Same
               unverified note as MultiSelect. */
            aria-invalid={ariaInvalid} aria-describedby={describedBy}
            aria-disabled={ariaDisabled} readOnly={readOnlyAttr}
            aria-expanded={open} aria-autocomplete="list" aria-controls={open ? listboxId : undefined}
          />
          {clearable && shownLabel != null && !open && !disabled ? (
            <button type="button" className="twc-cb__clear" aria-label="Clear" onClick={(e) => { e.stopPropagation(); commit(null); }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          ) : null}
          {/* #648: the chevron had no disabled guard of any kind. `openMenu` refuses on the `disabled`
              prop, so the menu did stay shut - but `focus()` ran unconditionally, and once #644 gave this
              field a soft-disabled focus ring there was finally something for that call to paint: a refused
              Combobox answered a chevron click with the same ring as a working one, differing only in that
              no list appeared. MultiSelect has guarded this exact button since #636 and this is that pair.
              `onMouseDown` is the half that matters for a pointer - focus lands on mousedown, before click -
              and tabIndex={-1} removes the button from the tab SEQUENCE only, so a click still focuses it. */}
          <button type="button" className="twc-cb__chev" aria-label="Toggle" tabIndex={-1}
                  onMouseDown={(e) => { if (disabled) e.preventDefault(); }}
                  onClick={(e) => { e.stopPropagation(); if (!disabled) { open ? close() : openMenu(); inputRef.current?.focus(); } }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
        </div>

        {popEl}
      </div>
      {error ? <span id={descId} className="twc-field__error">{error}</span> : hint ? <span id={descId} className="twc-field__hint">{hint}</span> : null}
    </div>
  );
});
