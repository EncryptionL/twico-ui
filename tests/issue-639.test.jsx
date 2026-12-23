import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join } from "node:path";
import { Select } from "../components/inputs/Select.jsx";
import { Combobox } from "../components/inputs/Combobox.jsx";
import { MultiSelect } from "../components/inputs/MultiSelect.jsx";
import { Rating } from "../components/inputs/Rating.jsx";
import { Slider } from "../components/inputs/Slider.jsx";
import { Radio } from "../components/inputs/Radio.jsx";

// #639 - `disabled` on a Twico picker did not keep its value out of the form payload.
//
// Six call sites in the library render an <input type="hidden"> to put a non-native widget's value
// into a native submission. Three of them carried `disabled`, three did not - checked against the
// source AND against the shipped dist/index.mjs of 1.66.0, which emits:
//   value: current ?? ""                      x2  -> Select, Combobox   (no gate)
//   value: v                                  x1  -> MultiSelect        (no gate)
//   value: val, disabled: disabled || void 0  x2  -> Rating             (gated)
//   value: v,   disabled: disabled || void 0  x1  -> Slider             (gated)
// The issue's body reads the first gated pair as "Select (x2)" and so proposes a MultiSelect-only
// fix; `val` is Rating's variable, and Select's is `current`. The issue's TITLE has the accurate
// list, which is why this closes three components and not one. Recorded because the half-fix would
// have left the exact divergence the issue is about, under two different names.
//
// These are behaviour tests, not attribute tests: measured first, jsdom implements the submission
// rule - it omits a disabled control when constructing the form data set, and does NOT treat
// readOnly as a gate (readonly fields submit). So reverting any one gate turns a payload assertion
// red on its own, with no need to assert the attribute.

const options = [
  { value: "a", label: "Apple" },
  { value: "b", label: "Banana" },
  { value: "c", label: "Cherry" },
];

const payload = (container, key) => new FormData(container.querySelector("form")).getAll(key);

afterEach(cleanup);

describe("#639 a disabled picker keeps its value out of the payload", () => {
  it("Select submits nothing when disabled", () => {
    const { container, rerender } = render(
      <form><Select options={options} value="c" name="fruit" disabled onChange={() => {}} /></form>
    );
    expect(payload(container, "fruit")).toEqual([]);
    // Positive control, same test: the assertion above must fail for the right reason. Without it a
    // broken render (no hidden input at all, a renamed field) reads as a pass.
    rerender(<form><Select options={options} value="c" name="fruit" onChange={() => {}} /></form>);
    expect(payload(container, "fruit")).toEqual(["c"]);
  });

  it("Combobox submits nothing when disabled", () => {
    const { container, rerender } = render(
      <form><Combobox options={options} value="c" name="fruit" disabled onChange={() => {}} /></form>
    );
    expect(payload(container, "fruit")).toEqual([]);
    rerender(<form><Combobox options={options} value="c" name="fruit" onChange={() => {}} /></form>);
    expect(payload(container, "fruit")).toEqual(["c"]);
  });

  it("MultiSelect submits none of its values when disabled", () => {
    const { container, rerender } = render(
      <form><MultiSelect options={options} value={["a", "c"]} name="fruits" disabled onChange={() => {}} /></form>
    );
    // Every value, not just the first: this control renders one hidden input per selection, so a
    // gate applied to only the first would still leak the rest.
    expect(payload(container, "fruits")).toEqual([]);
    rerender(<form><MultiSelect options={options} value={["a", "c"]} name="fruits" onChange={() => {}} /></form>);
    expect(payload(container, "fruits")).toEqual(["a", "c"]);
  });
});

describe("#639 the two controls that always had the gate keep it", () => {
  // Neither had a test for this before #639 - the issue cites them as the correct precedent, and
  // that precedent was resting on nothing. Both of Rating's two render branches are covered.
  it("Rating (interactive branch) submits nothing when disabled", () => {
    const { container, rerender } = render(
      <form><Rating value={3} name="stars" disabled onChange={() => {}} /></form>
    );
    expect(payload(container, "stars")).toEqual([]);
    rerender(<form><Rating value={3} name="stars" onChange={() => {}} /></form>);
    expect(payload(container, "stars")).toEqual(["3"]);
  });

  it("Rating (readOnly branch) submits nothing when disabled", () => {
    const { container, rerender } = render(
      <form><Rating value={3} name="stars" readOnly disabled /></form>
    );
    expect(payload(container, "stars")).toEqual([]);
    // readOnly alone is NOT a submission gate, in the spec or here - only `disabled` is.
    rerender(<form><Rating value={3} name="stars" readOnly /></form>);
    expect(payload(container, "stars")).toEqual(["3"]);
  });

  it("Slider submits nothing when disabled, in single and range mode", () => {
    const { container, rerender } = render(
      <form><Slider value={30} name="vol" disabled onChange={() => {}} /></form>
    );
    expect(payload(container, "vol")).toEqual([]);
    rerender(<form><Slider value={[20, 60]} name="vol" disabled onChange={() => {}} /></form>);
    expect(payload(container, "vol")).toEqual([]);
    rerender(<form><Slider value={[20, 60]} name="vol" onChange={() => {}} /></form>);
    expect(payload(container, "vol")).toEqual(["20", "60"]);
  });
});

describe("#639 focusableWhenDisabled does not put a refused value back in the payload", () => {
  it("a soft-disabled MultiSelect is focusable and still submits nothing", () => {
    const { container } = render(
      <form>
        <MultiSelect options={options} value={["a", "c"]} name="fruits" maxTagCount={1}
          disabled focusableWhenDisabled onChange={() => {}} />
      </form>
    );
    // Preconditions - without these the payload assertion passes on a field that is simply hard
    // disabled, i.e. it would never see the case it exists for.
    const input = container.querySelector(".twc-ms__input");
    expect(input.disabled).toBe(false);
    expect(input.getAttribute("aria-disabled")).toBe("true");
    input.focus();
    expect(document.activeElement).toBe(input);

    expect(payload(container, "fruits")).toEqual([]);
  });

  it("the divergence that is genuinely forced: a soft-disabled Radio is still submitted", () => {
    // Narrowed by #641, and this test is what said so. The claim it originally made - that a
    // focusable soft-disabled toggle is NECESSARILY in the payload - was over-general: such a control
    // is in the payload only while it keeps its `name`, and only Radio must keep it. The browser keys
    // radio-group exclusivity and Arrow-key membership on that attribute, so withholding it leaves a
    // controlled `checked` radio checked beside a checked sibling. A Checkbox and a Switch have
    // neither property, so #641 withholds the name there and they submit nothing - see
    // tests/issue-641.test.jsx, which measures both halves.
    //   The over-generalisation came from this file's own commit: it repeated the inherited sentence
    // on CheckboxProps rather than checking which component it was true of.
    const { container } = render(
      <form><Radio name="plan" value="pro" checked disabled focusableWhenDisabled onChange={() => {}} /></form>
    );
    expect(container.querySelector("input").disabled, "precondition: soft-disabled, not hard").toBe(false);
    expect(payload(container, "plan")).toEqual(["pro"]);
  });
});

describe("#639 (source guard) every hidden input in the library is gated on disabled", () => {
  // The behaviour tests above name five components. A sixth picker added next year would not be in
  // that list, and would ship the same bug with CI green - the same blind spot
  // tests/control-token-call-sites.test.js was written for. This asserts the source instead.
  const root = resolve(__dirname, "..", "components");
  const walk = (dir) => readdirSync(dir).flatMap((e) => {
    const p = join(dir, e);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".jsx") ? [p] : [];
  });

  it("no component renders an ungated <input type=\"hidden\">", () => {
    const found = [];
    const offenders = [];
    for (const file of walk(root)) {
      for (const m of readFileSync(file, "utf8").matchAll(/<input\b[^>]*\/>/g)) {
        if (!/type="hidden"/.test(m[0])) continue;
        found.push(file);
        if (!/\bdisabled=/.test(m[0])) offenders.push(`${file.split(/[\\/]/).pop()}: ${m[0].trim()}`);
      }
    }
    // A floor, so the guard cannot pass by matching nothing: six call sites exist today (Select,
    // Combobox, MultiSelect, Slider, Rating x2). Before the fix this list had three offenders.
    expect(found.length).toBeGreaterThanOrEqual(6);
    expect(offenders).toEqual([]);
  });
});
