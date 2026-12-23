import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { RadioGroup } from "../components/inputs/RadioGroup.jsx";
import { Radio } from "../components/inputs/Radio.jsx";

// #642 - `Radio` has taken `focusableWhenDisabled` since #585; `RadioGroup` neither declared nor
// forwarded it. Three paths, all measured before the fix:
//
//   options    unreachable. The group builds each Radio itself from a fixed prop set, and
//              RadioGroupOption had no such field - no route per group and none per option. This is
//              the path a group disabled wholesale usually uses, which is the #585 scenario itself.
//   children   reachable, but only per child: cloneElement overrides a fixed set and leaves the rest
//              alone, so a hand-written <Radio focusableWhenDisabled /> survived. Note the shape of
//              the neighbours - disabled, required, size and tone all have a group-level default a
//              child can override - which is what made the gap look like an omission.
//   group      went nowhere. It fell into `...rest`, reached the wrapper div, and React logged
//              "does not recognize the focusableWhenDisabled prop on a DOM element" (measured: 1
//              console.error, and the attribute never landed - React drops it rather than writing it).
//
// One correction to the report, measured both ways: it says the group-level attempt "typechecks".
// For a TS consumer writing it inline it does NOT - an undeclared prop on RadioGroup is TS2322,
// which is TypeScript correctly reporting that the prop does not exist. The silent paths are a JS
// consumer and a TS consumer spreading a wider object, where excess-property checks do not apply
// (both confirmed with throwaway fixtures). The `options` gap is the part that was silent for
// everyone, and it is the reason this is a fix rather than a docs change.

const radios = (c) => [...c.querySelectorAll('input[type="radio"]')];
const shape = (i) => ({ nativelyDisabled: i.disabled, ariaDisabled: i.getAttribute("aria-disabled") });
const SOFT = { nativelyDisabled: false, ariaDisabled: "true" };
const HARD = { nativelyDisabled: true, ariaDisabled: null };

afterEach(cleanup);

describe("#642 the options path forwards focusableWhenDisabled", () => {
  it("the group-level default reaches every built radio", () => {
    const { container } = render(
      <RadioGroup disabled focusableWhenDisabled value="a" onChange={() => {}}
        options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} />
    );
    expect(radios(container).map(shape)).toEqual([SOFT, SOFT]);
    // ...and they are genuinely reachable, which is the point of the prop.
    const first = radios(container)[0];
    first.focus();
    expect(document.activeElement).toBe(first);
  });

  it("positive control: without the prop the built radios are natively disabled", () => {
    const { container } = render(
      <RadioGroup disabled value="a" onChange={() => {}}
        options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} />
    );
    expect(radios(container).map(shape)).toEqual([HARD, HARD]);
  });

  it("a per-option value overrides the group default, in both directions", () => {
    const off = render(
      <RadioGroup disabled focusableWhenDisabled value="a" onChange={() => {}}
        options={[{ value: "a", label: "A" }, { value: "b", label: "B", focusableWhenDisabled: false }]} />
    );
    expect(radios(off.container).map(shape), "option b opts out of the group default").toEqual([SOFT, HARD]);
    cleanup();
    const on = render(
      <RadioGroup disabled value="a" onChange={() => {}}
        options={[{ value: "a", label: "A" }, { value: "b", label: "B", focusableWhenDisabled: true }]} />
    );
    expect(radios(on.container).map(shape), "option b opts in where the group did not").toEqual([HARD, SOFT]);
  });

  it("a per-option disabled still composes with the group default", () => {
    // One refused choice in an otherwise live group - the case a per-option value is actually for.
    const { container } = render(
      <RadioGroup focusableWhenDisabled value="a" onChange={() => {}}
        options={[{ value: "a", label: "A" }, { value: "b", label: "B", disabled: true }]} />
    );
    const [a, b] = radios(container);
    expect(a.disabled, "a is not disabled at all").toBe(false);
    expect(a.getAttribute("aria-disabled"), "and is not soft-disabled either - it is simply live").toBeNull();
    expect(shape(b), "b is refused but reachable, so a Tooltip on it opens on focus").toEqual(SOFT);
  });
});

describe("#642 the children path keeps the child-wins precedence of its neighbours", () => {
  it("the group-level default reaches a child that does not say", () => {
    const { container } = render(
      <RadioGroup disabled focusableWhenDisabled value="a" onChange={() => {}}>
        <Radio value="a" label="A" />
        <Radio value="b" label="B" />
      </RadioGroup>
    );
    expect(radios(container).map(shape)).toEqual([SOFT, SOFT]);
  });

  it("an explicit child value wins over the group, in both directions", () => {
    const off = render(
      <RadioGroup disabled focusableWhenDisabled value="a" onChange={() => {}}>
        <Radio value="a" label="A" />
        <Radio value="b" label="B" focusableWhenDisabled={false} />
      </RadioGroup>
    );
    expect(radios(off.container).map(shape)).toEqual([SOFT, HARD]);
    cleanup();
    // The pre-#642 route, which must keep working unchanged: a hand-written child with no group default.
    const on = render(
      <RadioGroup disabled value="a" onChange={() => {}}>
        <Radio value="a" label="A" />
        <Radio value="b" label="B" focusableWhenDisabled />
      </RadioGroup>
    );
    expect(radios(on.container).map(shape)).toEqual([HARD, SOFT]);
  });
});

describe("#642 the prop is forwarded, not leaked onto the wrapper", () => {
  it("React logs no unrecognized-prop warning, and nothing lands on the radiogroup div", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = render(
      <RadioGroup disabled focusableWhenDisabled value="a" onChange={() => {}}
        options={[{ value: "a", label: "A" }]} />
    );
    const div = container.querySelector('[role="radiogroup"]');
    expect(div.getAttribute("focusablewhendisabled")).toBeNull();
    expect(div.getAttribute("focusableWhenDisabled")).toBeNull();
    const unrecognized = spy.mock.calls.filter((c) => /does not recognize|unrecognized|Invalid DOM property/i.test(String(c[0])));
    expect(unrecognized, `React complained: ${JSON.stringify(unrecognized[0] ?? null)}`).toEqual([]);
    spy.mockRestore();
  });

  it("positive control: the same spy does catch an unrecognized prop", () => {
    // Without this, the test above passes just as well with a spy that can never fire - which is how
    // a drift guard quietly stops guarding.
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <RadioGroup disabled value="a" onChange={() => {}} someUndeclaredCamelProp
        options={[{ value: "a", label: "A" }]} />
    );
    const unrecognized = spy.mock.calls.filter((c) => /does not recognize|unrecognized|Invalid DOM property/i.test(String(c[0])));
    expect(unrecognized.length).toBeGreaterThan(0);
    spy.mockRestore();
  });
});
