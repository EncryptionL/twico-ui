import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { Select } from "../components/inputs/Select.jsx";
import { Combobox } from "../components/inputs/Combobox.jsx";

// #644, second half - `focusableWhenDisabled` reaches Select and Combobox. NOT "the last two form
// controls": Input, Textarea, Currency and CurrencyField carry no focusableWhenDisabled at all
// (measured - `grep -c focusableWhenDisabled components/inputs/*.jsx`). The
// issue filed it alongside the aria-describedby defect because on exactly this pair BOTH routes to a
// disabled refusal were shut: no tab stop for the keyboard, and the description link replaced for a
// screen reader. The prop is the library's existing one (#398 Button/IconButton, #585 the toggles,
// #636 MultiSelect); these two were what was left.
//
// The whole truth table is asserted, in both components, because the prop is `disabled &&
// focusableWhenDisabled` - three of the four rows must be UNCHANGED, and keying the gate on either
// input alone is a live mutation that the soft-disabled row on its own cannot see.

const opts = [{ value: "a", label: "A" }, { value: "b", label: "B" }];
const ENABLED = { nativelyDisabled: false, ariaDisabled: null };
const HARD = { nativelyDisabled: true, ariaDisabled: null };
const SOFT = { nativelyDisabled: false, ariaDisabled: "true" };
const shape = (el) => ({ nativelyDisabled: el.disabled, ariaDisabled: el.getAttribute("aria-disabled") });
const listbox = () => document.querySelector('[role="listbox"]');

afterEach(cleanup);

describe("#644 Select: focusableWhenDisabled keeps the tab stop and nothing else", () => {
  it("the four rows of the truth table", () => {
    const rows = [
      ["enabled", {}, ENABLED],
      ["the prop alone is inert", { focusableWhenDisabled: true }, ENABLED],
      ["hard disabled", { disabled: true }, HARD],
      ["soft disabled", { disabled: true, focusableWhenDisabled: true }, SOFT],
    ];
    for (const [name, props, want] of rows) {
      const { container } = render(<Select label="P" options={opts} value="a" onChange={() => {}} {...props} />);
      expect(shape(container.querySelector('[role="combobox"]')), name).toEqual(want);
      cleanup();
    }
  });

  it("soft-disabled is focusable where hard-disabled is not", () => {
    const soft = render(<Select label="P" options={opts} value="a" onChange={() => {}} disabled focusableWhenDisabled />);
    const sEl = soft.container.querySelector('[role="combobox"]');
    sEl.focus();
    expect(document.activeElement, "the whole point of the prop").toBe(sEl);
    cleanup();
    const hard = render(<Select label="P" options={opts} value="a" onChange={() => {}} disabled />);
    const hEl = hard.container.querySelector('[role="combobox"]');
    hEl.focus();
    expect(document.activeElement, "plain disabled is unchanged").not.toBe(hEl);
  });

  it("but every refusal still holds: no open, no value change, by click or by key", () => {
    const onChange = vi.fn();
    const { container } = render(
      <Select label="P" options={opts} value="a" onChange={onChange} disabled focusableWhenDisabled />
    );
    const el = container.querySelector('[role="combobox"]');
    expect(shape(el), "precondition: really soft-disabled, or this proves nothing").toEqual(SOFT);
    fireEvent.click(el);
    expect(listbox(), "a click must not open a refused control").toBeNull();
    for (const key of ["Enter", " ", "ArrowDown", "b"]) fireEvent.keyDown(el, { key });
    expect(listbox(), "and neither may any key").toBeNull();
    expect(onChange, "type-ahead must not select either").not.toHaveBeenCalled();
  });

  it("and the caller's own onClick is swallowed, as on every other carrier", () => {
    // Found by a pre-release review. The first version of the gate ran `onClick?.(e)` before refusing
    // the open, so a soft-disabled Select called the consumer's handler - on a control that natively
    // never fires click at all. That makes the prop change observable BEHAVIOUR, not just reachability.
    // All four reference carriers return first: Button.jsx `if (disabled || loading) { ...; return; }`,
    // Checkbox/Switch `if (softDisabled) { e.preventDefault(); return; }`.
    const onClick = vi.fn();
    const { container, rerender } = render(
      <Select label="P" options={opts} value="a" onChange={() => {}} onClick={onClick}
        disabled focusableWhenDisabled />
    );
    const el = container.querySelector('[role="combobox"]');
    expect(shape(el), "precondition: really soft-disabled, or this proves nothing").toEqual(SOFT);
    fireEvent.click(el);
    expect(onClick, "a refused control ran the caller's click handler").not.toHaveBeenCalled();
    // Positive control, same prop, same component: enabled, the handler must still be composed. Without
    // this the assertion above would pass on a Select that had simply stopped forwarding onClick.
    rerender(<Select label="P" options={opts} value="a" onChange={() => {}} onClick={onClick} />);
    fireEvent.click(container.querySelector('[role="combobox"]'));
    expect(onClick, "an enabled Select must still forward onClick").toHaveBeenCalledTimes(1);
  });

  it("but it does NOT swallow the keys it refuses - Enter still submits the form", () => {
    // The mirror of the Combobox row further down, which a review pointed out had no Select twin even
    // though the docs generalise the lesson. Select's handleKeyDown already returned on `disabled`
    // BEFORE this change (measured at 2c71b24:components/inputs/Select.jsx:361), so this pins existing
    // behaviour rather than new - which is exactly why it is worth having: nothing else stops a future
    // edit from moving that return below the first preventDefault.
    const onSubmit = vi.fn((e) => e.preventDefault());
    const { container } = render(
      <form onSubmit={onSubmit}>
        <Select label="P" options={opts} value="a" onChange={() => {}} disabled focusableWhenDisabled />
      </form>
    );
    const el = container.querySelector('[role="combobox"]');
    expect(shape(el), "precondition: really soft-disabled").toEqual(SOFT);
    const swallowed = [];
    for (const key of ["Enter", " ", "ArrowDown", "Backspace"]) {
      const ev = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
      fireEvent(el, ev);
      if (ev.defaultPrevented) swallowed.push(key);
    }
    expect(swallowed, "a refused Select consumed keys it should have let past").toEqual([]);
  });

  it("positive control: the same gestures DO work once it is enabled", () => {
    // Without this the three assertions above would pass just as well on a control that never opens.
    const { container } = render(<Select label="P" options={opts} value="a" onChange={() => {}} />);
    fireEvent.click(container.querySelector('[role="combobox"]'));
    expect(listbox()).not.toBeNull();
  });
});

describe("#644 Combobox: the same, plus readonly because it is a text field", () => {
  it("the four rows, and readonly rides with the soft-disabled row only", () => {
    const rows = [
      ["enabled", {}, ENABLED, false],
      ["the prop alone is inert", { focusableWhenDisabled: true }, ENABLED, false],
      ["hard disabled", { disabled: true }, HARD, false],
      ["soft disabled", { disabled: true, focusableWhenDisabled: true }, SOFT, true],
    ];
    for (const [name, props, want, ro] of rows) {
      const { container } = render(<Combobox label="P" options={opts} value="a" onChange={() => {}} {...props} />);
      const el = container.querySelector("input.twc-cb__input");
      expect(shape(el), name).toEqual(want);
      // readonly is not decoration: aria-disabled is a promise to AT, while paste, drop, IME and
      // autofill all reach a live text field without passing through a key handler.
      expect(el.hasAttribute("readonly"), `${name}: readonly`).toBe(ro);
      cleanup();
    }
  });

  it("soft-disabled is focusable, and focusing it does not open the menu", () => {
    const { container } = render(
      <Combobox label="P" options={opts} value="a" onChange={() => {}} disabled focusableWhenDisabled />
    );
    const el = container.querySelector("input.twc-cb__input");
    el.focus();
    fireEvent.focus(el);
    expect(document.activeElement).toBe(el);
    expect(listbox(), "openMenu refuses on the disabled prop, which the new prop does not touch").toBeNull();
  });

  it("and the query cannot change, by key or by a change event that skipped the keyboard", () => {
    const onInputChange = vi.fn();
    const { container } = render(
      <Combobox label="P" options={opts} value="a" onChange={() => {}} onInputChange={onInputChange}
        disabled focusableWhenDisabled />
    );
    const el = container.querySelector("input.twc-cb__input");
    expect(shape(el), "precondition").toEqual(SOFT);
    fireEvent.keyDown(el, { key: "ArrowDown" });
    expect(listbox(), "no key opens it").toBeNull();
    // The paste/drop/IME/autofill route: a change event with no keydown in front of it. `readonly`
    // refuses this in a real browser; the onChange gate is what holds when a caller turns readonly off.
    fireEvent.change(el, { target: { value: "zzz" } });
    expect(onInputChange, "a refused field's query cannot change").not.toHaveBeenCalled();
    expect(listbox(), "and that route must not open it either").toBeNull();
  });

  it("and it does not SWALLOW the keys it refuses - Enter still submits the form", () => {
    // Found by injection: with the guard off, every branch of handleKeyDown still refuses (openMenu and
    // commit both test the `disabled` prop) but each one calls e.preventDefault() on the way. Measured,
    // soft-disabled, guard removed: Enter/ArrowDown/ArrowUp/Backspace all came back defaultPrevented,
    // Escape did not. Enter is the one that matters - the prop exists to let a keyboard user REACH this
    // control, and swallowing Enter there would cancel implicit submission of the whole form. The prop
    // would then have created a new problem for exactly the user it is meant to help.
    const { container } = render(
      <form onSubmit={(e) => e.preventDefault()}>
        <Combobox label="P" options={opts} value="a" onChange={() => {}} disabled focusableWhenDisabled />
      </form>
    );
    const el = container.querySelector("input.twc-cb__input");
    expect(shape(el), "precondition").toEqual(SOFT);
    const swallowed = [];
    for (const key of ["Enter", "ArrowDown", "ArrowUp", "Backspace", "Escape"]) {
      const ev = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
      el.dispatchEvent(ev);
      if (ev.defaultPrevented) swallowed.push(key);
    }
    expect(swallowed, "a refused control refuses - it does not consume the key").toEqual([]);
  });

  it("positive control: the same keys ARE consumed once enabled", () => {
    // Without this the assertion above passes on a component that never calls preventDefault at all.
    const { container } = render(<Combobox label="P" options={opts} value="a" onChange={() => {}} />);
    const el = container.querySelector("input.twc-cb__input");
    const ev = new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true });
    el.dispatchEvent(ev);
    expect(ev.defaultPrevented, "an enabled combobox does own ArrowDown").toBe(true);
  });

  it("positive control: typing works once enabled", () => {
    const onInputChange = vi.fn();
    const { container } = render(
      <Combobox label="P" options={opts} value="a" onChange={() => {}} onInputChange={onInputChange} />
    );
    fireEvent.change(container.querySelector("input.twc-cb__input"), { target: { value: "zzz" } });
    expect(onInputChange).toHaveBeenCalledWith("zzz");
  });
});

describe("#644 the prop does not leak onto the DOM", () => {
  it("React logs no unrecognized-prop warning for either component", () => {
    // NOT a cold latch - an earlier draft of this comment claimed one, and a pre-release review called
    // the test inert on that basis. Eleven renders precede this one in the file, several of them passing
    // `focusableWhenDisabled`, so if the prop ever reached the DOM the latch would already be spent
    // before the spy exists. That does NOT make the test inert: it relocates the failure to the positive
    // control below, which is why the control is mandatory rather than decoration. MEASURED - injecting
    // a leak (`focusableWhenDisabled={focusableWhenDisabled}` written onto the trigger) fails this file
    // at the positive control, "expected 0 to be greater than 0", on a WHOLE-FILE run. A cold-latch
    // version lives in tests/issue-642-wrapper-leak.test.jsx, which fails on the FIRST assertion
    // instead; both work, and this one only needed its comment to stop lying about which.
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const complaints = () => spy.mock.calls.filter(
      (c) => /does not recognize|unrecognized|Invalid DOM property/i.test(String(c[0])) &&
             c.some((a) => String(a).toLowerCase().includes("focusablewhendisabled")));
    render(<Select label="P" options={opts} value="a" onChange={() => {}} disabled focusableWhenDisabled />);
    cleanup();
    render(<Combobox label="P" options={opts} value="a" onChange={() => {}} disabled focusableWhenDisabled />);
    cleanup();
    expect(complaints(), `React complained: ${JSON.stringify(complaints()[0] ?? null)}`).toEqual([]);
    // Then prove the spy could still have fired for THAT name - a control on a different name is
    // always a first occurrence and cannot detect the latch.
    render(<div role="group" focusableWhenDisabled />);
    expect(complaints().length,
      "the prop LEAKED: the latch was spent by one of the renders above, so the silence there proved " +
      "nothing. This is the assertion that catches a leak in this file - see the note at the top.")
      .toBeGreaterThan(0);
    spy.mockRestore();
  });
});
