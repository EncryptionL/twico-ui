import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { Datatable } from "../components/data-display/Datatable.jsx";

// #621: `aria-rowcount` has always been GLOBAL - in server mode it reads `rowCount`, the server's
// total - while the per-row `aria-rowindex` gated on `paginated && !serverMode` and so dropped its page
// offset in exactly the mode where the attribute carries weight. A server-mode page announced rows
// 2..N+1 against a count of 5,001: a screen reader on page 301 of a 5,000-row grid heard "row 2 of
// 5,000" for every first row.
//
// It matters more than it looks because the `rowNumbers` gutter - the one number that WAS right - is
// deliberately `aria-hidden`, on the documented ground that "screen readers already get each row's
// position from aria-rowindex". In server mode that premise was false: the library hid the correct
// number and announced a wrong one in its place.
//
// Not a #620 regression - it was equally wrong at `pageSize={10}` - but #620's follow-up corrected the
// gutter's own offset to `paginated ? pageVal * sizeVal : 0`, which is the expression this now matches.

const COLS = [{ field: "name", headerName: "Name" }];
const mk = (from, n) => Array.from({ length: n }, (_, i) => ({ id: from + i, name: `Row ${from + i}` }));
const ROWS = mk(1, 40);

const rowCount = (c) => c.querySelector("table[role=grid]").getAttribute("aria-rowcount");
const idx = (c) => Array.from(c.querySelectorAll("tbody tr.twc-dt__row")).map((tr) => Number(tr.getAttribute("aria-rowindex")));
const gutter = (c) => Array.from(c.querySelectorAll("tbody td.twc-dt__rownum")).map((td) => Number(td.textContent.trim()));
const headIdx = (c) => Array.from(c.querySelectorAll("thead tr")).map((tr) => tr.getAttribute("aria-rowindex"));

afterEach(() => { cleanup(); try { window.localStorage.clear(); } catch { /* jsdom w/o storage */ } });

describe("#621 aria-rowindex is global in server mode too", () => {
  it("a server-mode page reports its absolute position, not 2..N+1", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={mk(3001, 10)} rowKey={(r) => r.id} rowNumbers serverMode
        rowCount={5000} pageSize={10} page={300} />
    );
    expect(rowCount(container)).toBe("5001");
    expect(idx(container)).toEqual([3002, 3003, 3004, 3005, 3006, 3007, 3008, 3009, 3010, 3011]);
  });

  it("the same grid at a small total", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={mk(31, 10)} rowKey={(r) => r.id} serverMode
        rowCount={40} pageSize={10} page={3} />
    );
    expect(rowCount(container)).toBe("41");
    expect(idx(container)[0]).toBe(32);
    expect(idx(container)[9]).toBe(41);
  });

  it("client mode is unchanged - it was already correct", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={(r) => r.id} pageSize={10} page={3} />
    );
    expect(rowCount(container)).toBe("41");
    expect(idx(container)[0]).toBe(32);
  });

  it("pagination off means offset 0, in both modes", () => {
    const { container: srv } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={(r) => r.id} serverMode rowCount={40} pageSize={0} />
    );
    expect(idx(srv)[0]).toBe(2);
    expect(idx(srv)[39]).toBe(41);
    cleanup();
    const { container: cli } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={(r) => r.id} pageSize={0} />
    );
    expect(idx(cli)[0]).toBe(2);
    expect(idx(cli)[39]).toBe(41);
  });

  it("the header row occupies index 1, which is why the body starts at 2", () => {
    const { container } = render(<Datatable columns={COLS} rows={ROWS} rowKey={(r) => r.id} pageSize={0} />);
    expect(headIdx(container)).toContain("1");
  });
});

describe("#621 the gutter and the index finally agree", () => {
  // The whole reason the defect mattered: the gutter is aria-hidden BECAUSE aria-rowindex is supposed
  // to carry the position. If they can drift again, the justification for hiding it lapses again.
  const CASES = [
    ["serverMode, paged", { rows: mk(31, 10), serverMode: true, rowCount: 40, pageSize: 10, page: 3 }],
    ["serverMode, paged, big", { rows: mk(3001, 10), serverMode: true, rowCount: 5000, pageSize: 10, page: 300 }],
    ["serverMode, no pagination", { rows: ROWS, serverMode: true, rowCount: 40, pageSize: 0 }],
    ["serverMode, no rowCount", { rows: mk(31, 10), serverMode: true, pageSize: 10, page: 3 }],
    ["client, paged", { rows: ROWS, pageSize: 10, page: 3 }],
    ["client, first page", { rows: ROWS, pageSize: 10, page: 0 }],
    ["client, no pagination", { rows: ROWS, pageSize: 0 }],
  ];
  for (const [label, props] of CASES) {
    it(`index === gutter + 1 (${label})`, () => {
      const { container } = render(<Datatable columns={COLS} rowKey={(r) => r.id} rowNumbers {...props} />);
      const g = gutter(container), i = idx(container);
      expect(g.length).toBe(i.length);
      expect(g.length).toBeGreaterThan(0);
      expect(i).toEqual(g.map((n) => n + 1));
    });
  }
});

describe("#621 the ARIA constraints hold in every mode", () => {
  const CASES = [
    ["serverMode, paged", { rows: mk(31, 10), serverMode: true, rowCount: 40, pageSize: 10, page: 3 }],
    ["serverMode, last page", { rows: mk(4991, 10), serverMode: true, rowCount: 5000, pageSize: 10, page: 499 }],
    ["serverMode, no pagination", { rows: ROWS, serverMode: true, rowCount: 40, pageSize: 0 }],
    // Every case above passes a `rowCount`, and that is exactly how the first cut of this fix shipped a
    // regression: `rowTotalUnknown` lacked its `paginated` term, so a server grid with pagination off and
    // no `rowCount` went from a correct 41 to the -1 sentinel. The invariant below would have caught it
    // (41 <= -1 is false) if any fixture had omitted `rowCount`. Three now do.
    ["serverMode, no pagination, NO rowCount", { rows: ROWS, serverMode: true, pageSize: 0 }],
    ["serverMode, paged, NO rowCount (sentinel)", { rows: mk(31, 10), serverMode: true, pageSize: 10, page: 3 }],
    ["serverMode, stale page (#252 window)", { rows: mk(1, 10), serverMode: true, rowCount: 45, pageSize: 10, page: 4 }],
    ["serverMode, numeric-string rowCount", { rows: mk(1, 10), serverMode: true, rowCount: "40", pageSize: 10 }],
    ["client, paged", { rows: ROWS, pageSize: 10, page: 3 }],
    ["client, no pagination", { rows: ROWS, pageSize: 0 }],
  ];
  for (const [label, props] of CASES) {
    it(`strictly increasing and never above aria-rowcount (${label})`, () => {
      const { container } = render(<Datatable columns={COLS} rowKey={(r) => r.id} {...props} />);
      const i = idx(container);
      const total = Number(rowCount(container));
      expect(i.length).toBeGreaterThan(0);
      for (let n = 1; n < i.length; n++) expect(i[n]).toBeGreaterThan(i[n - 1]);
      expect(i[0]).toBeGreaterThanOrEqual(1);
      // `aria-rowcount="-1"` is ARIA's "total unknown", and the index <= count rule does not apply to it
      // (that is the whole point of the sentinel). Every other value must bound the indices.
      if (total !== -1) expect(Math.max(...i)).toBeLessThanOrEqual(total);   // MDN: index <= count
    });
  }
});

describe("#621 aria-rowcount admits when the total is unknown", () => {
  // Making the index global exposed a latent contradiction: in server mode WITHOUT `rowCount`,
  // `serverTotal` falls back to the rows handed in - the current page - so page 3 would have reported
  // indices 32..41 against a count of 11, which the spec forbids. `-1` is ARIA's own sentinel.
  it("serverMode without rowCount reports -1, not the page length", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={mk(31, 10)} rowKey={(r) => r.id} serverMode pageSize={10} page={3} />
    );
    expect(rowCount(container)).toBe("-1");
    expect(idx(container)[0]).toBe(32);   // still global - that is the point of the sentinel
  });

  it("serverMode WITH rowCount reports the real total", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={mk(31, 10)} rowKey={(r) => r.id} serverMode rowCount={40} pageSize={10} page={3} />
    );
    expect(rowCount(container)).toBe("41");
  });

  it("client mode never reports -1, even with no rowCount", () => {
    const { container } = render(<Datatable columns={COLS} rows={ROWS} rowKey={(r) => r.id} pageSize={10} />);
    expect(rowCount(container)).toBe("41");
  });

  it("rowCount={0} is a known total, not an unknown one", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={[]} rowKey={(r) => r.id} serverMode rowCount={0} pageSize={10} />
    );
    // Not the sentinel - 0 is a total the host KNOWS. "2", not "1": the header plus the empty-state row,
    // which carries aria-rowindex={2}. This assertion read "1" when the fix first landed, which was the
    // defect written down as an expectation - see the empty-grid block below.
    expect(rowCount(container)).toBe("2");
  });
});

describe("#621 the branches that must NOT change", () => {
  it("a client row-tree keeps its own global sequence, which the page index cannot reproduce", () => {
    // `treeSeqByKey` is a GLOBAL 0-based walk over every processed row INCLUDING expanded children,
    // so it diverges from the page index exactly when a tree is paginated and an earlier page holds
    // expanded children. The first draft of this test used `pageSize={0}` on page 0, where the two
    // branches coincide - removing the tree branch entirely still passed it. The injection sweep
    // caught that; this configuration is the one that distinguishes them.
    //
    //   processed: a, b, c, d     with `a` expanded over a1, a2
    //   global walk:  a=0  a1=1  a2=2  b=3  c=4  d=5
    //   page 1 (pageSize 2) = [c, d]  ->  tree branch 6, 7
    //                                 ->  page index  4, 5   (offset 1*2 + ri + 2)
    const TREE = [
      { id: "a", name: "A", kids: [{ id: "a1", name: "A1" }, { id: "a2", name: "A2" }] },
      { id: "b", name: "B", kids: [] },
      { id: "c", name: "C", kids: [] },
      { id: "d", name: "D", kids: [] },
    ];
    const tree = (page) => render(
      <Datatable columns={COLS} rows={TREE} rowKey={(r) => r.id} pageSize={2} page={page}
        getSubRows={(r) => r.kids} expandedRowIds={["a"]} />
    );
    const p0 = tree(0);
    expect(idx(p0.container)).toEqual([2, 3, 4, 5]);   // A, A1, A2, B
    cleanup();
    const p1 = tree(1);
    expect(idx(p1.container)).toEqual([6, 7]);          // C, D - NOT the 4, 5 a page index would give
  });

  it("virtualization does not shift the index: it stays the position in the PAGE's rows", () => {
    // `ri` comes from `keyIndex`, built over `leafRows` (the current page) - NOT from the window
    // position - so a windowed grid reports absolute indices with gaps at the window edges, which is
    // exactly what the attribute exists for. The page is deliberately 200 rows deep so the window is
    // a real one: measured at 16 of 200 rendered under jsdom. A 10-row page would window to all 10
    // and the assertion would prove nothing.
    const PAGE = mk(5001, 200);
    const plain = render(
      <Datatable columns={COLS} rows={PAGE} rowKey={(r) => r.id} serverMode
        rowCount={100000} pageSize={200} page={25} height={400} />
    );
    const all = idx(plain.container);
    cleanup();
    const { container } = render(
      <Datatable columns={COLS} rows={PAGE} rowKey={(r) => r.id} serverMode
        rowCount={100000} pageSize={200} page={25} height={400} virtualized />
    );
    const windowed = idx(container);
    expect(all.length).toBe(200);
    expect(all[0]).toBe(5002);                              // 25 * 200 + 0 + 2
    expect(windowed.length).toBeGreaterThan(0);
    expect(windowed.length).toBeLessThan(all.length);       // a REAL window, not a degenerate one
    expect(windowed[0]).toBe(5002);                         // keeps its absolute index
    for (const v of windowed) expect(all).toContain(v);     // no invented indices
    for (let n = 1; n < windowed.length; n++) expect(windowed[n]).toBeGreaterThan(windowed[n - 1]);
  });
});

// ---------------------------------------------------------------------------------------------
// An adversarial review of the first #621 commit found four ways `aria-rowcount` could still be
// wrong - one of them introduced BY that commit. Each gets a case here, in the shape the review
// measured it.
// ---------------------------------------------------------------------------------------------

describe("#621 follow-up: the sentinel is for a total that is genuinely unknown", () => {
  // The regression. `rowTotalUnknown` was `serverMode && rowCount == null`, with no `paginated` term.
  // But with pageSize={0} server mode has asked the host for EVERY row (#620's contract), so the rows
  // in hand ARE the total and the offset is 0 - there is no overflow for the sentinel to prevent, and
  // emitting it threw away a total the grid knew.
  it("pagination off: the rows in hand are the total, so report it", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={(r) => r.id} serverMode pageSize={0} />
    );
    expect(rowCount(container)).toBe("41");
    expect(idx(container)[0]).toBe(2);
    expect(idx(container)[39]).toBe(41);
  });

  it("pagination off: client and server agree, with or without rowCount", () => {
    const counts = [];
    for (const props of [
      { serverMode: true },
      { serverMode: true, rowCount: 40 },
      {},
    ]) {
      const { container } = render(
        <Datatable columns={COLS} rows={ROWS} rowKey={(r) => r.id} pageSize={0} {...props} />
      );
      counts.push(rowCount(container));
      cleanup();
    }
    expect(counts).toEqual(["41", "41", "41"]);
  });

  it("but a PAGED server grid with no rowCount still gets the sentinel", () => {
    // The other half of the guard: narrowing `rowTotalUnknown` must not disarm it where it is needed.
    const { container } = render(
      <Datatable columns={COLS} rows={mk(31, 10)} rowKey={(r) => r.id} serverMode pageSize={10} page={3} />
    );
    expect(rowCount(container)).toBe("-1");
  });
});

describe("#621 follow-up: the count covers the rows actually rendered", () => {
  // #252's window: in server mode the previous page's rows stay on screen for a beat after `page`
  // changes. The footer clamps its "x-y of n" to the total for exactly this; the index cannot clamp
  // (ARIA requires each index to be strictly greater than the last, and clamping repeats one), so the
  // count rises to meet the index instead.
  it("a stale page raises the count rather than overflowing it", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={mk(1, 10)} rowKey={(r) => r.id} serverMode rowCount={45} pageSize={10} page={4} />
    );
    const i = idx(container);
    expect(i[0]).toBe(42);
    expect(i[9]).toBe(51);                                     // 10 stale rows at offset 40
    expect(Number(rowCount(container))).toBeGreaterThanOrEqual(51);
  });

  it("and leaves the honest case alone once the fetch lands", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={mk(41, 5)} rowKey={(r) => r.id} serverMode rowCount={45} pageSize={10} page={4} />
    );
    expect(idx(container)[4]).toBe(46);
    expect(rowCount(container)).toBe("46");                    // 45 rows + the header, not 51
  });
});

describe("#621 follow-up: an empty grid counts its empty-state row", () => {
  // The empty state is modelled as a real row with aria-rowindex={2}, so a count of 1 (the header
  // alone) sat next to a row calling itself number 2 - the same violation, in the one case with no
  // rows at all. The row has no .twc-dt__row class, so idx() does not see it; select on the role.
  const bodyIdx = (c) =>
    Array.from(c.querySelectorAll("tbody tr[role=row]")).map((tr) => Number(tr.getAttribute("aria-rowindex")));

  const EMPTY = [
    ["client", {}],
    ["client, pagination off", { pageSize: 0 }],
    ["serverMode, rowCount={0}", { serverMode: true, rowCount: 0 }],
    ["serverMode, no rowCount, pagination off", { serverMode: true, pageSize: 0 }],
  ];
  for (const [label, props] of EMPTY) {
    it(`the count admits the row it renders (${label})`, () => {
      const { container } = render(<Datatable columns={COLS} rows={[]} rowKey={(r) => r.id} {...props} />);
      expect(container.querySelector(".twc-dt__empty")).not.toBeNull();
      expect(bodyIdx(container)).toEqual([2]);
      expect(rowCount(container)).toBe("2");
    });
  }

  it("also when a filter is what emptied it", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={(r) => r.id} quickFilter="no such row" />
    );
    expect(container.querySelector(".twc-dt__empty")).not.toBeNull();
    expect(bodyIdx(container)).toEqual([2]);
    expect(rowCount(container)).toBe("2");
  });

  it("and when grouping is active with nothing left to group", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={(r) => r.id} rowGrouping={["name"]} quickFilter="no such row" />
    );
    expect(bodyIdx(container)).toEqual([2]);
    expect(rowCount(container)).toBe("2");
  });
});

describe("#621 follow-up: rowCount is coerced before it is added to", () => {
  // `rowCount` is never coerced on the way in, so a host reading a total out of a JSON header and
  // passing it through made the `+ 1` for the header row a string concatenation: "40" + 1 = "401".
  it('rowCount="40" is a total, not a prefix', () => {
    const { container } = render(
      <Datatable columns={COLS} rows={mk(1, 10)} rowKey={(r) => r.id} serverMode rowCount={"40"} pageSize={10} />
    );
    expect(rowCount(container)).toBe("41");
  });

  it("a rowCount that is not a number at all does not poison the count", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={mk(1, 10)} rowKey={(r) => r.id} serverMode rowCount={"not a number"} pageSize={10} />
    );
    // NaN would serialise as "NaN"; the rendered rows still have to bound it.
    const total = Number(rowCount(container));
    expect(Number.isNaN(total)).toBe(false);
    expect(Math.max(...idx(container))).toBeLessThanOrEqual(total);
  });
});
