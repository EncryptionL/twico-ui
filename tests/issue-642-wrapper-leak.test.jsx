import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { RadioGroup } from "../components/inputs/RadioGroup.jsx";

// #642, the leak half - and this is in a FILE OF ITS OWN on purpose, because the thing it asserts on
// is global state that only the first render in a module graph can observe.
//
// React's "does not recognize the X prop on a DOM element" warning is latched per prop NAME in a
// module-global table (`warnedProperties` in react-dom's development build): the first render that
// leaks `focusableWhenDisabled` onto a DOM element warns, and every later render in the same module
// graph is silent forever. vitest isolates module state per FILE, not per test.
//
// That is not a footnote, it is the defect this file exists to repair. The same assertions used to
// sit at the end of tests/issue-642.test.jsx, after six tests that each render
// <RadioGroup ... focusableWhenDisabled>. Measured, with RadioGroup.jsx replaced by its exact
// pre-#642 source: the whole-file run was 5 failed / 3 passed and BOTH of those assertions were
// among the three that PASSED - the block whose whole stated job was to catch the leak stayed green
// while the leak was live. Run alone (`-t "not leaked"`) the same reverted source failed it, because
// the six earlier renders were skipped. So the injection test that certified it passed *because* it
// was scoped to one describe, and CI, which runs whole files, would never have caught the leak.
//
//   step 1   render the real component while the latch is still cold, and require silence.
//   step 2   then leak the SAME prop name deliberately and require a warning. That is what proves
//            step 1's silence was real and not latched: if step 1 had leaked, step 2 would be the
//            second occurrence for that name and would see nothing.
//
// Both steps are one `it` so the order cannot be broken by reordering, `.only`, or a `-t` filter.
// There is deliberately no assertion on the wrapper's attributes: React removes a boolean value from
// a non-data/non-aria attribute, so `getAttribute("focusablewhendisabled")` is null whether the prop
// leaked or not (measured) - an assertion that cannot fail in any world is not a guard.

afterEach(cleanup);

describe("#642 the group-level prop is forwarded, not leaked onto the wrapper div", () => {
  it("React logs no unrecognized-prop warning - and the same spy proves it still could", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const complaints = () =>
      spy.mock.calls.filter(
        (c) =>
          /does not recognize|unrecognized|Invalid DOM property/i.test(String(c[0])) &&
          c.some((a) => String(a).toLowerCase().includes("focusablewhendisabled"))
      );

    // STEP 1 - the real component, the first render in this file, latch cold.
    const { container } = render(
      <RadioGroup disabled focusableWhenDisabled value="a" onChange={() => {}}
        options={[{ value: "a", label: "A" }]} />
    );
    expect(container.querySelector('[role="radiogroup"]'),
      "precondition: the group rendered at all").not.toBeNull();
    expect(container.querySelectorAll('input[type="radio"]').length,
      "precondition: and it built its radios, so the prop had somewhere to go").toBe(1);
    expect(complaints(), `React complained: ${JSON.stringify(complaints()[0] ?? null)}`).toEqual([]);
    cleanup();

    // STEP 2 - the positive control, on the SAME prop name. A different name would always be a first
    // occurrence and so could not detect the latch at all; this one can only warn if step 1 did not.
    render(<div role="group" focusableWhenDisabled />);
    expect(complaints().length,
      "the latch was already set, so step 1's silence proved nothing: the prop is leaking")
      .toBeGreaterThan(0);

    spy.mockRestore();
  });
});
