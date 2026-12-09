import React from "react";
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, cleanup, fireEvent, act } from "@testing-library/react";
import { Datatable, CardGrid, Badge, Tag } from "../src/index.ts";

afterEach(cleanup);

const COLS = [{ field: "name", headerName: "Name" }, { field: "state", headerName: "State" }];
const ROWS = [
  { id: "a", name: "Alpha", state: "live" },
  { id: "b", name: "Bravo", state: "removed" },
  { id: "c", name: "Charlie", state: "live" },
];
const key = (r) => r.id;

const grip = (c) => c.querySelector(".twc-dt__hgrip");
const strips = (c) => [...c.querySelectorAll(".twc-dt__row-resizer")];
const colRz = (c) => [...c.querySelectorAll(".twc-dt__resizer")];
const scrollH = (c) => c.querySelector(".twc-dt__scroll").style.maxHeight;
const px = (c) => parseInt(scrollH(c), 10);
const cssText = () => [...document.querySelectorAll("style")].map((s) => s.textContent || "").join("");

const KB_IDLE = 180;
const frame = () => act(() => new Promise((r) => requestAnimationFrame(() => r())));
const kbIdle = () => act(() => new Promise((r) => setTimeout(r, KB_IDLE + 60)));

// jsdom gives every element an all-zero rect, so a drop zone computed from clientY always lands in
// the first band. Stub a real box when the ZONE is what is under test.
const boxed = (el, top, height) => {
  el.getBoundingClientRect = () => ({
    top, height, bottom: top + height, left: 0, right: 100, width: 100, x: 0, y: top, toJSON() {},
  });
  return el;
};
const makeDT = () => ({ effectAllowed: "", setData() {}, getData: () => "", dropEffect: "" });
// jsdom implements no DragEvent, so fireEvent.dragOver silently drops clientX/clientY and every drop
// lands in the first band. A MouseEvent typed "dragover" does reach React with its coordinates - which
// is the only way to exercise a zone computed from the pointer position.
const dragOverY = (el, clientY) =>
  fireEvent(el, new MouseEvent("dragover", { clientY, bubbles: true, cancelable: true }));
const rowFor = (c, name) => [...c.querySelectorAll(".twc-dt__row")]
  .find((tr) => (tr.textContent || "").includes(name));
// The rendered order, by the one cell whose text is unique per row.
const rowOrderOf = (c) => [...c.querySelectorAll(".twc-dt__row")]
  .map((tr) => ["Alpha", "Bravo", "Charlie"].find((n) => (tr.textContent || "").includes(n)))
  .filter(Boolean);

// =================================================================================================
// #570 — the persist gate covered the row height, the grid height and the keyboard paths, but NOT a
// column DRAG, while the d.ts told hosts it did. That is the commonest of the three gestures: every
// grid with resizable columns has it, where the row and height grips are opt-in.
// =================================================================================================
describe("Datatable — a column drag writes once per gesture (#570)", () => {
  it("THE fix: a column drag is silent until pointerup, then writes once", async () => {
    const onState = vi.fn();
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} onStateChange={onState} />);
    await kbIdle();
    onState.mockClear();

    fireEvent.pointerDown(colRz(container)[0], { clientX: 100 });
    for (let i = 1; i <= 8; i++) { fireEvent.pointerMove(window, { clientX: 100 + i * 12 }); await frame(); }
    const during = onState.mock.calls.length;
    fireEvent.pointerUp(window, { clientX: 196 });
    await frame();

    expect(during, "1.55.0 wrote a full serializeState per pointermove here").toBe(0);
    expect(onState.mock.calls.length, "and the settled width lands once").toBeGreaterThan(0);
    expect(onState.mock.calls.at(-1)[0].columnWidths.name).toBeGreaterThan(0);
  });

  it("the width still tracks the pointer live while the store stays quiet", async () => {
    const { container } = render(<Datatable columns={COLS} rows={ROWS} rowKey={key} />);
    const th = container.querySelector(".twc-dt__th");
    const before = th.style.width;
    fireEvent.pointerDown(colRz(container)[0], { clientX: 100 });
    fireEvent.pointerMove(window, { clientX: 220 });
    await frame();
    expect(th.style.width, "gating persistence must not freeze the render").not.toBe(before);
    fireEvent.pointerUp(window, { clientX: 220 });
  });

  it("the flag cannot stick: a cancelled column drag still leaves the grid persisting", async () => {
    const onState = vi.fn();
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} heightResize height={300} onStateChange={onState} />);
    fireEvent.pointerDown(colRz(container)[0], { clientX: 100 });
    fireEvent.pointerMove(window, { clientX: 160 });
    await frame();
    fireEvent.pointerCancel(window, { clientX: 160 });
    await frame();

    onState.mockClear();
    fireEvent.keyDown(grip(container), { key: "ArrowDown" });
    await kbIdle();
    expect(onState.mock.calls.length, "#562's lesson, one axis over").toBeGreaterThan(0);
  });
});

// =================================================================================================
// #571 — the keyboard commit is debounced (#566) and the cleanup CANCELLED it, so the path that
// exists for users who cannot drag was the one that silently discarded its last gesture.
// =================================================================================================
describe("Datatable — a pending keyboard commit is flushed, not dropped (#571)", () => {
  it("THE fix: a height set by the keyboard survives an unmount inside the debounce window", async () => {
    const onState = vi.fn();
    const { container, unmount } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} heightResize height={300} onStateChange={onState} />);
    await kbIdle();
    onState.mockClear();

    fireEvent.keyDown(grip(container), { key: "ArrowDown" });
    expect(onState, "still inside the window - nothing written yet, by design").not.toHaveBeenCalled();

    unmount();

    expect(onState, "the gesture must not die with the component").toHaveBeenCalled();
    expect(onState.mock.calls.at(-1)[0].height, "and it is the NEW height, not mount's")
      .toBeGreaterThan(300);
  });

  it("flushes a pending COLUMN width too - one timer, one flush", async () => {
    const onState = vi.fn();
    const { container, unmount } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} onStateChange={onState} />);
    await kbIdle();
    onState.mockClear();
    fireEvent.keyDown(colRz(container)[0], { key: "ArrowRight" });
    expect(onState).not.toHaveBeenCalled();
    unmount();
    expect(onState.mock.calls.at(-1)[0].columnWidths.name).toBeGreaterThan(0);
  });

  it("does NOT write on an unmount with no gesture pending", async () => {
    const onState = vi.fn();
    const { unmount } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} heightResize height={300} onStateChange={onState} />);
    await kbIdle();
    onState.mockClear();
    unmount();
    expect(onState, "a flush that fires unconditionally is a different bug").not.toHaveBeenCalled();
  });

  it("a settled keyboard run is not written twice", async () => {
    const onState = vi.fn();
    const { container, unmount } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} heightResize height={300} onStateChange={onState} />);
    fireEvent.keyDown(grip(container), { key: "ArrowDown" });
    await kbIdle();
    const settled = onState.mock.calls.length;
    unmount();
    expect(onState.mock.calls.length, "the timer already fired; nothing is pending").toBe(settled);
  });
});

// =================================================================================================
// #572 — both grips advertised "(double-click to reset)" in their aria-label and no key implemented
// one, on the two controls whose whole purpose is that the pointer gesture is not universal.
// =================================================================================================
describe("Datatable — the grips implement the reset they advertise (#572)", () => {
  it("Enter resets a dragged row height", async () => {
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} rowResize height={300} />);
    fireEvent.keyDown(strips(container)[0], { key: "ArrowDown" });
    await kbIdle();
    const grown = container.querySelector(".twc-dt__row").style.height;
    expect(grown, "sanity: the arrow key did something to reset").toBeTruthy();

    fireEvent.keyDown(strips(container)[0], { key: "Enter" });
    await kbIdle();
    expect(container.querySelector(".twc-dt__row").style.height || "").not.toBe(grown);
  });

  it("Space and Backspace do it too, matching the two older resizers exactly", async () => {
    for (const k of [" ", "Backspace"]) {
      const { container, unmount } = render(
        <Datatable columns={COLS} rows={ROWS} rowKey={key} rowResize height={300} />);
      fireEvent.keyDown(strips(container)[0], { key: "ArrowDown" });
      await kbIdle();
      const grown = container.querySelector(".twc-dt__row").style.height;
      fireEvent.keyDown(strips(container)[0], { key: k });
      await kbIdle();
      expect(container.querySelector(".twc-dt__row").style.height || "", `${k} resets`).not.toBe(grown);
      unmount();
    }
  });

  it("Enter resets the GRID height and reports null, exactly as the double-click does", async () => {
    const onH = vi.fn();
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} heightResize height={300} onHeightResize={onH} />);
    fireEvent.keyDown(grip(container), { key: "ArrowDown" });
    await kbIdle();
    expect(px(container)).toBeGreaterThan(300);

    onH.mockClear();
    fireEvent.keyDown(grip(container), { key: "Enter" });
    await kbIdle();
    expect(px(container), "back to the height prop").toBe(300);
    expect(onH).toHaveBeenCalledWith(null);
  });

  it("both labels now name the key, not only the gesture no keyboard user has", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} rowResize heightResize height={300} />);
    expect(strips(container)[0].getAttribute("aria-label")).toContain("Enter or double-click to reset");
    expect(grip(container).getAttribute("aria-label")).toContain("Enter or double-click to reset");
  });

  it("the reset keys do not leak out to the grid's own keyboard handling", async () => {
    const onKey = vi.fn();
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} rowResize height={300} onKeyDown={onKey} />);
    fireEvent.keyDown(strips(container)[0], { key: "Enter", bubbles: true });
    await kbIdle();
    expect(onKey, "stopPropagation, as every other resizer key does").not.toHaveBeenCalled();
  });
});

// =================================================================================================
// #573 — with heightMax={false} the ceiling is the 10000px sanity bound, so one End keystroke made
// the grid nine screens tall. End should be a DESTINATION, and the window is the obvious one.
// =================================================================================================
describe("Datatable — End resolves to the viewport, not the sanity bound (#573)", () => {
  const vhCap = () => Math.max(240, Math.round(window.innerHeight * 0.95));

  it("THE fix: End with heightMax={false} fills the window", async () => {
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} heightResize heightMax={false} height={300} />);
    fireEvent.keyDown(grip(container), { key: "End" });
    await kbIdle();
    expect(px(container), "1.55.0 landed on 10000 here").toBe(vhCap());
  });

  it("unchanged under the default ceiling, where the two are the same number", async () => {
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} heightResize height={300} />);
    fireEvent.keyDown(grip(container), { key: "End" });
    await kbIdle();
    expect(px(container)).toBe(vhCap());
  });

  it("unchanged for a numeric heightMax below the window", async () => {
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} heightResize heightMax={420} height={300} />);
    fireEvent.keyDown(grip(container), { key: "End" });
    await kbIdle();
    expect(px(container)).toBe(420);
  });

  it("the DRAG is still free to go past the window - End is a destination, not a new cap", async () => {
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} heightResize heightMax={false} height={300} />);
    fireEvent.pointerDown(grip(container), { clientY: 0 });
    fireEvent.pointerMove(window, { clientY: 4000 });
    await frame();
    fireEvent.pointerUp(window, { clientY: 4000 });
    await frame();
    expect(px(container), "the opt-out still opts out").toBeGreaterThan(vhCap());
  });

  it("aria-valuemax still reports the real range, which End is simply not bound to", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} heightResize heightMax={false} height={300} />);
    expect(grip(container).getAttribute("aria-valuemax")).toBe("10000");
  });

  it("the viewport measurement stays wired when heightMax is set - End now depends on it", async () => {
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} heightResize heightMax={false} height={300} />);
    window.innerHeight = 1000;
    await act(async () => { window.dispatchEvent(new Event("resize")); });
    fireEvent.keyDown(grip(container), { key: "End" });
    await kbIdle();
    expect(px(container), "gating the measure effect on heightMax would break exactly this").toBe(950);
    window.innerHeight = 768;
  });
});

// =================================================================================================
// #583 — onRowOrderChange received only the resulting key array. For nested data that is lossy:
// dropping ONTO a leaf and dropping just below it produce byte-identical arrays.
// =================================================================================================
describe("Datatable — a reorder reports what it actually was (#583a)", () => {
  it("THE fix: the keyboard path forwards moved / over / after / position", () => {
    const onOrder = vi.fn();
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} rowReorder onRowOrderChange={onOrder} />);
    const handle = container.querySelector(".twc-dt__row-handle");
    fireEvent.keyDown(handle, { key: "Enter" });
    fireEvent.keyDown(handle, { key: "ArrowDown" });
    fireEvent.keyDown(handle, { key: "Enter" });

    expect(onOrder).toHaveBeenCalled();
    const [keys, ctx] = onOrder.mock.calls.at(-1);
    expect(keys).toEqual(["b", "a", "c"]);
    expect(ctx.moved, "the row the user grabbed - the DOM reach-around this replaces").toBe("a");
    expect(ctx.over).toBe("b");
    expect(ctx.after).toBe(true);
    expect(ctx.position).toBe("after");
  });

  it("resolves the adjacent-swap ambiguity: the same array, two different gestures", () => {
    const onOrder = vi.fn();
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} rowReorder onRowOrderChange={onOrder} />);
    // Drag Bravo above Alpha. The resulting array is the same one "Alpha moved down" produces.
    const src = rowFor(container, "Bravo"), tgt = boxed(rowFor(container, "Alpha"), 0, 40);
    fireEvent.dragStart(src, { dataTransfer: makeDT() });
    dragOverY(tgt, 2);
    fireEvent.drop(tgt, { dataTransfer: makeDT() });

    const [keys, ctx] = onOrder.mock.calls.at(-1);
    expect(keys).toEqual(["b", "a", "c"]);
    expect(ctx.moved, "which is the only thing telling the two apart").toBe("b");
    expect(ctx.position).toBe("before");
  });

  it("stays additive - a one-argument handler is unaffected", () => {
    const onOrder = vi.fn((keys) => keys.join(","));
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} rowReorder onRowOrderChange={onOrder} />);
    const src = rowFor(container, "Alpha"), tgt = boxed(rowFor(container, "Cara") || rowFor(container, "Charlie"), 0, 40);
    fireEvent.dragStart(src, { dataTransfer: makeDT() });
    dragOverY(tgt, 2);
    fireEvent.drop(tgt, { dataTransfer: makeDT() });
    expect(onOrder.mock.results.at(-1).value).toBe("b,a,c");
  });
});

describe("Datatable — rowDropInto adds the third zone (#583b)", () => {
  const dragOverAt = (container, name, clientY) => {
    const tgt = boxed(rowFor(container, name), 0, 40);
    dragOverY(tgt, clientY);
    return tgt;
  };

  it("splits the row 25 / 50 / 25 into before / into / after", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} rowReorder rowDropInto onRowOrderChange={() => {}} />);
    fireEvent.dragStart(rowFor(container, "Alpha"), { dataTransfer: makeDT() });

    expect(dragOverAt(container, "Charlie", 4).getAttribute("data-row-dropbefore")).toBe("true");
    expect(dragOverAt(container, "Charlie", 20).getAttribute("data-row-dropinto")).toBe("true");
    expect(dragOverAt(container, "Charlie", 36).getAttribute("data-row-dropafter")).toBe("true");
  });

  it("the into band excludes the edge indicators - one zone at a time", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} rowReorder rowDropInto onRowOrderChange={() => {}} />);
    fireEvent.dragStart(rowFor(container, "Alpha"), { dataTransfer: makeDT() });
    const tgt = dragOverAt(container, "Charlie", 20);
    expect(tgt.getAttribute("data-row-dropbefore")).toBeNull();
    expect(tgt.getAttribute("data-row-dropafter")).toBeNull();
  });

  it("reports position:\"into\" and lands the row in the first-child slot", () => {
    const onOrder = vi.fn();
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} rowReorder rowDropInto onRowOrderChange={onOrder} />);
    fireEvent.dragStart(rowFor(container, "Charlie"), { dataTransfer: makeDT() });
    const tgt = dragOverAt(container, "Alpha", 20);
    fireEvent.drop(tgt, { dataTransfer: makeDT() });

    const [keys, ctx] = onOrder.mock.calls.at(-1);
    expect(ctx.position).toBe("into");
    expect(ctx.moved).toBe("c");
    expect(ctx.over).toBe("a");
    expect(keys, "immediately after its new parent").toEqual(["a", "c", "b"]);
  });

  it("without the prop the zone is the original midpoint test, unchanged", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} rowReorder onRowOrderChange={() => {}} />);
    fireEvent.dragStart(rowFor(container, "Alpha"), { dataTransfer: makeDT() });
    const tgt = dragOverAt(container, "Charlie", 20);
    expect(tgt.getAttribute("data-row-dropinto"), "opt-in means opt-in").toBeNull();
    expect(tgt.getAttribute("data-row-dropafter")).toBe("true");
  });

  it("the KEYBOARD can nest too - a mouse-only gesture is the #572 fault again", () => {
    const onOrder = vi.fn();
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} rowReorder rowDropInto onRowOrderChange={onOrder} />);
    const handle = container.querySelector(".twc-dt__row-handle");
    fireEvent.keyDown(handle, { key: "Enter" });        // grab Alpha
    fireEvent.keyDown(handle, { key: "ArrowDown" });    // target slot 1 (Bravo)
    fireEvent.keyDown(handle, { key: "ArrowRight" });   // nest into it
    fireEvent.keyDown(handle, { key: "Enter" });        // drop

    const [, ctx] = onOrder.mock.calls.at(-1);
    expect(ctx.position).toBe("into");
    expect(ctx.over).toBe("b");
  });

  it("ArrowLeft comes back out of the nest", () => {
    const onOrder = vi.fn();
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} rowReorder rowDropInto onRowOrderChange={onOrder} />);
    const handle = container.querySelector(".twc-dt__row-handle");
    fireEvent.keyDown(handle, { key: "Enter" });
    fireEvent.keyDown(handle, { key: "ArrowDown" });
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    fireEvent.keyDown(handle, { key: "ArrowLeft" });
    fireEvent.keyDown(handle, { key: "Enter" });
    expect(onOrder.mock.calls.at(-1)[1].position).toBe("after");
  });

  it("announces the nest through the same live region as the moves", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} rowReorder rowDropInto onRowOrderChange={() => {}} />);
    const handle = container.querySelector(".twc-dt__row-handle");
    fireEvent.keyDown(handle, { key: "Enter" });
    fireEvent.keyDown(handle, { key: "ArrowDown" }); // off its own slot first - see the self-nest guard
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    expect(container.textContent).toMatch(/drop inside row/i);
  });

  it("the grab announcement mentions the nest key only when the prop is on", () => {
    const plain = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} rowReorder onRowOrderChange={() => {}} />);
    fireEvent.keyDown(plain.container.querySelector(".twc-dt__row-handle"), { key: "Enter" });
    expect(plain.container.textContent).not.toMatch(/right arrow/i);
    plain.unmount();

    const nested = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} rowReorder rowDropInto onRowOrderChange={() => {}} />);
    fireEvent.keyDown(nested.container.querySelector(".twc-dt__row-handle"), { key: "Enter" });
    expect(nested.container.textContent).toMatch(/right arrow/i);
  });

  it("the into band paints a fill, not an edge line - it means inside, not between", () => {
    render(<Datatable columns={COLS} rows={ROWS} rowKey={key} rowReorder rowDropInto onRowOrderChange={() => {}} />);
    const css = cssText();
    expect(css).toMatch(/\[data-row-dropinto\][^}]*background/);
  });
});

// =================================================================================================
// #574 — Badge and Tag were the two status primitives left out of `as`. A badge is very often the
// clickable thing in a cell, and a wrapper could not give it a focus ring of its own.
// =================================================================================================
describe("Badge and Tag are polymorphic (#574)", () => {
  it("THE fix: Badge renders the element asked for, keeping its own styling hooks", () => {
    const { container } = render(<Badge as="a" href="/record/3" tone="success" size="sm">v3</Badge>);
    const a = container.querySelector("a.twc-badge");
    expect(a, "no wrapper needed").toBeTruthy();
    expect(a.getAttribute("href")).toBe("/record/3");
    expect(a.getAttribute("data-tone")).toBe("success");
    expect(a.getAttribute("data-size")).toBe("sm");
  });

  it("Badge owns its own focus ring, which a wrapper could never give it", () => {
    render(<Badge as="a" href="/x">v3</Badge>);
    const css = cssText();
    expect(css).toMatch(/\.twc-badge:focus-visible/);
    expect(css, "and the anchor resets it used to need by hand").toMatch(/text-decoration:\s*none/);
  });

  it("Badge forwards a ref to the rendered element", () => {
    const ref = React.createRef();
    render(<Badge as="a" href="/x" ref={ref}>v3</Badge>);
    expect(ref.current).toBeInstanceOf(HTMLAnchorElement);
  });

  it("Badge still defaults to a span, so every existing call site is untouched", () => {
    const { container } = render(<Badge>live</Badge>);
    expect(container.querySelector("span.twc-badge")).toBeTruthy();
    expect(container.querySelector("span.twc-badge").getAttribute("data-variant")).toBe("soft");
  });

  it("Badge as=\"button\" is a real button, dot and children intact", () => {
    const onClick = vi.fn();
    const { container } = render(<Badge as="button" dot onClick={onClick}>filter</Badge>);
    const b = container.querySelector("button.twc-badge");
    fireEvent.click(b);
    expect(onClick).toHaveBeenCalled();
    expect(b.querySelector(".twc-badge__dot")).toBeTruthy();
  });

  it("Tag takes `as` as well, and keeps the remove button working", () => {
    const onRemove = vi.fn();
    const { container } = render(<Tag as="a" href="/t" onRemove={onRemove}>cotton</Tag>);
    const a = container.querySelector("a.twc-tag");
    expect(a).toBeTruthy();
    fireEvent.click(a.querySelector(".twc-tag__remove"));
    expect(onRemove).toHaveBeenCalled();
  });

  it("Tag warns about the one pairing that nests interactive content", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<Tag as="button" onRemove={() => {}}>cotton</Tag>);
    expect(warn).toHaveBeenCalled();
    expect(String(warn.mock.calls[0][0])).toMatch(/nests a <button>/);
    warn.mockRestore();
  });

  it("...and says nothing for the common linked case without onRemove", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<Tag as="summary">cotton</Tag>);
    expect(warn, "no onRemove, no nesting, no warning").not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it("Tag still defaults to a span", () => {
    const { container } = render(<Tag>cotton</Tag>);
    expect(container.querySelector("span.twc-tag")).toBeTruthy();
  });
});

// =================================================================================================
// #582 — CardGrid had checkboxSelection, batchActions and showSelectAll but neither of the two props
// #540 added to Datatable for exactly the situation those three create together.
// =================================================================================================
describe("CardGrid — per-row selection refusal (#582)", () => {
  const CARDS = [
    { id: "a", name: "Alpha", scope: "ok" },
    { id: "b", name: "Bravo", scope: "denied" },
    { id: "c", name: "Charlie", scope: "ok" },
  ];
  const allowed = (r) => r.scope === "ok";
  const card = (row) => <div>{row.name}</div>;
  const picks = (c) => [...c.querySelectorAll(".twc-cardgrid__pick")];
  const inputs = (c) => [...c.querySelectorAll('.twc-cardgrid__pick input[type="checkbox"]')];

  it("THE fix: a refused card's checkbox cannot be ticked", () => {
    const onSel = vi.fn();
    const { container } = render(
      <CardGrid rows={CARDS} rowKey="id" renderCard={card} checkboxSelection
        isRowSelectable={allowed} onSelectionChange={onSel} />);
    fireEvent.click(inputs(container)[1]);
    expect(onSel, "the card invited a selection that could do nothing").not.toHaveBeenCalled();
    expect(inputs(container)[1].getAttribute("aria-disabled")).toBe("true");
    expect(picks(container)[1].getAttribute("data-disabled"), "and it looks refused").toBe("");
  });

  it("a selectable card still toggles normally", () => {
    const onSel = vi.fn();
    const { container } = render(
      <CardGrid rows={CARDS} rowKey="id" renderCard={card} checkboxSelection
        isRowSelectable={allowed} onSelectionChange={onSel} />);
    fireEvent.click(inputs(container)[0]);
    expect(onSel).toHaveBeenCalledWith(["a"]);
  });

  it("select-all takes only what it can, so the count is already true", () => {
    const onSel = vi.fn();
    const { container } = render(
      <CardGrid rows={CARDS} rowKey="id" renderCard={card} checkboxSelection
        isRowSelectable={allowed} onSelectionChange={onSel} />);
    const all = container.querySelector('.twc-cardgrid__toolbar input[type="checkbox"]')
      || container.querySelector('input[type="checkbox"]');
    fireEvent.click(all);
    expect(onSel).toHaveBeenCalledWith(["a", "c"]);
  });

  it("select-all then reads as fully checked, not permanently indeterminate", () => {
    const { container } = render(
      <CardGrid rows={CARDS} rowKey="id" renderCard={card} checkboxSelection isRowSelectable={allowed} />);
    const all = container.querySelector('input[type="checkbox"]');
    fireEvent.click(all);
    const again = container.querySelector('input[type="checkbox"]');
    expect(again.checked, "measuring against every key could never reach 'all'").toBe(true);
  });

  it("rowSelectionDisabledReason tooltips the refused box, and only that one", () => {
    const { container } = render(
      <CardGrid rows={CARDS} rowKey="id" renderCard={card} checkboxSelection isRowSelectable={allowed}
        rowSelectionDisabledReason={(r) => `${r.name}'s scope does not grant this.`} />);
    expect(picks(container)[1].querySelector(".twc-tooltip-wrap"),
      "inside the pick, wrapping the focusable control").toBeTruthy();
    expect(picks(container)[0].querySelector(".twc-tooltip-wrap"),
      "a selectable row gets no tooltip").toBeNull();
  });

  it("the refused box stays focusable, so the reason is keyboard-reachable", () => {
    const { container } = render(
      <CardGrid rows={CARDS} rowKey="id" renderCard={card} checkboxSelection isRowSelectable={allowed}
        rowSelectionDisabledReason={() => "denied"} />);
    const box = inputs(container)[1];
    expect(box.hasAttribute("disabled"), "a disabled input is not focusable - the reason would be mouse-only")
      .toBe(false);
    expect(box.getAttribute("aria-disabled")).toBe("true");
  });

  it("a card that becomes unselectable WHILE ticked drops out of the reported selection", () => {
    const onRowSel = vi.fn();
    const { rerender } = render(
      <CardGrid rows={CARDS} rowKey="id" renderCard={card} checkboxSelection
        selectedKeys={["a", "b"]} onRowSelectionChange={onRowSel} />);
    onRowSel.mockClear();
    rerender(
      <CardGrid rows={CARDS} rowKey="id" renderCard={card} checkboxSelection
        selectedKeys={["a", "b"]} isRowSelectable={allowed} onRowSelectionChange={onRowSel} />);
    expect(onRowSel).toHaveBeenCalled();
    const [keys, rowsOut] = onRowSel.mock.calls.at(-1); // (keys, rows)
    expect(keys, "the withdrawn key is gone from the report").toEqual(["a"]);
    expect(rowsOut.map((r) => r.id)).toEqual(["a"]);
  });

  it("renderCard's third argument carries the verdict, not just the state", () => {
    const seen = [];
    render(
      <CardGrid rows={CARDS} rowKey="id" checkboxSelection selectionPlacement="none"
        isRowSelectable={allowed} rowSelectionDisabledReason={() => "scope"}
        renderCard={(row, i, sel) => { seen.push([row.id, sel]); return <div>{row.name}</div>; }} />);
    expect(seen.find(([id]) => id === "a")[1].selectable).toBe(true);
    expect(seen.find(([id]) => id === "b")[1].selectable).toBe(false);
    expect(seen.find(([id]) => id === "b")[1].disabledReason).toBe("scope");
    expect(seen.find(([id]) => id === "a")[1].disabledReason).toBeUndefined();
  });

  it("the WRITE is guarded too, not just the control - a host's own toggle is refused", () => {
    // The rendered checkbox blocks its own click, so clicking it cannot reach the write path and
    // cannot prove the write is guarded. A host drawing its own control with selectionPlacement="none"
    // calls `toggle` directly, which is exactly the third route #582 asks to be closed - and it is
    // reachable, so unlike Datatable's equivalent guard this one can be isolated.
    const onSel = vi.fn();
    const toggles = new Map();
    render(
      <CardGrid rows={CARDS} rowKey="id" checkboxSelection selectionPlacement="none"
        isRowSelectable={allowed} onSelectionChange={onSel}
        renderCard={(row, i, sel) => { toggles.set(row.id, sel.toggle); return <div>{row.name}</div>; }} />);

    toggles.get("b")();
    expect(onSel, "the refused row must not get in through the host's own control").not.toHaveBeenCalled();
    toggles.get("a")();
    expect(onSel, "and a permitted row still goes through").toHaveBeenCalledWith(["a"]);
  });

  it("without the prop nothing changes - every card is selectable", () => {
    const onSel = vi.fn();
    const { container } = render(
      <CardGrid rows={CARDS} rowKey="id" renderCard={card} checkboxSelection onSelectionChange={onSel} />);
    fireEvent.click(inputs(container)[1]);
    expect(onSel).toHaveBeenCalledWith(["b"]);
    expect(picks(container)[1].getAttribute("data-disabled")).toBeNull();
  });
});

// =================================================================================================
// Follow-ups found by adversarially reviewing the first pass at these seven issues. Each of these is
// a defect the first implementation shipped, not a hypothetical.
// =================================================================================================
describe("review follow-ups to the #570-#583 work", () => {
  it("#574 SECURITY: a consumer href is sanitized, as on every other polymorphic primitive", () => {
    // React blocks javascript: itself; data: and vbscript: it passes straight through, and those are
    // exactly the schemes CLAUDE.md 4.5 names. Making these components able to BE an anchor without
    // the sanitizer every sibling carries was the regression.
    for (const [Comp, cls] of [[Badge, "twc-badge"], [Tag, "twc-tag"]]) {
      for (const bad of ["data:text/html,<script>alert(1)</script>", "vbscript:msgbox(1)", "  JaVaScript:alert(1)"]) {
        const { container, unmount } = render(<Comp as="a" href={bad}>x</Comp>);
        const a = container.querySelector("a." + cls);
        expect(a.getAttribute("href"), `${cls} must not emit ${bad.slice(0, 22)}`).toBeNull();
        unmount();
      }
      const { container, unmount } = render(<Comp as="a" href="/records/3?q=1#top">x</Comp>);
      expect(container.querySelector("a." + cls).getAttribute("href"),
        "a legitimate href is untouched").toBe("/records/3?q=1#top");
      unmount();
    }
  });

  it("#574 a badge-as-button does not submit the form it sits in", () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    const { container } = render(
      <form onSubmit={onSubmit}><Badge as="button" onClick={() => {}}>unpaid</Badge></form>);
    const b = container.querySelector("button.twc-badge");
    expect(b.getAttribute("type"), "a bare <button> defaults to submit").toBe("button");
    fireEvent.click(b);
    expect(onSubmit, "clicking a filter chip must not submit").not.toHaveBeenCalled();
  });

  it("#574 ...but a consumer who really wants a submit chip can still say so", () => {
    const { container } = render(<Badge as="button" type="submit">go</Badge>);
    expect(container.querySelector("button.twc-badge").getAttribute("type")).toBe("submit");
  });

  it("#574 the button reset inherits only the FAMILY, not the whole font", () => {
    render(<Badge as="button">x</Badge>);
    const css = cssText();
    expect(css, "`font: inherit` outranks .twc-badge and wiped its size/weight/line-height")
      .not.toMatch(/button\.twc-badge\s*\{[^}]*font:\s*inherit/);
    expect(css).toMatch(/button\.twc-badge\s*\{[^}]*font-family:\s*inherit/);
  });

  it("#574 Tag's button reset inherits line-height too, so `as` changes no box", () => {
    render(<Tag as="button">x</Tag>);
    // .twc-tag sets no line-height (unlike .twc-badge), so the default span inherits the page's
    // while a bare <button> would take the UA `normal`. Measured in Chromium: 19.2px vs normal.
    expect(cssText()).toMatch(/button\.twc-tag\s*\{[^}]*line-height:\s*inherit/);
  });

  it("#583 BLOCKER: a keyboard grab cannot drop a row inside ITSELF", () => {
    const onOrder = vi.fn();
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} rowReorder rowDropInto onRowOrderChange={onOrder} />);
    const h = [...container.querySelectorAll(".twc-dt__row-handle")][1]; // Bravo
    fireEvent.keyDown(h, { key: "Enter" });        // grab; the target slot is its own
    fireEvent.keyDown(h, { key: "ArrowRight" });   // ask to nest with no move
    expect(container.textContent, "and it says why").toMatch(/cannot drop inside itself/i);
    fireEvent.keyDown(h, { key: "Enter" });        // drop
    const ctx = onOrder.mock.calls.length ? onOrder.mock.calls.at(-1)[1] : null;
    expect(ctx && ctx.over === ctx.moved,
      "ctx.over === ctx.moved would make a host reparent a row onto itself - a cycle").toBeFalsy();
    expect(rowOrderOf(container), "and the row must not teleport to the end").toEqual(["Alpha", "Bravo", "Charlie"]);
  });

  it("#583 a keyboard grab dropped straight back is a no-op, not a move to the end", () => {
    const onOrder = vi.fn();
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} rowReorder onRowOrderChange={onOrder} />);
    const h = [...container.querySelectorAll(".twc-dt__row-handle")][1];
    fireEvent.keyDown(h, { key: "Enter" });
    fireEvent.keyDown(h, { key: "Enter" });
    expect(onOrder, "this silently reordered to [a, c, b] before").not.toHaveBeenCalled();
    expect(rowOrderOf(container)).toEqual(["Alpha", "Bravo", "Charlie"]);
  });

  it("#583 the nest direction is read from the handle, so RTL is not dead code", () => {
    const onOrder = vi.fn();
    const { container } = render(
      <div dir="rtl">
        <Datatable columns={COLS} rows={ROWS} rowKey={key} rowReorder rowDropInto onRowOrderChange={onOrder} />
      </div>);
    const h = [...container.querySelectorAll(".twc-dt__row-handle")][0]; // Alpha
    fireEvent.keyDown(h, { key: "Enter" });
    fireEvent.keyDown(h, { key: "ArrowDown" });   // target Bravo
    fireEvent.keyDown(h, { key: "ArrowLeft" });   // under RTL, LEFT nests
    fireEvent.keyDown(h, { key: "Enter" });
    const ctx = onOrder.mock.calls.at(-1)[1];
    expect(ctx.position, "isRtl() measured the filter panel, which is never mounted here").toBe("into");
  });

  it("#583 the row being dragged shows no drop indicator of its own", () => {
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} rowReorder rowDropInto onRowOrderChange={() => {}} />);
    const src = boxed(rowFor(container, "Alpha"), 0, 40);
    fireEvent.dragStart(src, { dataTransfer: makeDT() });
    dragOverY(src, 20); // the pointer starts inside the source row's own middle band
    expect(src.getAttribute("data-row-dropinto"),
      "a full-row fill promising a nest that onRowDrop refuses").toBeNull();
    expect(src.getAttribute("data-row-dropbefore")).toBeNull();
    expect(src.getAttribute("data-row-dropafter")).toBeNull();
  });

  it("#570 a bare CLICK on a column resizer writes nothing - the state did not change", async () => {
    const onState = vi.fn();
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} onStateChange={onState} />);
    await kbIdle();
    onState.mockClear();
    // pointerdown + pointerup with no movement. Adding `resizing` to the gate made its true->false
    // toggle a dependency change, so this used to emit a snapshot identical to the last one.
    fireEvent.pointerDown(colRz(container)[0], { clientX: 100 });
    fireEvent.pointerUp(window, { clientX: 100 });
    await frame();
    await kbIdle();
    expect(onState, "an unchanged snapshot is not a change").not.toHaveBeenCalled();
  });

  it("#570 ...and a real drag still writes exactly once", async () => {
    const onState = vi.fn();
    const { container } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} onStateChange={onState} />);
    await kbIdle();
    onState.mockClear();
    fireEvent.pointerDown(colRz(container)[0], { clientX: 100 });
    for (let i = 1; i <= 6; i++) { fireEvent.pointerMove(window, { clientX: 100 + i * 14 }); await frame(); }
    fireEvent.pointerUp(window, { clientX: 184 });
    await frame();
    await kbIdle();
    expect(onState.mock.calls.length, "exactly one, not zero and not per-move").toBe(1);
  });

  it("#571 the pending flag is cleared by a write, not by the timer firing", async () => {
    const onState = vi.fn();
    const { container, unmount } = render(
      <Datatable columns={COLS} rows={ROWS} rowKey={key} heightResize height={300} onStateChange={onState} />);
    fireEvent.keyDown(grip(container), { key: "ArrowDown" });
    await kbIdle();                       // the run settles and the write lands
    const settled = onState.mock.calls.length;
    expect(settled).toBeGreaterThan(0);
    unmount();
    expect(onState.mock.calls.length, "nothing outstanding, so no flush and no duplicate").toBe(settled);
  });

  it("#582 the refused checkbox's reason reaches the element that takes FOCUS", async () => {
    const { container } = render(
      <CardGrid rows={[{ id: "a", n: "A" }, { id: "b", n: "B" }]} rowKey="id" checkboxSelection
        isRowSelectable={(r) => r.id !== "b"} rowSelectionDisabledReason={() => "scope denies this"}
        renderCard={(r) => <div>{r.n}</div>} />);
    const pick = [...container.querySelectorAll(".twc-cardgrid__pick")][1];
    const input = pick.querySelector('input[type="checkbox"]');
    // A real focus() - React's onFocus is wired to the bubbling `focusin`, and fireEvent.focus
    // dispatches the non-bubbling `focus`, so the Tooltip ancestor would never open.
    act(() => { input.focus(); });
    // Tooltip opens on a 120ms delay, and only associates its text while shown - so the wait is part
    // of the contract, not test slack.
    await act(() => new Promise((r) => setTimeout(r, 200)));
    const describedBy = input.getAttribute("aria-describedby");
    expect(describedBy, "wrapping the span put this on a non-focusable element").toBeTruthy();
    const desc = document.getElementById(String(describedBy).split(" ").find((x) => document.getElementById(x)));
    expect(desc && desc.textContent, "and it resolves to the reason").toContain("scope denies this");
  });
});
