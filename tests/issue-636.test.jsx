import React from "react";
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { MultiSelect } from "../components/inputs/MultiSelect.jsx";

// #636 - follow-up to #632, which gave a sighted keyboard user their only route to the `+N more` pill's
// hidden labels (F2 on the focused field) and could not reach one input modality: a natively `disabled`
// input takes no focus, so it receives no keydown. Three of the four routes survive `disabled` already -
// the pill carries no `disabled` of its own, so hover (`title`) and tap/click still work, and #610's
// visually-hidden summary stays in the accessibility tree - and the fourth is the one the stated
// principle ("reading a read-only selection is not a mutation") was for.
//   `focusableWhenDisabled` is the library's existing name for this, from Button/IconButton (#398) and
// Checkbox/Radio/Switch (#585). MultiSelect is its first text-entry carrier, which is why `readonly`
// comes with the `aria-disabled`: the input becomes a live text field again, and paste, drop, IME and
// autofill all reach one without passing through handleKeyDown.
//   The gap the issue did not anticipate, and the reason this is not JS-only: EVERY focus indicator in
// this component belongs to `.twc-ms__control[data-open="true"]`, and `.twc-ms__input` deliberately
// zeroes its own outline and box-shadow. A soft-disabled field never opens, so without a rule of its own
// it would be a tab stop with NO visible focus - a 2.4.7 failure created by the prop meant to help. With
// the rule, measured in Chromium against this component's real stylesheet: focusing a soft-disabled
// field paints `rgb(99, 102, 241) 0px 0px 0px 3px`, byte-identical to the ring the control paints when
// open; without it the computed box-shadow and border-color do not change on focus at all.
//   Shape cleared with axe-core 4.14.1 - five candidates (native `disabled`, `aria-disabled`,
// `aria-disabled`+`readonly`, `readonly` alone, `aria-disabled`+`aria-readonly`) all PASS
// aria-allowed-attr / aria-required-attr / aria-valid-attr-value on the combobox, and axe reports
// nothing separating them, so it validated the attribute but did not choose between the shapes.

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const OPTS = ["Alpha", "Bravo", "Charlie", "Delta"];
const input = (c) => c.querySelector(".twc-ms__input");
const pill = (c) => c.querySelector(".twc-ms__more");
const control = (c) => c.querySelector(".twc-ms__control");
const chips = (c) => Array.from(c.querySelectorAll(".twc-ms__chip")).map((n) => n.firstChild.textContent);
const field = (extra = {}, onChange) =>
  render(<MultiSelect label="Tags" options={OPTS} value={OPTS} maxTagCount={2} onChange={onChange} {...extra} />);

describe("#636 MultiSelect focusableWhenDisabled: the default is unchanged", () => {
  it("a plain disabled field keeps the native attribute and takes no focus", () => {
    // This focus fact IS the mechanism the issue reported - not any filtering of keydown. jsdom and
    // Chromium agree that focus() on a natively disabled input leaves activeElement elsewhere, which is
    // why no keydown ever arrives in a real browser. Do NOT restate this as "fireEvent.keyDown does
    // nothing": fireEvent dispatches straight at the node and React's keydown listener still runs, so
    // that assertion would pass or fail on jsdom's dispatch rules rather than on this component.
    const { container } = field({ disabled: true });
    const el = input(container);
    expect(el.disabled).toBe(true);
    expect(el.getAttribute("aria-disabled")).toBeNull();
    expect(el.readOnly).toBe(false);
    el.focus();
    expect(document.activeElement).not.toBe(el);
  });

  it("the prop alone, without disabled, changes nothing about an enabled field", () => {
    const { container } = field({ focusableWhenDisabled: true });
    const el = input(container);
    expect(el.disabled).toBe(false);
    expect(el.getAttribute("aria-disabled")).toBeNull();
    expect(el.readOnly).toBe(false);
    fireEvent.keyDown(el, { key: "ArrowDown" });
    expect(el.getAttribute("aria-expanded")).toBe("true"); // still a working combobox
  });
});

describe("#636 MultiSelect focusableWhenDisabled: the field becomes reachable", () => {
  it("swaps native disabled for aria-disabled + readonly, and now takes focus", () => {
    const { container } = field({ disabled: true, focusableWhenDisabled: true });
    const el = input(container);
    expect(el.disabled).toBe(false);
    expect(el.getAttribute("aria-disabled")).toBe("true");
    expect(el.readOnly).toBe(true);
    el.focus();
    expect(document.activeElement).toBe(el);
    // The control still LOOKS disabled - the dimming and the cursor hang off this attribute.
    expect(control(container).getAttribute("data-disabled")).toBe("true");
  });

  it("F2 on the focused field toggles the pill, which is the whole point", () => {
    const { container } = field({ disabled: true, focusableWhenDisabled: true });
    const el = input(container);
    el.focus();
    expect(chips(container)).toEqual(["Alpha", "Bravo"]);
    expect(pill(container).textContent).toBe("+2 more");

    fireEvent.keyDown(el, { key: "F2" });
    expect(chips(container)).toEqual(OPTS);
    expect(pill(container).textContent).toBe("Show less");
    expect(pill(container).getAttribute("aria-expanded")).toBe("true");

    fireEvent.keyDown(el, { key: "F2" });
    expect(chips(container)).toEqual(["Alpha", "Bravo"]);
    expect(pill(container).getAttribute("aria-expanded")).toBe("false");
  });

  it("the field still has exactly one tab stop - the pill did not become a second", () => {
    // #99's constraint, which #624 and #632 both answered to. Re-checked here because the whole prop is
    // about putting this field back in the tab order, and the cheap way to do that would be the pill.
    const { container } = field({ disabled: true, focusableWhenDisabled: true });
    expect(pill(container).getAttribute("tabindex")).toBe("-1");
    expect(container.querySelector(".twc-ms__chev").getAttribute("tabindex")).toBe("-1");
    const stops = Array.from(container.querySelectorAll("input, button"))
      .filter((n) => !n.disabled && n.getAttribute("tabindex") !== "-1");
    expect(stops).toEqual([input(container)]);
  });

  it("paints a focus ring, because the one it normally borrows needs the field to be open", () => {
    // jsdom computes no cascade, so the browser-side numbers live in the header comment above and in
    // docs/qa-notes/MultiSelect.md. What is checkable here is that the rule reaches the document at all
    // and that the element it selects is the one holding focus.
    const { container } = field({ disabled: true, focusableWhenDisabled: true });
    input(container).focus();
    const css = Array.from(document.querySelectorAll("style")).map((s) => s.textContent).join("\n");
    expect(css).toContain('.twc-ms__control[data-disabled="true"]:focus-within');
    expect(control(container).contains(document.activeElement)).toBe(true);
    // And the input is still ring-less itself, which is why the control needs the rule.
    expect(css).toContain(".twc-ms__input:focus, .twc-ms__input:focus-visible { outline: none; box-shadow: none; }");
  });
});

describe("#636 MultiSelect focusableWhenDisabled: and nothing else becomes reachable", () => {
  // `consumed` is what actually discriminates the softDisabled guard from the gates deeper in. Measured
  // by deleting the guard: of the five keys only ArrowDown changes anything OBSERVABLE, because Enter
  // needs `open`, Escape only acts when open, and Backspace runs into commit()'s own `disabled` gate
  // (#342). So an inertness-only assertion would leave four of these five passing with the guard gone.
  // Not consuming the key is also the right contract in its own right - a field that refuses to act on
  // a key should not also swallow it from whatever wraps it. ArrowDown/ArrowUp/Enter all call
  // preventDefault unconditionally on an enabled field, so for those three this fails without the guard.
  const keys = [
    ["ArrowDown", "opens the listbox", true],
    ["ArrowUp", "moves the active option", true],
    ["Enter", "toggles the active option", true],
    ["Escape", "closes and clears the query", false],
    ["Backspace", "removes the last chip", false],
  ];

  for (const [key, what, consumedWhenEnabled] of keys) {
    it(`${key} stays inert (it ${what} on an enabled field)`, () => {
      const onChange = vi.fn();
      const { container } = field({ disabled: true, focusableWhenDisabled: true }, onChange);
      const el = input(container);
      el.focus();
      // fireEvent returns false when the handler called preventDefault.
      const notCancelled = fireEvent.keyDown(el, { key });
      expect(notCancelled).toBe(true);
      expect(el.getAttribute("aria-expanded")).toBe("false");
      expect(onChange).not.toHaveBeenCalled();
      expect(chips(container)).toEqual(["Alpha", "Bravo"]);
      expect(container.querySelector('[role="listbox"]')).toBeNull();

      // Same key on the same component with only `disabled` lifted: proves the key is one this field
      // really does handle, so the assertions above are about the guard and not about a dead key.
      cleanup();
      const live = render(<MultiSelect label="Tags" options={OPTS} value={OPTS} maxTagCount={2} />);
      expect(fireEvent.keyDown(input(live.container), { key })).toBe(!consumedWhenEnabled);
    });
  }

  it("focus does not open the listbox the way it does on an enabled field", () => {
    const { container, rerender } = field({ disabled: true, focusableWhenDisabled: true });
    fireEvent.focus(input(container));
    expect(input(container).getAttribute("aria-expanded")).toBe("false");
    // Same gesture, same component, only the disabled flag differs:
    rerender(<MultiSelect label="Tags" options={OPTS} value={OPTS} maxTagCount={2} focusableWhenDisabled />);
    fireEvent.focus(input(container));
    expect(input(container).getAttribute("aria-expanded")).toBe("true");
  });

  it("typing cannot change the filter or open the list, even dispatched past readonly", () => {
    // fireEvent.change writes through jsdom's value setter, which ignores `readonly` - so this exercises
    // the onChange gate specifically, which is the half that still holds if a consumer spreads
    // readOnly={false} over the attribute (it is placed before {...rest} on purpose).
    const { container } = field({ disabled: true, focusableWhenDisabled: true });
    const el = input(container);
    el.focus();
    fireEvent.change(el, { target: { value: "Char" } });
    expect(el.value).toBe("");
    expect(el.getAttribute("aria-expanded")).toBe("false");
  });

  it("clicking the control neither focuses nor opens it", () => {
    const { container } = field({ disabled: true, focusableWhenDisabled: true });
    fireEvent.click(control(container));
    expect(input(container).getAttribute("aria-expanded")).toBe("false");
  });

  it("the chevron and the clear-all are still shut", () => {
    const onChange = vi.fn();
    const { container } = field({ disabled: true, focusableWhenDisabled: true, clearable: true }, onChange);
    expect(container.querySelector(".twc-ms__clear")).toBeNull(); // not rendered while disabled (#342)
    fireEvent.click(container.querySelector(".twc-ms__chev"));
    expect(input(container).getAttribute("aria-expanded")).toBe("false");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("no per-chip remove button appears", () => {
    const { container } = field({ disabled: true, focusableWhenDisabled: true });
    expect(container.querySelector(".twc-ms__chip-x")).toBeNull();
  });
});

describe("#636 MultiSelect focusableWhenDisabled: the other three routes are untouched", () => {
  it("the pill still expands on click, and still carries its title for hover", () => {
    const { container } = field({ disabled: true, focusableWhenDisabled: true });
    expect(pill(container).getAttribute("title")).toBe("Charlie, Delta");
    fireEvent.click(pill(container));
    expect(chips(container)).toEqual(OPTS);
    expect(pill(container).getAttribute("title")).toBeNull(); // nothing hidden to describe
  });

  it("#610's summary is still joined into the field's description", () => {
    const { container } = field({ disabled: true, focusableWhenDisabled: true });
    const describedBy = input(container).getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    const summary = container.querySelector(`#${describedBy.split(" ").find((id) => id.endsWith("-tags"))}`);
    expect(summary.textContent).toBe("4 selected: Alpha, Bravo, Charlie, Delta");
  });
});

describe("#636 MultiSelect focusableWhenDisabled: a caller can still override the attributes", () => {
  it("aria-disabled and readOnly are placed before the spread, so a direct prop wins", () => {
    const { container } = field({ disabled: true, focusableWhenDisabled: true, "aria-disabled": undefined, readOnly: false });
    const el = input(container);
    expect(el.getAttribute("aria-disabled")).toBeNull();
    expect(el.readOnly).toBe(false);
    // ...and the value is STILL safe, because commit() is gated on `disabled` itself (#342), not on
    // any of these attributes. That is what makes the override survivable rather than a hole.
    const onChange = vi.fn();
    cleanup();
    const second = field({ disabled: true, focusableWhenDisabled: true, readOnly: false }, onChange);
    fireEvent.change(input(second.container), { target: { value: "Char" } });
    expect(input(second.container).value).toBe("");
    expect(onChange).not.toHaveBeenCalled();
  });
});
