import React from "react";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { Datatable } from "../components/data-display/Datatable.jsx";

// #633 - after #622 the grid indexed header, leaf, empty and footer rows and left GROUP and DETAIL rows
// unindexed, so one grid carried two positioning models. The issue splits in two, and the halves got
// different answers because they ARE different problems:
//
//   COLUMN AXIS - fixed. Both rows hold one role="gridcell" spanning the whole grid, the same shape as
//   the empty-state cell #626 gave aria-colindex={1}, and both were missed. A gridcell with no declared
//   position inside a grid that publishes aria-colcount is simply incomplete, and nothing is traded by
//   completing it. The colSpan clamp and the widened aria-colcount term come with it: a cell at index 1
//   inside a grid declaring 0 columns is #626's own index > count violation, re-entered through a
//   different row kind.
//
//   ROW AXIS - deliberately left unindexed, and now documented as such on both props, which is what the
//   reporter asked for if the decision stood. Measured, not assumed:
//     * role="presentation" / role="none" on the row is a CRITICAL aria-required-children violation
//       (axe-core 4.14.1), because the group's toggle and the panel's host content re-parent into the
//       rowgroup. aria-hidden is aria-hidden-focus for the same reason. So "remove it from the tree",
//       the skeleton row's answer, was never available here.
//     * Indexing is axe-clean, so nothing structural forbids it - but it cannot be made EXACT. Groups
//       are built from the current page (displayItems derives from `paged`), so the count of group rows
//       on earlier pages is unknown, and in serverMode those rows were never fetched. The
//       counterexample is pinned below. A detail row has it worse: it sits between two leaves holding
//       consecutive integers, so there is no number left for it to take.
//     * axe has NO rule relating aria-rowindex/aria-colindex to their counts - a duplicate index and an
//       index of 10 inside a 5-row grid both pass clean. So the invariants are asserted here by hand.
// See docs/datatable.md.

const HERE = path.dirname(fileURLToPath(import.meta.url));
const read = (p) => fs.readFileSync(path.join(HERE, "..", p), "utf8");

afterEach(() => { cleanup(); });

const COLS = [
  { field: "name", headerName: "Name" },
  { field: "team", headerName: "Team" },
  { field: "n", headerName: "N", type: "number" },
];
const ROWS = [
  { id: 1, name: "a", team: "X", n: 1 },
  { id: 2, name: "b", team: "X", n: 2 },
  { id: 3, name: "c", team: "Y", n: 3 },
  { id: 4, name: "d", team: "Y", n: 4 },
];
const grid = (c) => c.querySelector('[role="grid"]');
const draw = (props) => render(
  <Datatable columns={COLS} rows={ROWS} rowKey={(r) => String(r.id)} {...props} />);

const kindOf = (r) => {
  const cn = typeof r.className === "string" ? r.className : "";
  if (cn.includes("group-row")) return "GROUP";
  if (cn.includes("detail-row")) return "DETAIL";
  if (r.closest("thead")) return "header";
  if (r.closest("tfoot")) return "footer";
  if (r.getAttribute("aria-hidden") === "true") return "skeleton";
  return "leaf";
};
const rowsOf = (c) => Array.from(c.querySelectorAll('[role="row"]')).map((r) => ({
  kind: kindOf(r),
  idx: r.getAttribute("aria-rowindex") == null ? null : Number(r.getAttribute("aria-rowindex")),
  // aria-hidden cells are out of the tree, so they neither need nor may carry an index.
  cells: Array.from(r.children).filter((t) => t.getAttribute("aria-hidden") !== "true").map((t) => ({
    ci: t.getAttribute("aria-colindex") == null ? null : Number(t.getAttribute("aria-colindex")),
    span: Number(t.getAttribute("colspan") || 1),
  })),
}));

describe("#633 the group and detail rows' place on both axes", () => {
  describe("column axis - the half that is fixed", () => {
    it("the group row's full-width cell declares its position", () => {
      const { container } = draw({ rowGrouping: ["team"] });
      const groups = rowsOf(container).filter((r) => r.kind === "GROUP");
      expect(groups.length, "the fixture rendered no group rows").toBe(2);
      for (const g of groups) {
        expect(g.cells.length).toBe(1);
        expect(g.cells[0].ci, "the group cell has no aria-colindex").toBe(1);
        expect(g.cells[0].span).toBe(3);
      }
    });

    it("the detail row's full-width cell declares its position", () => {
      const { container } = draw({
        renderRowDetail: (r) => <div>detail {r.name}</div>, expandedRowIds: ["1", "3"],
      });
      const details = rowsOf(container).filter((r) => r.kind === "DETAIL");
      expect(details.length, "the fixture rendered no detail rows").toBe(2);
      for (const d of details) {
        expect(d.cells.length).toBe(1);
        expect(d.cells[0].ci, "the detail cell has no aria-colindex").toBe(1);
        expect(d.cells[0].span).toBe(4);   // 3 data columns + the chevron column
      }
    });

    // The live zero-column state, and the trap this fix could have walked into: a cell claiming index 1
    // inside a grid declaring 0 columns.
    //   `columns: []` does NOT reach it - grouping needs `colByField[field]` to exist, so an empty
    // `columns` renders no group rows and the fixture proves nothing. The state that matters is the
    // Columns panel's "Hide all", restored through `initialState`: the group-by column still EXISTS (so
    // grouping stays active and group rows render) while `ordered` is empty, so `totalCols` is 0 and the
    // group row's cell is the only cell in the grid. Three of these injections passed against the
    // `columns: []` fixtures before this was found.
    const HIDE_ALL = { columnVisibility: { name: false, team: false, n: false } };
    it.each([
      ["HIDE ALL + grouping - the live zero-column case", { rowGrouping: ["team"], initialState: HIDE_ALL, pageSize: 0 }],
      ["HIDE ALL + grouping + detail", { rowGrouping: ["team"], renderRowDetail: () => <div>d</div>, expandedRowIds: ["1"], initialState: HIDE_ALL, pageSize: 0 }],
      ["HIDE ALL + detail", { renderRowDetail: () => <div>d</div>, expandedRowIds: ["1"], initialState: HIDE_ALL, pageSize: 0 }],
      ["HIDE ALL + grouping, no rows", { rows: [], rowGrouping: ["team"], initialState: HIDE_ALL, pageSize: 0 }],
      ["detail with no columns", { columns: [], renderRowDetail: () => <div>d</div>, expandedRowIds: ["1"] }],
      ["detail with no columns and no rows", { columns: [], rows: [], renderRowDetail: () => <div>d</div> }],
      ["grouping with no columns", { columns: [], rowGrouping: ["team"] }],
      ["grouping with no rows", { rows: [], rowGrouping: ["team"] }],
      ["grouping + detail + checkbox", { rowGrouping: ["team"], checkboxSelection: true, renderRowDetail: () => <div>d</div>, expandedRowIds: ["1"] }],
    ])("never lets a column index exceed the column count: %s", (_label, props) => {
      const { container } = draw(props);
      const count = Number(grid(container).getAttribute("aria-colcount"));
      for (const r of rowsOf(container)) {
        for (const cell of r.cells) {
          if (cell.ci == null) continue;
          // A spanning cell occupies ci .. ci + span - 1.
          expect(cell.ci, `${r.kind}: aria-colindex ${cell.ci} below 1`).toBeGreaterThanOrEqual(1);
          expect(cell.ci + cell.span - 1,
            `${r.kind}: a cell spans past aria-colcount=${count}`).toBeLessThanOrEqual(count);
        }
        // Every exposed cell of an indexed row must itself be indexed, or the row is half-declared.
        if (r.idx != null && r.cells.length) {
          expect(r.cells.every((x) => x.ci != null),
            `${r.kind}: an exposed cell has no aria-colindex`).toBe(true);
        }
      }
      expect(Number.isNaN(count)).toBe(false);
      // Why the detail cell's own colSpan clamp is unreachable, asserted rather than asserted-about:
      // renderRowDetail -> hasExpandCol -> the chevron column is in leadCols, so totalCols >= 1 whenever a
      // detail row renders. If the chevron column ever becomes conditional this is what fails first, and
      // the clamp in Datatable.jsx stops being decoration.
      if (rowsOf(container).some((r) => r.kind === "DETAIL")) {
        expect(count, "a detail row rendered in a grid declaring no columns - the clamp is now live")
          .toBeGreaterThanOrEqual(1);
        expect(container.querySelectorAll(".twc-dt__expand-cell, .twc-dt__expand-btn").length,
          "a detail row rendered with no chevron column").toBeGreaterThan(0);
      }
      // This was `expect(grid(container).getAttribute("colspan")).toBeNull()`, which is INERT: `grid()`
      // resolves to the `<table role="grid">`, and a <table> can never carry `colspan`, so it passed under
      // every possible change to the fix. What it was reaching for is that the full-width cells span the
      // grid exactly. A GROUP or DETAIL row holds one cell whose colSpan is `Math.max(1, totalCols)`, and
      // `aria-colcount` is `Math.max(totalCols, 1)` whenever such a cell shows, so the two are the same
      // number - which makes this one assertion catch a broken clamp AND a broken count term.
      for (const r of rowsOf(container)) {
        if (r.kind !== "GROUP" && r.kind !== "DETAIL") continue;
        expect(r.cells.length, `${r.kind}: a full-width row must hold exactly one exposed cell`).toBe(1);
        expect(r.cells[0].span,
          `${r.kind}: a full-width cell must span the whole declared width (aria-colcount=${count})`).toBe(count);
      }
      // colSpan={0} is invalid HTML; the clamp must keep every span at 1 or more.
      for (const r of rowsOf(container)) for (const cell of r.cells) expect(cell.span).toBeGreaterThanOrEqual(1);
    });
  });

  describe("row axis - the half that is a documented decision", () => {
    // What the grid actually does, pinned so a later change has to be deliberate.
    it.each([
      ["grouped", { rowGrouping: ["team"] }, "GROUP"],
      ["detail panels", { renderRowDetail: () => <div>d</div>, expandedRowIds: ["1", "3"] }, "DETAIL"],
      ["grouped + row numbers", { rowGrouping: ["team"], rowNumbers: true }, "GROUP"],
      ["grouped + aggregation footer", { rowGrouping: ["team"], columns: COLS.map((c) => c.field === "n" ? { ...c, aggregation: "sum" } : c) }, "GROUP"],
    ])("%s: the structural rows carry no aria-rowindex, and every other row does", (_l, props, structural) => {
      const { container } = draw(props);
      const rows = rowsOf(container);
      const struct = rows.filter((r) => r.kind === structural);
      expect(struct.length, `the fixture rendered no ${structural} rows`).toBeGreaterThan(0);
      for (const s of struct) expect(s.idx, `a ${structural} row gained an aria-rowindex`).toBeNull();
      for (const r of rows) {
        if (r.kind === structural || r.kind === "skeleton") continue;
        expect(r.idx, `a ${r.kind} row lost its aria-rowindex`).not.toBeNull();
      }
    });

    it.each([
      ["flat", {}],
      ["grouped", { rowGrouping: ["team"] }],
      ["grouped, page 2 of size 2", { rowGrouping: ["team"], pageSize: 2, page: 1 }],
      ["detail panels", { renderRowDetail: () => <div>d</div>, expandedRowIds: ["1", "3"] }],
      ["detail + row numbers", { renderRowDetail: () => <div>d</div>, expandedRowIds: ["1"], rowNumbers: true }],
      ["grouped + detail + checkbox", { rowGrouping: ["team"], checkboxSelection: true, renderRowDetail: () => <div>d</div>, expandedRowIds: ["1"] }],
      ["grouped + aggregation footer", { rowGrouping: ["team"], columns: COLS.map((c) => c.field === "n" ? { ...c, aggregation: "sum" } : c) }],
      ["row tree", { getSubRows: (r) => r.id === 1 ? [{ id: 11, name: "a1", team: "X", n: 9 }] : [], getRowCanExpand: (r) => r.id === 1, expandedRowIds: ["1"] }],
      ["empty + grouped", { rows: [], rowGrouping: ["team"] }],
      ["loading", { loading: true }],
    ])("the indices that ARE present stay strictly increasing and within the count: %s", (_l, props) => {
      const { container } = draw(props);
      const count = Number(grid(container).getAttribute("aria-rowcount"));
      const idx = rowsOf(container).map((r) => r.idx).filter((i) => i != null);
      expect(idx.length, "no row carried an index at all").toBeGreaterThan(0);
      for (let i = 1; i < idx.length; i++) {
        expect(idx[i], `aria-rowindex ${idx[i]} follows ${idx[i - 1]} in DOM order`).toBeGreaterThan(idx[i - 1]);
      }
      if (count !== -1) {
        expect(Math.max(...idx), `max aria-rowindex exceeds aria-rowcount=${count}`).toBeLessThanOrEqual(count);
      }
      expect(Math.min(...idx)).toBeGreaterThanOrEqual(1);
    });

    // THE reason the row axis was not "fixed" the way the column axis was. If a group row took a
    // per-page DOM slot, page 2's group row would claim an index page 1 has already given to a leaf.
    // Asserting it from the shipped numbers, so the day someone makes the leaf index page-local this
    // test says what it cost.
    it("the leaf index is a GLOBAL data position, which a per-page structural index would collide with", () => {
      const SIZE = 2;
      // Measure the DOM shape of each page, then score two numbering schemes against it: the one that
      // ships, and the per-page-DOM-slot one that indexing group rows would require. Driven off what is
      // actually rendered rather than off numbers restated here, so a change to the grid changes the
      // inputs too.
      const pages = [0, 1].map((page) => {
        const { container } = draw({ rowGrouping: ["team"], pageSize: SIZE, page });
        const shape = rowsOf(container)
          .filter((r) => r.kind === "GROUP" || r.kind === "leaf")
          .map((r) => ({ kind: r.kind, idx: r.idx }));
        const count = Number(grid(container).getAttribute("aria-rowcount"));
        cleanup();
        return { page, shape, count };
      });

      // (a) What ships: only leaves are indexed, and their indices are the global data position.
      expect(pages[0].shape.filter((r) => r.kind === "leaf").map((r) => r.idx)).toEqual([2, 3]);
      expect(pages[1].shape.filter((r) => r.kind === "leaf").map((r) => r.idx)).toEqual([4, 5]);
      expect(pages[0].count, "aria-rowcount is global and must not move between pages").toBe(pages[1].count);
      for (const p of pages) expect(p.shape.some((r) => r.kind === "GROUP"), `page ${p.page} has no group row`).toBe(true);

      const shipped = pages.map((p) => new Set(p.shape.map((r) => r.idx).filter((i) => i != null)));
      const overlap = (a, b) => [...a].filter((x) => b.has(x));
      expect(overlap(shipped[0], shipped[1]),
        "two pages claim the same aria-rowindex under the SHIPPED scheme").toEqual([]);

      // (b) The alternative: every rendered row takes a DOM slot, offset by `page x pageSize`, which is
      // the only offset available when groups are built from the current page (serverMode never has the
      // earlier pages' rows at all). Index = offset + slot + 2, the +2 being the header and the 1-base.
      const perPage = pages.map((p) => new Set(p.shape.map((_r, slot) => p.page * SIZE + slot + 2)));
      expect(overlap(perPage[0], perPage[1]).length,
        "the collision this decision avoids has stopped reproducing - re-check docs/datatable.md")
        .toBeGreaterThan(0);
    });
  });

  // The reporter's actual ask, if the decision stood: that it be readable where a host integrating with
  // an audit tool will look, not only in a source comment.
  describe("the decision is documented on both props", () => {
    it.each([["rowGrouping"], ["renderRowDetail"]])("%s's JSDoc states it", (prop) => {
      const src = read("components/data-display/Datatable.d.ts");
      const decl = src.indexOf(`\n  ${prop}?:`);
      expect(decl, `${prop} not found in Datatable.d.ts`).toBeGreaterThan(-1);
      // Normalised: a JSDoc block wraps, and every continuation line starts " *  ", so a phrase that
      // straddles a line break never matches the raw text. (It was matching on rowGrouping and not on
      // renderRowDetail purely because of where the wrap happened to fall.)
      const block = src.slice(src.lastIndexOf("/**", decl), decl)
        .replace(/\r?\n\s*\*\s?/g, " ").replace(/\s+/g, " ");
      expect(block, `${prop}: no #633 contract`).toMatch(/#633/);
      expect(block, `${prop}: does not say the row carries no aria-rowindex`).toMatch(/no\s+`?aria-rowindex`?/i);
      expect(block, `${prop}: does not mark the omission deliberate`).toMatch(/deliberate|decision|not an oversight/i);
      expect(block, `${prop}: does not name the aria-colindex the cell DOES carry`).toMatch(/aria-colindex/);
    });

    it("docs/datatable.md carries the reasoning the prop docs point at", () => {
      const doc = read("docs/datatable.md");
      expect(doc).toMatch(/#633/);
      expect(doc, "the axe measurement that ruled out role=presentation is not recorded")
        .toMatch(/aria-required-children/);
    });
  });
});
