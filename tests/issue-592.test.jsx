import React from "react";
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { Datatable } from "../components/data-display/Datatable.jsx";

// #592: activeGroupBy filtered on "is still a column", not on "is groupable", so a grouping restored
// from a stale saved layout kept grouping by a column the host had locked down - and, because
// grouping and windowing are mutually exclusive, silently disabled `virtualized` for that one user,
// with no chip and no menu item left to clear it.
//
// The filter is on an EXPLICIT groupable:false only. #589 declined it against the merged column
// value because the normalizer materializes groupable:false onto every number column, so the merged
// form cannot tell a host's denial from the numeric default.
const rows = (n) => Array.from({ length: n }, (_, i) => ({ id: "r" + i, name: "Row " + (i % 3), qty: i % 4 }));
const groupRows = (c) => c.querySelectorAll(".twc-dt__group-row");
const bodyRows = (c) => c.querySelectorAll("tbody .twc-dt__row");

afterEach(() => { cleanup(); try { window.localStorage.clear(); } catch { } });

// NOTE: this block comes FIRST on purpose. warnOnce dedupes per module instance and vitest
// isolates modules per file, so whichever test renders a denied grouping first consumes the key.
describe("#592 it says so in development", () => {
  let warn;
  beforeEach(() => { warn = vi.spyOn(console, "warn").mockImplementation(() => {}); });
  afterEach(() => warn.mockRestore());

  it("warns once, naming the column and where it probably came from", () => {
    render(
      <Datatable rows={rows(10)} rowKey={(r) => r.id} pageSize={0}
        columns={[{ field: "name", groupable: false }, { field: "qty", type: "number" }]}
        rowGrouping={["name"]} />
    );
    const msgs = warn.mock.calls.map((c) => String(c[0])).join("\n");
    expect(msgs).toMatch(/ignoring a grouping by name/);
    expect(msgs).toMatch(/groupable:false/);
    expect(msgs).toMatch(/stateKey/);
  });
});

describe("#592 an explicit groupable:false is honoured", () => {
  it("does not group by a column the host declared ungroupable", () => {
    const { container } = render(
      <Datatable rows={rows(30)} rowKey={(r) => r.id} pageSize={0}
        columns={[{ field: "name", groupable: false }, { field: "qty", type: "number" }]}
        rowGrouping={["name"]} />
    );
    expect(groupRows(container).length).toBe(0);
    expect(bodyRows(container).length).toBe(30);
  });

  it("honours defaultColumn's groupable:false - the documented lockdown recipe", () => {
    const { container } = render(
      <Datatable rows={rows(30)} rowKey={(r) => r.id} pageSize={0}
        defaultColumn={{ groupable: false }}
        columns={[{ field: "name" }, { field: "qty", type: "number" }]}
        rowGrouping={["name"]} />
    );
    expect(groupRows(container).length).toBe(0);
  });

  it("a column overriding defaultColumn back to groupable still groups", () => {
    const { container } = render(
      <Datatable rows={rows(30)} rowKey={(r) => r.id} pageSize={0}
        defaultColumn={{ groupable: false }}
        columns={[{ field: "name", groupable: true }, { field: "qty", type: "number" }]}
        rowGrouping={["name"]} />
    );
    expect(groupRows(container).length).toBeGreaterThan(0);
  });

  it("still lets `virtualized` window a grid whose saved grouping was denied", () => {
    const { container } = render(
      <Datatable rows={rows(500)} rowKey={(r) => r.id} pageSize={0} virtualized
        columns={[{ field: "name", groupable: false }, { field: "qty", type: "number" }]}
        rowGrouping={["name"]} />
    );
    const n = bodyRows(container).length;
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThan(60); // windowed, where before the grouping silently disabled it
  });
});

describe("#592 the numeric default is NOT a denial (the #589 regression guard)", () => {
  it("still groups by a number column that never declared groupable", () => {
    // `groupable` defaults to false for type:"number", so filtering the MERGED value would have
    // silently un-grouped this grid. That is exactly the regression #589 refused to ship.
    const { container } = render(
      <Datatable rows={rows(30)} rowKey={(r) => r.id} pageSize={0}
        columns={[{ field: "name" }, { field: "qty", type: "number" }]}
        rowGrouping={["qty"]} />
    );
    expect(groupRows(container).length).toBeGreaterThan(0);
  });

  it("still windows a grid grouped by a number column... no: grouping always opts out of windowing", () => {
    const { container } = render(
      <Datatable rows={rows(500)} rowKey={(r) => r.id} pageSize={0} virtualized
        columns={[{ field: "name" }, { field: "qty", type: "number" }]}
        rowGrouping={["qty"]} />
    );
    // the grouping is real, so windowing correctly stays off
    expect(groupRows(container).length).toBeGreaterThan(0);
    expect(bodyRows(container).length).toBeGreaterThan(60);
  });
});

describe("#592 the denied field does not ride in the saved layout for ever", () => {
  it("drops it from what onStateChange reports", () => {
    const seen = [];
    const { container } = render(
      <Datatable rows={rows(30)} rowKey={(r) => r.id} pageSize={0}
        columns={[{ field: "name", groupable: false }, { field: "qty", type: "number" }]}
        rowGrouping={["name"]} onStateChange={(s) => seen.push(s)} />
    );
    // provoke one state write
    const density = container.querySelector('[data-tip="Change row density"]');
    if (density) fireEvent.click(density);
    expect(seen.length).toBeGreaterThan(0);
    expect(seen[seen.length - 1].grouping).toBeUndefined();
  });

  it("keeps a legitimate grouping in the saved layout", () => {
    const seen = [];
    const { container } = render(
      <Datatable rows={rows(30)} rowKey={(r) => r.id} pageSize={0}
        columns={[{ field: "name" }, { field: "qty", type: "number" }]}
        rowGrouping={["name"]} onStateChange={(s) => seen.push(s)} />
    );
    const density = container.querySelector('[data-tip="Change row density"]');
    if (density) fireEvent.click(density);
    expect(seen.length).toBeGreaterThan(0);
    expect(seen[seen.length - 1].grouping).toEqual(["name"]);
  });
});
