import React from "react";
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { Datatable, runDatatableQuery } from "../components/data-display/Datatable.jsx";

// #593: filterLogic was one value for the whole grid, so the only reachable states were
// `A and B and C` and `A or B or C`. The reported case - "a name containing either A or B, with all
// of them of type C" - is `(A and C) or (B and C)`, which is neither. A per-clause connective covers
// it with ordinary precedence (AND tighter than OR) and no grouping UI.
const columns = [{ field: "name" }, { field: "type" }];
const rows = [
  { id: 1, name: "Alpha", type: "C" },   // A and C  -> in
  { id: 2, name: "Beta", type: "C" },    // B and C  -> in
  { id: 3, name: "Alpha", type: "D" },   // A, wrong type
  { id: 4, name: "Beta", type: "D" },    // B, wrong type
  { id: 5, name: "Gamma", type: "C" },   // right type, neither name
];
// the reported condition, written in the flat form
const MIXED = [
  { field: "name", op: "contains", value: "Alpha" },
  { field: "type", op: "equals", value: "C", logic: "and" },
  { field: "name", op: "contains", value: "Beta", logic: "or" },
  { field: "type", op: "equals", value: "C", logic: "and" },
];
const q = (filters, filterLogic) => ({ page: 0, pageSize: 100, sort: null, quickFilter: "", filters, filterLogic });
const ids = (res) => res.rows.map((r) => r.id);
const bodyIds = (c) => Array.from(c.querySelectorAll("tbody tr.twc-dt__row")).map((tr) => tr.querySelector('[data-c="0"]').textContent.trim());

afterEach(() => { cleanup(); try { window.localStorage.clear(); } catch { } });

describe("#593 runDatatableQuery: the mixed condition", () => {
  it("evaluates (A and C) or (B and C) - the reported case", () => {
    expect(ids(runDatatableQuery(rows, q(MIXED), { columns }))).toEqual([1, 2]);
  });

  it("is reachable by neither of the old all-AND / all-OR states", () => {
    const flat = MIXED.map(({ logic, ...f }) => f);
    expect(ids(runDatatableQuery(rows, q(flat, "and"), { columns }))).toEqual([]);          // nothing can be both names
    expect(ids(runDatatableQuery(rows, q(flat, "or"), { columns }))).toEqual([1, 2, 3, 4, 5]);
  });

  it("binds AND tighter than OR: `A or B and C` is `A or (B and C)`", () => {
    const f = [
      { field: "name", op: "contains", value: "Alpha" },
      { field: "name", op: "contains", value: "Beta", logic: "or" },
      { field: "type", op: "equals", value: "C", logic: "and" },
    ];
    // Alpha (both types) plus Beta-and-C; not Beta-and-D
    expect(ids(runDatatableQuery(rows, q(f), { columns }))).toEqual([1, 2, 3]);
  });

  it("ignores a connective on the FIRST clause", () => {
    const f = [{ field: "type", op: "equals", value: "C", logic: "or" }];
    expect(ids(runDatatableQuery(rows, q(f), { columns }))).toEqual([1, 2, 5]);
  });

  it("falls back to filterLogic for a clause with no connective (back-compat)", () => {
    const f = [{ field: "name", op: "contains", value: "Alpha" }, { field: "type", op: "equals", value: "C" }];
    expect(ids(runDatatableQuery(rows, q(f, "and"), { columns }))).toEqual([1]);
    expect(ids(runDatatableQuery(rows, q(f, "or"), { columns }))).toEqual([1, 2, 3, 5]);
  });

  it("mixes an explicit connective with the inherited default", () => {
    // default "or"; clause 2 overrides to "and" -> A or (C and C) ... i.e. A, or type C
    const f = [
      { field: "name", op: "contains", value: "Alpha" },
      { field: "type", op: "equals", value: "C", logic: "and" },
    ];
    expect(ids(runDatatableQuery(rows, q(f, "or"), { columns }))).toEqual([1]);
  });
});

describe("#593 the client engine agrees with runDatatableQuery", () => {
  it("renders exactly the rows the helper returns for the mixed condition", () => {
    const { container } = render(
      <Datatable columns={columns} rows={rows} rowKey={(r) => r.id} pageSize={0}
        initialState={{ filters: MIXED }} />
    );
    expect(bodyIds(container)).toEqual(["Alpha", "Beta"]);
  });

  it("renders the AND-tighter-than-OR precedence the same way", () => {
    const f = [
      { field: "name", op: "contains", value: "Alpha" },
      { field: "name", op: "contains", value: "Beta", logic: "or" },
      { field: "type", op: "equals", value: "C", logic: "and" },
    ];
    const { container } = render(
      <Datatable columns={columns} rows={rows} rowKey={(r) => r.id} pageSize={0} initialState={{ filters: f }} />
    );
    expect(bodyIds(container)).toEqual(["Alpha", "Beta", "Alpha"]);
  });
});

describe("#593 the connective survives the round trips", () => {
  it("rides in the onServerChange payload", async () => {
    const onServerChange = vi.fn();
    render(
      <Datatable columns={columns} rows={rows} rowKey={(r) => r.id} serverMode rowCount={5}
        onServerChange={onServerChange} initialState={{ filters: MIXED }} />
    );
    await vi.waitFor(() => expect(onServerChange).toHaveBeenCalled(), { timeout: 2000 });
    const payload = onServerChange.mock.calls[onServerChange.mock.calls.length - 1][0];
    expect(payload.filters.map((f) => f.logic)).toEqual([undefined, "and", "or", "and"]);
  });

  it("persists and restores through stateKey, instead of coming back as all-AND", () => {
    const key = "t593";
    window.localStorage.setItem(key, JSON.stringify({ filters: MIXED, filterLogic: "and" }));
    const { container } = render(
      <Datatable columns={columns} rows={rows} rowKey={(r) => r.id} pageSize={0} stateKey={key} />
    );
    // all-AND would render nothing at all; the restored connectives give the union of the two runs
    expect(bodyIds(container)).toEqual(["Alpha", "Beta"]);
  });
});

describe("#593 the panel drives it", () => {
  // the Filters popover positions itself from a measured rect, which jsdom reports as all zeroes
  let origRect;
  beforeEach(() => {
    origRect = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = () => ({ top: 100, bottom: 120, left: 100, right: 260, width: 160, height: 20, x: 100, y: 100, toJSON() {} });
  });
  afterEach(() => { Element.prototype.getBoundingClientRect = origRect; });
  const openFilters = (c) => fireEvent.click(Array.from(c.querySelectorAll(".twc-dt__tbtn")).find((b) => b.textContent.includes("Filters")));
  it("setting one row's connector to Or produces the mixed result", () => {
    const flat = MIXED.map(({ logic, ...f }) => f);
    const { container } = render(
      <Datatable columns={columns} rows={rows} rowKey={(r) => r.id} pageSize={0} initialState={{ filters: flat }} />
    );
    expect(bodyIds(container)).toEqual([]); // all-AND: impossible condition
    openFilters(container);
    const cells = Array.from(container.querySelectorAll(".twc-dt__f-logic"));
    expect(cells.length).toBe(4);
    fireEvent.click(cells[2].querySelector(".twc-sel__trigger"));
    fireEvent.click(Array.from(document.querySelectorAll(".twc-opt")).find((o) => o.textContent.trim() === "Or"));
    expect(bodyIds(container)).toEqual(["Alpha", "Beta"]);
  });
});
