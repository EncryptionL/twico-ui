import React from "react";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { render, screen, act } from "@testing-library/react";
import { Select } from "../components/inputs/Select.jsx";
import { MultiSelect } from "../components/inputs/MultiSelect.jsx";
import { Combobox } from "../components/inputs/Combobox.jsx";

// A portaled option list used to be pinned to its trigger's EXACT width. That is narrower than it
// sounds: an option row carries a check column and wider padding than the trigger's value box, so the
// menu had ~18px LESS room for a label than the trigger did. Text that rendered fine in the trigger was
// ellipsised in the menu that exists to let you read it — measured in a real browser on the Datatable
// filter panel, an 84px menu could not spell "Where" (42px of text in a 24px box) and a 78px one turned
// "any" into "a…". The trigger width is a FLOOR now; the menu grows to its widest option, clamped to the
// viewport. jsdom cannot measure text, so these assert the style contract that makes that possible.

const options = [{ value: "a", label: "Apple" }, { value: "b", label: "Banana" }];
const TRIGGER_W = 150;
const INPUTS = join(dirname(fileURLToPath(import.meta.url)), "..", "components", "inputs");

describe("Portaled option lists are floored at the trigger width, not capped", () => {
  let origRect;
  beforeEach(() => {
    origRect = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = () => ({
      top: 100, bottom: 130, left: 50, right: 50 + TRIGGER_W, width: TRIGGER_W, height: 30, x: 50, y: 100, toJSON() {},
    });
  });
  afterEach(() => { Element.prototype.getBoundingClientRect = origRect; });

  const openSelect = () => {
    const trigger = screen.getByRole("combobox");
    act(() => trigger.focus());
    act(() => trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })));
    return document.querySelector(".twc-pop");
  };

  it("Select: the menu may grow past the trigger and never caps at it", () => {
    render(<Select options={options} searchable={false} />);
    const pop = openSelect();
    expect(pop.style.width).toBe("auto");          // free to grow to the widest option
    expect(pop.style.minWidth).toBe("150px");      // ...but never narrower than the trigger
    expect(pop.style.maxWidth).toBeTruthy();       // ...and clamped to the viewport
  });

  it("Select: matchTriggerWidth={false} drops the floor and sizes to content alone", () => {
    render(<Select options={options} searchable={false} matchTriggerWidth={false} />);
    const pop = openSelect();
    expect(pop.style.width).toBe("auto");
    expect(pop.style.minWidth).not.toBe("150px");  // no trigger floor — may be narrower
  });

  it("Select: an explicit minWidth still raises the floor", () => {
    render(<Select options={options} searchable={false} minWidth={400} />);
    expect(openSelect().style.minWidth).toBe("400px");
  });

  it("MultiSelect: menu is floored, not capped (it has no escape hatch at all)", () => {
    render(<MultiSelect options={options} value={[]} onChange={() => {}} />);
    const trigger = screen.getByRole("combobox");
    act(() => trigger.focus());
    act(() => trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })));
    const pop = document.querySelector(".twc-pop");
    expect(pop.style.width).toBe("auto");
    expect(pop.style.minWidth).toBe("150px");
  });

  it("Combobox: menu is floored, not capped (it has no escape hatch at all)", () => {
    render(<Combobox options={options} value="" onChange={() => {}} />);
    const trigger = screen.getByRole("combobox");
    act(() => trigger.focus());
    act(() => trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })));
    const pop = document.querySelector(".twc-pop");
    expect(pop.style.width).toBe("auto");
    expect(pop.style.minWidth).toBe("150px");
  });
});

// Letting the menu grow has one trap: a bare <input> has an intrinsic width of roughly 160px, so once
// the popover is width:auto the SEARCH row — not the options — dictates how wide it gets. Measured in a
// browser, the Datatable operator menu ballooned 130px -> 208px while its widest label ("is not empty")
// needed nothing extra. `width: 0` with `flex: 1` drops the input's max-content contribution to nothing
// while it still stretches to fill, so a searchable menu is sized by its options like any other.
// jsdom applies no scoped stylesheet, so this asserts the rule itself.
describe("A search row does not inflate the menu", () => {
  it("the popover search input contributes no intrinsic width", () => {
    const src = readFileSync(join(INPUTS, "Select.jsx"), "utf8");
    const rule = src.split("\n").find((l) => l.startsWith(".twc-pop__search input {"));
    expect(rule, "the search-input rule still exists").toBeTruthy();
    // NOT toContain("width: 0") — "min-width: 0" contains it, and an earlier draft of this test
    // passed against the very regression it is here to catch. Match a STANDALONE width declaration.
    expect(rule, "width:0 keeps the input from setting the menu width").toMatch(/[;{]\s*width:\s*0\b/);
    expect(rule, "flex:1 still stretches it to fill").toMatch(/[;{]\s*flex:\s*1\b/);
  });
});
