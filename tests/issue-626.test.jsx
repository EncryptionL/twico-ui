import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { Datatable } from "../src/index.ts";

// #626 - the column axis, the counterpart of #622's row axis.
//
// `aria-colcount` declared one total while `totalCols` - the value every `colSpan` in the component
// uses - declared another: `totalCols` counted the `rowNumbers` gutter, `aria-colcount` did not. So
// the component already treated the gutter as a column of the table by its own reckoning, and only
// the ARIA count disagreed. That is the stronger half of the violation: `aria-colcount` MUST "equal
// the number of columns in the full table", while per-cell `aria-colindex` placement is only a
// SHOULD - and it sat on exactly one of the five kinds of cell the grid renders.
//
// Resolved as option A from the issue: count the gutter, index its header, leave its CELLS
// `aria-hidden`. The other two options were rejected on measurement, not taste. `aria-hidden` on the
// gutter's header is `aria-hidden-focus` (it holds a focusable column-menu button) and `role="none"`
// on it is a critical `aria-required-children` (the button re-parents into the header row, which may
// own only cells) - so B cannot close the gap. C (un-hiding the gutter's cells) would reverse
// #620/#621's deliberate decision that `aria-rowindex` carries the row position, reintroducing the
// "1 ... row 2 of 1000" duplication this grid removed.
//
// The cost of A is a column with a header and no exposed cells. That is the residue of a forced
// choice, and the `[1, 3, 4]` body sequences below are what it looks like.

const COLS = [{ field: "name", headerName: "Name" }, { field: "g", headerName: "Group" }];
const AGG = [{ field: "name", headerName: "Name" }, { field: "qty", headerName: "Qty", type: "number", aggregation: "sum" }];
const mk = (n) => Array.from({ length: n }, (_, i) => ({ id: i + 1, name: `R${i + 1}`, g: `G${(i % 2) + 1}`, qty: i + 1 }));
const DETAIL = (r) => <div>{r.name}</div>;
const HIDE_ALL = { columnVisibility: { name: false, g: false } };

const grid = (c) => c.querySelector("table[role=grid]");
const colCount = (c) => Number(grid(c).getAttribute("aria-colcount"));
// Only cells actually EXPOSED to assistive tech: one inside an aria-hidden subtree is not.
const exposedCells = (row) =>
  Array.from(row.querySelectorAll("[role=columnheader],[role=gridcell]")).filter(
    (n) => n.closest("[aria-hidden=true]") == null
  );
const cols = (row) => (row ? exposedCells(row).map((n) => (n.hasAttribute("aria-colindex") ? Number(n.getAttribute("aria-colindex")) : "none")) : []);

afterEach(() => { cleanup(); try { window.localStorage.clear(); } catch { /* jsdom w/o storage */ } });

describe("#626 every exposed cell carries a column index, within the declared count", () => {
  // head is always the complete 1..count: the header row is the one place every column, gutter
  // included, has an exposed cell. body/foot skip the gutter's index because its cells stay hidden.
  const CASES = [
    ["plain", { rows: mk(2), pageSize: 0 }, 2, [1, 2], [1, 2], []],
    ["rowNumbers", { rows: mk(2), pageSize: 0, rowNumbers: true }, 3, [1, 2, 3], [2, 3], []],
    ["checkbox", { rows: mk(2), pageSize: 0, checkboxSelection: true }, 3, [1, 2, 3], [1, 2, 3], []],
    ["checkbox + rowNumbers", { rows: mk(2), pageSize: 0, checkboxSelection: true, rowNumbers: true }, 4, [1, 2, 3, 4], [1, 3, 4], []],
    ["detail chevron column", { rows: mk(2), pageSize: 0, renderRowDetail: DETAIL }, 3, [1, 2, 3], [1, 2, 3], []],
    ["expand + checkbox + rowNumbers", { rows: mk(2), pageSize: 0, renderRowDetail: DETAIL, checkboxSelection: true, rowNumbers: true }, 5, [1, 2, 3, 4, 5], [1, 2, 4, 5], []],
    ["aggregation footer", { rows: mk(2), pageSize: 0, columns: AGG, showAggregation: true }, 2, [1, 2], [1, 2], [1, 2]],
    ["aggregation footer + all chrome", { rows: mk(2), pageSize: 0, columns: AGG, showAggregation: true, renderRowDetail: DETAIL, checkboxSelection: true, rowNumbers: true }, 5, [1, 2, 3, 4, 5], [1, 2, 4, 5], [1, 2, 4, 5]],
    ["empty", { rows: [], pageSize: 0 }, 2, [1, 2], [1], []],
    ["empty + all chrome", { rows: [], pageSize: 0, renderRowDetail: DETAIL, checkboxSelection: true, rowNumbers: true }, 5, [1, 2, 3, 4, 5], [1], []],
    // Zero visible columns. `columns={[]}` is the late-loading catalogue (#298); HIDE_ALL is what
    // the Columns panel's "Hide all" leaves behind, restored through `initialState`. `totalCols`
    // is 0 in both, but the empty row still renders one real cell - so the count is 1, not 0.
    ["no columns at all", { columns: [], rows: [], pageSize: 0 }, 1, [], [1], []],
    ["every column hidden, no rows match", { rows: mk(2), pageSize: 0, quickFilter: "zzzz", initialState: HIDE_ALL }, 1, [], [1], []],
    // ... but with rows to show there is no cell at all, so 0 is the honest count there.
    ["every column hidden, rows present", { rows: mk(2), pageSize: 0, initialState: HIDE_ALL }, 0, [], [], []],
  ];

  CASES.forEach(([label, props, count, head, body, foot]) => {
    it(`${label}: indices are complete and within aria-colcount`, () => {
      const { container } = render(<Datatable columns={COLS} rowKey={(r) => r.id} {...props} />);
      expect(colCount(container)).toBe(count);
      expect(cols(container.querySelector("thead tr"))).toEqual(head);
      expect(cols(container.querySelector("tbody tr[role=row]"))).toEqual(body);
      // A missing <tfoot> and a <tfoot> whose cells carry no index both read as [], so pin which
      // one this fixture is: otherwise 8 of the 11 rows assert nothing about footer indexing.
      expect(!!container.querySelector("tfoot tr[role=row]"), `${label}: <tfoot> presence`).toBe(foot.length > 0);
      expect(cols(container.querySelector("tfoot tr[role=row]"))).toEqual(foot);
      // No exposed cell anywhere may lack an index or exceed the count. This is the generic half -
      // the per-fixture arrays above are what stop it from being satisfiable by any output.
      for (const row of container.querySelectorAll("tr[aria-rowindex]")) {
        for (const v of cols(row)) {
          expect(v, `${label}: an exposed cell has no aria-colindex`).not.toBe("none");
          expect(v).toBeLessThanOrEqual(count);
          expect(v).toBeGreaterThanOrEqual(1);
        }
      }
    });
  });

  it("aria-colcount agrees with the colSpan every full-width cell uses", () => {
    // The actual defect: `totalCols` and `aria-colcount` were two different numbers. A full-width
    // cell's colSpan IS totalCols, so this pins them to each other rather than to a literal.
    const { container } = render(
      <Datatable columns={COLS} rows={[]} rowKey={(r) => r.id} pageSize={0} rowNumbers checkboxSelection renderRowDetail={DETAIL} />
    );
    const spanning = container.querySelector("tbody tr[role=row] td[colspan]");
    expect(Number(spanning.getAttribute("colspan"))).toBe(colCount(container));
  });

  // Option A in one assertion. The gutter is a column (counted, header indexed) whose cells are
  // deliberately aria-hidden, because aria-rowindex already carries the row position. Run over more
  // than one chrome combination on purpose: with `rowNumbers` alone the gutter's offset expression
  // collapses to a literal 1, so that configuration alone cannot tell a correct offset from a wrong
  // one - only the cases that put a column in front of it can.
  [
    ["rowNumbers alone", { rowNumbers: true }, "1", [2, 3]],
    ["behind the checkbox", { rowNumbers: true, checkboxSelection: true }, "2", [1, 3, 4]],
    ["behind expand + checkbox", { rowNumbers: true, checkboxSelection: true, renderRowDetail: DETAIL }, "3", [1, 2, 4, 5]],
  ].forEach(([label, props, gutterIndex, body]) => {
    it(`counts and indexes the gutter's header while its cells stay out of the tree (${label})`, () => {
      const { container } = render(<Datatable columns={COLS} rows={mk(2)} rowKey={(r) => r.id} pageSize={0} {...props} />);
      const th = container.querySelector("thead .twc-dt__rownum");
      expect(th.getAttribute("aria-colindex")).toBe(gutterIndex);
      expect(th.getAttribute("aria-hidden")).toBe(null);
      const td = container.querySelector("tbody .twc-dt__rownum");
      expect(td.getAttribute("aria-hidden")).toBe("true");
      // and the data columns shifted up to make room for it
      expect(cols(container.querySelector("tbody tr[role=row]"))).toEqual(body);
    });
  });

  it("a zero-column grid still declares a count its only cell can fit in", () => {
    // The regression the first pass at #626 introduced: the empty-state cell gained an unconditional
    // aria-colindex={1}, but aria-colcount was totalCols - which is 0 when nothing is visible. That
    // is the same index > count violation on the column axis that #621 fixed on the row axis. The
    // cell is real and rendered, so the count is 1; its colSpan is clamped to match, because
    // colSpan={0} is invalid HTML (that half predates #626, but it is the same degenerate branch).
    for (const [label, props] of [
      ["no columns at all", { columns: [], rows: [] }],
      ["every column hidden", { rows: mk(2), quickFilter: "zzzz", initialState: HIDE_ALL }],
    ]) {
      cleanup();
      const { container } = render(<Datatable columns={COLS} rowKey={(r) => r.id} pageSize={0} {...props} />);
      const cell = container.querySelector("tbody tr[role=row] td[colspan]");
      const span = Number(cell.getAttribute("colspan"));
      expect(span, `${label}: colSpan must be a legal HTML value`).toBeGreaterThanOrEqual(1);
      expect(span, `${label}: colSpan must agree with the declared count`).toBe(colCount(container));
      expect(Number(cell.getAttribute("aria-colindex")), `${label}: index must fit the count`)
        .toBeLessThanOrEqual(colCount(container));
    }
  });

  // SUPERSEDED BY #633. This was "a cell carries aria-colindex if and only if its row carries
  // aria-rowindex", and the reverse arm was wrong: it asserted that the group and detail rows sit
  // outside BOTH coordinate systems, which read as a decision but was really this sweep missing two
  // cells. The two axes are independent. A group row and a detail panel each hold ONE role="gridcell"
  // spanning the grid, and a gridcell with no declared position inside a grid that publishes
  // aria-colcount is incomplete whatever its row does - so they are indexed now, while the ROW axis
  // stays a documented decision for reasons that are specific to it (no exact global index exists;
  // see tests/issue-633.test.jsx and docs/datatable.md). What is left is the stronger half, plus the
  // row-axis fact stated separately instead of being welded to it.
  //
  // The scope is in the title on purpose. "Every exposed cell carries aria-colindex" is FALSE stated
  // bare: renderPivot's <table role="grid"> declares no aria-colcount and its role="gridcell" cells
  // carry no aria-colindex (#626 left it untouched deliberately). That is not an exception to the rule
  // but a case the rule never reaches - with no declared column count there is no coordinate system for
  // a cell to be incomplete against, which is the same premise the forward arm rests on. An unqualified
  // slogan replacing a withdrawn biconditional would be the second overclaim in the same paragraph.
  it("every exposed cell of a grid declaring aria-colcount carries aria-colindex, whether or not its row is indexed (#626/#633)", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={mk(4)} rowKey={(r) => r.id} pageSize={0} rowGrouping={["g"]}
        renderRowDetail={DETAIL} expandedRowIds={[1]} checkboxSelection rowNumbers />
    );
    let indexedRows = 0, unindexedRows = 0;
    for (const tr of container.querySelectorAll("tr")) {
      if (tr.closest("[aria-hidden=true]")) continue; // skeletons and spacers leave the tree wholesale
      const cells = exposedCells(tr);
      if (!cells.length) continue;
      const withCol = cells.filter((n) => n.hasAttribute("aria-colindex")).length;
      expect(withCol, `an exposed cell has no aria-colindex (row ${tr.className || tr.tagName})`)
        .toBe(cells.length);
      tr.hasAttribute("aria-rowindex") ? indexedRows++ : unindexedRows++;
    }
    // Both arms have to be exercised, or "whether or not" is half-tested: this fixture has to produce
    // rows of each kind for the claim above to mean anything.
    expect(indexedRows, "no indexed rows in the fixture").toBeGreaterThan(0);
    expect(unindexedRows, "no UNindexed rows in the fixture - the interesting half is missing")
      .toBeGreaterThan(0);
  });
});
