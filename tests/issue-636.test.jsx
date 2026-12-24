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
    // jsdom computes no cascade, so the pixels are measured in Chromium instead - see the header above
    // and docs/qa-notes/MultiSelect.md. Three things ARE checkable here, and the first version of this
    // test only checked that the SELECTOR existed, which let the declaration doing the work be deleted
    // silently. So: the rule declares the ring, it is keyed on the soft-disabled INPUT holding focus,
    // and the input still has no ring of its own (which is why the control needs one at all).
    const { container } = field({ disabled: true, focusableWhenDisabled: true });
    input(container).focus();
    const css = Array.from(document.querySelectorAll("style")).map((s) => s.textContent).join("\n");

    const rule = css.split("\n").find((l) => l.startsWith(".twc-ms__control") && l.includes(":focus") && l.includes("--_ring"));
    expect(rule, "a focus rule on the control must exist AND declare the ring").toBeTruthy();
    expect(rule).toContain("box-shadow: var(--_ring)");
    expect(rule, "keyed on the input holding focus, not on focus anywhere in a disabled control")
      .toContain(":has(.twc-ms__input:focus)");
    // #646 moved the DISABLED half of this selector from the input's aria-disabled to the control's
    // data-disabled, because a caller can forge the ARIA attribute through {...rest} and a forged one
    // must not paint a soft-disabled ring onto a working field. The precision this test was written to
    // protect is unchanged and still asserted above: the ring needs the INPUT itself to hold focus, and
    // a plainly disabled input carries the native attribute so it can never match :focus at all.
    expect(rule, "the disabled half must be the unforgeable data attribute")
      .toContain('.twc-ms__control[data-disabled="true"]');
    // The regression this replaced keyed the ring on focus-within of the disabled CONTROL, which also
    // matches a PLAIN disabled field - clicking the chevron parks focus on it, and measured in Chromium
    // that painted the full ring on a field that refuses focus, in a state that had no ring before.
    //   Scoped to real RULES, not the whole sheet: the component's own comment recounts the old selector
    // in prose, and a substring match over everything would read that back as the bug. (It did, first
    // time - this assertion caught the comment.)
    const rules = css.split("\n").filter((l) => l.includes("{") && !l.trimStart().startsWith("/*") && !l.trimStart().startsWith("*"));
    expect(rules.filter((l) => l.includes('[data-disabled="true"]:focus-within')),
      "no RULE may key the ring on focus anywhere inside any disabled control").toEqual([]);

    expect(control(container).contains(document.activeElement)).toBe(true);
    expect(css).toContain(".twc-ms__input:focus, .twc-ms__input:focus-visible { outline: none; box-shadow: none; }");
  });

  it("the chevron does not park focus on itself while disabled, in either disabled mode", () => {
    // The premise the first version of the focus rule leaned on, made true rather than assumed. tabIndex
    //={-1} removes an element from the TAB sequence only - a click still focuses it - and the chevron
    // lacked the onMouseDown preventDefault the pill has carried since #624. While `disabled` the
    // chevron's onClick is gated off, so nothing puts focus back and it stays parked there.
    for (const extra of [{ disabled: true }, { disabled: true, focusableWhenDisabled: true }]) {
      cleanup();
      const { container } = field(extra);
      const chev = container.querySelector(".twc-ms__chev");
      expect(fireEvent.mouseDown(chev), `${JSON.stringify(extra)}: mousedown must be prevented`).toBe(false);
    }
    // ...and an ENABLED field is untouched: its onClick ends by focusing the input, so there is nothing
    // to guard against and the default must still run.
    cleanup();
    const live = field();
    expect(fireEvent.mouseDown(live.container.querySelector(".twc-ms__chev")), "enabled: default must survive").toBe(true);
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

describe("#646 MultiSelect focusableWhenDisabled: a caller can no longer switch the attributes off", () => {
  it("a refused field keeps aria-disabled and readOnly however they are passed", () => {
    // #636 put both attributes BEFORE the spread so a caller passing either directly would win, and
    // this test asserted exactly that. #646 measured the cost: it let a caller hand a control that
    // refuses every interaction - and carries no native attribute either - an aria-disabled of "false",
    // telling assistive tech the control was enabled. The rule is now the one `ariaInvalid` already
    // used: twico's own POSITIVE state wins, and a caller's value passes through only where twico has
    // none to assert (tests/issue-646-647-648.test.jsx covers that pass-through half on all eight
    // carriers, so this file keeps the half it introduced).
    const { container } = field({ disabled: true, focusableWhenDisabled: true, "aria-disabled": false, readOnly: false });
    const el = input(container);
    expect(el.getAttribute("aria-disabled"), "a refused field announced itself enabled").toBe("true");
    expect(el.readOnly, "a refused text field was made writable again").toBe(true);
    // ...and the value was ALREADY safe, because commit() is gated on `disabled` itself (#342), not on
    // any of these attributes. That is what made the old override survivable rather than a hole, and it
    // is unchanged - the gate below is asserted the same way it always was.
    //   The handler asserted here is `onInputChange`, NOT `onChange`. `onChange` is the value-COMMIT
    // handler and typing never reaches it, so asserting it went uncalled after a change event would
    // pass with or without this gate - it was written that way first and proved nothing. `onInputChange`
    // fires from exactly one place, the input's own onChange (#611), which is where the gate sits.
    const onInputChange = vi.fn();
    cleanup();
    const second = field({ disabled: true, focusableWhenDisabled: true, readOnly: false, onInputChange });
    fireEvent.change(input(second.container), { target: { value: "Char" } });
    expect(input(second.container).value).toBe("");
    expect(onInputChange, "the softDisabled gate must stop the typing handler").not.toHaveBeenCalled();

    // Positive control: the same event on an ENABLED field does reach it, so the assertion above is a
    // statement about the gate and not about `fireEvent.change` being inert on this component.
    cleanup();
    const live = vi.fn();
    const third = field({ onInputChange: live });
    fireEvent.change(input(third.container), { target: { value: "Char" } });
    expect(live).toHaveBeenCalledWith("Char");
  });
});

describe("#636 MultiSelect focusableWhenDisabled: a field with nothing behind a pill", () => {
  // Fresh registry per case: warnOnce dedupes by key for the life of the module registry, so without
  // this the second test in the block cannot fail (it would read the first one's already-burnt key).
  async function freshMS() {
    vi.resetModules();
    return (await import("../components/inputs/MultiSelect.jsx")).MultiSelect;
  }

  it("warns when there is no maxTagCount, because F2 can then never do anything", async () => {
    const MS = await freshMS();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<MS label="Tags" options={OPTS} value={OPTS} disabled focusableWhenDisabled />);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0].join(" ")).toMatch(/no pill to open|tab stop leads nowhere/);
  });

  it("says nothing when maxTagCount is set but the chips do not currently overflow", async () => {
    const MS = await freshMS();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    // Two chips, maxTagCount={2} - no pill right now, but one selection away from needing F2. Warning
    // on today's value would fire on correct code, so the guard is keyed on the static config instead.
    render(<MS label="Tags" options={OPTS} value={["Alpha", "Bravo"]} maxTagCount={2} disabled focusableWhenDisabled />);
    expect(warn).not.toHaveBeenCalled();

    // Positive control in the same test: the registry is live and this spy does catch the other case,
    // so the assertion above is about the predicate and not about a dead key or a stale mock.
    cleanup();
    render(<MS label="Tags" options={OPTS} value={OPTS} disabled focusableWhenDisabled />);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("F2 is a safe no-op when nothing is hidden, rather than opening an empty pill", () => {
    const { container } = field({ value: ["Alpha", "Bravo"], disabled: true, focusableWhenDisabled: true });
    const el = input(container);
    el.focus();
    expect(document.activeElement).toBe(el);
    expect(pill(container), "no overflow, so no pill").toBeNull();
    // Not cancelled: the F2 branch is gated on hiddenOpts.length, so it never claims the key here - which
    // is what lets a host bind F2 for something else on a field that happens not to overflow.
    expect(fireEvent.keyDown(el, { key: "F2" })).toBe(true);
    expect(pill(container)).toBeNull();
    expect(chips(container)).toEqual(["Alpha", "Bravo"]);
  });
});

describe("#636 (pre-existing, found while auditing) disabling a field closes an OPEN listbox", () => {
  // Queried on document.body, not on the render container: MultiSelect portals its popup by default,
  // so a container-scoped query returns null whether the listbox is open or closed - which is exactly
  // how the first draft of this test "passed" its own precondition check into a false negative.
  const listbox = () => document.body.querySelector('[role="listbox"]');

  it("an open listbox closes when disabled flips true, and the pill stays readable", () => {
    const { container, rerender } = render(
      <MultiSelect label="Tags" options={OPTS} value={OPTS} maxTagCount={2} />);
    fireEvent.click(control(container));
    expect(listbox(), "precondition: the field opened").not.toBeNull();

    // Expand the pill too, so the next assertions can tell the two halves apart. Asserting only that
    // the pill ELEMENT survives proves nothing - it renders whenever hiddenOpts is non-empty, whatever
    // `moreOpen` is, so that version of this test passed with `setMoreOpen(false)` added to the effect.
    fireEvent.click(pill(container));
    expect(chips(container), "precondition: expanded").toEqual(OPTS);

    rerender(<MultiSelect label="Tags" options={OPTS} value={OPTS} maxTagCount={2} disabled />);
    expect(listbox(), "a dimmed field must not keep a live popup over it").toBeNull();
    // The READABLE half is untouched - that distinction is the whole of #636. Only the operable surface
    // closes, so the expansion the user opened before the field dimmed is still on screen.
    expect(pill(container)).not.toBeNull();
    expect(chips(container), "the expanded chips must survive the flip").toEqual(OPTS);
    expect(pill(container).getAttribute("aria-expanded")).toBe("true");
    expect(pill(container).textContent).toBe("Show less");
  });

  it("re-enabling does not re-open it, because the effect only ever closes", () => {
    const { container, rerender } = render(
      <MultiSelect label="Tags" options={OPTS} value={OPTS} maxTagCount={2} />);
    fireEvent.click(control(container));
    rerender(<MultiSelect label="Tags" options={OPTS} value={OPTS} maxTagCount={2} disabled />);
    rerender(<MultiSelect label="Tags" options={OPTS} value={OPTS} maxTagCount={2} />);
    expect(listbox(), "the user must re-open it deliberately").toBeNull();
  });
});
