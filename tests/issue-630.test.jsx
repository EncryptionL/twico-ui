import React from "react";
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { Datatable } from "../src/index.ts";

// #630 - `rowKey` is declared `(row, index) => string | number`, and the component called `keyOf`
// 25 times WITHOUT an index and 23 times with one. Worse, the sites that passed one disagreed about
// which array it indexed: `rows` for selection, `leafRows` for `keyIndex`, the clipboard rectangle's
// own row counter. So a `rowKey` that read its second parameter returned a DIFFERENT key for the
// same row depending on which call site asked.
//
// Measured before the fix, three rows, one click on the second checkbox:
//
//   rowKey=(r)=>r.id        checkboxes [. X .]   onSelectionChange [2]                aria-rowindex [2,3,4]
//   rowKey=(r,i)=>`row-${i}`  checkboxes [X X X]   onSelectionChange ["row-undefined"]  aria-rowindex [NONE,NONE,NONE]
//
// One click selected every row, the change event named a key that matched no row, every row lost its
// position, and React logged a duplicate-key warning.
//
// Fixed by supplying the index once, inside `keyOf`, from a pre-order walk of `rows` + `getSubRows`,
// and ignoring whatever index the caller happened to have. That is the only index that is both well
// defined at every call site and stable under sort, filter, grouping, pagination and expansion -
// which is the property the last test here pins, because a key that moves with the view is not a key.
//
// The default `rowKey` is deliberately untouched: it is index-insensitive for object rows (`r.id`,
// else a WeakMap auto-key from object identity), which is exactly why this went unnoticed for so
// long - no fixture in the suite passed a two-parameter `rowKey`.

const COLS = [{ field: "name", sortable: true }, { field: "n", type: "number", sortable: true }];
// No `id` on purpose: with one, `rowKey` barely matters.
const ROWS = [{ name: "c", n: 3 }, { name: "a", n: 1 }, { name: "b", n: 2 }];
const BY_INDEX = (r, i) => `row-${i}`;

const bodyRows = (c) => Array.from(c.querySelectorAll("tbody tr[role=row]"));
const rowIndexes = (c) => bodyRows(c).map((t) => t.getAttribute("aria-rowindex") ?? "NONE");
const order = (c) => bodyRows(c).map((t) => t.textContent.replace(/[^a-z]/g, "").charAt(0)).join("");
const boxes = (c) => Array.from(c.querySelectorAll("tbody .twc-dt__check"));
const checks = (c) => boxes(c).map((b) => (b.getAttribute("data-checked") === "true" ? "X" : "."));

afterEach(() => { cleanup(); try { window.localStorage.clear(); } catch { /* jsdom w/o storage */ } });

describe("#630 an index-derived rowKey keys every row the same way at every call site", () => {
  it("one click selects one row, and names a key that exists", () => {
    const seen = [];
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={BY_INDEX} pageSize={0} checkboxSelection
        onSelectionChange={(k) => seen.push(k)} />
    );
    fireEvent.click(boxes(container)[1]);
    expect(checks(container), "one click must not select every row").toEqual([".", "X", "."]);
    // "row-1" and not "row-undefined": the index reached the user's function.
    expect(seen.at(-1)).toEqual(["row-1"]);
  });

  it("every row still carries its aria-rowindex", () => {
    // The lookup `keyIndex.get(keyOf(row))` missed for every row, so `seqBase` was undefined and the
    // attribute was dropped - the one counterexample to the colindex-iff-rowindex rule in #626.
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={BY_INDEX} pageSize={0} />
    );
    expect(rowIndexes(container)).toEqual(["2", "3", "4"]);
  });

  it("React can tell the rows apart", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      render(<Datatable columns={COLS} rows={ROWS} rowKey={BY_INDEX} pageSize={0} />);
      const dup = spy.mock.calls.flat().filter((a) => /same key|duplicate/i.test(String(a)));
      expect(dup, "every row keyed row-undefined is a duplicate-key warning").toEqual([]);
    } finally {
      spy.mockRestore();
    }
  });

  it("the index is the row's position in `rows`, not in the current view", () => {
    // Sorted ascending at mount, so the VIEW order is a,b,c while the source order is c,a,b. If the
    // index came from the view (leafRows, the page, the sort result) the keys would renumber; the
    // whole point is that it does not.
    const seen = [];
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={BY_INDEX} pageSize={0} checkboxSelection
        initialState={{ sort: { field: "name", dir: "asc" } }}
        onSelectionChange={(k) => seen.push(k)} />
    );
    expect(order(container), "view is sorted").toBe("abc");
    // "a" is displayed first but is rows[1], so its key must be row-1.
    fireEvent.click(boxes(container)[0]);
    expect(seen.at(-1)).toEqual(["row-1"]);
  });

  it("the key survives a sort: the selection follows its row", () => {
    // The property that makes a positional index usable at all. Select "c" while it is first, sort by
    // name so it moves last, and the checkmark has to travel with it under an unchanged key.
    const seen = [];
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={BY_INDEX} pageSize={0} checkboxSelection
        onSelectionChange={(k) => seen.push(k)} />
    );
    expect(order(container)).toBe("cab");
    fireEvent.click(boxes(container)[0]);
    expect(checks(container)).toEqual(["X", ".", "."]);
    const keyBefore = seen.at(-1);

    // The sort control is a span[role=button] inside the th, not a <button> - querySelector("button")
    // finds the column-menu trigger instead and the sort never fires.
    const sorter = Array.from(container.querySelectorAll('thead [role="button"]'))
      .find((n) => /^name,\s*sort$/i.test(n.getAttribute("aria-label") || ""));
    expect(sorter, "the name column's sort control").toBeTruthy();
    fireEvent.click(sorter);

    expect(order(container), "sorted by name").toBe("abc");
    expect(checks(container), "the selection followed its row to the end").toEqual([".", ".", "X"]);
    expect(seen.at(-1), "and the key never changed").toEqual(keyBefore);
  });

  it("sub-rows get their own positions, so a row tree does not collide", () => {
    // Expansion is driven by CLICKING, not by passing expandedRowIds: ids computed from the expected
    // numbering make the test agree with itself, and an earlier version of it passed with the
    // sub-row walk deleted because the ids then matched nothing and no child ever rendered.
    const TREE = [
      { name: "p1", n: 1, kids: [{ name: "c1", n: 11 }, { name: "c2", n: 12 }] },
      { name: "p2", n: 2, kids: [{ name: "c3", n: 21 }] },
    ];
    const seen = [];
    const { container } = render(
      <Datatable columns={COLS} rows={TREE} rowKey={BY_INDEX} pageSize={0} checkboxSelection
        getSubRows={(r) => r.kids} getRowCanExpand={(r) => !!r.kids?.length}
        onSelectionChange={(k) => seen.push(k)} />
    );
    for (const btn of Array.from(container.querySelectorAll("tbody .twc-dt__expand-btn"))) fireEvent.click(btn);
    expect(bodyRows(container).length, "both parents expanded").toBe(5);

    // Pre-order over rows + getSubRows: p1=0, c1=1, c2=2, p2=3, c3=4. Without the sub-row walk every
    // child falls to the -1 fallback, so the children share one key and one click checks them all.
    fireEvent.click(boxes(container)[1]);
    expect(checks(container).filter((c) => c === "X").length, "one click, one row").toBe(1);
    expect(seen.at(-1)).toEqual(["row-1"]);

    const idx = rowIndexes(container);
    expect(idx, "no row may lose its position in a tree").not.toContain("NONE");
    expect(new Set(idx).size, "and no two rows may share one").toBe(idx.length);
  });

  it("a cyclic getSubRows terminates", () => {
    // The walk recurses through getSubRows, so it needs the same cycle guard the component's own
    // row-tree walk has. Without it this is unbounded recursion, which surfaces as a RangeError
    // rather than a wrong value - the only way to observe that guard, since duplicate rows collapse
    // to one key whether it is there or not.
    const self = { name: "a", n: 1 };
    self.kids = [self];
    expect(() =>
      render(
        <Datatable columns={COLS} rows={[self]} rowKey={BY_INDEX} pageSize={0}
          getSubRows={(r) => r.kids} getRowCanExpand={() => true} />
      )
    ).not.toThrow();
  });

  it("leaves the default rowKey alone", () => {
    // The default is index-insensitive for object rows and must stay byte-for-byte as it was: the
    // walk is built only when a supplied rowKey declares the parameter, so this path never pays for it.
    const withId = [{ id: 7, name: "a", n: 1 }, { id: 8, name: "b", n: 2 }];
    const a = render(<Datatable columns={COLS} rows={withId} pageSize={0} />);
    expect(rowIndexes(a.container)).toEqual(["2", "3"]);
    cleanup();
    // id-less object rows fall back to the WeakMap auto-key, which is also index-free
    const b = render(<Datatable columns={COLS} rows={ROWS} pageSize={0} />);
    expect(rowIndexes(b.container)).toEqual(["2", "3", "4"]);
  });

  it("a single-argument rowKey takes the untouched path", () => {
    // `length < 2` means no walk is built at all, so this must behave exactly as it did before #630.
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={(r) => r.name} pageSize={0} checkboxSelection />
    );
    fireEvent.click(boxes(container)[1]);
    expect(checks(container)).toEqual([".", "X", "."]);
    expect(rowIndexes(container)).toEqual(["2", "3", "4"]);
  });
});
