import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";

import { Input } from "../components/inputs/Input.jsx";
import { Textarea } from "../components/inputs/Textarea.jsx";
import { Currency } from "../components/inputs/Currency.jsx";
import { CurrencyField } from "../components/inputs/CurrencyField.jsx";
import { Select } from "../components/inputs/Select.jsx";
import { Combobox } from "../components/inputs/Combobox.jsx";
import { MultiSelect } from "../components/inputs/MultiSelect.jsx";
import { RadioGroup } from "../components/inputs/RadioGroup.jsx";
import { Checkbox } from "../components/inputs/Checkbox.jsx";
import { Radio } from "../components/inputs/Radio.jsx";
import { Switch } from "../components/inputs/Switch.jsx";
import { ColorPicker } from "../components/inputs/ColorPicker.jsx";
import { DatePicker } from "../components/inputs/DatePicker.jsx";
import { DateRangePicker } from "../components/inputs/DateRangePicker.jsx";
import { TimePicker } from "../components/inputs/TimePicker.jsx";
import { DateTimePicker } from "../components/inputs/DateTimePicker.jsx";
import { FileUpload } from "../components/inputs/FileUpload.jsx";
import { Slider } from "../components/inputs/Slider.jsx";

// #651 - the follow-up to #647, filed against 1.67.1.
//
// #647's commit claimed the merged description "reaches the element that takes FOCUS on all 18".
// Its census asserted something else: that every element carrying the control's OWN description id
// also carries the caller's, and that the caller's id is nowhere else. Co-location, not focus. Two
// controls satisfy co-location while putting BOTH ids on a container that cannot be focused:
//
//   RadioGroup      both keys on the `role="radiogroup"` div; the `<input type="radio">` children
//                   that actually take focus received neither
//   DateTimePicker  the key on the `.twc-dtp__row[role="group"]` div; the two `role="button"`
//                   controls under it received neither
//
// Measured in Chrome rather than argued, over CDP `Accessibility.getFullAXTree`: every radio and
// both picker controls computed an EMPTY accessible description, while the container node carried
// the whole string. The accname algorithm is per-element - the APG's own description calculation
// starts "the aria-describedby property is used if present" and no step walks up to an ancestor.
// The library had already written the strict reading down, in Slider.jsx, as the reason its range
// mode mirrors the merge onto BOTH thumbs: "aria-describedby is announced when its own element
// takes focus". The release shipped the principle and its counter-example together.
//
// The fix keeps the container copy and adds the children, which is what React Aria does:
// `useRadioGroup` spreads the field props onto the role="radiogroup" wrapper AND `useRadio` merges
// the group's `descriptionId` into each input's own `aria-describedby`. Checked in its source, not
// assumed - MUI, the usual cross-reference, sets no `aria-describedby` on a RadioGroup at all and
// gives FormHelperText no id, so it could not settle the question either way.
//
// Three different counts came out of this, which is the methodological point and the reason this
// file asserts exactly ONE criterion:
//   18  the #647 claim, from a co-location census
//   16  the true figure on the focus criterion, which this file now enforces
//   17  what a probe keyed on a hand-written selector list tends to produce, because
//       `[role="radiogroup"]` is a natural thing to put in such a list and `[role="group"]` is not
//   13  what MY first probe produced, a false negative on Checkbox/Radio/Switch - those three link
//       an error id only and never a hint, so a hint-only fixture found no own description at all
//
// What this file CANNOT do, stated plainly: jsdom has no accessible-name/description computation,
// so it asserts the DOM precondition (the attribute is ON the focusable element) rather than the
// computed description. The computed description was verified in Chrome out of band, with the
// numbers above. `dom-accessibility-api` would compute it, but it is only a transitive dependency
// here - the same reason tests/release-node-version.test.js stays dependency-free.

const opts = [{ value: "a", label: "A" }, { value: "b", label: "B" }];

// The documented population of 18 (docs/selects.md section 5): every control in components/inputs/
// that composes a hint/error description id of its own. `Field` is a wrapper, not a control.
const ALL_CONTROLS = [
  ["Input", Input, {}],
  ["Textarea", Textarea, {}],
  ["Currency", Currency, {}],
  ["CurrencyField", CurrencyField, {}],
  ["Select", Select, { options: opts }],
  ["Combobox", Combobox, { options: opts }],
  ["MultiSelect", MultiSelect, { options: opts }],
  ["RadioGroup", RadioGroup, { options: opts }],
  ["Checkbox", Checkbox, { label: "L" }],
  ["Radio", Radio, { label: "L", value: "a" }],
  ["Switch", Switch, { label: "L" }],
  ["ColorPicker", ColorPicker, {}],
  ["DatePicker", DatePicker, {}],
  ["DateRangePicker", DateRangePicker, {}],
  ["TimePicker", TimePicker, {}],
  ["DateTimePicker", DateTimePicker, {}],
  ["FileUpload", FileUpload, {}],
  ["Slider", Slider, {}],
];

// Focusability derived from HTML itself, NOT from a list of this library's class names or roles -
// a list-keyed probe is what produces 17. The only library-specific knowledge here is none.
const NATIVELY_FOCUSABLE = new Set(["input", "select", "textarea", "button"]);
function isFocusable(el) {
  if (el.hasAttribute("disabled")) return false;
  const tag = el.tagName.toLowerCase();
  if (tag === "input" && el.getAttribute("type") === "hidden") return false;
  const ti = el.getAttribute("tabindex");
  if (ti !== null) return Number(ti) >= 0;
  if (tag === "a") return el.hasAttribute("href");
  return NATIVELY_FOCUSABLE.has(tag);
}
const describedIds = (el) => (el.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean);

afterEach(cleanup);

describe("#651 the merged description reaches an element that can actually take focus", () => {
  it.each(ALL_CONTROLS)("%s writes both ids on a FOCUSABLE element", (name, C, props) => {
    const { container } = render(
      <>
        <span id="zzcaller">Extra guidance</span>
        <C {...props} error="Bad value" aria-describedby="zzcaller" />
      </>
    );
    // The control's own id, discovered from the rendered message's visible text - never from the
    // `-desc` convention this fix also relies on, so the test cannot agree with itself.
    const msg = [...container.querySelectorAll("[id]")].find((el) => el.textContent === "Bad value");
    expect(msg, `${name}: rendered no error message element`).toBeTruthy();
    const ownId = msg.getAttribute("id");

    const focusables = [...container.querySelectorAll("*")].filter(isFocusable);
    expect(focusables.length, `${name}: nothing in the rendered tree can take focus`).toBeGreaterThan(0);

    const reached = focusables.filter((el) => {
      const ids = describedIds(el);
      return ids.includes(ownId) && ids.includes("zzcaller");
    });
    expect(
      reached.length,
      `${name}: no focusable element carries both ids. Focusable elements and their ` +
        `aria-describedby: ${JSON.stringify(focusables.map((el) => [el.tagName.toLowerCase(), el.getAttribute("aria-describedby")]))}`
    ).toBeGreaterThan(0);
  });

  it("RadioGroup gives EVERY radio the merged list, not just the first", () => {
    // Slider's range mode is the precedent and the reason: a single-element write leaves the other
    // focus target undescribed, and the user has no way to know which one they landed on.
    const { container } = render(
      <>
        <span id="zzcaller">Extra</span>
        <RadioGroup error="Bad value" aria-describedby="zzcaller"
          options={[{ value: "a", label: "A" }, { value: "b", label: "B" }, { value: "c", label: "C" }]} />
      </>
    );
    const msg = [...container.querySelectorAll("[id]")].find((el) => el.textContent === "Bad value");
    const ownId = msg.getAttribute("id");
    const radios = [...container.querySelectorAll('input[type="radio"]')];
    expect(radios).toHaveLength(3);
    for (const r of radios) {
      expect(describedIds(r), "a radio is missing the group's own description id").toContain(ownId);
      expect(describedIds(r), "a radio is missing the caller's id").toContain("zzcaller");
    }
  });

  it("DateTimePicker gives BOTH controls the merged list, not just the date half", () => {
    // Same reason as the radios and as Slider's two thumbs: whichever control the user lands on has
    // to carry it, and a one-sided write is invisible to the census above - that asserts only that
    // SOME focusable element reached it, which the time half alone would satisfy.
    const { container } = render(
      <>
        <span id="zzcaller">Extra</span>
        <DateTimePicker label="When" error="Bad value" aria-describedby="zzcaller" />
      </>
    );
    const msg = [...container.querySelectorAll("[id]")].find((el) => el.textContent === "Bad value");
    const ownId = msg.getAttribute("id");
    const controls = [...container.querySelectorAll('[role="button"]')].filter(isFocusable);
    expect(controls, "expected the date control and the time control").toHaveLength(2);
    for (const el of controls) {
      expect(describedIds(el), `${el.className}: missing the group's own description id`).toContain(ownId);
      expect(describedIds(el), `${el.className}: missing the caller's id`).toContain("zzcaller");
    }
  });

  it("RadioGroup keeps the keys on the role=radiogroup container as well", () => {
    // Deliberately BOTH placements, as in React Aria. A screen reader that announces a group's
    // description on entry keeps working; one that only reads the focused element now works too.
    // Asserted so that a later simplification has to be a decision rather than an omission.
    const { container } = render(<RadioGroup error="Bad value" options={opts} />);
    const group = container.querySelector('[role="radiogroup"]');
    const msg = [...container.querySelectorAll("[id]")].find((el) => el.textContent === "Bad value");
    expect(describedIds(group)).toContain(msg.getAttribute("id"));
    expect(group.getAttribute("aria-invalid"), "the invalid STATE stays on the group, as in React Aria").toBe("true");
  });

  it("RadioGroup children keep an aria-describedby of their own and gain the group's", () => {
    const { container } = render(
      <RadioGroup hint="Pick one" name="p">
        <Radio value="a" label="A" aria-describedby="childown" />
      </RadioGroup>
    );
    const hint = [...container.querySelectorAll("[id]")].find((el) => el.textContent === "Pick one");
    const radio = container.querySelector('input[type="radio"]');
    expect(describedIds(radio)).toContain("childown");
    expect(describedIds(radio)).toContain(hint.getAttribute("id"));
  });

  it("neither control renders an empty aria-describedby when there is nothing to describe", () => {
    for (const C of [RadioGroup, DateTimePicker]) {
      const { container, unmount } = render(<C label="L" options={opts} name="p" />);
      const empties = [...container.querySelectorAll("[aria-describedby]")]
        .filter((el) => !el.getAttribute("aria-describedby").trim());
      expect(empties, "an empty aria-describedby was rendered").toEqual([]);
      unmount();
    }
  });
});

describe("#651 DateTimePicker asserts its own invalid state instead of publishing a caller's denial", () => {
  // The narrower half of the issue. Before this, with a real `error`: NOTHING in the tree carried
  // aria-invalid="true", and a caller's `aria-invalid={false}` was published on the role-less root
  // beside a visible error message. The component recolours its children through `tone` and shows
  // the message once on the wrapper, so it had an invalid state - it just never said so in ARIA.
  const controls = (container) => [...container.querySelectorAll('[role="button"]')].filter(isFocusable);

  it("a real error forces aria-invalid=true on both focusable controls", () => {
    const { container } = render(<DateTimePicker label="When" error="Pick a date." />);
    const c = controls(container);
    expect(c).toHaveLength(2);
    for (const el of c) expect(el.getAttribute("aria-invalid")).toBe("true");
  });

  it("a caller's aria-invalid={false} cannot deny a real error", () => {
    const { container } = render(<DateTimePicker label="When" error="Pick a date." aria-invalid={false} />);
    for (const el of controls(container)) expect(el.getAttribute("aria-invalid")).toBe("true");
    // ...and nothing anywhere says false while the message is on screen.
    const falses = [...container.querySelectorAll('[aria-invalid="false"]')];
    expect(falses, "aria-invalid=false rendered beside a visible error").toEqual([]);
  });

  it("a caller's aria-invalid passes through where there is no error, onto the focusable controls", () => {
    const { container } = render(<DateTimePicker label="When" aria-invalid={true} />);
    const c = controls(container);
    expect(c).toHaveLength(2);
    for (const el of c) expect(el.getAttribute("aria-invalid")).toBe("true");
    // Not left on the role-less root wrapper, which is where `{...rest}` used to carry it.
    expect(container.firstChild.hasAttribute("aria-invalid"),
      "the caller's value is still stranded on the role-less root").toBe(false);
  });

  it("stays silent when there is neither an error nor a caller value", () => {
    const { container } = render(<DateTimePicker label="When" />);
    expect([...container.querySelectorAll("[aria-invalid]")]).toEqual([]);
  });
});
