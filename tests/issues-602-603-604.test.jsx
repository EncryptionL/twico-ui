import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { Datatable, runDatatableQuery } from "../components/data-display/Datatable.jsx";
import { Table } from "../components/data-display/Table.jsx";
import { makeRowComparator, dateKey, sortTypeOf } from "../components/_sort.js";

// #602 date filter type · #603 isEmpty/isNotEmpty on number columns · #604 sortComparator/sortType.
// Grouped because all three are about a column declaring how its values are ORDERED or COMPARED,
// and #602/#604 deliberately share one calendar-day key so a grid's filter and its sort agree.

afterEach(() => { cleanup(); try { window.localStorage.clear(); } catch { } });

const q = (over) => ({ page: 0, pageSize: 100, sort: null, quickFilter: "", filters: [], filterLogic: "and", ...over });
const ids = (res) => res.rows.map((r) => r.id);
const cells = (c) => Array.from(c.querySelectorAll("tbody tr")).map((tr) => tr.querySelector("td")?.textContent.trim());

// ───────────────────────────── #603 ─────────────────────────────
describe("#603 — a number column can ask for blanks", () => {
  const columns = [{ field: "qty", filterType: "number" }];
  const rows = [
    { id: 1, qty: 10 }, { id: 2, qty: null }, { id: 3, qty: 0 },
    { id: 4, qty: "" }, { id: 5, qty: 7 }, { id: 6, qty: undefined },
  ];

  it("isEmpty finds the blanks a number column could not previously name", () => {
    expect(ids(runDatatableQuery(rows, q({ filters: [{ field: "qty", op: "isEmpty", value: "" }] }), { columns })))
      .toEqual([2, 4, 6]);
  });

  it("isNotEmpty is its exact complement — and 0 is not blank", () => {
    expect(ids(runDatatableQuery(rows, q({ filters: [{ field: "qty", op: "isNotEmpty", value: "" }] }), { columns })))
      .toEqual([1, 3, 5]);
  });

  it("both are offered in the panel's operator list for a number column", () => {
    const orig = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = () => ({ top: 100, bottom: 120, left: 100, right: 260, width: 160, height: 20, x: 100, y: 100, toJSON() {} });
    try {
      const { container } = render(
        <Datatable rows={rows} columns={columns} rowKey={(r) => r.id}
          initialState={{ filters: [{ field: "qty", op: ">", value: "5" }] }} />
      );
      fireEvent.click(Array.from(container.querySelectorAll(".twc-dt__tbtn")).find((b) => b.textContent.includes("Filters")));
      fireEvent.click(container.querySelector(".twc-dt__f-op .twc-sel__trigger"));
      const labels = Array.from(document.querySelectorAll('[role="option"]')).map((o) => o.textContent.trim());
      expect(labels).toContain("is empty");
      expect(labels).toContain("is not empty");
      expect(labels).toContain(">"); // the ordered operators are still there
    } finally { Element.prototype.getBoundingClientRect = orig; }
  });

  it("the ordered operators still work — adding the pair widened nothing", () => {
    // id 6 (`qty: undefined`) rides along: `Number(undefined)` is NaN and testFilter's long-standing
    // rule is that a NaN on either side narrows nothing. Pre-existing and unrelated to #603 —
    // asserted so a later change to that rule shows up here rather than silently.
    expect(ids(runDatatableQuery(rows, q({ filters: [{ field: "qty", op: ">", value: "5" }] }), { columns })))
      .toEqual([1, 5, 6]);
  });
});

// ───────────────────────────── #602 ─────────────────────────────
describe("#602 — ordered date filtering", () => {
  const columns = [{ field: "due", filterType: "date", sortType: "date" }];
  const rows = [
    { id: 1, due: "2026-01-08" }, { id: 2, due: "2022-09-05" }, { id: 3, due: "2024-01-09" },
    { id: 4, due: "2023-12-01" }, { id: 5, due: "" }, { id: 6, due: null },
  ];
  const f = (op, value) => q({ filters: [{ field: "due", op, value }] });

  it("'after' — the condition that was unexpressible in any Datatable", () => {
    expect(ids(runDatatableQuery(rows, f(">", "2023-12-31"), { columns }))).toEqual([1, 3]);
  });

  it("'before', 'on', 'on or after', 'on or before'", () => {
    expect(ids(runDatatableQuery(rows, f("<", "2023-12-31"), { columns }))).toEqual([2, 4]);
    expect(ids(runDatatableQuery(rows, f("=", "2024-01-09"), { columns }))).toEqual([3]);
    expect(ids(runDatatableQuery(rows, f(">=", "2023-12-01"), { columns }))).toEqual([1, 3, 4]);
    expect(ids(runDatatableQuery(rows, f("<=", "2023-12-01"), { columns }))).toEqual([2, 4]);
  });

  it("an empty cell FAILS an ordered comparison, and isEmpty is how you ask for blanks", () => {
    expect(ids(runDatatableQuery(rows, f(">", "1900-01-01"), { columns }))).toEqual([1, 2, 3, 4]);
    expect(ids(runDatatableQuery(rows, f("isEmpty", ""), { columns }))).toEqual([5, 6]);
  });

  it("a filter value that is not yet a date narrows nothing", () => {
    expect(ids(runDatatableQuery(rows, f(">", "2026-"), { columns }))).toHaveLength(6);
    expect(ids(runDatatableQuery(rows, f(">", ""), { columns }))).toHaveLength(6);
  });

  it("mixed spellings in one column all compare correctly — the real-data case", () => {
    const mixed = [
      { id: 1, due: "01/08/2026" }, { id: 2, due: "9/5/2022" },
      { id: 3, due: "2024-01-09" }, { id: 4, due: "12/01/2023" },
    ];
    expect(ids(runDatatableQuery(mixed, f(">", "2023-12-31"), { columns }))).toEqual([1, 3]);
  });

  it("the client grid agrees with runDatatableQuery", () => {
    const { container } = render(
      <Datatable rows={rows} columns={columns} filterable
        initialState={{ filters: [{ field: "due", op: ">", value: "2023-12-31" }] }} />
    );
    expect(cells(container).filter(Boolean)).toEqual(["2026-01-08", "2024-01-09"]);
  });

  it("the date type is opt-in — an undeclared column still gets the string operators", () => {
    const plain = [{ field: "due" }];
    // `contains` is a string op; it would be absent from DATE_OPS.
    expect(ids(runDatatableQuery(rows, q({ filters: [{ field: "due", op: "contains", value: "2024" }] }), { columns: plain })))
      .toEqual([3]);
  });

  it("no timezone shift: a YYYY-MM-DD value means that calendar day for every reader", () => {
    // dateKey reads the literal parts; `new Date('2026-03-01')` would be UTC midnight and render
    // as 28 February west of Greenwich. Same key regardless of the host offset.
    expect(dateKey("2026-03-01")).toBe(20260301);
    expect(dateKey("03/01/2026")).toBe(20260301);
    expect(dateKey(new Date(2026, 2, 1, 23, 30))).toBe(20260301);
  });
});

// ───────────────────────────── #604 ─────────────────────────────
describe("#604 — sortType and sortComparator", () => {
  const dateRows = [
    { id: 1, dueDate: "01/08/2026" }, { id: 2, dueDate: "01/09/2024" },
    { id: 3, dueDate: "09/05/2022" }, { id: 4, dueDate: "12/01/2023" },
  ];
  const sorted = (rows, columns, dir = "asc", field = "dueDate") =>
    runDatatableQuery(rows, q({ sort: { field, dir } }), { columns }).rows.map((r) => r[field]);

  it("the reported bug: a text date sorts by month without sortType", () => {
    expect(sorted(dateRows, [{ field: "dueDate" }]))
      .toEqual(["01/08/2026", "01/09/2024", "09/05/2022", "12/01/2023"]);
  });

  it("sortType: 'date' orders it chronologically", () => {
    expect(sorted(dateRows, [{ field: "dueDate", sortType: "date" }]))
      .toEqual(["09/05/2022", "12/01/2023", "01/09/2024", "01/08/2026"]);
  });

  it("a number held as text: 9 before 10 before 100", () => {
    const rows = [{ id: 1, qty: "9" }, { id: 2, qty: "10" }, { id: 3, qty: "100" }];
    expect(sorted(rows, [{ field: "qty" }], "asc", "qty")).toEqual(["10", "100", "9"]);
    expect(sorted(rows, [{ field: "qty", sortType: "number" }], "asc", "qty")).toEqual(["9", "10", "100"]);
  });

  it("sortComparator wins over sortType and never sees the direction", () => {
    const rows = [{ id: 1, v: "1.10.0" }, { id: 2, v: "1.9.0" }, { id: 3, v: "1.10.1" }];
    const semver = (a, b) => {
      const pa = String(a).split("."), pb = String(b).split(".");
      for (let i = 0; i < 3; i++) { const d = (+pa[i] || 0) - (+pb[i] || 0); if (d) return d; }
      return 0;
    };
    const columns = [{ field: "v", sortType: "date", sortComparator: semver }];
    expect(sorted(rows, columns, "asc", "v")).toEqual(["1.9.0", "1.10.0", "1.10.1"]);
    expect(sorted(rows, columns, "desc", "v")).toEqual(["1.10.1", "1.10.0", "1.9.0"]);
  });

  it("nulls, and values a date column cannot parse, sort LAST in both directions", () => {
    const rows = [{ id: 1, d: "2024-01-01" }, { id: 2, d: null }, { id: 3, d: "n/a" }, { id: 4, d: "2022-01-01" }];
    const columns = [{ field: "d", sortType: "date" }];
    // The orderable dates lead in the asked direction; null and "n/a" both trail either way. Their
    // order relative to EACH OTHER is total and stable (unparseable, then null) but not a promise.
    const asc = runDatatableQuery(rows, q({ sort: { field: "d", dir: "asc" } }), { columns }).rows.map((r) => r.id);
    expect(asc.slice(0, 2)).toEqual([4, 1]);
    expect(asc.slice(2).sort()).toEqual([2, 3]);
    const desc = runDatatableQuery(rows, q({ sort: { field: "d", dir: "desc" } }), { columns }).rows.map((r) => r.id);
    expect(desc.slice(0, 2)).toEqual([1, 4]);
    expect(desc.slice(2).sort()).toEqual([2, 3]); // both unorderable, still trailing
  });

  it("sortComparator does not receive null values", () => {
    const seen = [];
    const columns = [{ field: "v", sortComparator: (a, b) => { seen.push(a, b); return String(a).localeCompare(String(b)); } }];
    runDatatableQuery([{ id: 1, v: "b" }, { id: 2, v: null }, { id: 3, v: "a" }], q({ sort: { field: "v", dir: "asc" } }), { columns });
    expect(seen.includes(null)).toBe(false);
    expect(seen.includes(undefined)).toBe(false);
  });

  it("the grid's own sort honours it too (same column, same order)", () => {
    const { container } = render(
      <Datatable rows={dateRows} columns={[{ field: "dueDate", sortType: "date" }]}
        sortable initialState={{ sort: { field: "dueDate", dir: "asc" } }} />
    );
    expect(cells(container).filter(Boolean)).toEqual(["09/05/2022", "12/01/2023", "01/09/2024", "01/08/2026"]);
  });

  it("<Table> now orders the same data the same way", () => {
    const { container } = render(
      <Table rows={dateRows} columns={[{ field: "dueDate", sortType: "date" }]} sortable
        sort={{ field: "dueDate", dir: "asc" }} />
    );
    expect(cells(container).filter(Boolean)).toEqual(["09/05/2022", "12/01/2023", "01/09/2024", "01/08/2026"]);
  });

  it("<Table> keeps its runtime-number behaviour for a column declaring neither", () => {
    const rows = [{ id: 1, n: 9 }, { id: 2, n: 10 }, { id: 3, n: 100 }];
    const { container } = render(
      <Table rows={rows} columns={[{ field: "n" }]} sortable sort={{ field: "n", dir: "asc" }} />
    );
    expect(cells(container).filter(Boolean)).toEqual(["9", "10", "100"]);
  });

  it("sortType does NOT fall back to filterType (#270's '10 mm' columns keep lexical order)", () => {
    expect(sortTypeOf({ field: "m", filterType: "number" })).toBe("string");
    expect(sortTypeOf({ field: "m", filterType: "number", sortType: "number" })).toBe("number");
    expect(sortTypeOf({ field: "m", type: "number" })).toBe("number");
  });

  it("two missing values compare equal, so a stable sort keeps their incoming order", () => {
    const cmp = makeRowComparator({ field: "v" }, "asc", (r) => r.v);
    expect(cmp({ v: null }, { v: undefined })).toBe(0);
  });

  it("an out-of-range day orders by its literal parts rather than rolling over", () => {
    expect(dateKey("02/30/2026")).toBe(20260230);
    expect(dateKey("02/28/2026") < dateKey("02/30/2026")).toBe(true);
    expect(dateKey("02/30/2026") < dateKey("03/01/2026")).toBe(true);
    expect(dateKey("not a date")).toBeNaN();
  });
});
