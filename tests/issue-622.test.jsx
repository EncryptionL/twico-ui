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
// #622 follow-up: AGG_COLS has no `g` column, so every fixture labelled "grouped" that used it was
// not grouped at all - `rowGrouping: ["g"]` naming a field no column declares is inert, and the table
// quietly tested the ungrouped path twice. This set carries `g`, so the group rows actually render.
const AGG_G_COLS = [{ field: "name", headerName: "Name" }, { field: "g", headerName: "Group" }, { field: "qty", headerName: "Qty", type: "number", aggregation: "sum" }];
// A client row tree: one child per parent, so `treeSeqByKey` (global, over every processed row) and
// the per-page leaf index diverge - which is the whole reason the tree branch exists.
const tree = (n, kids = 1) => Array.from({ length: n }, (_, i) => ({
  id: i + 1, name: `Row ${i + 1}`, g: `G${(i % 3) + 1}`, qty: i + 1,
  kids: Array.from({ length: kids }, (_, j) => ({ id: (i + 1) * 1000 + j, name: `Kid ${i + 1}.${j + 1}`, g: `G${(i % 3) + 1}`, qty: 1 })),
}));
const SUB = (r) => r.kids || [];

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
    ["plain, no pagination", { rows: mk(6), pageSize: 0 }, 7, [1, 2, 3, 4, 5, 6, 7]],
    ["grouped, no pagination", { rows: mk(6), pageSize: 0, rowGrouping: ["g"] }, 7, [1, "none", 2, 3, "none", 4, 5, "none", 6, 7]],
    ["grouped, nested", { rows: mk(6), pageSize: 0, rowGrouping: ["g", "g"] }, 7, [1, "none", "none", 2, 3, "none", "none", 4, 5, "none", "none", 6, 7]],
    ["detail panels open", { rows: mk(3), pageSize: 0, renderRowDetail: (r) => <div>{r.name}</div>, expandedRowIds: [1, 2] }, 4, [1, 2, "none", 3, "none", 4]],
    ["grouped + detail panels", { rows: mk(6), pageSize: 0, rowGrouping: ["g"], renderRowDetail: (r) => <div>{r.name}</div>, expandedRowIds: [1, 2] }, 7, [1, "none", 2, "none", 3, "none", 4, "none", 5, "none", 6, 7]],
    ["loading skeletons", { rows: [], loading: true, pageSize: 0 }, 2, [1, ...Array(8).fill("hidden")]],
    ["loading skeletons, paginated", { rows: mk(40), loading: true, pageSize: 5 }, 41, [1, ...Array(5).fill("hidden")]],
    ["empty grid", { rows: [], pageSize: 0 }, 2, [1, 2]],
    ["aggregation footer", { rows: mk(4), pageSize: 0, columns: AGG_COLS, showAggregation: true }, 6, [1, 2, 3, 4, 5, 6]],
    ["aggregation footer, grouped", { rows: mk(6), pageSize: 0, rowGrouping: ["g"], columns: AGG_G_COLS, showAggregation: true }, 8, [1, "none", 2, 3, "none", 4, 5, "none", 6, 7, 8]],
    ["aggregation footer, paginated", { rows: mk(40), pageSize: 10, page: 2, columns: AGG_COLS, showAggregation: true }, 42, [1, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 42]],
    ["aggregation footer, server", { rows: mk(6), serverMode: true, rowCount: 60, pageSize: 6, page: 3, columns: AGG_COLS, showAggregation: true }, 62, [1, 20, 21, 22, 23, 24, 25, 62]],
    ["aggregation footer, server, no rowCount", { rows: mk(6), serverMode: true, pageSize: 6, page: 3, columns: AGG_COLS, showAggregation: true }, -1, [1, 20, 21, 22, 23, 24, 25, 26]],
    ["aggregation footer, last page empty", { rows: [], pageSize: 10, page: 9, columns: AGG_COLS, showAggregation: true }, 91, [1, 2]],
    ["row tree, empty result", { rows: [], pageSize: 0, getSubRows: SUB }, 2, [1, 2]],
    ["row tree, empty result, paginated", { rows: [], pageSize: 10, getSubRows: SUB }, 2, [1, 2]],
    ["row tree, empty result, grouped", { rows: [], pageSize: 0, rowGrouping: ["g"], getSubRows: SUB }, 2, [1, 2]],
    ["row tree, collapsed", { rows: tree(4), pageSize: 0, getSubRows: SUB }, 5, [1, 2, 3, 4, 5]],
    ["row tree, expanded", { rows: tree(4), pageSize: 0, getSubRows: SUB, expandedRowIds: [1, 2] }, 7, [1, 2, 3, 4, 5, 6, 7]],
    ["row tree, paginated + expanded", { rows: tree(10), pageSize: 2, page: 4, getSubRows: SUB, expandedRowIds: [1, 2, 3] }, 14, [1, 13, 14]],
    ["row tree + aggregation, paginated", { rows: tree(10), pageSize: 2, page: 4, getSubRows: SUB, expandedRowIds: [1, 2, 3], columns: AGG_COLS, showAggregation: true }, 15, [1, 13, 14, 15]],
    ["row tree + grouped", { rows: tree(6), pageSize: 0, rowGrouping: ["g"], getSubRows: SUB }, 7, [1, "none", 2, 3, "none", 4, 5, "none", 6, 7]],
    ["row tree + grouped, expanded", { rows: tree(6), pageSize: 0, rowGrouping: ["g"], getSubRows: SUB, expandedRowIds: [1, 2, 3] }, 10, [1, "none", 2, 3, "none", 4, 5, "none", 6, 7]],
    ["row tree + grouped + aggregation", { rows: tree(6), pageSize: 0, rowGrouping: ["g"], getSubRows: SUB, columns: AGG_G_COLS, showAggregation: true }, 8, [1, "none", 2, 3, "none", 4, 5, "none", 6, 7, 8]],
    ["row tree + grouped + aggregation, expanded", { rows: tree(6), pageSize: 0, rowGrouping: ["g"], getSubRows: SUB, expandedRowIds: [1, 2, 3], columns: AGG_G_COLS, showAggregation: true }, 11, [1, "none", 2, 3, "none", 4, 5, "none", 6, 7, 11]],
  ];

  CASES.forEach(([label, props, expectedCount, expectedSeq]) => {
    it(`${label}: indices increase and stay within aria-rowcount`, () => {
      const { container } = render(<Datatable columns={COLS} rowKey={(r) => r.id} {...props} />);
      const i = indices(container);
      const total = rowCount(container);
      expect(i.length).toBeGreaterThan(0);
      expect(i[0]).toBe(1); // the header row
      i.forEach((v, n) => { if (n) expect(v).toBeGreaterThan(i[n - 1]); });
      if (total !== -1) expect(Math.max(...i)).toBeLessThanOrEqual(total);
      // #622 follow-up: the two assertions that make this table load-bearing. Everything above is an
      // INVARIANT - it is satisfied by almost any output, because `indices()` keeps only the rows that
      // HAVE an aria-rowindex, i.e. it discards exactly the rows this issue is about. Reverting all
      // three component hunks left 14/14 of these green. `seq()` keeps every `tr[role=row]` and marks
      // the un-indexed ones, so the full census below pins the DECISION: skeleton rows are "hidden",
      // group and detail rows are "none" on purpose, and every other row carries a number.
      expect(seq(container)).toEqual(expectedSeq);
      expect(total).toBe(expectedCount);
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
    // #622 follow-up: the "uncounted" half of the name was never asserted - both lines above are about
    // the row's ABSENCE. A count that re-derived the footer term inline (`hasAggregation && aggOn &&
    // !loading`) instead of reading `footerRowShown` would declare 92 here, and nothing failed: the
    // sibling below sees 5, the two footer tests see 6 and 42, and the CASES row only checked
    // `max(i) = 2 <= 92`. That inline duplication is exactly what hoisting `footerRowShown` prevents.
    expect(rowCount(container)).toBe(91);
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

describe("#622 follow-up the row-tree branch of the count and the index", () => {
  // Found reviewing the #622 commit, not by the issue. `treeRows` is non-null for ANY `getSubRows`
  // function, so `ariaBodyTotal` took the tree branch even with nothing to show - and that branch was
  // a bare `treeSeqByKey.size`, dropping the `emptyRowShown` term the flat branch carries. The result
  // was #621's own counterexample in the one mode #621 never tested.
  it("counts the empty-state row when a row tree has no rows", () => {
    const { container } = render(<Datatable columns={COLS} rows={[]} rowKey={(r) => r.id} pageSize={0} getSubRows={SUB} />);
    expect(rowCount(container)).toBe(2);
    expect(indices(container)).toEqual([1, 2]);
    // the point: the empty-state row calls itself row 2, so a count of 1 was index > count
    expect(Math.max(...indices(container))).toBeLessThanOrEqual(rowCount(container));
  });

  it("counts it when the tree grid's own search matches nothing", () => {
    // The route a user reaches without any prop change: type into the grid's quick filter.
    const { container } = render(
      <Datatable columns={COLS} rows={tree(6)} rowKey={(r) => r.id} pageSize={0} getSubRows={SUB} searchable quickFilter="zzzz" />
    );
    expect(indices(container)).toEqual([1, 2]);
    expect(rowCount(container)).toBe(2);
  });

  // `treeSeqByKey` is a GLOBAL sequence in DATA order over `processed`; the grouped branch renders in
  // GROUP order. Reading one from the other emitted a permutation, which ARIA forbids outright - each
  // index must be GREATER than the one before, so "row 5 of 7" ahead of "row 3 of 7" is a violation.
  it("indexes a grouped row tree in DOM order, not data order", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={tree(6)} rowKey={(r) => r.id} pageSize={0} rowGrouping={["g"]} getSubRows={SUB} />
    );
    const i = indices(container);
    expect(i).toEqual([1, 2, 3, 4, 5, 6, 7]); // was [1, 2, 5, 3, 6, 4, 7]
    i.forEach((v, n) => { if (n) expect(v).toBeGreaterThan(i[n - 1]); });
    expect(Math.max(...i)).toBeLessThanOrEqual(rowCount(container));
  });

  it("keeps the visible rowNumbers gutter in step with it", () => {
    // Both read one variable now. They have drifted apart twice (#620 follow-up, then grouping), and
    // the gutter is aria-hidden ON THE GROUND that aria-rowindex carries the position - so a gutter
    // reading 1,4,2,5,3,6 beside indices reading 1,2,3,4,5,6 is two bugs, not one.
    const { container } = render(
      <Datatable columns={COLS} rows={tree(6)} rowKey={(r) => r.id} pageSize={0} rowGrouping={["g"]} getSubRows={SUB} rowNumbers />
    );
    // `.twc-dt__rownum` is on the header's "#" cell too, so scope to the body.
    const gutter = Array.from(container.querySelectorAll("tbody .twc-dt__rownum")).map((n) => n.textContent);
    expect(gutter).toEqual(["1", "2", "3", "4", "5", "6"]); // was 1,4,2,5,3,6
    expect(indices(container).slice(1)).toEqual(gutter.map((g) => Number(g) + 1));
  });
});
