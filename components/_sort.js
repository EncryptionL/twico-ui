// Shared column comparator (#604) — Datatable (client engine + runDatatableQuery) and Table.
//
// Until 1.60 there were THREE copies of one two-branch rule — `runDatatableQuery`'s sort, the
// Datatable grid's own sort, and `<Table sortable>` — and the branch was picked entirely from the
// column's declared `type`: numeric subtraction for `type: "number"`, `String#localeCompare` for
// everything else. So a column holding a date as text sorted by month, then day, then year, and one
// holding a number as text sorted `10, 100, 9`. Both are wrong answers that present as right ones —
// monotonic, stable, the header's sort arrow showing — so they survive review and ship.
//
// `type` was not the escape hatch. It drives the EDIT behaviour too (`Number()` on commit), so a
// host that deliberately stores the source bytes ("2.00", "1,000") cannot set it, and on a date
// column it coerces to NaN. Hence two additive, opt-in knobs that leave `type` alone:
//
//   sortType: "string" | "number" | "date"      the common cases, no host code
//   sortComparator: (a, b, rowA, rowB) => num   anything else — version strings, a priority enum
//                                               with a meaningful order, a locale collation
//
// `sortComparator` wins over `sortType`. Both are ascending-normalised: direction is applied here,
// once, so a host comparator never has to know about it.
//
// `<Table>` additionally branched on the RUNTIME type (`typeof av === "number"`), so Table and
// Datatable could order the same data differently. Both route through here now; Table keeps the
// runtime-number check as a last resort (see `runtimeNumeric`) so untyped tables are unchanged.

/** The sort type for a column: explicit `sortType`, else the edit `type`, else `"string"`.
 *
 *  Deliberately does NOT fall back to `filterType`. #270's `filterType: "number"` exists precisely
 *  for columns whose text is not a number — a value+unit measurement like "10 mm" — where numeric
 *  sort (`Number("10 mm")` → NaN) would be worse than the lexical one those columns get today. */
export function sortTypeOf(col) {
  const st = col && col.sortType;
  if (st === "number" || st === "string" || st === "date") return st;
  return col && col.type === "number" ? "number" : "string";
}

/**
 * Calendar-day sort/filter key for a date-ish value, or `NaN` when it is not a date.
 *
 * Lenient by design: one real column arrived holding `MM/DD/YYYY`, unpadded `M/D/YYYY` AND ISO
 * `YYYY-MM-DD` together, because different writers filled it. A parser strict enough to reject one
 * of those files every one of those rows at an end of the list, silently.
 *
 * Granularity is the calendar DAY, and the key is read from the literal parts rather than through
 * `new Date(string)`, which has three properties we do not want: it is implementation-defined for
 * non-ISO input, it rolls `02/30/2026` over to 2 March, and it reads a bare ISO date as UTC while
 * reading a slashed one as local — so two spellings of the same day can land on different days.
 * Here an out-of-range day orders by its parts (02/30 sits between 02/28 and 03/01) and no spelling
 * is shifted by the reader's offset.
 *
 * A `Date` or an epoch number IS an instant, so it is read in the VIEWER's zone — the day the user
 * sees in the cell. The same rule drives the `date` filter operators (#602), so a grid's filter and
 * its sort always agree about which day a value is on.
 */
export function dateKey(v) {
  if (v == null || v === "") return NaN;
  const fromDate = (d) => (Number.isNaN(d.getTime()) ? NaN : d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate());
  if (v instanceof Date) return fromDate(v);
  if (typeof v === "number") return Number.isFinite(v) ? fromDate(new Date(v)) : NaN;
  const s = String(v).trim();
  // ISO-ish first: YYYY-MM-DD / YYYY/MM/DD, with or without a trailing time.
  let m = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?![\d-/])/.exec(s);
  if (m) return +m[1] * 10000 + +m[2] * 100 + +m[3];
  // Day-first/month-first with a 4-digit year: M/D/YYYY, MM-DD-YYYY.
  m = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})(?![\d-/])/.exec(s);
  if (m) return +m[3] * 10000 + +m[1] * 100 + +m[2];
  return NaN;
}

/**
 * Build a row comparator for one column + direction.
 *
 * **Null rule, now explicit.** A `null`/`undefined` value sorts LAST in BOTH directions, which is
 * what all three comparators have always done (their null checks `return` before the direction
 * flip) but which was never written down. A `date` column's unparseable value — `"n/a"` — lands in
 * the same place, deliberately, so there is one answer to "where do the values I can't order go?".
 * Two missing values now compare equal instead of always "a after b": the old form was not
 * antisymmetric, so their relative order was left to the engine. Equal + a stable sort keeps them
 * in their incoming order. Missing values never reach a host `sortComparator`.
 *
 * @param col column def (may be undefined)
 * @param dir "asc" | "desc"
 * @param getValue (row) => value — the call site's own resolver (valueGetter-aware in Datatable)
 * @param opts.runtimeNumeric when the column declares NEITHER `sortType` nor `type`, subtract two
 *        runtime numbers instead of comparing them as text. `<Table>`'s historical behaviour.
 */
export function makeRowComparator(col, dir, getValue, opts) {
  const st = sortTypeOf(col);
  const cmp = col && typeof col.sortComparator === "function" ? col.sortComparator : null;
  const untyped = !!(opts && opts.runtimeNumeric) && !(col && (col.sortType || col.type));
  const desc = dir === "desc";
  return (a, b) => {
    const av = getValue(a), bv = getValue(b);
    const aGone = av == null, bGone = bv == null;
    if (aGone || bGone) return aGone && bGone ? 0 : aGone ? 1 : -1;
    let r;
    if (cmp) r = cmp(av, bv, a, b);
    else if (st === "number") r = av - bv;
    else if (st === "date") {
      const ak = dateKey(av), bk = dateKey(bv);
      const aBad = Number.isNaN(ak), bBad = Number.isNaN(bk);
      if (aBad || bBad) return aBad && bBad ? 0 : aBad ? 1 : -1; // unorderable → last, both directions
      r = ak - bk;
    } else if (untyped && typeof av === "number" && typeof bv === "number") r = av - bv;
    else r = String(av).localeCompare(String(bv));
    return desc ? -r : r;
  };
}
