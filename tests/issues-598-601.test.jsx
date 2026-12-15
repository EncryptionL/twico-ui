import React from "react";
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Datatable, runDatatableQuery } from "../components/data-display/Datatable.jsx";

// #598 grouping · #599 the per-row + · #600 Except/negate · #601 reorder + duplicate.
// One file because they are one data model: a filter node is a CLAUSE or a GROUP, `negate` sits on
// the node (so a whole bracket can be excluded in one gesture), and the wire stays flat.

const columns = [{ field: "name" }, { field: "type" }];
const rows = [
  { id: 1, name: "alpha", type: "gold" },
  { id: 2, name: "bravo", type: "gold" },
  { id: 3, name: "alpha", type: "silver" },
  { id: 4, name: "bravo", type: "silver" },
  { id: 5, name: "gamma", type: "gold" },
];
const q = (filters, filterLogic = "and") => ({ page: 0, pageSize: 100, sort: null, quickFilter: "", filters, filterLogic });
const ids = (res) => res.rows.map((r) => r.id);
const run = (filters, filterLogic) => ids(runDatatableQuery(rows, q(filters, filterLogic), { columns }));
const gridIds = (c) => Array.from(c.querySelectorAll("tbody tr.twc-dt__row")).map((tr) => tr.querySelector('[data-c="0"]').textContent.trim());

const nameIs = (v) => ({ field: "name", op: "contains", value: v });
const typeIs = (v) => ({ field: "type", op: "equals", value: v });

afterEach(() => { cleanup(); try { window.localStorage.clear(); } catch { } });

// ───────────────────────────── #598 ─────────────────────────────
describe("#598 — grouped conditions", () => {
  // The reported shape. Flat, it is `alpha OR (bravo AND gold)` — the first branch carries no type
  // predicate at all, so everything matching alpha comes back at ANY type. That grouping is correct
  // per #593; the defect is that the condition the user wanted was not expressible.
  it("the flat form still means what #593 says it means", () => {
    expect(run([nameIs("alpha"), { ...nameIs("bravo"), logic: "or" }, { ...typeIs("gold"), logic: "and" }]))
      .toEqual([1, 2, 3]); // alpha at any type (1, 3) + bravo-and-gold (2)
  });

  it("a group expresses (A or B) and C — the condition that had no flat form", () => {
    const grouped = [
      { conjunction: "or", children: [nameIs("alpha"), nameIs("bravo")] },
      { ...typeIs("gold"), logic: "and" },
    ];
    expect(run(grouped)).toEqual([1, 2]);
  });

  it("the other shape too — an Or of And-groups, which precedence can already express", () => {
    // Worth covering: a user who can only bracket one of the two still has to know which one the
    // flat list silently means, which is the bug.
    const grouped = [
      { conjunction: "and", children: [nameIs("alpha"), typeIs("gold")] },
      { conjunction: "and", children: [nameIs("bravo"), typeIs("silver")], logic: "or" },
    ];
    expect(run(grouped)).toEqual([1, 4]);
  });

  it("nests — the type is recursive, so depth is a UI decision, not a protocol one", () => {
    const deep = [{
      conjunction: "and",
      children: [
        { conjunction: "or", children: [nameIs("alpha"), nameIs("bravo")] },
        { conjunction: "or", children: [typeIs("gold")] },
      ],
    }];
    expect(run(deep)).toEqual([1, 2]);
  });

  it("the client grid agrees with runDatatableQuery", () => {
    const { container } = render(
      <Datatable rows={rows} columns={columns} rowKey={(r) => r.id}
        initialState={{ filters: [{ conjunction: "or", children: [nameIs("alpha"), nameIs("bravo")] }, { ...typeIs("gold"), logic: "and" }] }} />
    );
    expect(gridIds(container)).toEqual(["alpha", "bravo"]);
  });

  it("an empty group is dropped, not treated as true (which would OR-widen to every row)", () => {
    expect(run([{ conjunction: "or", children: [] }, { ...typeIs("gold"), logic: "or" }])).toEqual([1, 2, 5]);
  });

  it("a group whose columns are all unfilterable is dropped, and hands on its connective (#596)", () => {
    const cols2 = [{ field: "name" }, { field: "type", filterable: false }];
    // `[A, (type-only group)(or), C(and)]` is `A OR (group AND C)`. The group goes; the `or` that
    // opened its branch must pass to C, or the survivor silently narrows to `A AND C`.
    const res = runDatatableQuery(rows, q([
      nameIs("alpha"),
      { conjunction: "and", children: [typeIs("gold")], logic: "or" },
      { ...nameIs("bravo"), logic: "and" },
    ]), { columns: cols2 });
    expect(ids(res)).toEqual([1, 2, 3, 4]); // alpha OR bravo — not the narrower alpha AND bravo
  });
});

// ───────────────────────────── the wire ─────────────────────────────
describe("#598 — the wire stays flat (distributed to DNF)", () => {
  // onServerChange is debounced 250ms.
  const serverQ = async (filters, filterLogic) => {
    let seen = null;
    render(
      <Datatable rows={rows} columns={columns} rowKey={(r) => r.id} serverMode rowCount={0}
        onServerChange={(qq) => { seen = qq; }} initialState={{ filters, filterLogic }} />
    );
    await new Promise((res) => setTimeout(res, 320));
    return seen;
  };

  it("a flat, un-negated condition is passed through byte-identically", async () => {
    const flat = [nameIs("alpha"), { ...typeIs("gold"), logic: "and" }];
    expect((await serverQ(flat)).filters).toEqual(flat);
  });

  it("a group is distributed: (A or B) and C becomes (A and C) or (B and C)", async () => {
    const sent = (await serverQ([
      { conjunction: "or", children: [nameIs("alpha"), nameIs("bravo")] },
      { ...typeIs("gold"), logic: "and" },
    ])).filters;
    expect(sent).toEqual([
      { field: "name", op: "contains", value: "alpha" },
      { field: "type", op: "equals", value: "gold", logic: "and" },
      { field: "name", op: "contains", value: "bravo", logic: "or" },
      { field: "type", op: "equals", value: "gold", logic: "and" },
    ]);
  });

  it("the distributed form gives the same rows as the tree — a server that ignores groups is right", async () => {
    const tree = [{ conjunction: "or", children: [nameIs("alpha"), nameIs("bravo")] }, { ...typeIs("gold"), logic: "and" }];
    expect(run((await serverQ(tree)).filters)).toEqual(run(tree));
  });

  it("negation is pushed to the LEAVES — the wire never carries `negate` on a group", async () => {
    const sent = (await serverQ([
      typeIs("gold"),
      { conjunction: "or", children: [nameIs("alpha"), nameIs("bravo")], negate: true, logic: "and" },
    ])).filters;
    expect(sent.some((c) => Array.isArray(c.children))).toBe(false);
    expect(sent.every((c) => !c.negate || (c.field && c.op))).toBe(true);
    // De Morgan: NOT (alpha or bravo) => NOT alpha AND NOT bravo — one run, three clauses.
    expect(sent).toHaveLength(3);
    expect(sent.filter((c) => c.negate)).toHaveLength(2);
    expect(run(sent)).toEqual([5]); // gold, named neither alpha nor bravo
  });

  // Distribution is the product of the group sizes, so it is worth knowing the serializer neither
  // hangs nor truncates on a condition built from many brackets. 10 OR-groups of 2, AND-ed, is 2^10
  // = 1024 branches of 10 clauses each. Nothing is capped - a silent cap would read as "covered
  // everything" when it did not - but a dev warning names the size, since the payload is the host's
  // to care about.
  it("a 1024-branch condition serializes whole, fast, and warns once", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => { });
    const tree = Array.from({ length: 10 }, (_, i) => ({
      conjunction: "or",
      children: [nameIs("alpha"), nameIs("q" + i)],
      logic: i ? "and" : undefined,
    }));
    const t0 = Date.now();
    const sent = (await serverQ(tree)).filters;
    expect(Date.now() - t0).toBeLessThan(3000);
    expect(sent).toHaveLength(1024 * 10);
    expect(sent.every((c) => c.field && !Array.isArray(c.children))).toBe(true);
    expect(warn.mock.calls.some((c) => String(c[0]).includes("OR-branches"))).toBe(true);
    warn.mockRestore();
  });

  it("the serialized form round-trips through runDatatableQuery for a nested tree", async () => {
    const tree = [{
      conjunction: "and",
      children: [
        { conjunction: "or", children: [nameIs("alpha"), nameIs("bravo")] },
        { conjunction: "or", children: [typeIs("silver")] },
      ],
    }];
    expect(run((await serverQ(tree)).filters)).toEqual(run(tree));
    expect(run(tree)).toEqual([3, 4]);
  });
});

// ───────────────────────────── #600 ─────────────────────────────
describe("#600 — Except / negate", () => {
  it("Except is A AND NOT B, and binds like And (it continues the run)", () => {
    // `gold EXCEPT alpha` -> gold rows that are not alpha
    expect(run([typeIs("gold"), { ...nameIs("alpha"), logic: "and", negate: true }])).toEqual([2, 5]);
  });

  it("`A Or B Except C` means A OR (B AND NOT C) — #593's rule, unchanged", () => {
    expect(run([
      nameIs("gamma"),
      { ...typeIs("silver"), logic: "or" },
      { ...nameIs("alpha"), logic: "and", negate: true },
    ])).toEqual([4, 5]); // gamma(5) OR (silver AND not alpha)(4)
  });

  it("'Where not' — negating the SOLE condition, which had no connective to carry it", () => {
    expect(run([{ ...nameIs("alpha"), negate: true }])).toEqual([2, 4, 5]);
  });

  it("a whole GROUP is negated in one gesture — what per-clause negation cannot express directly", () => {
    const res = run([
      typeIs("gold"),
      { conjunction: "or", children: [nameIs("alpha"), nameIs("bravo")], negate: true, logic: "and" },
    ]);
    expect(res).toEqual([5]);
  });

  it("the NULL hazard: negating a predicate KEEPS rows whose cell is empty", () => {
    // "except name contains alpha" plainly means to keep a row with no name - it does not contain
    // alpha. The SQL analogue (NOT (name ILIKE '%alpha%') is NULL when name is NULL) drops them.
    const withBlanks = [{ id: 1, name: "alpha" }, { id: 2, name: "" }, { id: 3, name: null }, { id: 4, name: "bravo" }];
    const cols = [{ field: "name" }];
    expect(ids(runDatatableQuery(withBlanks, q([{ ...nameIs("alpha"), negate: true }]), { columns: cols })))
      .toEqual([2, 3, 4]);
  });

  // The case above passes under a plain `!` too, because testFilter reads a missing cell as "" and
  // answers false. The NUMERIC path is where the hazard actually bites: Number("") and Number(null)
  // are 0, so a blank cell MATCHES `< 5` - and a plain `!` would then drop every row whose quantity
  // has not been entered from "except quantity under 5".
  it("the hazard where it really bites: a blank number is not known to be under 5", () => {
    const rows2 = [{ id: 1, q: "" }, { id: 2, q: null }, { id: 3, q: 3 }, { id: 4, q: 7 }];
    const cols = [{ field: "q", filterType: "number" }];
    const run2 = (f) => ids(runDatatableQuery(rows2, q(f), { columns: cols }));
    expect(run2([{ field: "q", op: "<", value: "5" }])).toEqual([1, 2, 3]); // blanks coerce to 0
    expect(run2([{ field: "q", op: "<", value: "5", negate: true }])).toEqual([1, 2, 4]); // and survive
  });

  it("...but a list that explicitly NAMES blank excludes blanks, as asked", () => {
    const rows2 = [{ id: 1, n: "" }, { id: 2, n: "x" }, { id: 3, n: "y" }];
    const cols = [{ field: "n" }];
    const run2 = (f) => ids(runDatatableQuery(rows2, q(f), { columns: cols }));
    expect(run2([{ field: "n", op: "isAnyOf", value: ["", "x"] }])).toEqual([1, 2]);
    expect(run2([{ field: "n", op: "isAnyOf", value: ["", "x"], negate: true }])).toEqual([3]);
  });

  it("but negating isEmpty/isNotEmpty is a plain NOT — they are ABOUT emptiness", () => {
    const withBlanks = [{ id: 1, name: "alpha" }, { id: 2, name: "" }, { id: 3, name: null }];
    const cols = [{ field: "name" }];
    const neg = (op) => ids(runDatatableQuery(withBlanks, q([{ field: "name", op, value: "", negate: true }]), { columns: cols }));
    expect(neg("isEmpty")).toEqual([1]);
    expect(neg("isNotEmpty")).toEqual([2, 3]);
  });

  it("the client grid and runDatatableQuery agree on a negated group", () => {
    const tree = [typeIs("gold"), { conjunction: "or", children: [nameIs("alpha"), nameIs("bravo")], negate: true, logic: "and" }];
    const { container } = render(<Datatable rows={rows} columns={columns} rowKey={(r) => r.id} initialState={{ filters: tree }} />);
    expect(gridIds(container)).toEqual(["gamma"]);
    expect(run(tree)).toEqual([5]);
  });

  it("`negate` survives a persisted round-trip (the restore rebuilds field by field)", () => {
    const tree = [{ ...nameIs("alpha"), negate: true }];
    let state = null;
    const { container } = render(
      <Datatable rows={rows} columns={columns} rowKey={(r) => r.id} initialState={{ filters: tree }}
        onStateChange={(s) => { state = s; }} />
    );
    expect(gridIds(container)).toEqual(["bravo", "bravo", "gamma"]);
    expect(state.filters[0].negate).toBe(true);
  });
});

// ───────────────────────────── #599 ─────────────────────────────
describe("#599 — the per-row + produces an alternative, not an unsatisfiable AND", () => {
  let orig;
  beforeEach(() => {
    orig = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = () => ({ top: 100, bottom: 120, left: 100, right: 260, width: 160, height: 20, x: 100, y: 100, toJSON() { } });
  });
  afterEach(() => { Element.prototype.getBoundingClientRect = orig; });
  const openFilters = (c) => fireEvent.click(Array.from(c.querySelectorAll(".twc-dt__tbtn")).find((b) => b.textContent.includes("Filters")));

  it("clicking + on an `equals` row no longer empties the grid", () => {
    let state = null;
    const { container } = render(
      <Datatable rows={rows} columns={columns} rowKey={(r) => r.id}
        initialState={{ filters: [{ field: "name", op: "equals", value: "alpha" }] }}
        onStateChange={(s) => { state = s; }} />
    );
    openFilters(container);
    expect(gridIds(container)).toEqual(["alpha", "alpha"]);
    fireEvent.click(container.querySelector('[aria-label^="Add an alternative condition"]'));
    // The pair is bracketed as an OR. The new clause is empty, which narrows nothing, so the rows
    // are unchanged — where the old "and" produced `alpha AND <empty>`, then an unsatisfiable pair
    // the moment the user typed a second value.
    expect(state.filters).toHaveLength(1);
    expect(state.filters[0].conjunction).toBe("or");
    expect(state.filters[0].children).toHaveLength(2);
    expect(gridIds(container)).toEqual(["alpha", "alpha"]);
  });

  it("and the bracket makes a later condition apply to BOTH alternatives — #598's report", () => {
    // `(name alpha or name bravo) and type gold`: built by + then Add filter, this is what the user
    // who filed #598 was trying to write and could not.
    const tree = [
      { conjunction: "or", children: [{ field: "name", op: "equals", value: "alpha" }, { field: "name", op: "equals", value: "bravo" }] },
      { ...typeIs("gold"), logic: "and" },
    ];
    expect(run(tree)).toEqual([1, 2]);
  });

  it("the foot's 'Add filter' is left alone — it seeds a different column, where And is right", () => {
    let state = null;
    const { container } = render(
      <Datatable rows={rows} columns={columns} rowKey={(r) => r.id}
        initialState={{ filters: [{ field: "name", op: "equals", value: "alpha" }] }}
        onStateChange={(s) => { state = s; }} />
    );
    openFilters(container);
    fireEvent.click(Array.from(container.querySelectorAll(".twc-dt__mi")).find((b) => b.textContent.includes("Add filter")));
    expect(state.filters).toHaveLength(2);
    expect(state.filters.some((f) => Array.isArray(f.children))).toBe(false); // appended, not bracketed
    expect(state.filters[1].logic).toBeUndefined();                           // inherits "and"
  });

  it("inside a group that already joins with Or, + just adds a sibling (nothing to bracket)", () => {
    let state = null;
    const { container } = render(
      <Datatable rows={rows} columns={columns} rowKey={(r) => r.id}
        initialState={{ filters: [{ conjunction: "or", children: [nameIs("alpha")] }] }}
        onStateChange={(s) => { state = s; }} />
    );
    openFilters(container);
    fireEvent.click(container.querySelector('[aria-label^="Add an alternative condition"]'));
    expect(state.filters).toHaveLength(1);
    expect(state.filters[0].children).toHaveLength(2);
    expect(state.filters[0].children.some((c) => Array.isArray(c.children))).toBe(false); // no nested bracket
  });
});

// ───────────────────────────── #601 ─────────────────────────────
describe("#601 — reorder and duplicate", () => {
  let orig;
  beforeEach(() => {
    orig = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = () => ({ top: 100, bottom: 120, left: 100, right: 260, width: 160, height: 20, x: 100, y: 100, toJSON() { } });
  });
  afterEach(() => { Element.prototype.getBoundingClientRect = orig; });
  const openFilters = (c) => fireEvent.click(Array.from(c.querySelectorAll(".twc-dt__tbtn")).find((b) => b.textContent.includes("Filters")));
  const seed = [nameIs("alpha"), { ...nameIs("bravo"), logic: "or" }, { ...typeIs("gold"), logic: "and" }];

  const mount = () => {
    let state = null;
    const r = render(
      <Datatable rows={rows} columns={columns} rowKey={(r2) => r2.id}
        initialState={{ filters: seed }} onStateChange={(s) => { state = s; }} />
    );
    openFilters(r.container);
    return { ...r, get state() { return state; } };
  };

  it("connectives are POSITIONAL: moving a row permutes the clauses through a fixed sequence", () => {
    const v = mount();
    const handles = v.container.querySelectorAll(".twc-dt__fdrag");
    expect(handles).toHaveLength(3);
    // Move row 3 (type gold) up one: A | Or (type) | And (bravo).
    fireEvent.keyDown(handles[2], { key: "ArrowUp" });
    const f = v.state.filters;
    expect(f.map((x) => x.field)).toEqual(["name", "type", "name"]);
    expect(f.map((x) => x.logic)).toEqual([undefined, "or", "and"]); // the joins did NOT travel
  });

  it("a move within one AND-run cannot change the result — the case a surprise would be worst", () => {
    // `A and B` -> `B and A`. Both orders give the same rows.
    const before = run([nameIs("alpha"), { ...typeIs("gold"), logic: "and" }]);
    const after = run([typeIs("gold"), { ...nameIs("alpha"), logic: "and" }]);
    expect(after).toEqual(before);
  });

  it("carrying connectives instead would change the condition — asserted so it cannot regress", () => {
    const positional = run([nameIs("alpha"), { ...typeIs("gold"), logic: "or" }, { ...nameIs("bravo"), logic: "and" }]);
    const carried = run([{ ...typeIs("gold"), logic: "and" }, nameIs("alpha"), { ...nameIs("bravo"), logic: "or" }]);
    expect(positional).not.toEqual(carried);
  });

  it("ArrowDown moves the other way, and the edges are no-ops", () => {
    const v = mount();
    const handles = () => v.container.querySelectorAll(".twc-dt__fdrag");
    fireEvent.keyDown(handles()[0], { key: "ArrowUp" });   // already first
    expect(v.state.filters.map((x) => x.field)).toEqual(["name", "name", "type"]);
    fireEvent.keyDown(handles()[0], { key: "ArrowDown" });
    expect(v.state.filters.map((x) => x.value)).toEqual(["bravo", "alpha", "gold"]);
  });

  it("the landing position is announced — a move's consequence is not otherwise perceivable", () => {
    const v = mount();
    fireEvent.keyDown(v.container.querySelectorAll(".twc-dt__fdrag")[2], { key: "ArrowUp" });
    expect(v.container.querySelector(".twc-dt__frows .twc-dt__sr").textContent).toContain("position 2 of 3");
  });

  it("the handle names its position, for a screen reader with no view of the list", () => {
    const v = mount();
    expect(Array.from(v.container.querySelectorAll(".twc-dt__fdrag")).map((h) => h.getAttribute("aria-label")))
      .toEqual(["Move condition 1 of 3", "Move condition 2 of 3", "Move condition 3 of 3"]);
  });

  it("duplicate copies a condition, including a whole group, with fresh keys", () => {
    const v = mount();
    fireEvent.click(v.container.querySelectorAll('[aria-label="Duplicate condition"]')[0]);
    expect(v.state.filters).toHaveLength(4);
    expect(v.state.filters[1]).toMatchObject({ field: "name", value: "alpha" });
    // React keys must differ or the copy and the original collide in the sibling list.
    const keys = v.container.querySelectorAll(".twc-dt__frow");
    expect(keys).toHaveLength(4);
  });

  it("a group can be duplicated whole", () => {
    let state = null;
    const { container } = render(
      <Datatable rows={rows} columns={columns} rowKey={(r2) => r2.id}
        initialState={{ filters: [{ conjunction: "or", children: [nameIs("alpha"), nameIs("bravo")] }] }}
        onStateChange={(s) => { state = s; }} />
    );
    openFilters(container);
    fireEvent.click(container.querySelector('[aria-label="Duplicate group"]'));
    expect(state.filters).toHaveLength(2);
    expect(state.filters[1].children).toHaveLength(2);
  });

  it("reordering inside a group cannot change the result at all (one conjunction, both commute)", () => {
    const g = (kids) => [{ conjunction: "or", children: kids }, { ...typeIs("gold"), logic: "and" }];
    expect(run(g([nameIs("alpha"), nameIs("bravo")]))).toEqual(run(g([nameIs("bravo"), nameIs("alpha")])));
  });
});

// ───────────────────────────── the summary ─────────────────────────────
describe("#598 — the resolved condition is shown", () => {
  let orig;
  beforeEach(() => {
    orig = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = () => ({ top: 100, bottom: 120, left: 100, right: 260, width: 160, height: 20, x: 100, y: 100, toJSON() { } });
  });
  afterEach(() => { Element.prototype.getBoundingClientRect = orig; });
  const openFilters = (c) => fireEvent.click(Array.from(c.querySelectorAll(".twc-dt__tbtn")).find((b) => b.textContent.includes("Filters")));
  const summary = (filters) => {
    const { container } = render(<Datatable rows={rows} columns={columns} rowKey={(r) => r.id} initialState={{ filters }} />);
    openFilters(container);
    return container.querySelector(".twc-dt__fsummary strong").textContent;
  };

  it("spells out the precedence the flat list only implies — the misread that filed #598", () => {
    expect(summary([nameIs("alpha"), { ...nameIs("bravo"), logic: "or" }, { ...typeIs("gold"), logic: "and" }]))
      .toBe('(name contains "alpha") or (name contains "bravo" and type equals "gold")');
  });

  it("shows brackets as brackets", () => {
    expect(summary([{ conjunction: "or", children: [nameIs("alpha"), nameIs("bravo")] }, { ...typeIs("gold"), logic: "and" }]))
      .toBe('(name contains "alpha" or name contains "bravo") and type equals "gold"');
  });

  it("reads a negated node as not(...)", () => {
    expect(summary([typeIs("gold"), { conjunction: "or", children: [nameIs("alpha")], negate: true, logic: "and" }]))
      .toBe('type equals "gold" and not (name contains "alpha")');
  });

  it("omits the value for an operator that takes none", () => {
    expect(summary([{ field: "name", op: "isEmpty", value: "" }])).toBe("name is empty");
  });

  it("the connective's accessible name no longer describes a left-to-right fold", () => {
    const { container } = render(
      <Datatable rows={rows} columns={columns} rowKey={(r) => r.id} initialState={{ filters: [nameIs("a"), nameIs("b")] }} />
    );
    openFilters(container);
    expect(container.querySelector('[aria-label^="Combine condition"]')).toBeNull();
    expect(container.querySelector('[aria-label="How condition 2 joins the previous ones"]')).toBeTruthy();
  });
});

// ───────────────── follow-ups from using it ─────────────────
// Two defects the first real session with the panel exposed. Both are mine, from the #598-#601 work.
describe("the group connective, and a measurer that was never told about it", () => {
  let orig;
  beforeEach(() => {
    orig = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = () => ({ top: 100, bottom: 120, left: 100, right: 260, width: 160, height: 20, x: 100, y: 100, toJSON() { } });
  });
  afterEach(() => { Element.prototype.getBoundingClientRect = orig; });
  const openFilters = (c) => fireEvent.click(Array.from(c.querySelectorAll(".twc-dt__tbtn")).find((b) => b.textContent.includes("Filters")));
  const rowConnective = (c) => c.querySelector('[aria-label="How condition 2 joins the others in this group"]');
  const optionText = () => Array.from(document.querySelectorAll('[role="option"]')).map((o) => o.textContent.trim());
  const pick = (t) => fireEvent.click(Array.from(document.querySelectorAll('[role="option"]')).find((o) => o.textContent.trim() === t));
  const andGroup = [{ conjunction: "and", children: [nameIs("alpha"), nameIs("bravo")] }, { ...typeIs("gold"), logic: "and" }];

  // Inside a group the row connective offered only And/Except: the conjunction was editable solely in
  // the group header, so that a control on row 2 could not change how rows 3+ combine. In use that read
  // as "a bracket can only ever be ANDed" — the user went looking for Or in the row, did not find it,
  // and concluded (A or B) and C was unreachable, which is the exact condition #598 exists to express.
  it("a group's row connective offers Or, not just And and Except", () => {
    const { container } = render(
      <Datatable rows={rows} columns={columns} rowKey={(r) => r.id} initialState={{ filters: andGroup }} />
    );
    openFilters(container);
    fireEvent.click(rowConnective(container));
    expect(optionText()).toEqual(["And", "Or", "Except", "Or not"]);
  });

  it("choosing Or from the row makes the group an Or — (A or B) and C, from where the user looked", () => {
    let state = null;
    const { container } = render(
      <Datatable rows={rows} columns={columns} rowKey={(r) => r.id}
        initialState={{ filters: andGroup }} onStateChange={(s) => { state = s; }} />
    );
    openFilters(container);
    fireEvent.click(rowConnective(container));
    pick("Or");
    expect(state.filters[0].conjunction).toBe("or");
    expect(state.filters[0].children.every((c) => !c.negate)).toBe(true); // Or negates nothing
    expect(gridIds(container)).toEqual(["alpha", "bravo"]);               // (A or B) and gold
  });

  // The group head is a second view of the SAME value, so it has to follow. One conjunction, two
  // controls: if they could disagree the panel would be lying about one of them.
  it("the group header follows the row, because they are one value", () => {
    const { container } = render(
      <Datatable rows={rows} columns={columns} rowKey={(r) => r.id} initialState={{ filters: andGroup }} />
    );
    openFilters(container);
    const head = container.querySelector(".twc-dt__fgroup-match .twc-sel__value");
    expect(head.textContent).toBe("all");
    fireEvent.click(rowConnective(container));
    pick("Or");
    expect(container.querySelector(".twc-dt__fgroup-match .twc-sel__value").textContent).toBe("any");
  });

  it("Except still negates only its own row, and says the group is Anded", () => {
    let state = null;
    const { container } = render(
      <Datatable rows={rows} columns={columns} rowKey={(r) => r.id}
        initialState={{ filters: [{ conjunction: "or", children: [nameIs("alpha"), nameIs("bravo")] }] }}
        onStateChange={(s) => { state = s; }} />
    );
    openFilters(container);
    fireEvent.click(rowConnective(container));
    pick("Except");
    expect(state.filters[0].conjunction).toBe("and");       // "Except" IS "and not"
    expect(state.filters[0].children[1].negate).toBe(true); // ...negating only the row it sits on
    expect(state.filters[0].children[0].negate).toBeUndefined();
  });

  // The f-logic field auto-fits to its widest connective label (#330/#289). That measurer was handed the
  // literal ["And", "Or"] — the whole set when it was written. #600's negation added "Where not",
  // "Except" and "Or not" without telling it, so the field sat at its 84px floor and ellipsised its own
  // trigger: a Select too narrow to spell the option it had selected. jsdom has no canvas text metrics,
  // so this guards the input to the measurement rather than the pixels.
  it("every connective label the panel can render is in the measured set", () => {
    const src = readFileSync(resolve(process.cwd(), "components/data-display/Datatable.jsx"), "utf8");
    const measured = /const ALL_LOGIC_LABELS = \[([^\]]+)\]/.exec(src);
    expect(measured, "ALL_LOGIC_LABELS still exists").toBeTruthy();
    const known = new Set([...measured[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]));
    const body = src.slice(src.indexOf("const fConnective ="), src.indexOf("const fDragHandle ="));
    const rendered = [...body.matchAll(/label: "([^"]+)"/g)].map((m) => m[1]);
    expect(rendered.length).toBeGreaterThan(4);            // the block really was found
    for (const label of rendered) expect(known, `"${label}" is measured`).toContain(label);
  });
});

// One plain filter, nothing touched, and the row's three actions sat on a line of their own. The row
// had quietly grown ~94px that nobody budgeted for: a drag handle (18) and a duplicate action (30 + a
// gap) from #601, and a connective field that auto-fits "Where not" rather than "And" (84 -> 118). The
// panel default was still 620px, tuned for the row as it stood before any of that. Worse, the auto-fit
// budget for the column field was computed against the PANEL's width while the row is 22px narrower,
// and claimed only two actions and five gaps — so col grew into space the row did not have. Because
// .twc-dt__frow is flex-wrap by design (#289's safety net), the overflow never clipped; it just wrapped.
// Measured in a browser: the row needs 664px and the floor row ~674px; wrapping stops at 680px.
// jsdom performs no layout, so this guards the arithmetic that measurement settled.
describe("the filter row fits its own actions at the default panel width", () => {
  const src = () => readFileSync(resolve(process.cwd(), "components/data-display/Datatable.jsx"), "utf8");
  const floorOf = (s, cls) => {
    const m = new RegExp("\\." + cls + " \\{[^}]*?min-width: (\\d+)px").exec(s);
    expect(m, cls + " still declares a floor").toBeTruthy();
    return Number(m[1]);
  };
  const rowChrome = (s) => {
    const m = /const ROW_CHROME = ([^;]+);/.exec(s);
    expect(m, "ROW_CHROME still exists").toBeTruthy();
    return m[1].replace(/\/\*[\s\S]*?\*\//g, "").split("+")
      .reduce((sum, term) => sum + term.split("*").reduce((a, t) => a * Number(/(\d+)/.exec(t)[1]), 1), 0);
  };

  it("the default panel width covers every floor in the row plus its chrome", () => {
    const s = src();
    const m = /width: var\(--twc-dt-panel-w, (\d+)px\); max-width: calc\(100vw - 32px\);/.exec(s);
    expect(m, "the panel still has a default width").toBeTruthy();
    const needed = ["twc-dt__f-logic", "twc-dt__f-col", "twc-dt__f-op", "twc-dt__f-val"]
      .reduce((t, c) => t + floorOf(s, c), 0) + rowChrome(s) + 22 /*panel + row padding*/;
    expect(Number(m[1]), `default panel width must hold ${needed}px of floors + chrome`).toBeGreaterThanOrEqual(needed);
  });

  // A tripwire, deliberately: the default above was settled by measuring a real browser, which jsdom
  // cannot do. If the row gains or loses chrome, this fails and the default has to be re-measured
  // rather than guessed at.
  it("row chrome is what the measured default was chosen against", () => {
    expect(rowChrome(src()),
      "row chrome changed — re-measure the panel default in a browser before updating this").toBe(152);
  });

  // DT_FILTER_PANEL_W feeds the resize grip's aria-valuetext and the open-position clamp, and its
  // comment has always said it must equal the CSS literal. Nothing checked, and raising only the CSS
  // left the two disagreeing by 80px — the panel one width, everything reasoning about it another.
  it("the JS panel-width constant matches the CSS literal", () => {
    const s = src();
    const css = /width: var\(--twc-dt-panel-w, (\d+)px\); max-width: calc\(100vw - 32px\);/.exec(s);
    const js = /const DT_FILTER_PANEL_W = (\d+);/.exec(s);
    // the header comment quotes the rule too, and "Edit together" has to mean all three
    const doc = /`\.twc-dt__filters \{ width: var\(--twc-dt-panel-w, (\d+)px\) \}`/.exec(s);
    expect(css && js && doc, "the CSS default, the JS constant and the quoted comment all still exist").toBeTruthy();
    expect(Number(js[1]), "DT_FILTER_PANEL_W must equal the CSS default").toBe(Number(css[1]));
    expect(Number(doc[1]), "the comment quoting the rule must equal it too").toBe(Number(css[1]));
  });

  it("the column auto-fit budgets against the row, not the panel", () => {
    const s = src();
    const body = s.slice(s.indexOf("const ROW_CHROME ="), s.indexOf("const colW ="));
    expect(body, "takes the narrowest row's content box").toContain('querySelectorAll(".twc-dt__frow")');
    expect(body, "and spends the operator's measured width, not a flat 118").toContain("- opW");
  });
});
