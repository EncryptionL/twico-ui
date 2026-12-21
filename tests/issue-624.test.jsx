import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { MultiSelect } from "../components/inputs/MultiSelect.jsx";

// #624 - #610 closed the keyboard and screen-reader routes to the labels behind the `+N more` pill and
// left the third one open. The pill was a <span> with no tabIndex, no role and no onClick, so its only
// affordance was the native title - and a finger has no hover. The labels were in the DOM and
// unreachable: the field read as "3 selected, +4 more" with no gesture that expanded the four. It
// matters more than one route suggests, because maxTagCount is most attractive on narrow viewports,
// which is exactly where the pointer IS a finger.
//
// The pill is a <button type="button" tabIndex={-1}> now that expands the hidden chips in place.
// tabIndex={-1} like chip-x, Clear and the chevron, because the input is deliberately this control's
// only tab stop (#99); stopPropagation keeps a tap from also opening the listbox. See docs/selects.md
// for why a Popover and a Tooltip were both rejected.

afterEach(() => { cleanup(); try { window.localStorage.clear(); } catch { /* jsdom w/o storage */ } });

describe("#624 the +N more pill reaches a finger", () => {
  const OPTS = ["Alpha", "Bravo", "Charlie", "Delta", "Echo", "Foxtrot", "Golf"];
  const pill = (c) => c.querySelector(".twc-ms__more");
  const chips = (c) => Array.from(c.querySelectorAll(".twc-ms__chip")).map((n) => n.textContent.replace(/Remove.*/, "").trim());

  it("is a button, so a tap has something to activate", () => {
    const { container } = render(<MultiSelect label="Tags" options={OPTS} value={OPTS.slice(0, 7)} maxTagCount={3} />);
    const p = pill(container);
    expect(p.tagName).toBe("BUTTON");
    expect(p.getAttribute("type")).toBe("button");
    expect(p.getAttribute("aria-expanded")).toBe("false");
    expect(p.textContent).toBe("+4 more");
  });

  it("stays out of the tab order - the input is the control's only tab stop (#99)", () => {
    const { container } = render(<MultiSelect label="Tags" options={OPTS} value={OPTS.slice(0, 7)} maxTagCount={3} />);
    expect(pill(container).getAttribute("tabindex")).toBe("-1");
    const stops = Array.from(container.querySelectorAll("button, input, [tabindex]"))
      .filter((n) => n.getAttribute("tabindex") !== "-1" && n.type !== "hidden");
    expect(stops.length).toBe(1);
    expect(stops[0].getAttribute("role")).toBe("combobox");
  });

  it("expands the hidden chips in place, and collapses again", () => {
    const { container } = render(<MultiSelect label="Tags" options={OPTS} value={OPTS.slice(0, 7)} maxTagCount={3} />);
    expect(chips(container)).toEqual(["Alpha", "Bravo", "Charlie"]);
    fireEvent.click(pill(container));
    expect(chips(container)).toEqual(OPTS);
    expect(pill(container).textContent).toBe("Show less");
    expect(pill(container).getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(pill(container));
    expect(chips(container)).toEqual(["Alpha", "Bravo", "Charlie"]);
    expect(pill(container).textContent).toBe("+4 more");
  });

  it("a tap on the pill does not also open the listbox", () => {
    const { container } = render(<MultiSelect label="Tags" options={OPTS} value={OPTS.slice(0, 7)} maxTagCount={3} />);
    const input = container.querySelector("input[role=combobox]");
    expect(input.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(pill(container));
    expect(input.getAttribute("aria-expanded")).toBe("false");
  });

  it("works on a disabled (read-only) control - reading a selection is not a mutation", () => {
    const { container } = render(<MultiSelect label="Tags" options={OPTS} value={OPTS.slice(0, 7)} maxTagCount={3} disabled />);
    fireEvent.click(pill(container));
    expect(chips(container)).toEqual(OPTS);
  });

  it("keeps #610 intact: the summary stays in aria-describedby through the expansion", () => {
    const { container } = render(<MultiSelect label="Tags" options={OPTS} value={OPTS.slice(0, 7)} maxTagCount={3} />);
    const input = container.querySelector("input[role=combobox]");
    const described = () => input.getAttribute("aria-describedby");
    const summary = () => container.querySelector(".twc-ms__sr");
    expect(described()).toContain(summary().id);
    expect(summary().textContent).toBe("7 selected: Alpha, Bravo, Charlie, Delta, Echo, Foxtrot, Golf");
    fireEvent.click(pill(container));
    expect(described()).toContain(summary().id);
    expect(summary().textContent).toBe("7 selected: Alpha, Bravo, Charlie, Delta, Echo, Foxtrot, Golf");
  });

  it("keeps the hover route: a title while collapsed, dropped once everything is visible", () => {
    const { container } = render(<MultiSelect label="Tags" options={OPTS} value={OPTS.slice(0, 7)} maxTagCount={3} />);
    expect(pill(container).getAttribute("title")).toBe("Delta, Echo, Foxtrot, Golf");
    fireEvent.click(pill(container));
    expect(pill(container).hasAttribute("title")).toBe(false);
  });

  it("no pill at all when nothing overflows", () => {
    const { container } = render(<MultiSelect label="Tags" options={OPTS} value={OPTS.slice(0, 2)} maxTagCount={3} />);
    expect(pill(container)).toBe(null);
    expect(container.querySelector(".twc-ms__sr")).toBe(null);
  });
});

describe("#624 (review) the pill does not strand focus or the expanded state", () => {
  const OPTS = ["Alpha", "Bravo", "Charlie", "Delta", "Echo", "Foxtrot"];
  const pill = (c) => c.querySelector(".twc-ms__more");
  const input = (c) => c.querySelector(".twc-ms__input");
  const chipCount = (c) => c.querySelectorAll(".twc-ms__chip").length;

  // The click handler has to stopPropagation or the control's onClick opens the listbox on a gesture
  // that only asked to read the hidden labels. But that same stop also cancelled the control's
  // `inputRef.current?.focus()`, and nothing put focus back: a mouse click parked DOM focus on a
  // tabIndex={-1} button whose only sibling carries the field's `onKeyDown`, so Escape stopped
  // closing the listbox, the arrows stopped moving the active option, and Tab resumed from the pill
  // into this field's own input - reopening the listbox the user was trying to leave.
  it("preventDefault on mousedown keeps focus where it was", () => {
    const { container } = render(<MultiSelect label="Tags" options={OPTS} value={OPTS} maxTagCount={2} />);
    input(container).focus();
    expect(document.activeElement).toBe(input(container));
    const ev = fireEvent.mouseDown(pill(container));
    // fireEvent returns false when a handler called preventDefault - that is what stops the browser
    // moving focus to the button, so there is nothing to restore afterwards.
    expect(ev).toBe(false);
    fireEvent.click(pill(container));
    expect(document.activeElement).toBe(input(container));
    // and the stopPropagation it depends on still holds: no listbox, and the pill did toggle.
    expect(container.querySelector("[role=listbox]")).toBe(null);
    expect(pill(container).getAttribute("aria-expanded")).toBe("true");
  });

  // `moreOpen` had no reset, and the pill unmounting does not unmount the component, so the flag
  // survived the selection dropping back under the cap. The NEXT overflowing selection then mounted
  // the pill already reading "Show less", rendering every chip and silently ignoring maxTagCount on a
  // selection the user had never expanded.
  it("collapses when the selection drops below the cap, so the next one starts collapsed", () => {
    const { container, rerender } = render(<MultiSelect label="Tags" options={OPTS} value={OPTS} maxTagCount={2} />);
    fireEvent.click(pill(container));
    expect(chipCount(container)).toBe(6);
    expect(pill(container).textContent).toBe("Show less");

    rerender(<MultiSelect label="Tags" options={OPTS} value={[]} maxTagCount={2} />);
    expect(pill(container)).toBe(null);

    rerender(<MultiSelect label="Tags" options={OPTS} value={OPTS} maxTagCount={2} />);
    expect(chipCount(container)).toBe(2);
    expect(pill(container).textContent).toBe("+4 more");
    expect(pill(container).getAttribute("aria-expanded")).toBe("false");
  });

  it("collapses when maxTagCount rises above the selection and falls back", () => {
    const { container, rerender } = render(<MultiSelect label="Tags" options={OPTS} value={OPTS.slice(0, 3)} maxTagCount={2} />);
    fireEvent.click(pill(container));
    expect(pill(container).textContent).toBe("Show less");
    rerender(<MultiSelect label="Tags" options={OPTS} value={OPTS.slice(0, 3)} maxTagCount={5} />);
    expect(pill(container)).toBe(null);
    rerender(<MultiSelect label="Tags" options={OPTS} value={OPTS.slice(0, 3)} maxTagCount={2} />);
    expect(pill(container).textContent).toBe("+1 more");
  });
});
