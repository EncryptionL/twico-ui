import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { Datatable, runDatatableQuery } from "../components/data-display/Datatable.jsx";

// #303 — the Filters panel gains an explicit AND/OR connective (filterLogic, default "and") plus a
// discoverable per-row "add another condition" affordance. Both filter engines (client `processed` and
// the exported `runDatatableQuery`) honor filterLogic; it round-trips through onServerChange/state.
// #330 — that connective is surfaced as a MUI DataGrid-style per-row And/Or connector (row 1 "Where").
// #593 — every row after the first now owns ITS OWN connective, so a mixed condition is expressible;
// `filterLogic`/`defaultFilterLogic` remain the DEFAULT for a clause that has none. A panel edit writes
// the clause, so it no longer fires `onFilterLogicChange` — see the rewritten cases below.

const columns = [
  { field: "name", headerName: "Name" },
  { field: "tag", headerName: "Tag" },
];
const rows = [
  { id: 1, name: "apple", tag: "red" },
  { id: 2, name: "apricot", tag: "green" },
  { id: 3, name: "banana", tag: "red" },
];
const q = (filters, filterLogic) => ({ page: 0, pageSize: 100, sort: null, quickFilter: "", filters, filterLogic });

describe("runDatatableQuery filterLogic (#303)", () => {
  const twoClauses = [{ field: "name", op: "contains", value: "ap" }, { field: "tag", op: "equals", value: "red" }];

  it("ANDs clauses by default (filterLogic omitted) — intersection", () => {
    expect(runDatatableQuery(rows, q(twoClauses), { columns }).rows.map((r) => r.id)).toEqual([1]);
  });
  it('explicit "and" matches the default', () => {
    expect(runDatatableQuery(rows, q(twoClauses, "and"), { columns }).rows.map((r) => r.id)).toEqual([1]);
  });
  it('"or" keeps a row matching ANY clause — union', () => {
    expect(runDatatableQuery(rows, q(twoClauses, "or"), { columns }).rows.map((r) => r.id)).toEqual([1, 2, 3]);
  });
  it('"or" with zero filters returns all rows (empty-set guard)', () => {
    expect(runDatatableQuery(rows, q([], "or"), { columns }).rows.map((r) => r.id)).toEqual([1, 2, 3]);
  });
  it('two clauses on the SAME column AND together (documented contract)', () => {
    const res = runDatatableQuery(rows, q([{ field: "name", op: "contains", value: "a" }, { field: "name", op: "contains", value: "e" }], "and"), { columns });
    expect(res.rows.map((r) => r.id)).toEqual([1]); // only "apple" contains both "a" and "e"
  });
  it('drops unknown-field clauses under OR (parity with the client engine — a stray isEmpty on a removed column must not match every row)', () => {
    const res = runDatatableQuery(rows, q([{ field: "legacyCol", op: "isEmpty" }, { field: "name", op: "contains", value: "Bob" }], "or"), { columns });
    expect(res.rows.map((r) => r.id)).toEqual([]); // legacyCol unknown → dropped; no name has "Bob" → empty (not ALL rows)
  });
});

describe("Datatable filterLogic — client engine parity via initialState (#303)", () => {
  const seed = [{ field: "name", op: "contains", value: "ap" }, { field: "tag", op: "equals", value: "red" }];
  const bodyRows = (c) => c.querySelectorAll("tbody tr.twc-dt__row").length;

  it('renders the AND intersection when filterLogic is "and"', () => {
    const { container } = render(<Datatable columns={columns} rows={rows} rowKey={(r) => r.id} initialState={{ filters: seed, filterLogic: "and" }} />);
    expect(bodyRows(container)).toBe(1); // apple only
  });
  it('renders the OR union when filterLogic is "or"', () => {
    const { container } = render(<Datatable columns={columns} rows={rows} rowKey={(r) => r.id} initialState={{ filters: seed, filterLogic: "or" }} />);
    expect(bodyRows(container)).toBe(3); // apple, apricot, banana
  });
});

describe("Datatable Filters panel per-row And/Or connector + add-condition (#330)", () => {
  let orig;
  beforeEach(() => {
    orig = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = () => ({ top: 100, bottom: 120, left: 100, right: 260, width: 160, height: 20, x: 100, y: 100, toJSON() {} });
  });
  afterEach(() => { Element.prototype.getBoundingClientRect = orig; });

  const openFilters = (c) => fireEvent.click(Array.from(c.querySelectorAll(".twc-dt__tbtn")).find((b) => b.textContent.includes("Filters")));
  const logicCells = (c) => Array.from(c.querySelectorAll(".twc-dt__f-logic"));
  const seed2 = [{ field: "name", op: "contains", value: "ap" }, { field: "tag", op: "equals", value: "red" }];

  // #600 changed the leading cell on row 1 from the literal text "Where" to a Where / Where not
  // select. Until then the first row had no connective at all — and Except IS a connective — so
  // `NOT (name contains alpha)` as a SOLE condition was unexpressible, and Except could only ever
  // subtract from something.
  it("row 1 is a Where / Where not select; the second row hosts an editable connector (default And)", () => {
    const { container } = render(<Datatable columns={columns} rows={rows} rowKey={(r) => r.id} initialState={{ filters: seed2 }} />);
    openFilters(container);
    const cells = logicCells(container);
    expect(cells.length).toBe(2);
    expect(cells[0].querySelector(".twc-sel__trigger").textContent).toContain("Where");
    const sel = cells[1].querySelector(".twc-sel__trigger");
    expect(sel).toBeTruthy();
    expect(sel.textContent).toContain("And");
  });

  it("the connector is a resizable field — row 1 carries a drag handle like col/op/val (no more truncation)", () => {
    const { container } = render(<Datatable columns={columns} rows={rows} rowKey={(r) => r.id} initialState={{ filters: seed2 }} />);
    openFilters(container);
    // the leading connector cell on the first row hosts a resize handle, matching the other filter fields
    const handle = container.querySelector('.twc-dt__f-logic .twc-dt__f-rz[aria-label^="Resize connector"]');
    expect(handle).toBeTruthy();
    // and it is the only field-resize handle on the connector column (row 0 only, like col/op/val)
    expect(container.querySelectorAll('.twc-dt__f-logic .twc-dt__f-rz').length).toBe(1);
  });

  it("a single clause shows 'Where' — and offers 'Where not' (#600), but no And/Or", () => {
    const { container } = render(<Datatable columns={columns} rows={rows} rowKey={(r) => r.id} initialState={{ filters: [{ field: "name", op: "contains", value: "ap" }] }} />);
    openFilters(container);
    const cells = logicCells(container);
    expect(cells.length).toBe(1);
    const trigger = cells[0].querySelector(".twc-sel__trigger");
    expect(trigger.textContent).toContain("Where");
    fireEvent.click(trigger);
    const opts = Array.from(document.querySelectorAll(".twc-opt")).map((o) => o.textContent.trim());
    expect(opts).toEqual(["Where", "Where not"]); // a sole condition joins nothing — only negation
  });

  // #593 changed what a connector writes: it sets THAT CLAUSE's own `logic` rather than the single
  // grid-wide `filterLogic`. The visible result is unchanged for a two-clause grid - one Or still
  // gives the union - but `onFilterLogicChange` is no longer the channel for a panel edit, because
  // the panel no longer edits that prop. `filterLogic` keeps its meaning: the DEFAULT connective.
  it("choosing Or on a connector flips the client result to the union, writing the clause not filterLogic", () => {
    const onFilterLogicChange = vi.fn();
    const onStateChange = vi.fn();
    const { container } = render(<Datatable columns={columns} rows={rows} rowKey={(r) => r.id} initialState={{ filters: seed2 }} onFilterLogicChange={onFilterLogicChange} onStateChange={onStateChange} />);
    const bodyRows = () => container.querySelectorAll("tbody tr.twc-dt__row").length;
    expect(bodyRows()).toBe(1); // AND intersection: apple only
    openFilters(container);
    fireEvent.click(logicCells(container)[1].querySelector(".twc-sel__trigger"));
    fireEvent.click(Array.from(document.querySelectorAll(".twc-opt")).find((o) => o.textContent.trim() === "Or"));
    expect(bodyRows()).toBe(3); // OR union
    expect(onFilterLogicChange).not.toHaveBeenCalled();
    const last = onStateChange.mock.calls[onStateChange.mock.calls.length - 1][0];
    expect(last.filters[1].logic).toBe("or");  // recorded on the clause...
    expect(last.filterLogic).toBe("and");      // ...and the grid default is untouched
  });

  // #593: rows 3+ used to echo the single operator as static text, which is what made a mixed
  // condition unreachable. Every row after the first is now its own control.
  it("every row after the first owns an editable connector, defaulting to filterLogic", () => {
    const seed3 = [
      { field: "name", op: "contains", value: "a" },
      { field: "tag", op: "equals", value: "red" },
      { field: "name", op: "contains", value: "p" },
    ];
    const { container } = render(<Datatable columns={columns} rows={rows} rowKey={(r) => r.id} initialState={{ filters: seed3, filterLogic: "or" }} />);
    openFilters(container);
    const cells = logicCells(container);
    expect(cells.length).toBe(3);
    expect(cells[0].querySelector(".twc-sel__trigger").textContent).toContain("Where");
    expect(cells[1].querySelector(".twc-sel__trigger").textContent).toContain("Or");
    expect(cells[2].querySelector(".twc-sel__trigger").textContent).toContain("Or"); // its own control now
  });

  // #599 changed what the per-row + produces. It used to append a clause with no `logic`, which
  // inherited the grid default "and" - so clicking it on `name equals X` built an UNSATISFIABLE
  // pair and emptied the grid. The pair now goes into an OR bracket, in place: an alternative, and
  // visibly one. See tests/issues-598-601.test.jsx for the semantics.
  it("per-row '+' brackets the pair as an alternative on the same column", () => {
    const { container } = render(<Datatable columns={columns} rows={rows} rowKey={(r) => r.id} initialState={{ filters: [{ field: "name", op: "contains", value: "ap" }] }} />);
    openFilters(container);
    expect(container.querySelectorAll(".twc-dt__frow").length).toBe(1);
    fireEvent.click(container.querySelector('[aria-label^="Add an alternative condition"]'));
    expect(container.querySelectorAll(".twc-dt__frow").length).toBe(2);
    expect(container.querySelectorAll(".twc-dt__fgroup").length).toBe(1); // bracketed, not appended
  });
});

describe("Datatable controlled filterLogic (#330)", () => {
  let orig;
  beforeEach(() => {
    orig = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = () => ({ top: 100, bottom: 120, left: 100, right: 260, width: 160, height: 20, x: 100, y: 100, toJSON() {} });
  });
  afterEach(() => { Element.prototype.getBoundingClientRect = orig; });
  const seed2 = [{ field: "name", op: "contains", value: "ap" }, { field: "tag", op: "equals", value: "red" }];

  // #593: a controlled `filterLogic` still drives the DEFAULT - the result for every clause that has
  // no connective of its own, and what such a clause's select displays. What it no longer does is
  // intercept a panel edit: the connector writes the clause, so the change applies at once and
  // onFilterLogicChange does not fire. That is the one behaviour this feature takes away from a
  // controlled host, and it is deliberate - gating the control on controlled-ness would give the same
  // widget two different scopes depending on a prop the user cannot see.
  it("the prop drives the default and the select; a panel edit writes the clause and applies at once", () => {
    const onFilterLogicChange = vi.fn();
    const { container, rerender } = render(<Datatable columns={columns} rows={rows} rowKey={(r) => r.id} filterLogic="or" onFilterLogicChange={onFilterLogicChange} initialState={{ filters: seed2 }} />);
    const bodyRows = () => container.querySelectorAll("tbody tr.twc-dt__row").length;
    expect(bodyRows()).toBe(3); // controlled OR union, from the default
    fireEvent.click(Array.from(container.querySelectorAll(".twc-dt__tbtn")).find((b) => b.textContent.includes("Filters")));
    const trigger = container.querySelectorAll(".twc-dt__f-logic")[1].querySelector(".twc-sel__trigger");
    expect(trigger.textContent).toContain("Or"); // an unset clause shows the controlled default
    fireEvent.click(trigger);
    fireEvent.click(Array.from(document.querySelectorAll(".twc-opt")).find((o) => o.textContent.trim() === "And"));
    expect(onFilterLogicChange).not.toHaveBeenCalled();
    expect(bodyRows()).toBe(1); // the clause's own connective applies immediately
    // and the prop still governs any clause that has not overridden it
    rerender(<Datatable columns={columns} rows={rows} rowKey={(r) => r.id} filterLogic="and" onFilterLogicChange={onFilterLogicChange} initialState={{ filters: seed2 }} />);
    expect(bodyRows()).toBe(1);
  });
});

describe("Datatable filterLogic round-trips (#303)", () => {
  let orig;
  beforeEach(() => {
    window.localStorage.clear();
    orig = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = () => ({ top: 100, bottom: 120, left: 100, right: 260, width: 160, height: 20, x: 100, y: 100, toJSON() {} });
  });
  afterEach(() => { Element.prototype.getBoundingClientRect = orig; });

  it("emits filterLogic in the server query", () => {
    const onServerChange = vi.fn();
    render(<Datatable columns={columns} rows={rows} rowKey={(r) => r.id} serverMode onServerChange={onServerChange}
      initialState={{ filters: [{ field: "name", op: "contains", value: "ap" }], filterLogic: "or" }} />);
    return new Promise((res) => setTimeout(res, 320)).then(() => {
      const last = onServerChange.mock.calls.at(-1)[0];
      expect(last.filterLogic).toBe("or");
    });
  });

  it("persists filterLogic to localStorage and restores it (default 'and' when absent)", () => {
    const { container } = render(<Datatable columns={columns} rows={rows} rowKey={(r) => r.id} stateKey="dt-303"
      initialState={{ filters: [{ field: "name", op: "contains", value: "ap" }, { field: "tag", op: "equals", value: "red" }], filterLogic: "or" }} />);
    const stored = JSON.parse(window.localStorage.getItem("dt-303"));
    expect(stored.filterLogic).toBe("or");
    // restored → the per-row connector select reflects OR when the panel opens
    fireEvent.click(Array.from(container.querySelectorAll(".twc-dt__tbtn")).find((b) => b.textContent.includes("Filters")));
    const sel = container.querySelectorAll(".twc-dt__f-logic")[1].querySelector(".twc-sel__trigger");
    expect(sel.textContent).toContain("Or");
  });
});
