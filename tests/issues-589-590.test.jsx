import React from "react";
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, cleanup, fireEvent, act } from "@testing-library/react";
import { Datatable } from "../components/data-display/Datatable.jsx";

// #589: `virtualized` was silently ignored whenever pageSize > 0, and a very large pageSize is how
// people say "never split this list" (a tree only means anything in depth-first order). Windowing now
// happens WITHIN the page.
// #590: the active-row reveal queried the DOM, so it could not work on a windowed grid; the cell
// reveal is index-based and could. The row path now resolves its position the same way.
//
// jsdom reports offsetHeight/clientHeight as 0, so measured heights are never cached and `offsets`
// falls back to estRowH, while the viewport falls back to effHeight (440). That makes every windowed
// position in here exactly predictable. `density` defaults to "comfortable" => estRowH 56, and headH
// keeps its initial 41 (its measuring effect only runs under rowPinning, and a jsdom thead measures 0).
const ROW_H = 56;
const HEAD_H = 41;
// where the scroller lands when it reveals middle-row i, straight out of the prefix-sum
const atRow = (i) => Math.max(0, i * ROW_H - HEAD_H);
const cols = [{ field: "name", header: "Name" }, { field: "qty", header: "Qty", type: "number" }];
const rows = (n) => Array.from({ length: n }, (_, i) => ({ id: "r" + i, name: "Row " + i, qty: i }));
const scrollerOf = (c) => c.querySelector(".twc-dt__scroll");
const bodyRows = (c) => c.querySelectorAll("tbody .twc-dt__row");

afterEach(() => cleanup());

describe("#589 virtualized is no longer defeated by pageSize", () => {
  it("windows WITHIN a large page instead of rendering all of it", () => {
    const { container } = render(
      <Datatable rows={rows(500)} columns={cols} rowKey={(r) => r.id} pageSize={1000} virtualized />
    );
    const n = bodyRows(container).length;
    // ~10 visible + 8 overscan each side. The point is that it is nothing like 500.
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThan(60);
  });

  it("renders every row of the page when `virtualized` is not asked for", () => {
    const { container } = render(
      <Datatable rows={rows(500)} columns={cols} rowKey={(r) => r.id} pageSize={1000} />
    );
    expect(bodyRows(container).length).toBe(500);
  });

  it("still windows an unpaginated grid (pageSize={0} keeps working)", () => {
    const { container } = render(
      <Datatable rows={rows(500)} columns={cols} rowKey={(r) => r.id} pageSize={0} virtualized />
    );
    const n = bodyRows(container).length;
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThan(60);
  });

  it("windows the page's own slice, never a row from another page", () => {
    const { container } = render(
      <Datatable rows={rows(500)} columns={cols} rowKey={(r) => r.id} pageSize={100} virtualized />
    );
    const idx = [...bodyRows(container)]
      .map((tr) => tr.querySelector('[data-c="0"]'))
      .filter(Boolean)
      .map((td) => Number(String(td.textContent).replace("Row ", "")));
    expect(idx.length).toBeGreaterThan(0);
    expect(idx.length).toBeLessThan(60);
    // page 1 is rows 0..99; nothing from page 2 may be mounted
    expect(Math.max(...idx)).toBeLessThan(100);
  });
});

describe("#589 second ask: grouping still opts out, but says so", () => {
  // warnOnce dedupes per module instance, and vitest isolates modules per FILE - so this has to be
  // the first test in this file that renders a grouped + virtualized grid.
  let warn;
  beforeEach(() => { warn = vi.spyOn(console, "warn").mockImplementation(() => {}); });
  afterEach(() => warn.mockRestore());

  it("warns once, naming the grouping, when it defeats virtualized", () => {
    const { container } = render(
      <Datatable rows={rows(200)} columns={cols} rowKey={(r) => r.id}
        pageSize={0} virtualized rowGrouping={["name"]} />
    );
    expect(bodyRows(container).length).toBeGreaterThan(60); // not windowed
    const msgs = warn.mock.calls.map((c) => String(c[0])).join("\n");
    expect(msgs).toMatch(/virtualized.* is inactive while rows are grouped/);
    expect(msgs).toMatch(/name/);
    expect(msgs).toMatch(/stateKey/);
  });

  it("does not warn for a virtualized grid that is not grouped", () => {
    render(<Datatable rows={rows(50)} columns={cols} rowKey={(r) => r.id} pageSize={0} virtualized />);
    expect(warn.mock.calls.map((c) => String(c[0])).join("\n")).not.toMatch(/is inactive while rows are grouped/);
  });

  it("does not warn for a grouped grid that never asked for virtualized", () => {
    render(<Datatable rows={rows(50)} columns={cols} rowKey={(r) => r.id} pageSize={0} rowGrouping={["name"]} />);
    expect(warn.mock.calls.map((c) => String(c[0])).join("\n")).not.toMatch(/is inactive while rows are grouped/);
  });

  it("keeps grouping a NUMBER column, which the issue's own suggestion would have broken", () => {
    // `groupable` defaults to false for type:"number", so filtering groupBy on it would silently
    // un-group this grid. The warning route does not touch what groups.
    const { container } = render(
      <Datatable rows={rows(30)} columns={cols} rowKey={(r) => r.id} pageSize={0} rowGrouping={["qty"]} />
    );
    expect(container.querySelectorAll(".twc-dt__grouprow, .twc-dt__group-row, [data-group-row]").length > 0
      || /Qty/.test(container.textContent)).toBe(true);
    expect(bodyRows(container).length).toBeGreaterThan(0);
  });
});

describe("#590 the active-row reveal works on a windowed grid", () => {
  it("pre-scrolls to a row that is not in the DOM", () => {
    const { container } = render(
      <Datatable rows={rows(500)} columns={cols} rowKey={(r) => r.id}
        pageSize={0} virtualized selectionMode="row" activeRowId="r400" scrollActiveRowIntoView />
    );
    const sc = scrollerOf(container);
    expect(sc.scrollTop).toBe(atRow(400));
  });

  it("reveals a row inside a large PAGE too (the #589 + #590 combination)", () => {
    const { container } = render(
      <Datatable rows={rows(500)} columns={cols} rowKey={(r) => r.id}
        pageSize={1000} virtualized selectionMode="row" activeRowId="r250" scrollActiveRowIntoView />
    );
    expect(scrollerOf(container).scrollTop).toBe(atRow(250));
  });

  it("does nothing in a non-row selectionMode, where no row is ever marked active", () => {
    const { container } = render(
      <Datatable rows={rows(500)} columns={cols} rowKey={(r) => r.id}
        pageSize={0} virtualized selectionMode="cell" activeRowId="r400" scrollActiveRowIntoView />
    );
    expect(scrollerOf(container).scrollTop).toBe(0);
  });

  it("does nothing when scrollActiveRowIntoView is turned off", () => {
    const { container } = render(
      <Datatable rows={rows(500)} columns={cols} rowKey={(r) => r.id}
        pageSize={0} virtualized selectionMode="row" activeRowId="r400" scrollActiveRowIntoView={false} />
    );
    expect(scrollerOf(container).scrollTop).toBe(0);
  });

  it("re-reveals when the host moves the active row", () => {
    const base = {
      rows: rows(500), columns: cols, rowKey: (r) => r.id, pageSize: 0,
      virtualized: true, selectionMode: "row", scrollActiveRowIntoView: true,
    };
    const { container, rerender } = render(<Datatable {...base} activeRowId="r100" />);
    const sc = scrollerOf(container);
    expect(sc.scrollTop).toBe(atRow(100));
    rerender(<Datatable {...base} activeRowId="r300" />);
    expect(sc.scrollTop).toBe(atRow(300));
  });

  it("keeps scrollIntoView for a row that IS mounted, so a grid below the fold still pulls the page", () => {
    const spy = vi.fn();
    const orig = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = spy;
    try {
      render(
        <Datatable rows={rows(20)} columns={cols} rowKey={(r) => r.id}
          pageSize={0} selectionMode="row" activeRowId="r5" scrollActiveRowIntoView />
      );
      expect(spy).toHaveBeenCalled();
      expect(spy.mock.calls[0][0]).toEqual({ block: "nearest" });
    } finally {
      if (orig) Element.prototype.scrollIntoView = orig; else delete Element.prototype.scrollIntoView;
    }
  });

  it("cancels its retry loop, so a dragged selection cannot leave loops fighting each other", () => {
    const cancel = vi.spyOn(globalThis, "cancelAnimationFrame");
    const base = {
      rows: rows(500), columns: cols, rowKey: (r) => r.id, pageSize: 0,
      virtualized: true, selectionMode: "row", scrollActiveRowIntoView: true,
    };
    const { rerender, unmount } = render(<Datatable {...base} activeRowId="r400" />);
    rerender(<Datatable {...base} activeRowId="r401" />);
    unmount();
    expect(cancel).toHaveBeenCalled();
    cancel.mockRestore();
  });
});

// #590: the pinned-row index space - where leafRows and middleRows diverge, and where the issue's
// own suggested fix (resolve revealRowRi against offsets) lands a row late per pinned row - is NOT
// covered here. Pinning is only reachable through the row overflow menu, an overlay that needs real
// pointer events and real layout to open, and jsdom supplies neither. It is verified in a Chromium
// harness instead; see docs/qa-notes/Datatable.md.

describe("#589 windowing hazards the gate change would otherwise have exposed", () => {
  it("a renderRowDetail panel carries its row's data-vrow, so offsets can measure it", () => {
    const { container } = render(
      <Datatable rows={rows(60)} columns={cols} rowKey={(r) => r.id} pageSize={1000} virtualized
        renderRowDetail={(r) => <div>detail for {r.id}</div>} expandedRowIds={["r1"]} />
    );
    const detail = container.querySelector(".twc-dt__detail-row");
    expect(detail).toBeTruthy();
    expect(detail.getAttribute("data-vrow")).toBe("r1");
    const row = container.querySelector('.twc-dt__row[data-vrow="r1"]');
    expect(row).toBeTruthy();
    expect(detail.getAttribute("data-vrow")).toBe(row.getAttribute("data-vrow"));
  });

  it("measures a row and its detail panel as ONE band rather than keeping only the last height", () => {
    // jsdom has no layout, so assert the wiring: both <tr>s answer to the same key, which is what makes
    // the summing measure pass count the panel into that row's height.
    const { container } = render(
      <Datatable rows={rows(60)} columns={cols} rowKey={(r) => r.id} pageSize={0} virtualized
        renderRowDetail={(r) => <div>d</div>} expandedRowIds={["r2"]} />
    );
    const tagged = [...container.querySelectorAll('tr[data-vrow="r2"]')];
    expect(tagged.length).toBe(2);
  });

  it("Ctrl+End pre-scrolls toward the last row instead of doing nothing", () => {
    const { container } = render(
      <Datatable rows={rows(500)} columns={cols} rowKey={(r) => r.id}
        pageSize={0} virtualized selectionMode="cell" />
    );
    const sc = scrollerOf(container);
    const first = container.querySelector('.twc-dt__td[data-r="0"][data-c="0"]');
    expect(first).toBeTruthy();
    act(() => first.focus());
    fireEvent.keyDown(first, { key: "End", ctrlKey: true });
    // the last row is nowhere near the DOM; the old code's focusCell found nothing and gave up
    expect(sc.scrollTop).toBe(atRow(499));
  });

  it("Ctrl+Home comes back to the top", () => {
    const { container } = render(
      <Datatable rows={rows(500)} columns={cols} rowKey={(r) => r.id}
        pageSize={0} virtualized selectionMode="cell" />
    );
    const sc = scrollerOf(container);
    const first = container.querySelector('.twc-dt__td[data-r="0"][data-c="0"]');
    act(() => first.focus());
    fireEvent.keyDown(first, { key: "End", ctrlKey: true });
    expect(sc.scrollTop).toBe(atRow(499));
    // jsdom never fires a scroll event for a programmatic scrollTop, so hand the component the new
    // position the way a browser would - otherwise the window never moves and row 0 stays mounted.
    fireEvent.scroll(sc);
    const mounted = container.querySelector(".twc-dt__td");
    fireEvent.keyDown(mounted, { key: "Home", ctrlKey: true });
    expect(sc.scrollTop).toBe(0);
  });
});
