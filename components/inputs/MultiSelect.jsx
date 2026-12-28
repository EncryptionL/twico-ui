import React from "react";
import { useScopedStyles } from "../_styles.js";
import { useMergedRef } from "../_ref.js";
import { useFallbackName } from "../_name.js";
import { warnOnce } from "../_warn.js";
import { createPortal } from "react-dom";

const MULTI_CSS = `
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

.twc-ms { position: relative; }
.twc-ms__control {
  --_h: var(--control-h-md);
  display: flex; align-items: center; flex-wrap: wrap; gap: 5px; width: 100%;
  min-height: var(--_h); padding: 5px var(--space-3); cursor: text;
  background: var(--color-surface); border: var(--border-thin) solid var(--color-border); border-radius: var(--radius-md);
  transition: border-color var(--duration-fast) var(--ease-standard), box-shadow var(--duration-fast) var(--ease-standard);
}
.twc-ms__control[data-size="sm"] { --_h: var(--control-h-sm); }
.twc-ms__control[data-size="lg"] { --_h: var(--control-h-lg); }
.twc-ms__control:hover:not([data-open="true"]):not([data-disabled="true"]) { border-color: var(--color-border-strong); }
/* tone → focus/open accent + selected-chip color (default primary; reproduces current look). */
.twc-ms__control { --_accent: var(--color-primary); --_ring: var(--ring); --_accent-subtle: var(--color-primary-subtle); --_accent-subtle-fg: var(--color-primary-subtle-fg); }
.twc-ms__control[data-tone="success"] { --_accent: var(--color-success); --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-success) 32%, transparent); --_accent-subtle: var(--color-success-subtle); --_accent-subtle-fg: var(--color-success-subtle-fg); }
.twc-ms__control[data-tone="warning"] { --_accent: var(--color-warning); --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-warning) 32%, transparent); --_accent-subtle: var(--color-warning-subtle); --_accent-subtle-fg: var(--color-warning-subtle-fg); }
.twc-ms__control[data-tone="danger"]  { --_accent: var(--color-danger);  --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-danger) 32%, transparent); --_accent-subtle: var(--color-danger-subtle); --_accent-subtle-fg: var(--color-danger-subtle-fg); }
.twc-ms__control[data-tone="info"]    { --_accent: var(--color-info);    --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-info) 32%, transparent); --_accent-subtle: var(--color-info-subtle); --_accent-subtle-fg: var(--color-info-subtle-fg); }
.twc-ms__control[data-tone="neutral"] { --_accent: var(--color-border-strong); --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-text) 14%, transparent); --_accent-subtle: var(--color-surface-sunken); --_accent-subtle-fg: var(--color-text-muted); }
.twc-ms__control[data-open="true"] { border-color: var(--_accent); box-shadow: var(--_ring); }
.twc-ms__control[data-invalid="true"] { border-color: var(--color-danger); }
.twc-ms__control[data-disabled="true"] { background: var(--color-surface-sunken); opacity: 0.7; cursor: not-allowed; }
/* #648 (same gap, found by census rather than reported): the control reads not-allowed, but the two
   children that declare a cursor of their own - the input 'text', the chevron 'pointer' - do not
   inherit past their own rule, so the chevron a disabled field refuses still looked clickable. This
   file was the reference the Combobox fix was measured against; it had the same hole one level in. */
.twc-ms__control[data-disabled="true"] :is(.twc-ms__input, .twc-ms__chev) { cursor: not-allowed; }
/* #636: the one state in which this field holds focus and is NOT open. Every focus indicator in this
   component belongs to [data-open="true"] above - the input kills its own outline and box-shadow two
   rules down, deliberately, because the ring belongs to the control rather than to the box inside it -
   and a soft-disabled field never opens. Without this rule focusableWhenDisabled would hand a
   sighted keyboard user a tab stop with NO visible focus, which is a 2.4.7 failure created by the
   prop meant to help them.
     Keyed on the INPUT holding focus, not on focus anywhere inside the control. The first version of
   this rule was [data-disabled="true"]:focus-within, justified in this comment by the claim that
   nothing else inside a disabled control can hold focus to trigger it falsely - chip-x and clear are
   not rendered while disabled, and the chevron and the pill are both tabIndex={-1}. That was wrong,
   and wrong in a file that records why 560 lines below: tabIndex={-1} removes an element from the TAB
   sequence only, and a click still focuses it. The pill escapes because of its onMouseDown
   preventDefault (see the #624 note down there), which the chevron did not have. Measured: clicking
   the chevron of a PLAIN disabled field - no focusableWhenDisabled anywhere - parked focus on it and
   painted the full rgb(99, 102, 241) 0 0 0 3px ring on a field that refuses focus, where before this
   rule it painted none. The chevron now carries the same mousedown guard, so the premise is true as
   well as unrelied-upon; the selector no longer depends on it either way.
     #646: the disabled half is the control's data-disabled, computed from the PROP. It used to be
   aria-disabled on .twc-ms__input, which IS the soft-disabled marker and so needed no new attribute -
   but a caller can forge that attribute through {...rest}, and a forged one must not be able to paint
   a soft-disabled focus ring onto a working field. The :has(:focus) half is unchanged, and a PLAIN
   disabled input carries the native attribute, so it can never match :focus at all.
   Measured across the four states that matter - {plain, soft} x {focus the input, click the chevron} -
   this paints the ring in exactly one of them; the :focus-within version painted it in three.
   Numbers in docs/qa-notes/MultiSelect.md.
     box-shadow ONLY, deliberately. The open-state rule above also tints the border, but it ties with
   [data-invalid="true"] on specificity and loses to it on source order, so an invalid field keeps its
   danger border while open. This rule carries one more pseudo-class and would therefore WIN that tie,
   repainting an invalid disabled field's border accent the moment it took focus. The ring is the whole
   focus indicator anyway - measured identical with and without the border declaration - so dropping it
   keeps the invalid border exactly where the open state leaves it. */
.twc-ms__control[data-disabled="true"]:has(.twc-ms__input:focus) { box-shadow: var(--_ring); }
.twc-ms__chip {
  display: inline-flex; align-items: center; gap: 5px; padding: 2px 4px 2px 9px; height: 24px;
  background: var(--_accent-subtle); color: var(--_accent-subtle-fg);
  border-radius: var(--radius-full); font-size: var(--text-xs); font-weight: var(--font-semibold);
}
.twc-ms__control[data-disabled="true"] .twc-ms__chip { padding-inline-end: 9px; } /* #342: no ✕ → symmetric pad */
.twc-ms__chip-x { display: inline-grid; place-items: center; width: 16px; height: 16px; border: none; padding: 0; background: transparent; color: inherit; cursor: pointer; border-radius: var(--radius-full); opacity: 0.7; }
.twc-ms__chip-x:hover { opacity: 1; background: color-mix(in srgb, currentColor 18%, transparent); }
.twc-ms__chip-x svg { width: 12px; height: 12px; }
.twc-ms__input { flex: 1; min-width: 70px; border: none; outline: none; background: transparent; font-family: inherit; font-size: var(--text-sm); color: var(--color-text); height: 24px; cursor: text; }
.twc-ms__input:focus, .twc-ms__input:focus-visible { outline: none; box-shadow: none; }
.twc-ms__input::placeholder { color: var(--color-text-subtle); }
.twc-ms__chev { flex: none; display: inline-grid; place-items: center; border: none; background: transparent; color: var(--color-text-subtle); cursor: pointer; padding: 0; transition: transform var(--duration-base) var(--ease-spring); }
.twc-ms__control[data-open="true"] .twc-ms__chev { transform: rotate(180deg); }
.twc-ms__chev svg { width: 16px; height: 16px; }
.twc-ms__clear { flex: none; display: inline-grid; place-items: center; width: 20px; height: 20px; border: none; background: transparent; padding: 0; border-radius: var(--radius-full); color: var(--color-text-subtle); cursor: pointer; }
.twc-ms__clear:hover { background: var(--color-surface-sunken); color: var(--color-text); }
.twc-ms__clear svg { width: 14px; height: 14px; }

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
.twc-opt__box {
  flex: none; width: 18px; height: 18px; display: grid; place-items: center;
  border: var(--border-medium) solid var(--color-border-strong); border-radius: var(--radius-sm);
  color: var(--color-primary-fg); transition: background-color var(--duration-fast), border-color var(--duration-fast);
}
.twc-opt[data-selected="true"] .twc-opt__box { background: var(--color-primary); border-color: var(--color-primary); }
.twc-opt__box svg { width: 12px; height: 12px; opacity: 0; }
.twc-opt[data-selected="true"] .twc-opt__box svg { opacity: 1; }
.twc-opt__main { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1; }
.twc-opt__label { line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.twc-opt__desc { font-size: var(--text-xs); color: var(--color-text-muted); line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
/* #326: optional leading icon/swatch + trailing (right-aligned) hint on an option. */
.twc-opt__icon { flex: none; display: inline-flex; align-items: center; color: var(--color-text-muted); }
.twc-opt__icon svg { width: 16px; height: 16px; }
.twc-opt__hint { flex: none; margin-inline-start: auto; padding-inline-start: var(--space-2); color: var(--color-text-muted); font-size: var(--text-xs); white-space: nowrap; }
.twc-pop__empty { padding: 14px 12px; text-align: center; font-size: var(--text-sm); color: var(--color-text-subtle); }
.twc-opt[data-disabled="true"] { opacity: 0.45; cursor: not-allowed; pointer-events: none; }
.twc-pop__loading { display: flex; align-items: center; justify-content: center; gap: var(--space-2); padding: 14px 12px; font-size: var(--text-sm); color: var(--color-text-muted); }
.twc-pop__spinner { width: 15px; height: 15px; border-radius: var(--radius-full); border: 2px solid var(--color-border); border-top-color: var(--color-primary); animation: twico-spin 0.7s linear infinite; }
/* #624: the pill is a real button now, so it carries the button resets (font, border, cursor). It does
   NOT carry a focus ring - see #632 below. Height matches .twc-ms__chip at 24px: it is the WCAG 2.5.8
   minimum on the block axis, and the old 18px pill sat visibly short beside the chips it summarises. */
.twc-ms__more { flex: none; align-self: center; display: inline-flex; align-items: center; height: 24px; font-family: inherit; font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-text-muted); background: var(--color-surface-sunken); border: none; border-radius: var(--radius-sm); padding: 0 7px; cursor: pointer; transition: background-color var(--duration-fast) var(--ease-standard), color var(--duration-fast) var(--ease-standard); }
.twc-ms__more:hover { color: var(--color-text); background: color-mix(in srgb, var(--color-text) 12%, var(--color-surface-sunken)); }
/* #632: no :focus-visible rule here. The pill is tabIndex={-1} AND prevents the default on mousedown,
   so nothing can focus the element such a rule would style - it shipped in 1.63.0 styling a state the
   same commit made unreachable. The expansion is driven from the input's own keydown (F2), so the ring
   belongs to the input, which already has one. Deleted rather than made reachable: reachable means a
   second tab stop in the field, which is the one thing #99 says a fix here must not add. */
/* #610: the labels hidden behind the +N pill, for assistive tech. Out of flow, so it is not a flex item
   of the control and consumes none of its gap - it cannot move a pixel. Written as a local rule rather
   than by importing VisuallyHidden, because CLAUDE.md section 5 enumerates the cross-component imports
   a component may make and MultiSelect is not on that list. */
.twc-ms__sr { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; border: 0; }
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

export const MultiSelect = /*#__PURE__*/ React.forwardRef(function MultiSelect({
  label, hint, error, required = false, size = "md", tone = "primary",
  placeholder = "Select…", options, value, defaultValue = [],
  onChange, clearable = false, disabled = false, focusableWhenDisabled = false, placement = "bottom", portal = true, minWidth = 0,
  loading = false, emptyText = "No results found", name, max, maxTagCount,
  filter, onInputChange, onQueryChange, onOpenChange,
  virtualized: virtualizedProp = false, overscan = 8, renderOption,
  id, className = "", onFocus, onKeyDown, reserveFooter = false, ...rest
}, ref) {
  const __twcStyles = useScopedStyles("twc-ms-styles", MULTI_CSS);
  // #326: custom-rendered rows are variable-height, which the fixed-row-height virtualization can't measure.
  if (virtualizedProp && renderOption) warnOnce("multiselect-renderoption-virtualized", "twico-ui MultiSelect: `renderOption` disables `virtualized` — custom rows aren't a fixed height.");
  // #636: the prop buys a tab stop so F2 can reach the `+N more` pill, and `hiddenOpts` is derived from
  // `maxTagCount` alone - so with no `maxTagCount` there is never a pill, F2 is inert on every render,
  // and the field is a permanently dead tab stop. Keyed on the STATIC config, not on whether the chips
  // currently overflow: a field with maxTagCount={2} and two chips is one selection away from needing
  // this, so warning on today's value would fire on correct code. Not gated on `disabled` either - the
  // misconfiguration is the missing prop, which does not change when the field toggles.
  if (focusableWhenDisabled && maxTagCount == null)
    warnOnce("multiselect-focusable-without-maxtagcount", "twico-ui MultiSelect: `focusableWhenDisabled` keeps a disabled field in the tab order so `F2` can open the `+N more` pill, but without `maxTagCount` there is no pill to open — F2 is inert and the tab stop leads nowhere. Set `maxTagCount`, or drop the prop.");
  const virtualized = virtualizedProp && !renderOption;

  // #636: `focusableWhenDisabled` renders aria-disabled instead of the native attribute, so the field
  // keeps its tab stop. Same name and semantics as Button/IconButton (#398) and Checkbox/Radio/Switch
  // (#585); MultiSelect is the first TEXT-entry control in the library to carry it, which is where the
  // prop stops being only about reaching a wrapping Tooltip's explanation.
  //   The case is #632's F2. That commit gave a sighted keyboard user the only route they have to the
  // `+N more` pill's contents, and a native `disabled` input takes no focus - so it is also the one
  // route `disabled` closes, on the state the pill is most useful in, since "show the selection, don't
  // let it be changed" is the usual reason to disable a multi-select at all. The pointer and hover
  // routes (the pill carries no `disabled` of its own) and the AT route (#610's summary, still in the
  // accessibility tree) already worked while disabled; this closes the fourth.
  //   Opt-in rather than automatic on `maxTagCount`, because re-entering the tab order is a real
  // behaviour change to `disabled` and every other soft-disabled control here asks first.
  //   `disabled` stays TRUE throughout, and that is what keeps this safe rather than the gates below:
  // `commit()` is gated on it (#342), so no path reachable from a soft-disabled field can change the
  // value even if a gate is missed.
  //   Shape checked with axe-core 4.14.1 against five hand-written candidates - native `disabled`,
  // `aria-disabled`, `aria-disabled`+`readonly`, `readonly` alone, `aria-disabled`+`aria-readonly`.
  // All five PASS aria-allowed-attr, aria-required-attr and aria-valid-attr-value on the combobox
  // (confirmed the rules run on this input rather than being inapplicable), and axe reports nothing
  // that separates them. So axe cleared `aria-disabled` on role=combobox; it did not pick between the
  // five. The choice of which is argued at the input element below, not measured.
  const softDisabled = disabled && focusableWhenDisabled;
  // #646: these two used to sit BEFORE the spread so a caller passing either directly would win. That
  // let a caller switch them off on a field that refuses everything - measured, `<MultiSelect disabled
  // focusableWhenDisabled aria-disabled={false}>` announced itself ENABLED to assistive tech while
  // carrying no native attribute either, on all eight carriers of this prop. Same merge rule as
  // `ariaInvalid`: twico's own POSITIVE state wins, and a caller's value passes through only where twico
  // has no state to assert. That keeps the #582 channel open (CardGrid hands a Checkbox a bare
  // `aria-disabled` for a refused card) and keeps `readOnly` an ordinary prop on an ENABLED field; the
  // one thing it can no longer do is come off a soft-disabled one. The onChange gate below stays either
  // way - `readonly` is the platform's refusal and the gate is this component's, and a text field that
  // paste, drop, IME and autofill all reach without a keydown is worth guarding twice.
  const ariaDisabled = softDisabled ? true : (rest["aria-disabled"] ?? undefined);
  const readOnlyAttr = softDisabled ? true : (rest.readOnly ?? undefined);

  const groups = React.useMemo(() => normalizeGroups(options), [options]);
  const flat = React.useMemo(() => groups.flatMap((g) => g.options), [groups]);
  const autoId = React.useId();
  const fieldId = id || autoId;
  const [internal, setInternal] = React.useState(defaultValue);
  const selected = value !== undefined ? value : internal;

  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const [coords, setCoords] = React.useState(null);
  const [scrollTop, setScrollTop] = React.useState(0); // #92: virtualization scroll offset
  const [listH, setListH] = React.useState(260);
  const wrapRef = React.useRef(null);
  const controlRef = React.useRef(null);
  const inputRef = React.useRef(null);
  // #490: inputRef drives focus and the token-removal keyboard path; merge rather than displace it.
  const setInputRef = useMergedRef(inputRef, ref);
  const popRef = React.useRef(null);
  const listRef = React.useRef(null);
  const activeRef = React.useRef(null);

  // #611: onInputChange fires from exactly one place - the input's own onChange - but the component
  // clears `query` itself in FOUR others (a pick or un-pick, Escape, click-away, and the Clear-all
  // button, which the issue's own table misses). A host keeping its own copy of the query therefore
  // desynced on the commonest gesture there is: the user picks, our box empties, and the host still
  // believes the old text is in it. onInputChange cannot simply be made to fire on those, because
  // twico's OWN Datatable (AsyncFilterValue) is written as the handler the issue predicts -
  // onInputChange -> debounced loadValueOptions - so firing it on the clears would issue a server
  // request after every pick and replace the option list under the user's cursor mid-multi-pick. That
  // is breaking by frequency, not by signature, for everyone who followed our documented recipe.
  // So onInputChange keeps its exact meaning (the user typed) and onQueryChange is the superset, with
  // a reason saying who did it. The change-guard is not an optimisation: without it, Escape on an
  // already-empty box, and a pick with nothing typed, would both emit a phantom ("").
  const queryRef = React.useRef(query); queryRef.current = query;
  const onQueryChangeRef = React.useRef(onQueryChange); onQueryChangeRef.current = onQueryChange;
  const setQ = React.useCallback((next, reason) => {
    if (queryRef.current === next) return;
    queryRef.current = next;
    setQuery(next);
    onQueryChangeRef.current?.(next, reason);
  }, []);
  // Parity with Combobox's #425 effect, which MultiSelect simply never got - the one observable in the
  // pair that was missing. An effect catches every path (focus, typing, chevron, Escape, click-away);
  // the mount is skipped so no spurious `false` fires. NOTE this is NOT the answer to #611 on its own:
  // the chevron toggles `open` WITHOUT clearing the query, so on MultiSelect a close does not imply an
  // empty box, and it misses the pick, the chip-x and Clear-all entirely - 2 of the 4 clear sites.
  const onOpenChangeRef = React.useRef(onOpenChange); onOpenChangeRef.current = onOpenChange;
  const prevOpenRef = React.useRef(open);
  React.useEffect(() => { if (prevOpenRef.current !== open) { prevOpenRef.current = open; onOpenChangeRef.current?.(open); } }, [open]);

  // #208: `filter={false}` shows options as-is (server-ranked async results); a function replaces
  // the default label/description matcher; otherwise the built-in local `matches` filter runs.
  const fGroups = React.useMemo(() => {
    const q = query.trim();
    const fn = filter === false ? null : typeof filter === "function" ? filter : matches;
    return groups
      .map((g) => ({ group: g.group, options: fn ? g.options.filter((o) => fn(o, q)) : g.options }))
      .filter((g) => g.options.length);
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

  // #98: once the max cap is hit, unselected options become non-selectable (discoverable, not silent).
  const capReached = max != null && (value !== undefined ? value : internal).length >= max;
  const isOptDisabled = (o) => o.disabled || (capReached && !(value !== undefined ? value : internal).includes(o.value));
  // #90: next non-(disabled|capped) option index (no wrap), else stay.
  const nextEnabled = (from, dir) => {
    // #463: self-healing from an OUT-OF-RANGE `from`. `active` is only reset by the [query] (and
    // [open]) effects, so an `options` prop that shrinks while the list is open - the documented
    // server-ranked pattern does this on every refetch - leaves `active` past the end of `visible`.
    // Starting at `from + dir` then made the guard false immediately, so this returned `from`
    // unchanged in BOTH directions: arrows dead, Enter a no-op, and aria-activedescendant undefined
    // until the user typed or reopened. Re-enter the list from its nearest end instead.
    let i = from >= visible.length ? (dir > 0 ? visible.length - 1 : 0) : from + dir;
    while (i >= 0 && i < visible.length) { if (!isOptDisabled(visible[i])) return i; i += dir; }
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
    // Re-place when the trigger itself resizes (a resized Datatable filter field / column while open) —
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
      setOpen(false); setQ("", "close");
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

  function commit(next) {
    if (disabled) return; // #342: a disabled control must never clear/change its value
    if (value === undefined) setInternal(next);
    onChange?.(next);
  }
  function toggle(v) {
    const o = flat.find((x) => x.value === v);
    const isSel = selected.includes(v);
    if (!isSel && o && isOptDisabled(o)) return; // #90/#98: can't add a disabled/over-cap option
    commit(isSel ? selected.filter((x) => x !== v) : [...selected, v]);
    setQ("", "select");
    inputRef.current?.focus();
  }
  function handleKeyDown(e) {
    // #636: a soft-disabled field is readable, not operable. Every branch below except F2 either opens
    // the listbox, edits the value, or edits the filter text - so F2 is the only one that survives
    // here, because all it does is move chips the user already has between "behind the pill" and "on
    // screen". Written as one guard rather than as a second F2 branch, so the two cannot drift apart.
    if (softDisabled && e.key !== "F2") return;
    if (e.key === "ArrowDown") { e.preventDefault(); if (!open) setOpen(true); else setActive((a) => nextEnabled(a, 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => nextEnabled(a, -1)); }
    else if (e.key === "Enter") { e.preventDefault(); if (open && visible[active]) toggle(visible[active].value); }
    else if (e.key === "Escape") { if (open) e.preventDefault(); setOpen(false); setQ("", "close"); } // #389: consume Escape only when open
    else if (e.key === "Backspace" && !query && selected.length) { commit(selected.slice(0, -1)); }
    // #632: the one gesture #624 did not reach. Making the pill a <button> gave it to touch, but a
    // SIGHTED KEYBOARD user still had none: the pill is tabIndex={-1} (#99's doctrine - the input is
    // this control's only tab stop, and the issue explicitly warns a fix must not add N more), its
    // onMouseDown preventDefault means even a pointer cannot focus it, and no branch here touched
    // `moreOpen`. A <button> carrying an onClick that no key can fire is a WCAG 2.1.1 failure on its
    // own terms, whatever else can be read elsewhere - and the AT route (#610's summary) and the hover
    // route (`title`) are both invisible to someone who can see the screen and has no pointer.
    //   F2, by elimination, and every other candidate was ruled out by a collision rather than taste:
    // printable characters belong to the filter; Home/End/Delete/Backspace edit the input's own text;
    // Arrows/Enter/Escape are the listbox; Alt+Arrow is APG's open/close-the-popup; Shift+Arrow extends
    // the text selection; and PageUp/PageDown mean "step coarsely" everywhere else in this library
    // (Slider, Menu, DatePicker, Datatable's grips) - Menu's listbox already pages with them, so a
    // virtualized option list is exactly where MultiSelect would want them next. F2 has no native
    // behaviour in an <input>, is in no part of the combobox pattern, and is already this library's key
    // for "operate the control embedded here" (Datatable's `cellNavigation="widget"`).
    //   Gated on `hiddenOpts.length` so the key is inert on a field with no overflow rather than
    // toggling a flag nothing renders. It was unreachable while `disabled` - a disabled <input> takes no
    // focus, so no keydown arrives - and the prop doc said so rather than repeating #610's "every route"
    // overclaim. #636 made that opt-in-reachable: `focusableWhenDisabled` renders aria-disabled instead
    // of the native attribute, so the field keeps its tab stop and this branch is the ONE that survives
    // the softDisabled guard at the top of this function. Plain `disabled` is unchanged.
    else if (e.key === "F2" && hiddenOpts.length) { e.preventDefault(); setMoreOpen((v) => !v); }
  }

  // #609: the chips derive from `value`, not from `options`. `options` is the option POOL and a label
  // LOOKUP; it is not the source of truth for what is displayed. Filtering the pool meant a selected
  // value whose option is absent rendered nothing at all - no chip, no entry in +N more, and because
  // the placeholder was gated on this list rather than on `selected`, a control whose selection was
  // entirely unknown showed its PLACEHOLDER while still submitting every value. Three in-repo paths
  // reach it with no async anywhere: Datatable.optionsForField caps its derived pool at 80 distinct
  // values, FilterBar passes a pool that can be a function of the current values (cascading), and
  // Datatable.AsyncFilterValue already ships this exact synthesis as a local workaround.
  // Selection order, not option order: it makes the chip set a pure function of `value`, so pool churn
  // can never reorder or hide a chip - a late-arriving option re-labels its chip IN PLACE instead of
  // teleporting it into a sorted slot (and, under maxTagCount, possibly straight back out of sight).
  // It also puts the display in step with three things that already used selection order - the hidden
  // inputs this component submits, Backspace removing the last element, and toggle() appending picks.
  // Deduped because selected.map over a repeated value would emit two chips sharing one React key.
  const byValue = React.useMemo(() => new Map(flat.map((o) => [o.value, o])), [flat]);
  const selectedOpts = React.useMemo(() => {
    const out = [], seen = new Set();
    for (const v of selected) {
      if (seen.has(v)) continue;
      seen.add(v);
      out.push(byValue.get(v) || { value: v, label: String(v) });
    }
    return out;
  }, [selected, byValue]);
  const listboxId = `${fieldId}-listbox`;
  const optionId = (i) => `${fieldId}-opt-${i}`;
  const activeId = open && visible[active] ? optionId(active) : undefined;
  const descId = `${fieldId}-desc`;
  // #610: the chips past maxTagCount collapsed into a pill whose ONLY carrier for their labels was a
  // native title - no focus, no role, not in the field's accessible description. A keyboard user could
  // not reach it (no focus, so no tooltip and nothing announced), a screen reader got a bare "+3", and
  // touch has no title affordance at all. The pill cannot be the carrier: the input is deliberately
  // this control's only tab stop (chip-x, clear and chevron are all tabIndex={-1}, which is what closed
  // #99), and .twc-ms__control's onClick focuses the input on any click inside it, so a focusable pill
  // would hand focus away the instant it was activated. A Tooltip does not help either - it associates
  // its text by cloning its child with aria-describedby, so on a non-focusable child the focused
  // control never carries it (the #582 lesson, recorded in CardGrid.jsx).
  // So: give the pill CONTENT instead of trying to name it, and point the input's description at that.
  // No naming rule applies to text content, which sidesteps role=generic being un-nameable entirely.
  // The summary counts the WHOLE selection and lists every label, because "+3 more: D, E, F" read on
  // its own never says three more than what.
  // #624: #610 closed the keyboard and screen-reader routes to those labels but not TOUCH, which is
  // the one route with no substitute: a finger has no hover, so the native title never fires, and the
  // pill was a <span> with no role and no handler, so tapping it did nothing. maxTagCount is most
  // attractive on narrow viewports, which is exactly where the pointer IS a finger - the prop's best
  // case was the one where its overflow could not be read at all.
  //   The pill becomes a <button> that expands the hidden chips in place. tabIndex={-1} like chip-x,
  // clear and the chevron, because the input is deliberately this control's only tab stop (#99) and
  // .twc-ms__control's onClick focuses it on any click inside; stopPropagation keeps a tap on the pill
  // from also opening the listbox. A Popover or a Tooltip was the other option and both are worse here:
  // Tooltip associates its text by cloning its child with aria-describedby, so a non-focusable child
  // never carries it (the #582/#610 lesson), and a Popover would put a second portal inside a control
  // that already portals its listbox, for a payload that is four words of text.
  //   Expansion is sticky: once someone has asked to see the whole selection, pulling it back under the
  // pill on the next keystroke would be the same problem again. It is read-only, so it stays available
  // while `disabled` - a read-only control should still let you read what is in it.
  //   hiddenOpts stays derived from maxTagCount alone, NOT from moreOpen, so expanding does not pull
  // tagsId out of aria-describedby and undo #610 for the AT users who never see the button.
  const [moreOpen, setMoreOpen] = React.useState(false);
  const hiddenOpts = maxTagCount != null ? selectedOpts.slice(maxTagCount) : [];
  // #624 (review): collapse when there is nothing left to hide. `moreOpen` had no reset at all, and
  // the pill unmounting does NOT unmount the component, so the flag survived the selection dropping
  // back to <= maxTagCount - via Clear all, Backspace on the empty input, a chip's remove button, or a
  // controlled host resetting `value` to [] (a FilterBar reset). The NEXT overflowing selection then
  // mounted the pill already reading "Show less" with `aria-expanded="true"`, rendering every chip and
  // silently ignoring `maxTagCount` on a selection the user had never expanded. Keyed on
  // `hiddenOpts.length` rather than on `selected`, so raising and lowering `maxTagCount` heals too.
  //   An effect, not a render-time reset, to match the #463 `active` clamp above; the extra render
  // lands at the moment the pill disappears, where there is nothing on screen to flicker.
  React.useEffect(() => { if (!hiddenOpts.length) setMoreOpen(false); }, [hiddenOpts.length]);
  // Pre-existing, found auditing #636 and fixed in the idiom the line above already establishes: every
  // route that OPENS the listbox is gated on `disabled`, but nothing closed one that was already open
  // when a host flips the prop mid-interaction (a form that disables its fields on submit is the normal
  // way to get here). commit() being gated on `disabled` (#342) meant the value was never at risk, so
  // this showed up as a floating, inert popup over a dimmed field rather than as data loss.
  //   `moreOpen` deliberately does NOT close here - the `+N more` pill is readable while disabled, which
  // is the whole of #636. Only the operable surface closes.
  React.useEffect(() => { if (disabled) setOpen(false); }, [disabled]);
  const tagsId = `${fieldId}-tags`;
  // #610 (review): aria-invalid and aria-describedby are composed and then placed AFTER {...rest},
  // exactly as Input.jsx does. Today they sit BEFORE the spread, so a consumer who passes their own
  // aria-describedby silently REPLACES the library's - which means they lose the error/hint
  // association without being told. aria-describedby is an id reference list; these compose.
  const ariaInvalid = error ? true : (rest["aria-invalid"] ?? undefined);
  const describedBy = [error || hint ? descId : null, hiddenOpts.length ? tagsId : null, rest["aria-describedby"]]
    .filter(Boolean).join(" ") || undefined;

  // #326: renamed from renderOption so the new prop of that name controls the row BODY (the checkbox stays).
  const renderRow = (o, idx) => {
    const isSel = selected.includes(o.value);
    const optDisabled = isOptDisabled(o);
    return (
      <button key={o.value} id={optionId(idx)} type="button" className="twc-opt" role="option" aria-selected={isSel}
        ref={idx === active ? activeRef : null}
        disabled={optDisabled || undefined} aria-disabled={optDisabled || undefined} data-disabled={optDisabled || undefined}
        data-selected={isSel || undefined} data-active={idx === active || undefined}
        onMouseEnter={() => { if (!optDisabled) setActive(idx); }} onMouseDown={(e) => e.preventDefault()} onClick={() => toggle(o.value)}>
        <span className="twc-opt__box" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span>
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
  const popInner = (
    <div className="twc-pop__list" id={listboxId} ref={listRef} role="listbox" aria-multiselectable="true"
      onScroll={virtualized ? (e) => setScrollTop(e.currentTarget.scrollTop) : undefined}>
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

  // #459 (review 2): the placeholder is the input's ONLY name source (HTML-AAM: label -> title ->
  // placeholder), and it is blanked as soon as one chip exists - so a MultiSelect without a `label`
  // became unnamed the moment it had a value. In-repo: Datatable's pivot panel captions are plain
  // <span>s, not <label>s. Falls back to the placeholder text, and only when nothing else names it.
  const msFallbackName = useFallbackName(inputRef, Boolean(label || rest["aria-label"] || rest["aria-labelledby"]))
    ? placeholder
    : undefined;
  return (
    <div className={`twc-field ${className}`} ref={wrapRef} data-reserve-footer={reserveFooter || undefined}>
      {__twcStyles}
      {/* #639: a disabled control is barred from form submission, so the hidden inputs carrying the
          value are disabled with it - as Rating and Slider already were, and as Select and Combobox
          now are. Keyed on plain `disabled`, NOT on `disabled && !softDisabled`: the #585 toggles do
          re-enter the payload when soft-disabled, but only because `disabled` is one native attribute
          governing focus AND submission there, so buying the focus costs the gate (documented in
          docs/overlays.md as a forced divergence). These hidden inputs are separate elements that
          were never focusable, so the gate is free - and `focusableWhenDisabled` stays what its own
          docs say it is, a route to the `+N more` pill, not a switch that makes a refused field live
          again. A payload that changed with an accessibility affordance would be the worse surprise. */}
      {name ? selected.map((v, i) => <input key={i} type="hidden" name={name} value={v} disabled={disabled || undefined} />) : null}
      {label ? (<label className="twc-field__label" htmlFor={fieldId}>{label}{required ? <span className="twc-field__req">*</span> : null}</label>) : null}
      <div className="twc-ms">
        <div className="twc-ms__control" ref={controlRef} data-size={size} data-tone={tone} data-open={open || undefined} data-invalid={Boolean(error) || undefined} data-disabled={disabled || undefined}
             onClick={() => { if (!disabled) { inputRef.current?.focus(); setOpen(true); } }}>
          {(maxTagCount != null && !moreOpen ? selectedOpts.slice(0, maxTagCount) : selectedOpts).map((o) => (
            <span className="twc-ms__chip" key={o.value}>
              {o.label}
              {/* #342: no per-chip remove ✕ on a disabled control (read-only) */}
              {!disabled ? (
                <button type="button" tabIndex={-1} className="twc-ms__chip-x" aria-label={`Remove ${o.label}`} onClick={(e) => { e.stopPropagation(); toggle(o.value); }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
                </button>
              ) : null}
            </span>
          ))}
          {hiddenOpts.length ? (
            <>
              {/* #624 (review): `onMouseDown` preventDefault, the same guard `.twc-opt` above and
                  Input/Textarea's adornments use. The click handler has to `stopPropagation` or
                  `.twc-ms__control` would open the option list on a gesture that only asked to read
                  the hidden labels - but that same stop also cancelled the control's
                  `inputRef.current?.focus()`, and nothing put focus back. A mouse click therefore
                  parked DOM focus on this `tabIndex={-1}` button: the field's only `onKeyDown` is
                  bound to `.twc-ms__input`, which is this button's SIBLING, so Escape stopped closing
                  the listbox, the arrow keys stopped moving the active option, typing stopped reaching
                  the filter, and Tab resumed from here into the field's own input - whose `onFocus`
                  reopens the listbox the user was trying to leave. Preventing the default on mousedown
                  means focus never moves in the first place, so the input keeps it. */}
              <button type="button" tabIndex={-1} className="twc-ms__more" aria-expanded={moreOpen}
                      title={moreOpen ? undefined : hiddenOpts.map((o) => o.label).join(", ")}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={(e) => { e.stopPropagation(); setMoreOpen((v) => !v); }}>
                {moreOpen ? "Show less" : `+${hiddenOpts.length} more`}
              </button>
              <span id={tagsId} className="twc-ms__sr">{`${selectedOpts.length} selected: ${selectedOpts.map((o) => o.label).join(", ")}`}</span>
            </>
          ) : null}
          <input ref={setInputRef} id={fieldId} className="twc-ms__input" role="combobox"
                 aria-activedescendant={activeId}
                 placeholder={selected.length ? "" : placeholder} value={query} disabled={disabled && !softDisabled}
                 aria-label={msFallbackName}
                 onFocus={(e) => { onFocus?.(e); if (!open && !softDisabled) setOpen(true); }} /* guarded: see the chevron below */
                 onChange={(e) => { if (softDisabled) return; setQ(e.target.value, "input"); setOpen(true); onInputChange?.(e.target.value); }}
                 onKeyDown={(e) => { onKeyDown?.(e); if (!e.defaultPrevented) handleKeyDown(e); }} {...rest}
                 /* #636/#646: all four after the spread. The native attribute comes off and aria-disabled
                    takes over, so the field keeps its tab stop and its keydown; `readOnly` is beside it
                    because aria-disabled is only a promise made to assistive tech, and this is a live
                    text field again - paste, drop, IME composition and the browser's own autofill all
                    reach one without passing through handleKeyDown, and autofill can land with no key
                    event at all, while `readonly` refuses every one of them in the platform.
                      Both attributes carry a state, so a screen reader may well announce both - and both
                    are true of this field. What that actually sounds like in NVDA or VoiceOver is still
                    NOT measured: axe-core has no rule separating these shapes (it passed all five that
                    were tried, and in the #646/#647 pass it separated none of the eight tried there),
                    and nothing here drives a real screen reader. Recorded as unverified rather than
                    written up as a trade-off that was weighed. */
                 aria-invalid={ariaInvalid} aria-describedby={describedBy}
                 aria-disabled={ariaDisabled} readOnly={readOnlyAttr}
                 aria-expanded={open} aria-autocomplete="list" aria-controls={open ? listboxId : undefined} />
          {clearable && selected.length > 0 && !disabled ? (
            <button type="button" tabIndex={-1} className="twc-ms__clear" aria-label="Clear all" onClick={(e) => { e.stopPropagation(); commit([]); setQ("", "clear"); }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          ) : null}
          {/* The chevron used to be a dead toggle. Its onClick queues setOpen(o => !o) and then calls
              inputRef.current.focus(), which dispatches focus SYNCHRONOUSLY inside the same React
              event - so an unguarded onFocus={setOpen(true)} landed after the toggle in the same
              batch and re-opened every time. Measured before the fix: three consecutive chevron
              clicks left aria-expanded="true" throughout and onOpenChange fired true once, false
              never. The guard above reads the CURRENT render's `open`, which is still true while the
              toggle is only queued, so the close survives. Combobox has always had this guard. */}
          {/* #636: the mousedown guard the pill has had since #624, on the sibling that was missed. On an
              ENABLED field the onClick below ends with inputRef.current?.focus(), so focus never stays
              here; while `disabled` that call is gated off and nothing puts focus back, so a click parked
              DOM focus on this tabIndex={-1} button - the exact defect #624 measured on the pill
              ("A mouse click therefore parked DOM focus on this tabIndex={-1} button"), one element over.
              Harmless until #636 gave this control a focus-dependent style; scoped to `disabled` so the
              enabled path keeps behaving exactly as it did. */}
          <button type="button" className="twc-ms__chev" aria-label="Toggle" tabIndex={-1}
                  onMouseDown={(e) => { if (disabled) e.preventDefault(); }}
                  onClick={(e) => { e.stopPropagation(); if (!disabled) { setOpen((o) => !o); inputRef.current?.focus(); } }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
        </div>

        {popEl}
      </div>
      {error ? <span id={descId} className="twc-field__error">{error}</span> : hint ? <span id={descId} className="twc-field__hint">{hint}</span> : null}
    </div>
  );
});
