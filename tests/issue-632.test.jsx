import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { MultiSelect } from "../components/inputs/MultiSelect.jsx";

// #632 - #624 made the "+N more" pill reachable by TOUCH and left the fourth modality open: a sighted
// keyboard-only user had no gesture at all. The pill is tabIndex={-1} (#99: the input is this control's
// only tab stop, and that issue warns a fix must not add more), its onMouseDown prevents the default so
// even a pointer cannot focus it, and no branch of handleKeyDown touched `moreOpen`. The hover route
// (`title`) and the AT route (#610's visually-hidden summary) are both invisible to someone who can see
// the screen and has no pointer - and a <button> with an onClick no key can fire is a WCAG 2.1.1 failure
// whatever else is recoverable elsewhere.
//   The same release also shipped `.twc-ms__more:focus-visible { box-shadow: var(--ring) }`, styling a
// state the same commit made unreachable.
//   Fix: F2 on the focused field toggles the expansion, and the dead rule is deleted rather than made
// reachable (reachable = the tab stop #99 forbids). See docs/selects.md section 2c.

afterEach(() => { cleanup(); });

describe("#632 MultiSelect: F2 expands the +N more pill from the keyboard", () => {
  const OPTS = ["Alpha", "Bravo", "Charlie", "Delta", "Echo", "Foxtrot", "Golf"];
  const pill = (c) => c.querySelector(".twc-ms__more");
  const input = (c) => c.querySelector(".twc-ms__input");
  const chips = (c) => Array.from(c.querySelectorAll(".twc-ms__chip")).map((n) => n.firstChild.textContent);
  const overflowing = (extra = {}) =>
    render(<MultiSelect label="Tags" options={OPTS} value={OPTS.slice(0, 7)} maxTagCount={3} {...extra} />);

  it("F2 expands the hidden chips, and F2 again collapses them", () => {
    const { container } = overflowing();
    expect(chips(container)).toEqual(["Alpha", "Bravo", "Charlie"]);
    expect(pill(container).getAttribute("aria-expanded")).toBe("false");

    fireEvent.keyDown(input(container), { key: "F2" });
    expect(chips(container)).toEqual(OPTS);
    expect(pill(container).textContent).toBe("Show less");
    expect(pill(container).getAttribute("aria-expanded")).toBe("true");

    fireEvent.keyDown(input(container), { key: "F2" });
    expect(chips(container)).toEqual(["Alpha", "Bravo", "Charlie"]);
    expect(pill(container).textContent).toBe("+4 more");
    expect(pill(container).getAttribute("aria-expanded")).toBe("false");
  });

  it("consumes the key when it acts, and leaves it alone when there is nothing hidden", () => {
    const { container } = overflowing();
    const acted = fireEvent.keyDown(input(container), { key: "F2" });
    // fireEvent returns false when preventDefault was called.
    expect(acted, "F2 was not consumed on a field with hidden chips").toBe(false);
    cleanup();

    // maxTagCount above the selection size: no pill, so the key must stay inert rather than toggling a
    // flag nothing renders - the shape of the #624-review bug, where a stale `moreOpen` silently
    // ignored maxTagCount on the NEXT overflowing selection.
    const none = render(<MultiSelect label="Tags" options={OPTS} value={OPTS.slice(0, 2)} maxTagCount={3} />);
    expect(pill(none.container)).toBeNull();
    const inert = fireEvent.keyDown(input(none.container), { key: "F2" });
    expect(inert, "F2 was consumed on a field with nothing hidden").toBe(true);
    expect(none.container.querySelector(".twc-ms__more")).toBeNull();
  });

  it("a stale expansion cannot leak into the next overflowing selection", () => {
    const { container, rerender } = render(
      <MultiSelect label="Tags" options={OPTS} value={OPTS.slice(0, 2)} maxTagCount={3} />);
    fireEvent.keyDown(input(container), { key: "F2" });          // inert: nothing is hidden
    rerender(<MultiSelect label="Tags" options={OPTS} value={OPTS.slice(0, 7)} maxTagCount={3} />);
    expect(pill(container).textContent).toBe("+4 more");
    expect(pill(container).getAttribute("aria-expanded")).toBe("false");
    expect(chips(container)).toEqual(["Alpha", "Bravo", "Charlie"]);
  });

  it("does not open the listbox - expanding chips is not the same gesture as browsing options", () => {
    const { container } = overflowing();
    expect(input(container).getAttribute("aria-expanded")).toBe("false");
    fireEvent.keyDown(input(container), { key: "F2" });
    expect(input(container).getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector("[role='listbox']")).toBeNull();
  });

  it("adds no tab stop - the input is still the control's only one (#99)", () => {
    const { container } = overflowing();
    fireEvent.keyDown(input(container), { key: "F2" });   // assert it in the EXPANDED state too
    expect(pill(container).getAttribute("tabindex")).toBe("-1");
    const stops = Array.from(container.querySelectorAll("button, input, [tabindex]"))
      .filter((n) => n.getAttribute("tabindex") !== "-1" && n.type !== "hidden");
    expect(stops.length).toBe(1);
    expect(stops[0].getAttribute("role")).toBe("combobox");
  });

  it("ships no :focus-visible rule for an element nothing can focus", () => {
    const { container } = overflowing();
    const css = Array.from(document.querySelectorAll("style"))
      .map((s) => s.textContent).filter(Boolean).join("\n");
    expect(css, "the pill's stylesheet is not in the document").toMatch(/\.twc-ms__more\s*\{/);
    expect(css, "a focus ring is styled for the pill, which is unfocusable by design")
      .not.toMatch(/\.twc-ms__more:focus(-visible)?\s*\{/);
    // The guard above is only meaningful if the element really is unfocusable both ways.
    expect(pill(container).getAttribute("tabindex")).toBe("-1");
    const moved = fireEvent.mouseDown(pill(container));
    expect(moved, "the pill no longer prevents the default on mousedown").toBe(false);
  });

  it("leaves #610's screen-reader route exactly as it was", () => {
    const { container } = overflowing();
    // Every id in aria-describedby, RESOLVED. Asserting that the attribute still lists the id is the
    // inert half of this check: `describedBy` is composed from `tagsId` independently of the span, so a
    // regression that unmounts the summary (or drops its id) leaves a dangling reference the attribute
    // test cannot see. A screen reader reads what resolves.
    const summary = () => {
      const ids = (input(container).getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean);
      const found = ids.map((id) => container.querySelector(`[id="${id}"]`))
        .filter((n) => n && n.classList.contains("twc-ms__sr"));
      return found.length === 1 ? found[0].textContent : null;
    };
    expect(summary(), "the field's description does not resolve to the #610 summary").toMatch(/^7 selected: Alpha, Bravo/);
    fireEvent.keyDown(input(container), { key: "F2" });
    // hiddenOpts is derived from maxTagCount alone, never from moreOpen, so expanding must not pull the
    // summary out of the description for the users who never see the button.
    expect(summary(), "expanding broke the aria-describedby -> summary link").toMatch(/^7 selected: Alpha, Bravo/);
  });

  it("a host onKeyDown runs first and can suppress it", () => {
    const seen = [];
    const { container } = overflowing({
      onKeyDown: (e) => { seen.push(e.key); if (e.key === "F2") e.preventDefault(); },
    });
    fireEvent.keyDown(input(container), { key: "F2" });
    expect(seen).toEqual(["F2"]);
    expect(chips(container), "the host's preventDefault did not suppress the built-in branch")
      .toEqual(["Alpha", "Bravo", "Charlie"]);
  });

  it("the documented disabled limit is real: a disabled field takes no focus, so no key can arrive", () => {
    const { container } = overflowing({ disabled: true });
    // The pill still RENDERS and still reads on hover/pointer - reading a read-only selection is not a
    // mutation (#624). What it cannot do is receive a keystroke, because there is nowhere for focus to
    // land: the input is the control's only tab stop and it is disabled.
    expect(pill(container)).not.toBeNull();
    expect(input(container).disabled).toBe(true);
    input(container).focus();
    expect(document.activeElement).not.toBe(input(container));
    const stops = Array.from(container.querySelectorAll("button, input, [tabindex]"))
      .filter((n) => n.getAttribute("tabindex") !== "-1" && n.type !== "hidden" && !n.disabled);
    expect(stops.length, "something focusable appeared in a disabled control").toBe(0);
  });
});
