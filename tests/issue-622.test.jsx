import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { Datatable } from "../components/data-display/Datatable.jsx";

// #622 - the grid declared `aria-rowcount` while putting `aria-rowindex` on only SOME of the rows it
// renders. Four kinds of row were unindexed and uncounted: group headers, `renderRowDetail` panels,
// loading skeletons and the <tfoot> aggregation row. The issue asked for a DECISION, not a patch, and
// axe-core 4.14.1 settled it - hand-written markup first, so nothing about this component could
// confound it, then renderToStaticMarkup over dist/index.mjs across 17 configurations:
//
//   * SKELETONS leave the accessibility tree (`aria-hidden`). A placeholder is not a row, the grid
//     already says `aria-busy`, and the shimmer cells hold only <span>s - which is what makes hiding
//     them safe. Measured clean.
//   * The <tfoot> AGGREGATION ROW is indexed and counted. It renders at most once, always last, so the
//     slot after the last leaf is free in every mode. Measured clean.
//   * GROUP HEADERS and DETAIL PANELS keep today's shape, deliberately. `role="none"` on them - the
//     repair the issue proposed first, on MUI's precedent - is a CRITICAL axe violation
//     (`aria-required-children`): the toggle button and the panel's host content re-parent into the
//     `rowgroup`, which may own only rows. Measured in four variants, including stripping the rowgroup
//     (the violation just moves up to the grid) and a reconstruction of MUI's div-grid shape, which fails the same way -
//     so the precedent does not hold up, inside a <table> or outside one. `aria-hidden` is out for the
//     mirror-image reason (`aria-hidden-focus`). That leaves counting them, and their number varies
//     with the page and with a disclosure gesture, so the declared total would drift 1001 -> 1004 ->
//     1006 as a user pages or expands. Per-row placement is a SHOULD; a stable, globally-true
//     "row 32 of 1001" on every data row is worth more than a position on a banner. The reasoning is
//     in docs/datatable.md so it is not re-derived.
//
// The same audit turned up two defects that were nobody's issue: a CRITICAL `button-name` on every
// paginated grid (the rows-per-page Select had no accessible name - its caption is a <span>, and
// `combobox` is not a name-from-content role) and a minor `empty-table-header` on the expand-chevron
// column. Both are covered below.

const COLS = [{ field: "name", headerName: "Name" }, { field: "g", headerName: "Group" }];
const AGG_COLS = [{ field: "name", headerName: "Name" }, { field: "qty", headerName: "Qty", type: "number", aggregation: "sum" }];
const mk = (n, groups = 3) => Array.from({ length: n }, (_, i) => ({ id: i + 1, name: `Row ${i + 1}`, g: `G${(i % groups) + 1}`, qty: i + 1 }));

const grid = (c) => c.querySelector("table[role=grid]");
const rowCount = (c) => Number(grid(c).getAttribute("aria-rowcount"));
// Selects by ROLE, not by class: the class-based helpers in issue-621.test.jsx cannot see a group row,
// a detail row or the footer row at all, which is why a repair in either direction used to ship green.
const roleRows = (c) => Array.from(c.querySelectorAll("tr[role=row]"));
const seq = (c) => roleRows(c).map((tr) => (tr.hasAttribute("aria-rowindex") ? Number(tr.getAttribute("aria-rowindex")) : (tr.getAttribute("aria-hidden") === "true" ? "hidden" : "none")));
const indices = (c) => seq(c).filter((v) => typeof v === "number");
const footIdx = (c) => { const tr = c.querySelector("tfoot tr[role=row]"); return tr ? Number(tr.getAttribute("aria-rowindex")) : null; };

afterEach(() => { cleanup(); try { window.localStorage.clear(); } catch { /* jsdom w/o storage */ } });

describe("#622 every indexed row is monotonic and within the declared count", () => {
  // Fixtures chosen to cover each structural row and each coordinate branch. The invariant below is
  // the whole point of the table: it is checked for all of them, so a future change cannot fix one
  // configuration by breaking another.
  const CASES = [
    ["plain, no pagination", { rows: mk(6), pageSize: 0 }],
    ["grouped, no pagination", { rows: mk(6), pageSize: 0, rowGrouping: ["g"] }],
    ["grouped, nested", { rows: mk(6), pageSize: 0, rowGrouping: ["g", "g"] }],
    ["detail panels open", { rows: mk(3), pageSize: 0, renderRowDetail: (r) => <div>{r.name}</div>, expandedRowIds: [1, 2] }],
    ["grouped + detail panels", { rows: mk(6), pageSize: 0, rowGrouping: ["g"], renderRowDetail: (r) => <div>{r.name}</div>, expandedRowIds: [1, 2] }],
    ["loading skeletons", { rows: [], loading: true, pageSize: 0 }],
    ["loading skeletons, paginated", { rows: mk(40), loading: true, pageSize: 5 }],
    ["empty grid", { rows: [], pageSize: 0 }],
    ["aggregation footer", { rows: mk(4), pageSize: 0, columns: AGG_COLS, showAggregation: true }],
    ["aggregation footer, grouped", { rows: mk(6), pageSize: 0, rowGrouping: ["g"], columns: AGG_COLS, showAggregation: true }],
    ["aggregation footer, paginated", { rows: mk(40), pageSize: 10, page: 2, columns: AGG_COLS, showAggregation: true }],
    ["aggregation footer, server", { rows: mk(6), serverMode: true, rowCount: 60, pageSize: 6, page: 3, columns: AGG_COLS, showAggregation: true }],
    ["aggregation footer, server, no rowCount", { rows: mk(6), serverMode: true, pageSize: 6, page: 3, columns: AGG_COLS, showAggregation: true }],
    ["aggregation footer, last page empty", { rows: [], pageSize: 10, page: 9, columns: AGG_COLS, showAggregation: true }],
  ];

  CASES.forEach(([label, props]) => {
    it(`${label}: indices increase and stay within aria-rowcount`, () => {
      const { container } = render(<Datatable columns={COLS} rowKey={(r) => r.id} {...props} />);
      const i = indices(container);
      const total = rowCount(container);
      expect(i.length).toBeGreaterThan(0);
      expect(i[0]).toBe(1); // the header row
      i.forEach((v, n) => { if (n) expect(v).toBeGreaterThan(i[n - 1]); });
      if (total !== -1) expect(Math.max(...i)).toBeLessThanOrEqual(total);
    });
  });
});

describe("#622 loading skeletons leave the accessibility tree", () => {
  it("a skeleton row is aria-hidden and carries no index", () => {
    const { container } = render(<Datatable columns={COLS} rows={[]} rowKey={(r) => r.id} loading pageSize={0} />);
    const body = Array.from(container.querySelectorAll("tbody tr[role=row]"));
    expect(body.length).toBe(8);
    body.forEach((tr) => {
      expect(tr.getAttribute("aria-hidden")).toBe("true");
      expect(tr.hasAttribute("aria-rowindex")).toBe(false);
    });
    // Only the header is left in the tree, and the grid says why.
    expect(seq(container)).toEqual([1, ...Array(8).fill("hidden")]);
    expect(grid(container).getAttribute("aria-busy")).toBe("true");
  });

  it("the skeleton cells hold nothing focusable, which is what makes aria-hidden safe", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={[]} rowKey={(r) => r.id} loading pageSize={0} checkboxSelection rowNumbers
        renderRowDetail={(r) => <div>{r.name}</div>} />
    );
    const focusable = container.querySelectorAll('tbody [tabindex], tbody button, tbody a[href], tbody input, tbody select, tbody textarea');
    expect(focusable.length).toBe(0);
  });
});

describe("#622 the aggregation footer is a real, numbered row", () => {
  it("takes the slot after the last leaf and raises the count to match", () => {
    const { container } = render(<Datatable columns={AGG_COLS} rows={mk(4)} rowKey={(r) => r.id} pageSize={0} showAggregation />);
    expect(indices(container)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(footIdx(container)).toBe(6);
    expect(rowCount(container)).toBe(6);
  });

  it("keeps the global offset while paginated", () => {
    const { container } = render(<Datatable columns={AGG_COLS} rows={mk(40)} rowKey={(r) => r.id} pageSize={10} page={2} showAggregation />);
    expect(indices(container)).toEqual([1, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 42]);
    expect(rowCount(container)).toBe(42);
  });

  it("clears the last leaf in the row-tree branch, where ariaRowTotal does not", () => {
    // The counterexample from the issue: 10 parents of one child each, page 4 of pageSize 2, three
    // expanded. Leaf indices land at 13 and 14 while `ariaRowTotal` is 10, so the naive
    // `ariaRowTotal + 2` would put the footer at 12 - BELOW the row directly above it.
    const rows = Array.from({ length: 10 }, (_, i) => ({
      id: i + 1, name: `P${i + 1}`, qty: i + 1, kids: [{ id: `${i + 1}c`, name: `C${i + 1}`, qty: 100 }],
    }));
    const { container } = render(
      <Datatable columns={AGG_COLS} rows={rows} rowKey={(r) => r.id} pageSize={2} page={4} showAggregation
        getRowCanExpand={() => true} getSubRows={(r) => r.kids || []} expandedRowIds={[1, 2, 3]} />
    );
    const i = indices(container);
    expect(footIdx(container)).toBe(Math.max(...i));
    expect(footIdx(container)).toBeGreaterThan(i[i.length - 2]);
    expect(rowCount(container)).toBe(footIdx(container));
  });

  it("is absent, and uncounted, when the page has no rows", () => {
    const { container } = render(<Datatable columns={AGG_COLS} rows={[]} rowKey={(r) => r.id} pageSize={10} page={9} showAggregation />);
    expect(container.querySelector("tfoot tr[role=row]")).toBe(null);
    expect(footIdx(container)).toBe(null);
  });

  it("is uncounted while the grid is loading", () => {
    const { container } = render(<Datatable columns={AGG_COLS} rows={mk(4)} rowKey={(r) => r.id} pageSize={0} showAggregation loading />);
    expect(container.querySelector("tfoot tr[role=row]")).toBe(null);
    // 4 rows + the header. The count still describes the data the grid holds - that is what
    // aria-rowcount is for - while the only row in the tree is the header, and aria-busy says why.
    expect(rowCount(container)).toBe(5);
    expect(indices(container)).toEqual([1]);
  });
});

describe("#622 group and detail rows keep today's shape, on purpose", () => {
  it("a group header is still role=row with no index, and is not counted", () => {
    const { container } = render(<Datatable columns={COLS} rows={mk(6)} rowKey={(r) => r.id} pageSize={0} rowGrouping={["g"]} />);
    const groups = Array.from(container.querySelectorAll("tr.twc-dt__group-row"));
    expect(groups.length).toBe(3);
    groups.forEach((tr) => {
      expect(tr.getAttribute("role")).toBe("row");
      expect(tr.hasAttribute("aria-rowindex")).toBe(false);
      expect(tr.hasAttribute("aria-hidden")).toBe(false);
    });
    // The leaves number straight through them, which is why the monotonicity above holds.
    expect(indices(container)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(rowCount(container)).toBe(7);
  });

  it("the group toggle stays reachable - the reason role=none and aria-hidden were both rejected", () => {
    const { container } = render(<Datatable columns={COLS} rows={mk(6)} rowKey={(r) => r.id} pageSize={0} rowGrouping={["g"]} />);
    const toggles = container.querySelectorAll("tr.twc-dt__group-row button.twc-dt__group-toggle");
    expect(toggles.length).toBe(3);
    toggles.forEach((b) => expect(b.getAttribute("aria-expanded")).toBe("true"));
  });

  it("a detail panel is still role=row with no index, and its content stays interactive", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={mk(3)} rowKey={(r) => r.id} pageSize={0}
        renderRowDetail={(r) => <button type="button">Edit {r.name}</button>} expandedRowIds={[1, 2]} />
    );
    const panels = Array.from(container.querySelectorAll("tr.twc-dt__detail-row"));
    expect(panels.length).toBe(2);
    panels.forEach((tr) => {
      expect(tr.getAttribute("role")).toBe("row");
      expect(tr.hasAttribute("aria-rowindex")).toBe(false);
      expect(tr.hasAttribute("aria-hidden")).toBe(false);
      expect(tr.querySelector("button")).not.toBe(null);
    });
  });

  it("opening a detail panel does not renumber the rows around it", () => {
    const props = { columns: COLS, rows: mk(40), rowKey: (r) => r.id, pageSize: 10, page: 2, renderRowDetail: (r) => <div>{r.name}</div> };
    const closed = render(<Datatable {...props} expandedRowIds={[]} />);
    const before = indices(closed.container);
    cleanup();
    const opened = render(<Datatable {...props} expandedRowIds={[21]} />);
    expect(indices(opened.container)).toEqual(before);
    expect(rowCount(opened.container)).toBe(41);
  });
});

describe("#622 (audit) the rows-per-page Select has an accessible name", () => {
  it("the caption names it by id, so the visible text IS the name", () => {
    const { container } = render(<Datatable columns={COLS} rows={mk(40)} rowKey={(r) => r.id} pageSize={10} />);
    const caption = container.querySelector(".twc-dt__rpp-label");
    const trigger = container.querySelector(".twc-dt__rpp button[role=combobox]");
    expect(caption).not.toBe(null);
    expect(trigger).not.toBe(null);
    expect(caption.id).toBeTruthy();
    expect(trigger.getAttribute("aria-labelledby")).toBe(caption.id);
    expect(caption.textContent).toBe("Rows per page");
  });

  it("two grids on one page do not share the caption id", () => {
    const { container } = render(<>
      <Datatable columns={COLS} rows={mk(40)} rowKey={(r) => r.id} pageSize={10} />
      <Datatable columns={COLS} rows={mk(40)} rowKey={(r) => r.id} pageSize={10} />
    </>);
    const ids = Array.from(container.querySelectorAll(".twc-dt__rpp-label")).map((n) => n.id);
    expect(ids.length).toBe(2);
    expect(new Set(ids).size).toBe(2);
  });
});

describe("#622 (audit) the expand-chevron column header is not empty", () => {
  it("names itself with visually-hidden content rather than aria-label", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={mk(3)} rowKey={(r) => r.id} pageSize={0} renderRowDetail={(r) => <div>{r.name}</div>} />
    );
    const th = container.querySelector("thead th.twc-dt__expand-cell");
    expect(th).not.toBe(null);
    expect(th.textContent.trim()).toBe("Expand");
    expect(th.hasAttribute("aria-label")).toBe(false);
    expect(th.querySelector(".twc-dt__sr")).not.toBe(null);
  });
});
