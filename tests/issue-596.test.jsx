import React from "react";
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { Datatable, runDatatableQuery } from "../components/data-display/Datatable.jsx";

// #596: #523 drops a clause whose column is filterable:false, and since #593 a clause's `logic` joins
// it to the PREVIOUS clause - so dropping a clause also removes the connective that opened its
// branch, and the clause after it (which was inside that branch) silently rejoins the branch before.
//   [A, B(or), C(and)] is A OR (B AND C). Drop B and a naive array [A, C(and)] reads as A AND C -
// a different, narrower question than the A OR C that actually survives.
const columns = [
  { field: "name" },
  { field: "locked", filterable: false },   // #523 drops clauses naming this one
  { field: "type" },
];
const rows = [
  { id: 1, name: "Alpha", locked: "x", type: "C" },
  { id: 2, name: "Beta", locked: "x", type: "C" },
  { id: 3, name: "Alpha", locked: "y", type: "D" },
  { id: 4, name: "Gamma", locked: "y", type: "C" },
];
// A OR (B AND C), where B names the locked column
const SEED = [
  { field: "name", op: "contains", value: "Alpha" },
  { field: "locked", op: "equals", value: "x", logic: "or" },
  { field: "type", op: "equals", value: "C", logic: "and" },
];
const q = (filters, filterLogic) => ({ page: 0, pageSize: 100, sort: null, quickFilter: "", filters, filterLogic });
const ids = (res) => res.rows.map((r) => r.id);
const bodyIds = (c) => Array.from(c.querySelectorAll("tbody tr.twc-dt__row")).map((tr) => tr.querySelector('[data-c="0"]').textContent.trim());

afterEach(() => { cleanup(); try { window.localStorage.clear(); } catch { } });

describe("#596 dropping a clause keeps the condition's shape", () => {
  it("runDatatableQuery: the survivor inherits the dropped clause's connective", () => {
    // surviving intent: Alpha OR type=C  ->  rows 1,2,3,4 (1,3 are Alpha; 1,2,4 are type C)
    expect(ids(runDatatableQuery(rows, q(SEED), { columns }))).toEqual([1, 2, 3, 4]);
  });

  it("runDatatableQuery: it is NOT read as the narrower AND", () => {
    // the bug produced Alpha AND type=C -> row 1 only
    expect(ids(runDatatableQuery(rows, q(SEED), { columns }))).not.toEqual([1]);
  });

  it("the client engine agrees", () => {
    const { container } = render(
      <Datatable columns={columns} rows={rows} rowKey={(r) => r.id} pageSize={0} initialState={{ filters: SEED }} />
    );
    expect(bodyIds(container)).toEqual(["Alpha", "Beta", "Alpha", "Gamma"]);
  });

  it("a survivor that already opened its own branch keeps its own `or`", () => {
    const seed = [
      { field: "name", op: "contains", value: "Alpha" },
      { field: "locked", op: "equals", value: "x", logic: "and" },
      { field: "type", op: "equals", value: "C", logic: "or" },
    ];
    // A AND (locked) OR C  ->  surviving: A OR C
    expect(ids(runDatatableQuery(rows, q(seed), { columns }))).toEqual([1, 2, 3, 4]);
  });

  it("a run of consecutive drops hands on the FIRST dropped connective", () => {
    const cols2 = [...columns, { field: "locked2", filterable: false }];
    const seed = [
      { field: "name", op: "contains", value: "Alpha" },
      { field: "locked", op: "equals", value: "x", logic: "or" },
      { field: "locked2", op: "equals", value: "zz", logic: "and" },
      { field: "type", op: "equals", value: "C", logic: "and" },
    ];
    // A OR (locked AND locked2 AND C) -> surviving: A OR C, not A AND C
    const r = rows.map((x) => ({ ...x, locked2: "zz" }));
    expect(ids(runDatatableQuery(r, q(seed), { columns: cols2 }))).toEqual([1, 2, 3, 4]);
  });

  it("dropping the FIRST clause needs no repair (its logic is ignored anyway)", () => {
    const seed = [
      { field: "locked", op: "equals", value: "x" },
      { field: "type", op: "equals", value: "C", logic: "and" },
    ];
    expect(ids(runDatatableQuery(rows, q(seed), { columns }))).toEqual([1, 2, 4]);
  });

  // The initialState/stateKey path repairs on restore, which MASKS the engine and payload repairs for
  // any grid seeded that way - injection-testing caught exactly that. The unmasked path is a column
  // turning filterable:false while the clauses already sit in state, which is also the shape the issue
  // describes (filterable once, locked down later).
  const openCols = [{ field: "name" }, { field: "locked" }, { field: "type" }];

  it("the client engine repairs a clause dropped by a LIVE column change", () => {
    const props = { rows, rowKey: (r) => r.id, pageSize: 0, initialState: { filters: SEED } };
    const { container, rerender } = render(<Datatable columns={openCols} {...props} />);
    // while `locked` is filterable the full condition applies: Alpha OR (locked=x AND type=C)
    expect(bodyIds(container)).toEqual(["Alpha", "Beta", "Alpha"]);
    rerender(<Datatable columns={columns} {...props} />);   // `locked` becomes filterable:false
    expect(bodyIds(container)).toEqual(["Alpha", "Beta", "Alpha", "Gamma"]);  // Alpha OR type=C
  });

  it("the server payload repairs a clause dropped by a LIVE column change", async () => {
    const onServerChange = vi.fn();
    const props = { rows, rowKey: (r) => r.id, serverMode: true, rowCount: 4, onServerChange, initialState: { filters: SEED } };
    const { rerender } = render(<Datatable columns={openCols} {...props} />);
    await vi.waitFor(() => expect(onServerChange).toHaveBeenCalled(), { timeout: 2000 });
    onServerChange.mockClear();
    rerender(<Datatable columns={columns} {...props} />);
    await vi.waitFor(() => expect(onServerChange).toHaveBeenCalled(), { timeout: 2000 });
    const p = onServerChange.mock.calls[onServerChange.mock.calls.length - 1][0];
    expect(p.filters.map((f) => f.field)).toEqual(["name", "type"]);
    expect(p.filters[1].logic).toBe("or");
  });

  it("the server payload carries the repaired connective", async () => {
    const onServerChange = vi.fn();
    render(
      <Datatable columns={columns} rows={rows} rowKey={(r) => r.id} serverMode rowCount={4}
        onServerChange={onServerChange} initialState={{ filters: SEED }} />
    );
    await vi.waitFor(() => expect(onServerChange).toHaveBeenCalled(), { timeout: 2000 });
    const p = onServerChange.mock.calls[onServerChange.mock.calls.length - 1][0];
    expect(p.filters.map((f) => f.field)).toEqual(["name", "type"]);
    expect(p.filters[1].logic).toBe("or");   // inherited from the dropped clause
  });

  it("the stateKey restore repairs it too", () => {
    const key = "t596";
    window.localStorage.setItem(key, JSON.stringify({ filters: SEED, filterLogic: "and" }));
    const { container } = render(
      <Datatable columns={columns} rows={rows} rowKey={(r) => r.id} pageSize={0} stateKey={key} />
    );
    expect(bodyIds(container)).toEqual(["Alpha", "Beta", "Alpha", "Gamma"]);
  });
});
