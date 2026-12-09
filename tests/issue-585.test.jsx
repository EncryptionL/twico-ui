import React from "react";
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, cleanup, fireEvent, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Checkbox } from "../components/inputs/Checkbox.jsx";
import { Radio } from "../components/inputs/Radio.jsx";
import { Switch } from "../components/inputs/Switch.jsx";
import { Tooltip } from "../components/overlay/Tooltip.jsx";
import { CardGrid } from "../components/data-display/CardGrid.jsx";

// #585: CardGrid with selectionPlacement="none" invites a host to draw its own selection control, but
// a host could not match the grid's own refusal: the grid hand-rolls aria-disabled so a refused card
// stays focusable and its reason is keyboard-reachable, while `disabled` on Checkbox/Radio/Switch was
// always the native attribute, which is not focusable. focusableWhenDisabled closes that gap.
afterEach(() => cleanup());

const CASES = [
  { name: "Checkbox", C: Checkbox, extra: {} },
  { name: "Radio", C: Radio, extra: { name: "grp", value: "a" } },
  { name: "Switch", C: Switch, extra: {} },
];

const inputOf = (c) => c.querySelector("input");

for (const { name, C, extra } of CASES) {
  describe(`${name} focusableWhenDisabled (#585)`, () => {
    it("renders aria-disabled instead of native disabled and stays focusable", () => {
      const { container } = render(<C label="Pick me" disabled focusableWhenDisabled {...extra} />);
      const input = inputOf(container);
      expect(input.hasAttribute("disabled")).toBe(false);
      expect(input.getAttribute("aria-disabled")).toBe("true");
      act(() => input.focus());
      expect(document.activeElement).toBe(input);
    });

    it("without the flag, a disabled control keeps the native attribute and is unfocusable", () => {
      const { container } = render(<C label="Pick me" disabled {...extra} />);
      const input = inputOf(container);
      expect(input.hasAttribute("disabled")).toBe(true);
      expect(input.hasAttribute("aria-disabled")).toBe(false);
      act(() => input.focus());
      expect(document.activeElement).not.toBe(input);
    });

    it("keeps the refused styling hook on the label", () => {
      const { container } = render(<C label="Pick me" disabled focusableWhenDisabled {...extra} />);
      expect(container.querySelector("label").getAttribute("data-disabled")).toBe("true");
    });

    it("blocks a pointer click: checkedness reverts and neither onChange nor onClick fires", () => {
      const onChange = vi.fn();
      const onClick = vi.fn();
      const { container } = render(
        <C label="Pick me" disabled focusableWhenDisabled defaultChecked={false}
          onChange={onChange} onClick={onClick} {...extra} />
      );
      const input = inputOf(container);
      fireEvent.click(input);
      expect(input.checked).toBe(false);
      // The onChange guard is load-bearing, not belt-and-braces: preventDefault() reverts the DOM
      // checkedness, but React synthesises onChange from the same native click and fires it with the
      // already-toggled value, so a controlled consumer would flip state it had just refused.
      expect(onChange).not.toHaveBeenCalled();
      expect(onClick).not.toHaveBeenCalled();
    });

    it("blocks the keyboard Space activation", async () => {
      const onChange = vi.fn();
      const { container } = render(
        <C label="Pick me" disabled focusableWhenDisabled defaultChecked={false} onChange={onChange} {...extra} />
      );
      const input = inputOf(container);
      act(() => input.focus());
      await userEvent.keyboard(" ");
      expect(input.checked).toBe(false);
      expect(onChange).not.toHaveBeenCalled();
    });

    it("drops the native required but keeps aria-required", () => {
      const { container } = render(<C label="Pick me" required disabled focusableWhenDisabled {...extra} />);
      const input = inputOf(container);
      expect(input.hasAttribute("required")).toBe(false);
      expect(input.getAttribute("aria-required")).toBe("true");
    });

    it("does not block form submission the way a stuck required control would", () => {
      // Parity with native `disabled`, which is barred from constraint validation. Without the
      // required drop the form refuses to submit and points its bubble at a control the user is
      // not allowed to check.
      const { container: soft } = render(
        <form><C label="Agree" required disabled focusableWhenDisabled {...extra} /></form>
      );
      const { container: native } = render(
        <form><C label="Agree" required disabled {...extra} /></form>
      );
      expect(soft.querySelector("form").checkValidity()).toBe(true);
      expect(soft.querySelector("form").checkValidity())
        .toBe(native.querySelector("form").checkValidity());
    });

    it("still toggles normally when it is not disabled", async () => {
      const onChange = vi.fn();
      const onClick = vi.fn();
      const { container } = render(
        <C label="Pick me" focusableWhenDisabled defaultChecked={false}
          onChange={onChange} onClick={onClick} {...extra} />
      );
      const input = inputOf(container);
      fireEvent.click(input);
      expect(input.checked).toBe(true);
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("scopes its :active press feedback away from a refused control", () => {
      render(<C label="Pick me" {...extra} />);
      const css = Array.from(document.querySelectorAll("style")).map((s) => s.textContent).join("\n");
      expect(css).toMatch(/:active:not\(\[aria-disabled="true"\]\)/);
    });
  });
}

describe("the scenario from #585: a host-drawn control reaches its reason by keyboard", () => {
  it("opens the Tooltip on focus and points aria-describedby at the reason", () => {
    vi.useFakeTimers();
    try {
      const { container } = render(
        <Tooltip label="Archived items cannot be selected" delay={0}>
          <Checkbox label="Select Alpha" disabled focusableWhenDisabled />
        </Tooltip>
      );
      const input = container.querySelector("input");
      // Reachable at all - the whole point of the issue.
      act(() => input.focus());
      expect(document.activeElement).toBe(input);
      act(() => { vi.advanceTimersByTime(20); });
      const bubble = document.querySelector(".twc-tooltip");
      expect(bubble).toBeTruthy();
      expect(bubble.getAttribute("data-show")).toBe("true");
      // ...and the association lands on the control that took focus, not on a wrapper.
      const ids = (input.getAttribute("aria-describedby") || "").split(" ").filter(Boolean);
      const texts = ids.map((id) => document.getElementById(id)?.textContent);
      expect(texts).toContain("Archived items cannot be selected");
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("CardGrid's own refused checkbox is unchanged (#582 non-regression)", () => {
  const rows = [{ id: "a", name: "Alpha" }, { id: "b", name: "Beta" }];
  it("still carries aria-disabled from a directly-passed prop", () => {
    const { container } = render(
      <CardGrid rows={rows} rowKey={(r) => r.id} checkboxSelection
        isRowSelectable={(r) => r.id !== "b"}
        rowSelectionDisabledReason={() => "Beta is locked"}
        renderCard={(r) => <div>{r.name}</div>} />
    );
    const boxes = Array.from(container.querySelectorAll(".twc-cardgrid__pick input"));
    expect(boxes).toHaveLength(2);
    // CardGrid passes aria-disabled itself and never passes `disabled`; the new attribute is written
    // before the spread precisely so that keeps working.
    expect(boxes[0].getAttribute("aria-disabled")).toBeNull();
    expect(boxes[1].getAttribute("aria-disabled")).toBe("true");
    expect(boxes[1].hasAttribute("disabled")).toBe(false);
  });
});
