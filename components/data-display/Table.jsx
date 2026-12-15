import React from "react";
import { useScopedStyles } from "../_styles.js";
import { makeRowComparator } from "../_sort.js";

const TABLE_CSS = `
.twc-table-wrap { width: 100%; overflow-x: auto; border-radius: var(--radius-lg); border: var(--border-thin) solid var(--color-border); background: var(--color-surface); }
.twc-table { width: 100%; border-collapse: collapse; font-size: var(--text-sm); color: var(--color-text); }
.twc-table thead th {
  text-align: start; font-weight: var(--font-semibold); color: var(--color-text-muted);
  font-size: var(--text-xs); letter-spacing: var(--tracking-wide); text-transform: uppercase;
  padding: var(--space-3) var(--space-4); background: var(--color-surface-sunken);
  border-bottom: var(--border-thin) solid var(--color-border); white-space: nowrap;
}
.twc-table th[data-align="right"], .twc-table td[data-align="right"] { text-align: end; }
.twc-table th[data-align="center"], .twc-table td[data-align="center"] { text-align: center; }
.twc-table th[data-sortable="true"] { cursor: pointer; user-select: none; }
.twc-table th[data-sortable="true"]:hover { color: var(--color-text); }
.twc-table__sort { display: inline-flex; align-items: center; gap: 5px; background: none; border: none; padding: 0; margin: 0; font: inherit; color: inherit; letter-spacing: inherit; text-transform: inherit; cursor: pointer; }
.twc-table__sort:focus-visible { outline: var(--border-medium) solid var(--color-primary); outline-offset: 2px; border-radius: var(--radius-sm); }
.twc-table__sort svg { width: 13px; height: 13px; opacity: 0.5; transition: opacity var(--duration-fast), transform var(--duration-fast); }
.twc-table th[data-active="true"] .twc-table__sort svg { opacity: 1; color: var(--color-primary); }
.twc-table th[data-dir="desc"] .twc-table__sort svg { transform: rotate(180deg); }
.twc-table tbody td { padding: var(--space-3) var(--space-4); border-bottom: var(--border-thin) solid var(--color-divider); }
.twc-table tbody tr:last-child td { border-bottom: none; }
.twc-table[data-hover="true"] tbody tr { transition: background-color var(--duration-fast) var(--ease-standard); }
.twc-table[data-hover="true"] tbody tr:hover { background: var(--color-surface-sunken); }
.twc-table[data-striped="true"] tbody tr:nth-child(even) { background: color-mix(in srgb, var(--color-surface-sunken) 55%, transparent); }
.twc-table tbody tr[data-selected="true"] { background: var(--color-primary-subtle); }
.twc-table[data-size="sm"] thead th { padding: var(--space-2) var(--space-3); }
.twc-table[data-size="sm"] tbody td { padding: var(--space-2) var(--space-3); }
.twc-table[data-size="lg"] thead th { padding: var(--space-4) var(--space-5); }
.twc-table[data-size="lg"] tbody td { padding: var(--space-4) var(--space-5); font-size: var(--text-base); }
.twc-table[data-sticky="true"] thead th { position: sticky; top: 0; z-index: 2; background: var(--color-surface); box-shadow: inset 0 calc(-1 * var(--border-thin)) 0 0 var(--color-border); }
.twc-table__caption { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
/* #462 (review 2): text-MUTED. The row underneath takes a sunken hover fill and the hover rule sets
   no colour, so this text stays put at 4.34:1 in light. */
.twc-table__empty { padding: 30px 12px; text-align: center; color: var(--color-text-muted); font-size: var(--text-sm); }
.twc-table__sk { display: inline-block; height: 12px; border-radius: var(--radius-sm); background: var(--color-surface-sunken);
  position: relative; overflow: hidden; width: var(--_w, 70%); }
.twc-table__sk::after { content: ""; position: absolute; inset: 0; transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--color-text) 8%, transparent), transparent);
  animation: twico-shimmer 1.4s infinite; }
`;

export function Table({
  columns,
  rows: rowsProp,
  hover = true,
  striped = false,
  size = "md",
  sortable = false,
  sort: sortProp,
  defaultSort,
  onSortChange,
  rowKey,
  selectedKeys,
  stickyHeader = false,
  maxHeight,
  loading = false,
  loadingRows = 8,
  emptyMessage = "No data",
  ariaLabel,
  caption,
  // Pulled out of `rest` so they land on the <table>, not the wrapper <div> (#128).
  "aria-label": ariaLabelRaw,
  "aria-labelledby": ariaLabelledby,
  className = "",
  ...rest
}) {
  const __twcStyles = useScopedStyles("twc-table-styles", TABLE_CSS);

  // Normalize each column to the canonical Datatable vocabulary (field / headerName / renderCell);
  // `header`/`render` are local shorthands for the render below.
  const cols = React.useMemo(
    () => (columns || []).map((c) => ({ ...c, header: c.headerName, render: c.renderCell })),
    [columns]
  );
  const dataRows = rowsProp || [];

  const [internalSort, setInternalSort] = React.useState(defaultSort || { field: null, dir: "asc" });
  const sort = (sortProp !== undefined ? sortProp : internalSort) || { field: null, dir: "asc" };

  const rows = React.useMemo(() => {
    if (!sortable || !sort.field) return dataRows;
    const col = cols.find((c) => c.field === sort.field);
    if (!col) return dataRows;
    // #604: the shared comparator, so <Table> and <Datatable> order the same data the same way —
    // Table used to branch on the RUNTIME type of the two values rather than the declared one, and
    // `sortComparator` / `sortType` now work here too. `runtimeNumeric` keeps the old check alive
    // for a column that declares neither, so untyped tables are unchanged.
    //
    // Descending is a comparator flip rather than `sorted.reverse()` on purpose. Reversing also
    // reverses TIES (so equal rows swapped on every direction change), and it moved null values —
    // which sort last ascending — to the FRONT descending, where Datatable has always kept them
    // last in both directions. Both grids now follow Datatable's rule.
    return [...dataRows].sort(makeRowComparator(col, sort.dir, (r) => r[sort.field], { runtimeNumeric: true }));
  }, [dataRows, cols, sort, sortable]);

  function toggleSort(field) {
    const next = sort.field === field ? { field, dir: sort.dir === "asc" ? "desc" : "asc" } : { field, dir: "asc" };
    if (sortProp === undefined) setInternalSort(next);
    onSortChange?.(next);
  }

  const keyFn = rowKey || ((_, i) => i);
  const selected = new Set(selectedKeys || []);

  const wrapStyle = maxHeight !== undefined ? { ...rest.style, maxHeight, overflowY: "auto" } : rest.style;

  return (
    <div className={`twc-table-wrap ${className}`} {...rest} style={wrapStyle}>
      {__twcStyles}
      <table className="twc-table" data-hover={hover || undefined} data-striped={striped || undefined} data-size={size} data-sticky={stickyHeader || undefined}
             aria-label={ariaLabelRaw ?? ariaLabel} aria-labelledby={ariaLabelledby} aria-busy={loading || undefined}>
        {caption != null ? <caption className="twc-table__caption">{caption}</caption> : null}
        <thead>
          <tr>
            {cols.map((c) => {
              const active = sort.field === c.field;
              const canSort = sortable && c.sortable !== false;
              return (
                <th key={c.field} data-align={c.align} data-sortable={canSort || undefined} data-active={active || undefined} data-dir={active ? sort.dir : undefined}
                    style={c.width ? { width: c.width } : undefined}
                    aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : (canSort ? "none" : undefined)}>
                  {canSort ? (
                    <button type="button" className="twc-table__sort" onClick={() => toggleSort(c.field)}>{c.header}
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>
                    </button>
                  ) : c.header}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: loadingRows }).map((_, ri) => (
              <tr key={`sk${ri}`}>
                {cols.map((c) => (
                  <td key={c.field} data-align={c.align}><span className="twc-table__sk" /></td>
                ))}
              </tr>
            ))
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={cols.length || 1} className="twc-table__empty">{emptyMessage}</td>
            </tr>
          ) : (
            rows.map((row, i) => {
              const k = keyFn(row, i);
              return (
                <tr key={k} data-selected={selected.has(k) || undefined}>
                  {cols.map((c) => (
                    <td key={c.field} data-align={c.align}>
                      {c.render ? c.render(row[c.field], row, i) : row[c.field]}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
