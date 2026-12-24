import React from "react";
import { useScopedStyles } from "../_styles.js";
import { useFocusTrap } from "../_overlay.js";
import { createPortal } from "react-dom";

const FIELD_CSS = `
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
`;

const DATEPICKER_CSS = `
.twc-dp { position: relative; display: flex; flex-direction: column; gap: var(--space-1-5); }
.twc-dp__label { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); }
.twc-dp__control {
  display: flex; align-items: center; gap: var(--space-2); --_h: var(--control-h-md); height: var(--_h); padding: 0 var(--space-3);
  background: var(--color-surface); border: var(--border-thin) solid var(--color-border); border-radius: var(--radius-md);
  cursor: pointer; transition: border-color var(--duration-fast) var(--ease-standard), box-shadow var(--duration-fast) var(--ease-standard);
}
.twc-dp__control:hover:not([data-open="true"]):not([data-disabled="true"]) { border-color: var(--color-border-strong); }
/* tone → focus/open accent (default primary; reproduces current look). */
.twc-dp__control { --_accent: var(--color-primary); --_ring: var(--ring); }
.twc-dp__control[data-size="sm"] { --_h: var(--control-h-sm); }
.twc-dp__control[data-size="lg"] { --_h: var(--control-h-lg); }
.twc-dp__control[data-tone="success"] { --_accent: var(--color-success); --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-success) 32%, transparent); }
.twc-dp__control[data-tone="warning"] { --_accent: var(--color-warning); --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-warning) 32%, transparent); }
.twc-dp__control[data-tone="danger"]  { --_accent: var(--color-danger);  --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-danger) 32%, transparent); }
.twc-dp__control[data-tone="info"]    { --_accent: var(--color-info);    --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-info) 32%, transparent); }
.twc-dp__control[data-tone="neutral"] { --_accent: var(--color-border-strong); --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-text) 14%, transparent); }
.twc-dp__control[data-open="true"] { border-color: var(--_accent); box-shadow: var(--_ring); }
.twc-dp__control[data-invalid="true"] { border-color: var(--color-danger); }
.twc-dp__control[data-invalid="true"][data-open="true"] { box-shadow: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-danger) 28%, transparent); }
.twc-dp__control[data-disabled="true"] { background: var(--color-surface-sunken); opacity: 0.7; cursor: not-allowed; }
.twc-dp__field { position: relative; display: flex; flex-direction: column; }
.twc-dp__control[data-has-clear="true"] { padding-inline-end: 34px; }
.twc-dp__ic { flex: none; color: var(--color-text-subtle); display: inline-flex; }
.twc-dp__ic svg { width: 17px; height: 17px; }
.twc-dp__text { flex: 1; font-size: var(--text-sm); color: var(--color-text); }
.twc-dp__text[data-placeholder="true"] { color: var(--color-text-subtle); }
.twc-dp__clear { position: absolute; inset-inline-end: 10px; top: 50%; transform: translateY(-50%); display: inline-grid; place-items: center; width: 20px; height: 20px; border: none; background: transparent; color: var(--color-text-subtle); cursor: pointer; border-radius: var(--radius-full); }
.twc-dp__clear:hover { background: var(--color-surface-sunken); color: var(--color-text); }
.twc-dp__clear svg { width: 14px; height: 14px; }
/* #105: editable (typed entry) variant — the control wraps a real text input + a trailing toggle. */
.twc-dp__control--editable { cursor: text; gap: 0; padding-inline-end: var(--space-1); }
.twc-dp__input { flex: 1; min-width: 0; height: 100%; border: none; background: transparent; outline: none; padding: 0;
  font-family: inherit; font-size: var(--text-sm); color: var(--color-text); }
.twc-dp__input::placeholder { color: var(--color-text-subtle); }
.twc-dp__input:disabled { cursor: not-allowed; }
.twc-dp__clear--inline { position: static; transform: none; flex: none; }
.twc-dp__toggle { flex: none; display: inline-grid; place-items: center; width: 26px; height: 26px; border: none; background: transparent;
  color: var(--color-text-subtle); cursor: pointer; border-radius: var(--radius-md); transition: background-color var(--duration-fast), color var(--duration-fast); }
.twc-dp__toggle:hover:not(:disabled) { background: var(--color-surface-sunken); color: var(--color-text); }
.twc-dp__toggle:disabled { cursor: not-allowed; }
.twc-dp__toggle svg { width: 17px; height: 17px; }

.twc-dp__pop {
  position: fixed; z-index: var(--z-popover); width: 280px;
  background: var(--color-surface-raised); border: var(--border-thin) solid var(--color-border);
  border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); padding: var(--space-3);
  animation: twico-scale-in var(--duration-fast) var(--ease-spring); transform-origin: top;
}
.twc-dp__head { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-2); }
.twc-dp__nav { display: inline-grid; place-items: center; width: 30px; height: 30px; border: none; background: transparent; color: var(--color-text-muted); cursor: pointer; border-radius: var(--radius-md); transition: background-color var(--duration-fast); }
.twc-dp__nav:hover { background: var(--color-surface-sunken); color: var(--color-text); }
.twc-dp__nav svg { width: 17px; height: 17px; }
.twc-dp__title { font-size: var(--text-sm); font-weight: var(--font-bold); color: var(--color-text); border: none; background: transparent; cursor: pointer; padding: 5px 10px; border-radius: var(--radius-md); }
.twc-dp__title:hover { background: var(--color-surface-sunken); }
.twc-dp__grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; }
.twc-dp__dow { text-align: center; font-size: 11px; font-weight: var(--font-bold); color: var(--color-text-subtle); padding: 4px 0; text-transform: uppercase; }
.twc-dp__day { aspect-ratio: 1; display: grid; place-items: center; border: none; background: transparent; cursor: pointer;
  font-family: inherit; font-size: var(--text-sm); color: var(--color-text); border-radius: var(--radius-md);
  transition: background-color var(--duration-fast) var(--ease-standard), color var(--duration-fast) var(--ease-standard); }
.twc-dp__day:hover:not(:disabled):not([data-selected="true"]) { background: var(--color-surface-sunken); }
/* #453 (review): --color-text-MUTED, not text-subtle. These days get a surface-sunken hover
   background (and, in the range picker, a primary-subtle in-range fill), and text-subtle on either
   is 4.26-4.34:1 in light - the one pairing the token rules forbid (see docs/colors.md and
   tests/tokens-a11y.test.js). text-muted clears AA on every background these days can take
   (6.78:1 worst) and still reads a step quieter than an in-month day.
   No opacity: these days are clickable (they jump to the adjacent month), so they are NOT exempt
   from SC 1.4.3 - the old 0.5/0.45 multiplier put them at 1.83-1.97:1. Opacity stays only on the
   :disabled rules. */
.twc-dp__day[data-outside="true"] { color: var(--color-text-muted); }
.twc-dp__day[data-today="true"] { font-weight: var(--font-bold); box-shadow: inset 0 0 0 1px var(--color-primary-border); }
.twc-dp__day[data-selected="true"] { background: var(--color-primary); color: var(--color-primary-fg); font-weight: var(--font-bold); }
.twc-dp__day:disabled { color: var(--color-text-subtle); opacity: 0.4; cursor: not-allowed; }
.twc-dp__sr { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
.twc-dp__day:focus-visible { outline: none; box-shadow: var(--ring); }
.twc-dp__months { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }
.twc-dp__mo { padding: 10px 0; border: none; background: transparent; cursor: pointer; font-family: inherit; font-size: var(--text-sm); color: var(--color-text); border-radius: var(--radius-md); }
.twc-dp__mo:hover { background: var(--color-surface-sunken); }
.twc-dp__mo[data-selected="true"] { background: var(--color-primary); color: var(--color-primary-fg); font-weight: var(--font-bold); }
.twc-dp__years { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }
.twc-dp__yr { padding: 10px 0; border: none; background: transparent; cursor: pointer; font-family: inherit; font-size: var(--text-sm); color: var(--color-text); border-radius: var(--radius-md); }
.twc-dp__yr:hover:not(:disabled) { background: var(--color-surface-sunken); }
/* #453 (review): same sunken-hover background as the day cells, so text-muted here too. */
.twc-dp__yr[data-outside="true"] { color: var(--color-text-muted); }
.twc-dp__yr[data-selected="true"] { background: var(--color-primary); color: var(--color-primary-fg); font-weight: var(--font-bold); }
.twc-dp__yr:disabled { opacity: 0.4; cursor: not-allowed; }
[dir="rtl"] .twc-dp__nav svg { transform: scaleX(-1); }
`;

// Default-locale fallbacks — preserve the exact strings the component shipped with
// so output is byte-identical when `locale` is omitted (Intl short weekdays are 3-letter).
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DOW = ["Su","Mo","Tu","We","Th","Fr","Sa"];
// Full month names (January…December), Intl-derived for the given locale.
const monthNames = (locale) => {
  const f = new Intl.DateTimeFormat(locale, { month: "long" });
  return Array.from({ length: 12 }, (_, i) => f.format(new Date(2021, i, 1)));
};
// Abbreviated month names (Jan…Dec) for the month grid, Intl-derived.
const monthShortNames = (locale) => {
  const f = new Intl.DateTimeFormat(locale, { month: "short" });
  return Array.from({ length: 12 }, (_, i) => f.format(new Date(2021, i, 1)));
};
// Weekday header labels in calendar column order (starting at `weekStartsOn`), Intl-derived.
const weekdayNames = (locale, weekStartsOn) => {
  const f = new Intl.DateTimeFormat(locale, { weekday: "short" });
  // 2021-08-01 is a Sunday — index 0..6 maps to Sun..Sat.
  return Array.from({ length: 7 }, (_, i) => f.format(new Date(2021, 7, 1 + ((i + weekStartsOn) % 7))));
};
const sameDay = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export function DatePicker({
  label,
  hint,
  error,
  required = false,
  value,
  defaultValue = null,
  placeholder = "Select date",
  min,
  max,
  disabledDate,
  disabled = false,
  tone = "primary",
  size = "md",
  clearable = true,
  editable = false,
  parse,
  format,
  locale,
  weekStartsOn = 0,
  onChange,
  id,
  className = "",
  reserveFooter = false,
  /* #647: pulled OUT of `...rest`: this component spreads `rest` onto the ROOT wrapper, a div with
     no role, while its own descId sits on the element that takes focus - so a caller's aria-describedby
     landed on a non-focusable ancestor and assistive tech never read it, and a caller's aria-invalid
     contradicted the control's own one element up. Merged onto the control(s) below instead. Full note
     in ColorPicker.jsx; measured population in docs/selects.md §5. */
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalidProp,
  ...rest
}) {
  const __twcStyles0 = useScopedStyles("twc-field-styles", FIELD_CSS);
  const __twcStyles1 = useScopedStyles("twc-datepicker-styles", DATEPICKER_CSS);

  const autoId = React.useId();
  const fieldId = id || autoId;
  const descId = `${fieldId}-desc`;
  const invalid = Boolean(error);
  // #647: aria-describedby is an additive id list, so the values concatenate; aria-invalid is
  // single-valued, so twico's own POSITIVE state wins and a caller's passes through where it has none.
  const describedBy = [error || hint ? descId : null, ariaDescribedBy].filter(Boolean).join(" ") || undefined;
  const ariaInvalid = invalid ? true : (ariaInvalidProp ?? undefined);
  const [internal, setInternal] = React.useState(defaultValue);
  const selected = value !== undefined ? value : internal;
  const [open, setOpen] = React.useState(false);
  const [view, setView] = React.useState(selected || new Date());
  const [mode, setMode] = React.useState("days");
  const [focusDate, setFocusDate] = React.useState(null);
  const [focusMonth, setFocusMonth] = React.useState(null); // #109: roving month index
  const [focusYear, setFocusYear] = React.useState(null); // #206: roving year index (decade grid)
  const [editText, setEditText] = React.useState(null); // #105: raw typed text (null = show formatted value)
  const [coords, setCoords] = React.useState(null);
  const wrapRef = React.useRef(null);
  const triggerRef = React.useRef(null);
  const popRef = React.useRef(null);
  const gridRef = React.useRef(null);

  // Portal the calendar to <body> with fixed positioning so it escapes any clipping
  // or scrolling ancestor; flips up when there isn't room below.
  const POP_W = 280;
  const place = React.useCallback(() => {
    const el = triggerRef.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    const below = vh - r.bottom;
    const flip = below < 360 && r.top > below;
    let left = Math.min(r.left, window.innerWidth - POP_W - 8);
    left = Math.max(8, left);
    setCoords({ left, top: flip ? undefined : Math.round(r.bottom + 6), bottom: flip ? Math.round(vh - r.top + 6) : undefined });
  }, []);
  React.useEffect(() => {
    if (!open) return undefined;
    place();
    const onMove = () => place();
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    // Re-place when the trigger itself resizes (e.g. a table column while open) — no window event fires.
    let ro;
    const rt = triggerRef.current;
    if (rt && typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(onMove); ro.observe(rt); }
    return () => { window.removeEventListener("scroll", onMove, true); window.removeEventListener("resize", onMove); ro?.disconnect(); };
  }, [open, place]);

  React.useEffect(() => {
    if (!open) return;
    setView(selected || new Date());
    setMode("days");
    setFocusDate(null);
    const onDown = (e) => {
      if (wrapRef.current && wrapRef.current.contains(e.target)) return;
      if (popRef.current && popRef.current.contains(e.target)) return;
      setOpen(false);
    };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown); document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  // #108: trap Tab within the calendar and restore focus to the trigger on close (the
  // calendar portals to <body>, so Tab from the trigger would otherwise skip it). Lands
  // focus on the tabbable day rather than the Prev-month button.
  useFocusTrap(popRef, open && !!coords, { initialFocus: () => gridRef.current?.querySelector('[tabindex="0"]') });

  // Locale-aware month/weekday names — fall back to the shipped English arrays
  // when `locale` is omitted so default output stays byte-identical.
  const months = React.useMemo(() => (locale === undefined ? MONTHS : monthNames(locale)), [locale]);
  const monthsShort = React.useMemo(() => (locale === undefined ? MONTHS.map((n) => n.slice(0, 3)) : monthShortNames(locale)), [locale]);
  const dows = React.useMemo(
    () => (locale === undefined ? Array.from({ length: 7 }, (_, i) => DOW[(i + weekStartsOn) % 7]) : weekdayNames(locale, weekStartsOn)),
    [locale, weekStartsOn],
  );

  const fmt = (d) => {
    if (!d) return "";
    if (format) return format(d);
    return d.toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric" });
  };
  const pick = (d) => { if (value === undefined) setInternal(d); onChange?.(d); setEditText(null); setOpen(false); };

  // #105: typed date entry. `parse` (or a lenient Date.parse fallback) turns the raw
  // string into a Date; a valid, in-range result commits, anything else reverts to the
  // formatted selection on blur/Enter. Empty string clears. Off unless `editable`.
  const parseTyped = (s) => {
    const str = s.trim();
    if (str === "") return null;
    if (parse) { const d = parse(str); return d instanceof Date && !Number.isNaN(d.getTime()) ? d : undefined; }
    const t = Date.parse(str);
    return Number.isNaN(t) ? undefined : new Date(t);
  };
  const commitText = () => {
    if (editText == null) return;
    const parsed = parseTyped(editText);
    if (parsed === null) { setEditText(null); if (selected) pick(null); return; } // cleared
    if (parsed === undefined || outOfRange(parsed)) { setEditText(null); return; } // invalid → revert
    pick(parsed);
  };

  const y = view.getFullYear(), m = view.getMonth();
  const decadeStart = Math.floor(y / 10) * 10; // #206: decade window for the years grid
  const yearCells = Array.from({ length: 12 }, (_, i) => decadeStart - 1 + i); // 12 cells, edges dimmed
  const first = new Date(y, m, 1);
  const startOffset = (first.getDay() - weekStartsOn + 7) % 7;
  const gridStart = new Date(y, m, 1 - startOffset);
  const today = new Date();
  const outOfRange = (d) => (min && d < new Date(min.getFullYear(), min.getMonth(), min.getDate())) || (max && d > new Date(max.getFullYear(), max.getMonth(), max.getDate())) || Boolean(disabledDate && disabledDate(d));

  const keyOf = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const addMonths = (d, n) => { const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0); return new Date(last.getFullYear(), last.getMonth(), Math.min(d.getDate(), last.getDate())); };
  const cells = Array.from({ length: 42 }, (_, i) => new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i));
  // Roving tabindex: one Tab stop in the day grid — the focused day, else selected, else today, else the 1st.
  const tabbableDate =
    (focusDate && cells.some((c) => sameDay(c, focusDate)) ? focusDate : null) ||
    (selected && cells.some((c) => sameDay(c, selected)) ? selected : null) ||
    (cells.some((c) => sameDay(c, today)) ? today : null) ||
    new Date(y, m, 1);

  // Move DOM focus to the freshly navigated day once it exists (month may have re-rendered).
  React.useEffect(() => {
    if (!open || mode !== "days" || !focusDate) return;
    gridRef.current?.querySelector(`[data-key="${keyOf(focusDate)}"]`)?.focus();
  }, [focusDate, open, mode]);

  // #109: roving focus for the month grid (3-col layout: ±1 horizontal, ±3 vertical).
  React.useEffect(() => {
    if (!open || mode !== "months" || focusMonth == null) return;
    gridRef.current?.querySelector(`[data-mo="${focusMonth}"]`)?.focus();
  }, [focusMonth, open, mode]);
  const onMonthsKeyDown = (e) => {
    const cur = focusMonth == null ? m : focusMonth;
    let next;
    if (e.key === "ArrowRight") next = cur + 1;
    else if (e.key === "ArrowLeft") next = cur - 1;
    else if (e.key === "ArrowDown") next = cur + 3;
    else if (e.key === "ArrowUp") next = cur - 3;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 11;
    else return;
    e.preventDefault();
    // Step the year at the edges so navigation is continuous.
    if (next < 0) { setView(new Date(y - 1, 0, 1)); next += 12; }
    else if (next > 11) { setView(new Date(y + 1, 0, 1)); next -= 12; }
    setFocusMonth(next);
  };
  // #206: roving focus across the decade grid (±1 horizontal, ±3 vertical, Home/End to decade edges).
  React.useEffect(() => {
    if (!open || mode !== "years" || focusYear == null) return;
    gridRef.current?.querySelector(`[data-yr="${focusYear}"]`)?.focus();
  }, [focusYear, open, mode]);
  const onYearsKeyDown = (e) => {
    const cur = focusYear == null ? y : focusYear;
    let next;
    if (e.key === "ArrowRight") next = cur + 1;
    else if (e.key === "ArrowLeft") next = cur - 1;
    else if (e.key === "ArrowDown") next = cur + 3;
    else if (e.key === "ArrowUp") next = cur - 3;
    else if (e.key === "Home") next = decadeStart;
    else if (e.key === "End") next = decadeStart + 9;
    else return;
    e.preventDefault();
    setView(new Date(next, m, 1)); // shift the decade window so `next` stays visible
    setFocusYear(next);
  };

  // Calendar keyboard navigation: arrows move by day/week, Home/End to week edges, PageUp/PageDown by month.
  const onGridKeyDown = (e) => {
    const btn = e.target.closest?.("[data-key]");
    if (!btn) return;
    const [fy, fm, fd] = btn.getAttribute("data-key").split("-").map(Number);
    const cur = new Date(fy, fm, fd);
    // Per-key stepper: arrows ±1/±7, Home/End within the week, PageUp/PageDown ±month.
    // Reused to keep stepping in the same direction past out-of-range (disabled) days.
    let step;
    if (e.key === "ArrowLeft") step = (d) => addDays(d, -1);
    else if (e.key === "ArrowRight") step = (d) => addDays(d, 1);
    else if (e.key === "ArrowUp") step = (d) => addDays(d, -7);
    else if (e.key === "ArrowDown") step = (d) => addDays(d, 7);
    else if (e.key === "Home") step = (d) => addDays(d, -((d.getDay() - weekStartsOn + 7) % 7));
    else if (e.key === "End") step = (d) => addDays(d, 6 - ((d.getDay() - weekStartsOn + 7) % 7));
    else if (e.key === "PageUp") step = (d) => addMonths(d, -1);
    else if (e.key === "PageDown") step = (d) => addMonths(d, 1);
    else return;
    e.preventDefault();
    let next = step(cur);
    // Skip over out-of-range days in the same direction; bail if none is reachable.
    let guard = 0;
    while (outOfRange(next) && guard < 366) { next = step(next); guard += 1; }
    if (outOfRange(next)) return;
    setFocusDate(next);
    if (next.getFullYear() !== y || next.getMonth() !== m) setView(new Date(next.getFullYear(), next.getMonth(), 1));
  };

  return (
    <div className={`twc-dp twc-field ${className}`} ref={wrapRef} {...rest} data-reserve-footer={reserveFooter || undefined}>
      {__twcStyles0}
      {__twcStyles1}
      {label ? (
        <label className="twc-field__label" id={`${fieldId}-label`}>
          {label}{required ? <span className="twc-field__req">*</span> : null}
        </label>
      ) : null}
      <div className="twc-dp__field">
        {editable ? (
          // #105: typed entry — the trigger is a real text input with a trailing
          // calendar toggle button; typing commits via `parse` on Enter/blur.
          <div className="twc-dp__control twc-dp__control--editable" data-open={open || undefined} data-disabled={disabled || undefined}
            data-tone={tone} data-invalid={invalid || undefined} data-size={size}>
            <input ref={triggerRef} className="twc-dp__input" id={fieldId} type="text" inputMode="numeric" autoComplete="off"
              disabled={disabled} placeholder={placeholder}
              value={editText != null ? editText : (selected ? fmt(selected) : "")}
              aria-haspopup="dialog" aria-expanded={open}
              aria-labelledby={label ? `${fieldId}-label` : undefined}
              aria-invalid={ariaInvalid} aria-describedby={describedBy}
              onChange={(e) => setEditText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") { e.preventDefault(); commitText(); }
                else if (e.key === "ArrowDown" && (e.altKey || !open)) { e.preventDefault(); setOpen(true); }
                else if (e.key === "Escape" && open) setOpen(false);
              }}
              onBlur={(e) => { if (popRef.current && popRef.current.contains(e.relatedTarget)) return; commitText(); }} />
            {clearable && selected && !disabled ? (
              <button type="button" className="twc-dp__clear twc-dp__clear--inline" aria-label="Clear" tabIndex={-1}
                onMouseDown={(e) => e.preventDefault()} onClick={() => pick(null)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            ) : null}
            <button type="button" className="twc-dp__toggle" aria-label="Open calendar" tabIndex={-1} disabled={disabled}
              onClick={() => !disabled && setOpen((o) => !o)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
            </button>
          </div>
        ) : (
          <>
            <div ref={triggerRef} className="twc-dp__control" id={fieldId} data-open={open || undefined} data-disabled={disabled || undefined} data-size={size}
              data-tone={tone}
              data-has-clear={clearable && selected && !disabled ? "true" : undefined}
              data-invalid={invalid || undefined}
              role="button" tabIndex={disabled ? -1 : 0} aria-haspopup="dialog" aria-expanded={open}
              /* #467: a div has no native `disabled` to map from, so without this the control just
                 vanished from the tab order while the a11y tree still reported an ordinary enabled
                 "collapsed button" - a browse-mode user activated it and nothing happened.
                 DateRangePicker and ColorPicker already set it on the identical construct. */
              aria-disabled={disabled || undefined}
              aria-labelledby={label ? `${fieldId}-label` : undefined}
              aria-invalid={ariaInvalid} aria-describedby={describedBy}
              onClick={() => !disabled && setOpen((o) => !o)}
              onKeyDown={(e) => { if ((e.key === "Enter" || e.key === " ") && !disabled) { e.preventDefault(); setOpen((o) => !o); } }}>
              <span className="twc-dp__ic" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
              </span>
              <span className="twc-dp__text" data-placeholder={!selected || undefined}>{selected ? fmt(selected) : placeholder}</span>
            </div>
            {clearable && selected && !disabled ? (
              <button type="button" className="twc-dp__clear" aria-label="Clear" onClick={(e) => { e.stopPropagation(); pick(null); }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            ) : null}
          </>
        )}
      </div>

      {open && coords ? createPortal(
        <div className="twc-dp__pop" ref={popRef} role="dialog" aria-modal="true" aria-label="Choose date"
          style={{ position: "fixed", left: coords.left, right: "auto", top: coords.top, bottom: coords.bottom, zIndex: "var(--z-floating)" }}>
          <div className="twc-dp__head">
            <button type="button" className="twc-dp__nav" aria-label={mode === "years" ? "Previous decade" : mode === "months" ? "Previous year" : "Previous month"} onClick={() => setView(mode === "years" ? new Date(y - 10, m, 1) : mode === "months" ? new Date(y - 1, m, 1) : new Date(y, m - 1, 1))}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <button type="button" className="twc-dp__title" onClick={() => {
              if (mode === "days") { setFocusMonth(m); setMode("months"); }
              else if (mode === "months") { setFocusYear(y); setMode("years"); }
              else setMode("days");
            }}>
              {mode === "days" ? `${months[m]} ${y}` : mode === "months" ? y : `${decadeStart}–${decadeStart + 9}`}
            </button>
            <span className="twc-dp__sr" aria-live="polite">{mode === "days" ? `${months[m]} ${y}` : mode === "months" ? y : `${decadeStart}–${decadeStart + 9}`}</span>
            <button type="button" className="twc-dp__nav" aria-label={mode === "years" ? "Next decade" : mode === "months" ? "Next year" : "Next month"} onClick={() => setView(mode === "years" ? new Date(y + 10, m, 1) : mode === "months" ? new Date(y + 1, m, 1) : new Date(y, m + 1, 1))}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </button>
          </div>

          {mode === "days" ? (
            <div className="twc-dp__grid" ref={gridRef} onKeyDown={onGridKeyDown}>
              {dows.map((d, i) => <div key={i} className="twc-dp__dow">{d}</div>)}
              {cells.map((d, i) => {
                const outside = d.getMonth() !== m;
                return (
                  <button key={i} type="button" className="twc-dp__day" disabled={outOfRange(d)}
                    data-outside={outside || undefined} data-today={sameDay(d, today) || undefined} data-selected={sameDay(d, selected) || undefined}
                    data-key={keyOf(d)} tabIndex={sameDay(d, tabbableDate) ? 0 : -1}
                    aria-pressed={!!sameDay(d, selected)} aria-current={sameDay(d, today) ? "date" : undefined}
                    aria-label={locale === undefined ? d.toDateString() : d.toLocaleDateString(locale, { weekday: "long", year: "numeric", month: "long", day: "numeric" })} onClick={() => pick(d)}>
                    {d.getDate()}
                  </button>
                );
              })}
            </div>
          ) : mode === "months" ? (
            <div className="twc-dp__months" ref={gridRef} onKeyDown={onMonthsKeyDown} role="grid">
              {monthsShort.map((name, i) => (
                <button key={i} type="button" className="twc-dp__mo" role="gridcell" data-mo={i}
                  tabIndex={i === (focusMonth ?? m) ? 0 : -1}
                  data-selected={selected && selected.getFullYear() === y && selected.getMonth() === i || undefined}
                  onClick={() => { setView(new Date(y, i, 1)); setMode("days"); }}>
                  {name}
                </button>
              ))}
            </div>
          ) : (
            <div className="twc-dp__years" ref={gridRef} onKeyDown={onYearsKeyDown} role="grid">
              {yearCells.map((yr) => {
                const outside = yr < decadeStart || yr > decadeStart + 9;
                const disabled = (min && yr < min.getFullYear()) || (max && yr > max.getFullYear());
                return (
                  <button key={yr} type="button" className="twc-dp__yr" role="gridcell" data-yr={yr}
                    data-outside={outside || undefined} disabled={disabled}
                    data-selected={(selected && selected.getFullYear() === yr) || undefined}
                    tabIndex={yr === (focusYear ?? y) ? 0 : -1}
                    onClick={() => { setView(new Date(yr, m, 1)); setFocusMonth(m); setMode("months"); }}>
                    {yr}
                  </button>
                );
              })}
            </div>
          )}
        </div>, document.body
      ) : null}
      {error ? <span id={descId} className="twc-field__error">{error}</span> : hint ? <span id={descId} className="twc-field__hint">{hint}</span> : null}
    </div>
  );
}
