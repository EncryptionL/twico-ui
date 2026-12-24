import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join, relative } from "node:path";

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
import { Button } from "../components/buttons/Button.jsx";
import { IconButton } from "../components/buttons/IconButton.jsx";

// #646 / #647 / #648 - the three follow-ups to #644, all filed against 1.67.0.
//
// #646  `aria-disabled` was still written BEFORE `{...rest}` on Select while #644 simultaneously made
//       `[aria-disabled="true"]` drive the trigger's background, opacity and cursor. A caller could
//       therefore hand a Select the disabled LOOK while every behavioural guard - which tests the
//       `disabled` PROP - kept it fully operable. Two changes that are each correct composing into a
//       state neither introduced alone. Measuring it turned up the opposite direction as well, on all
//       eight carriers of `focusableWhenDisabled` and reported by nobody: a caller could pass
//       `aria-disabled={false}` to a genuinely soft-disabled control and have it announce itself ENABLED
//       while refusing every interaction and carrying no native attribute either.
//       The fix is one rule on all three attributes of the block - twico's own POSITIVE state wins, a
//       caller's value passes through only where twico has none to assert - plus moving the disabled
//       APPEARANCE onto `data-disabled`, computed from the prop, which no caller can reach.
//
// #647  #644 fixed three controls out of a population of eighteen. Eleven spread `{...rest}` onto the
//       element that takes focus; the other SEVEN spread it onto a role-less root wrapper while writing
//       their own descId on an inner focusable node, so a caller's `aria-describedby` landed where
//       assistive tech never reads it. And three toggles wrote `aria-invalid={invalid || undefined}`
//       after the spread, so with no `error` twico's `undefined` won and a caller's value was dropped
//       entirely. Both counts - the issue's and the one in #644's own commit - were taken by grepping
//       for `const describedBy`, a local that only the already-merging controls happen to declare, so
//       the search term defined the population and the population excluded the defect.
//
// #648  The Combobox chevron had no disabled guard at all. `openMenu` refuses on the `disabled` prop so
//       the menu stayed shut, but `focus()` ran unconditionally - and once #644 gave the field a
//       soft-disabled focus ring there was something for that call to paint.
//
// The first test here is deliberately a rendered census rather than a source grep, because a source
// grep keyed on a variable name is what let the population be wrong twice.

const opts = [{ value: "a", label: "A" }, { value: "b", label: "B" }];

// Every form control that composes a description id of its own. Props are the minimum each needs to
// render; `error` is passed by the census itself so that every one of them emits its own id.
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

// The eight carriers of `focusableWhenDisabled`.
const CARRIERS = [
  ["Button", Button, { children: "Go" }],
  ["IconButton", IconButton, { "aria-label": "Go", children: "x" }],
  ["Select", Select, { options: opts }],
  ["Combobox", Combobox, { options: opts }],
  ["MultiSelect", MultiSelect, { options: opts, maxTagCount: 1 }],
  ["Checkbox", Checkbox, { label: "L" }],
  ["Radio", Radio, { label: "L", value: "a" }],
  ["Switch", Switch, { label: "L" }],
];

afterEach(cleanup);

describe("#647 every control merges a caller's aria-describedby onto the element that owns the description", () => {
  // The census. For each control: render it with a real error AND a caller id, find the element that
  // carries the control's OWN description id, and require the caller's id to be on that same element.
  // Nothing here is computed from the component's internals - the "own id" is discovered by reading the
  // rendered id of the message element, so the test cannot agree with itself on an empty result.
  it.each(ALL_CONTROLS)("%s puts both ids on one element, and strands none on an ancestor", (name, C, props) => {
    const { container } = render(
      <>
        <span id="zzcaller">Extra guidance</span>
        <C {...props} error="Bad value" aria-describedby="zzcaller" />
      </>
    );
    // The id the control rendered for its own message, discovered by the VISIBLE text rather than by a
    // class name or the `-desc` id convention - so the test cannot agree with itself about a shape it
    // also asserts. (FileUpload is why: its zone renders the hint span before the error span, so the
    // first class match was an element carrying no id at all.)
    const msg = [...container.querySelectorAll("[id]")].find((el) => el.textContent === "Bad value");
    expect(msg, `${name}: rendered no error message element to describe from`).toBeTruthy();
    const ownId = msg.getAttribute("id");
    expect(ownId, `${name}: its own message element carries no id`).toBeTruthy();

    const holders = [...container.querySelectorAll("[aria-describedby]")];
    const withOwn = holders.filter((el) => (el.getAttribute("aria-describedby") || "").split(/\s+/).includes(ownId));
    expect(withOwn.length, `${name}: nothing references its own description id`).toBeGreaterThan(0);

    // (a) every element carrying the control's own id also carries the caller's
    for (const el of withOwn) {
      expect((el.getAttribute("aria-describedby") || "").split(/\s+/), `${name}: caller id missing beside the own id`)
        .toContain("zzcaller");
    }
    // (b) and the caller's id is nowhere else - in particular not alone on a role-less ancestor, which
    //     is the exact #647 shape: present in the DOM, invisible to assistive tech.
    const stranded = holders.filter((el) => !withOwn.includes(el)
      && (el.getAttribute("aria-describedby") || "").split(/\s+/).includes("zzcaller"));
    expect(stranded.map((el) => el.tagName.toLowerCase() + "." + String(el.className).split(" ")[0]),
      `${name}: caller id stranded away from the described element`).toEqual([]);
  });

  it("no control points aria-describedby at an id that is not in the document", () => {
    // The one shape axe-core does flag (aria-valid-attr-value), and the reason FileUpload needs two
    // different merges: its headless branch renders no hint span, so referencing descId there without
    // an `error` would dangle. Checked with a hint and NO error, which is that exact case.
    const dangling = [];
    for (const [name, C, props] of ALL_CONTROLS) {
      const { container, unmount } = render(<C {...props} hint="Some hint" aria-describedby="zzcaller" />);
      for (const el of container.querySelectorAll("[aria-describedby]")) {
        for (const id of (el.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean)) {
          if (id === "zzcaller") continue; // supplied by the caller, intentionally not rendered here
          if (!container.querySelector(`[id="${id}"]`)) dangling.push(`${name}: #${id}`);
        }
      }
      unmount();
    }
    expect(dangling, "aria-describedby references an element that does not exist").toEqual([]);
  });

  it("FileUpload headless mode forwards onto the caller's trigger, keeping the trigger's own value first", () => {
    const { container } = render(
      <>
        <span id="zzcaller">Extra</span>
        <FileUpload error="Too big" aria-describedby="zzcaller"
          trigger={<button type="button" aria-describedby="zzown">Upload</button>} />
      </>
    );
    const btn = container.querySelector("button");
    const ids = (btn.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean);
    expect(ids[0], "the trigger's own description must stay first").toBe("zzown");
    expect(ids).toContain("zzcaller");
    expect(ids.length, "the error id must be forwarded too").toBe(3);
  });

  it("FileUpload headless mode with a hint and NO error: forwards the caller value, dangles nothing", () => {
    // Added because an injection sweep caught this gap: both headless assertions above pass `error`, so
    // reverting the clone to `&& error` - or dropping the `error ?` gate on descId - changed nothing any
    // test could see. This is the state that separates them: a hint, no error, so the headless branch
    // renders no element carrying descId at all.
    const { container } = render(
      <>
        <span id="zzcaller">Extra</span>
        <FileUpload hint="Some hint" aria-describedby="zzcaller"
          trigger={<button type="button">Upload</button>} />
      </>
    );
    const btn = container.querySelector("button");
    const ids = (btn.getAttribute("aria-describedby") || "").split(/\\s+/).filter(Boolean);
    expect(ids, "the caller value never reached the trigger").toContain("zzcaller");
    // The clone DOES run here, so this is where an invented aria-invalid would show up. "false" on a
    // control nobody called invalid is a claim the library has no business making - and because the
    // no-ARIA case below never clones at all, this is the only place that can catch it.
    expect(btn.hasAttribute("aria-invalid"), "the clone invented an aria-invalid the caller never passed").toBe(false);
    for (const id of ids) {
      if (id === "zzcaller") continue;
      expect(container.querySelector(`[id="${id}"]`), `aria-describedby points at #${id}, which is not rendered`).toBeTruthy();
    }
  });

  it("FileUpload headless mode with neither error nor caller value adds no ARIA at all", () => {
    const { container } = render(<FileUpload trigger={<button type="button">Upload</button>} />);
    const btn = container.querySelector("button");
    expect(btn.hasAttribute("aria-describedby"), "an empty merge must not render the attribute").toBe(false);
    expect(btn.hasAttribute("aria-invalid"), "twico asserts no invalid state in headless mode").toBe(false);
  });

  it("Slider merges onto BOTH range thumbs, not just the first", () => {
    const { container } = render(
      <>
        <span id="zzcaller">Extra</span>
        <Slider value={[2, 7]} hint="Pick a range" aria-describedby="zzcaller" />
      </>
    );
    const thumbs = [...container.querySelectorAll('[role="slider"]')];
    expect(thumbs.length, "range mode must render two thumbs").toBe(2);
    for (const t of thumbs) {
      expect((t.getAttribute("aria-describedby") || "").split(/\s+/), "a thumb lost the caller's id").toContain("zzcaller");
    }
  });
});

describe("#647 a caller can mark a toggle invalid, and an error still cannot be suppressed", () => {
  it.each([["Checkbox", Checkbox, { label: "L" }], ["Radio", Radio, { label: "L", value: "a" }], ["Switch", Switch, { label: "L" }]])(
    "%s keeps a caller's aria-invalid when it has no error of its own",
    (name, C, props) => {
      const { container } = render(<C {...props} aria-invalid="true" />);
      const input = container.querySelector("input");
      expect(input.getAttribute("aria-invalid"), `${name}: the caller's aria-invalid was dropped`).toBe("true");
    }
  );

  it.each(ALL_CONTROLS.filter(([n]) => n !== "DateTimePicker"))(
    "%s still forces aria-invalid true when it has a real error",
    (name, C, props) => {
      // The #72 rule, which the merge must not weaken: a visibly invalid control can never announce
      // itself valid. DateTimePicker is excluded because it asserts no invalid state at all - measured,
      // it recolours both child pickers through `tone` instead - so it has nothing to force.
      const { container } = render(<C {...props} error="Bad value" aria-invalid="false" />);
      const lying = [...container.querySelectorAll('[aria-invalid="false"]')];
      expect(lying.map((el) => el.tagName.toLowerCase()), `${name}: rendered aria-invalid=false beside an error`).toEqual([]);
      expect(container.querySelectorAll('[aria-invalid="true"]').length, `${name}: nothing announces the error`).toBeGreaterThan(0);
    }
  );
});

describe("#646 aria-disabled cannot be suppressed on a refused control, and cannot forge an appearance", () => {
  it.each(CARRIERS)("%s: a soft-disabled control ignores aria-disabled={false}", (name, C, props) => {
    const { container } = render(<C {...props} disabled focusableWhenDisabled aria-disabled={false} />);
    const marked = [...container.querySelectorAll('[aria-disabled="true"]')];
    expect(marked.length, `${name}: a refused control announced itself ENABLED`).toBeGreaterThan(0);
    // and it really is refused - no native attribute is carrying the refusal instead
    const native = [...container.querySelectorAll("[disabled]")].filter((el) => el.getAttribute("type") !== "hidden");
    expect(native.length, `${name}: the native attribute is still there, so this proves nothing`).toBe(0);
  });

  it.each(CARRIERS)("%s: a caller's aria-disabled still passes through where twico asserts none", (name, C, props) => {
    // The #582 channel: CardGrid hands a Checkbox a bare `aria-disabled` for a refused card, with no
    // `disabled` prop. A rule of "component state always wins" would have broken that.
    const { container } = render(<C {...props} aria-disabled="true" />);
    expect(container.querySelectorAll('[aria-disabled="true"]').length,
      `${name}: the caller's aria-disabled was swallowed`).toBeGreaterThan(0);
  });

  it("Select: a forged aria-disabled does not reach the disabled appearance", () => {
    // The appearance hangs off data-disabled, computed from the prop. Asserted on the attribute rather
    // than on a computed style because jsdom does not apply the scoped stylesheet; the computed-style
    // half was measured in a real browser (opacity 1, cursor pointer, background #fff - identical to a
    // plain enabled trigger) and is recorded in docs/qa-notes/Select.md.
    const { container: forged } = render(<Select options={opts} aria-disabled="true" />);
    const fT = forged.querySelector(".twc-sel__trigger");
    expect(fT.getAttribute("aria-disabled"), "the caller's own ARIA claim is kept").toBe("true");
    expect(fT.hasAttribute("data-disabled"), "a forged attribute reached the disabled appearance").toBe(false);

    // positive control: the real states DO carry it, so the assertion above cannot pass vacuously
    const { container: plain } = render(<Select options={opts} disabled />);
    expect(plain.querySelector(".twc-sel__trigger").getAttribute("data-disabled")).toBe("true");
    const { container: soft } = render(<Select options={opts} disabled focusableWhenDisabled />);
    const sT = soft.querySelector(".twc-sel__trigger");
    expect(sT.getAttribute("data-disabled")).toBe("true");
    expect(sT.getAttribute("aria-disabled")).toBe("true");
    expect(sT.hasAttribute("disabled"), "soft-disabled must drop the native attribute").toBe(false);
  });

  it.each([["Combobox", Combobox], ["MultiSelect", MultiSelect]])(
    "%s: readOnly cannot be switched off on a soft-disabled text field",
    (name, C) => {
      const { container } = render(<C options={opts} maxTagCount={1} disabled focusableWhenDisabled readOnly={false} />);
      const input = container.querySelector('input[role="combobox"]');
      expect(input.hasAttribute("readonly"), `${name}: a refused text field was made writable again`).toBe(true);
    }
  );

  it.each([["Combobox", Combobox], ["MultiSelect", MultiSelect]])(
    "%s: readOnly still works as an ordinary prop on an enabled field",
    (name, C) => {
      const { container } = render(<C options={opts} maxTagCount={1} readOnly />);
      expect(container.querySelector('input[role="combobox"]').hasAttribute("readonly"),
        `${name}: readOnly stopped working on an enabled field`).toBe(true);
    }
  );
});

describe("#648 the Combobox chevron refuses on a disabled field", () => {
  const chevOf = (c) => [...c.querySelectorAll("button")].find((b) => b.className.includes("twc-cb__chev"));

  it("a soft-disabled field: the chevron neither focuses the input nor opens the menu", () => {
    const { container } = render(<Combobox options={opts} disabled focusableWhenDisabled />);
    const input = container.querySelector(".twc-cb__input");
    fireEvent.click(chevOf(container));
    expect(document.activeElement, "the chevron focused a refused field").not.toBe(input);
    expect(container.querySelector(".twc-cb__control").getAttribute("data-open"), "the menu opened").toBeNull();
  });

  it("a plain disabled field: same", () => {
    const { container } = render(<Combobox options={opts} disabled />);
    const input = container.querySelector(".twc-cb__input");
    fireEvent.click(chevOf(container));
    expect(document.activeElement).not.toBe(input);
    expect(container.querySelector(".twc-cb__control").getAttribute("data-open")).toBeNull();
  });

  it("an ENABLED field: the chevron still focuses and still opens", () => {
    // The positive control. Without it the two tests above pass just as well on a chevron that does
    // nothing at all, which would be a different bug.
    const { container } = render(<Combobox options={opts} />);
    const input = container.querySelector(".twc-cb__input");
    fireEvent.click(chevOf(container));
    expect(document.activeElement, "the guard swallowed the enabled path too").toBe(input);
    expect(container.querySelector(".twc-cb__control").getAttribute("data-open")).toBe("true");
  });

  it("mousedown on a disabled chevron is prevented, so a pointer cannot focus it either", () => {
    // focus lands on mousedown, before click - this is the half that matters for a real pointer.
    const { container } = render(<Combobox options={opts} disabled focusableWhenDisabled />);
    const prevented = !fireEvent.mouseDown(chevOf(container));
    expect(prevented, "mousedown was not prevented on a disabled chevron").toBe(true);

    const { container: on } = render(<Combobox options={opts} />);
    expect(!fireEvent.mouseDown(chevOf(on)), "mousedown must NOT be prevented on an enabled chevron").toBe(false);
  });
});

describe("#646/#647/#648 source guards", () => {
  const root = resolve(__dirname, "..", "components");
  const walk = (dir) => readdirSync(dir).flatMap((e) => {
    const p = join(dir, e);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".jsx") ? [p] : [];
  });
  const read = (rel) => readFileSync(resolve(root, rel), "utf8").replace(/\r\n/g, "\n");

  it("#647: no control composes its own description id without merging the caller's", () => {
    // The #644 version of this guard named seven wrapper-shaped controls as exemptions and said that if
    // one were fixed the list would have to shrink. All seven are fixed, so the list is empty - kept as
    // a named place for a future wrapper-shaped control rather than deleted, because an empty array is
    // the assertion.
    const WRAPPER_SHAPED = [];
    // Tooltip is the SOURCE of a caller value elsewhere, not a consumer of one: it owns no hint/error.
    // Dialog/Drawer describe themselves from a `description` prop, a different mechanism.
    const NOT_A_FORM_CONTROL = ["overlay/Tooltip.jsx", "overlay/Dialog.jsx", "overlay/Drawer.jsx"];

    const merging = [], notMerging = [];
    for (const file of walk(root)) {
      const src = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
      const rel = relative(root, file).split("\\").join("/");
      if (NOT_A_FORM_CONTROL.includes(rel)) continue;
      const ownsDescId = /aria-describedby=\{[^}]*descId/.test(src) || /const describedBy\s*=/.test(src);
      if (!ownsDescId) continue;
      // Both merge shapes count: reading through `rest` (the eleven focus-taking controls) and pulling
      // the key out of the destructuring (the seven that spread onto a wrapper and must not strand it).
      const mergesViaRest = src.includes('rest["aria-describedby"]');
      const mergesViaDestructure = src.includes('"aria-describedby": ariaDescribedBy');
      (mergesViaRest || mergesViaDestructure ? merging : notMerging).push(rel);
    }

    expect(notMerging.slice().sort(), "a control composes its own descId but drops the caller's id")
      .toEqual(WRAPPER_SHAPED.slice().sort());
    expect(merging.length, "the sweep found no merging control at all").toBeGreaterThanOrEqual(18);
    expect(merging, "every control #646/#647 touched must be in the merging set").toEqual(
      expect.arrayContaining([
        "inputs/Select.jsx", "inputs/Combobox.jsx", "inputs/RadioGroup.jsx",
        "inputs/ColorPicker.jsx", "inputs/DatePicker.jsx", "inputs/DateRangePicker.jsx",
        "inputs/DateTimePicker.jsx", "inputs/FileUpload.jsx", "inputs/Slider.jsx", "inputs/TimePicker.jsx",
      ])
    );
  });

  it("#646: the picker family keys its disabled appearance on data-disabled, never on aria-disabled", () => {
    // Button/IconButton/Tabs are deliberately excluded: there the attribute carries `pointer-events:
    // none` with it, so a caller asserting aria-disabled gets a control that is pointer-inert as well
    // as dimmed. That is a widely-used idiom rather than a lie the library invented, and re-keying it
    // would take the idiom away. docs/prop-conventions.md records the residual keyboard reachability.
    const FORGEABLE_APPEARANCE = [];
    for (const [rel, sel] of [
      ["inputs/Select.jsx", ".twc-sel__trigger"],
      ["inputs/Combobox.jsx", ".twc-cb__control"],
      ["inputs/MultiSelect.jsx", ".twc-ms__control"],
    ]) {
      const src = read(rel);
      // any rule whose SELECTOR tests aria-disabled on this component's own control
      const re = new RegExp(`\\${sel}[^{\\n]*\\[aria-disabled=`, "g");
      for (const hit of src.match(re) || []) FORGEABLE_APPEARANCE.push(`${rel}: ${hit.trim()}`);
    }
    expect(FORGEABLE_APPEARANCE, "a disabled appearance is keyed on an attribute a caller can forge").toEqual([]);
    // positive control: the replacement keying is actually present, so an empty result above cannot come
    // from the rules having been deleted instead of re-keyed.
    expect(read("inputs/Select.jsx")).toContain('.twc-sel__trigger[data-disabled="true"]');
    expect(read("inputs/Combobox.jsx")).toContain('.twc-cb__control[data-disabled="true"]:has(.twc-cb__input:focus)');
    expect(read("inputs/MultiSelect.jsx")).toContain('.twc-ms__control[data-disabled="true"]:has(.twc-ms__input:focus)');
  });

  it("#648: a disabled control advertises not-allowed on its chevron, not just its text area", () => {
    // jsdom computes no cascade, so this is a source assertion; the computed values were measured in
    // Chromium (chevron and control both not-allowed on all four disabled cases, pointer/auto when
    // enabled) and recorded in docs/qa-notes/Combobox.md. The rule must name the children explicitly
    // because each declares a cursor of its own - the input 'text', the chevron 'pointer' - and so does
    // not inherit the control's.
    for (const [rel, p] of [["inputs/Combobox.jsx", "cb"], ["inputs/MultiSelect.jsx", "ms"]]) {
      const src = read(rel);
      expect(src, `${rel}: the disabled cursor does not reach the chevron`)
        .toContain(`.twc-${p}__control[data-disabled="true"] :is(.twc-${p}__input, .twc-${p}__chev) { cursor: not-allowed; }`);
      const ctrlRule = src.split("\n").find((l) => l.trim().startsWith(`.twc-${p}__control[data-disabled="true"] {`));
      expect(ctrlRule, `${rel}: no disabled rule on the control itself`).toBeTruthy();
      expect(ctrlRule, `${rel}: the control itself does not carry the disabled cursor`).toContain("cursor: not-allowed");
    }
  });

  it("#648: every control hover rule excludes the disabled state", () => {
    const unguarded = [];
    for (const file of walk(root)) {
      const src = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
      const rel = relative(root, file).split("\\").join("/");
      for (const line of src.split("\n")) {
        // a hover rule on a field control's own trigger/control element
        if (!/^\.twc-[a-z]+__(control|trigger):hover/.test(line.trim())) continue;
        if (!/:not\(\[data-disabled="true"\]\)/.test(line) && !/:not\(:disabled\)/.test(line)) unguarded.push(`${rel}: ${line.trim()}`);
      }
    }
    expect(unguarded, "a disabled control still brightens its border on hover").toEqual([]);
  });

  it("#646: aria-disabled is written after the spread on every carrier of focusableWhenDisabled", () => {
    const offenders = [];
    for (const file of walk(root)) {
      const src = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
      const rel = relative(root, file).split("\\").join("/");
      if (!/focusableWhenDisabled = false/.test(src)) continue; // a declaring carrier, not a mention
      // RadioGroup declares the prop but FORWARDS it to its child Radios and writes no aria-disabled of
      // its own, so it has no state to merge. Gate on the component actually having a soft-disabled
      // state rather than on it naming the prop.
      if (!/const softDisabled\s*=/.test(src)) continue;
      // the raw pre-spread write this fix removed
      if (/aria-disabled=\{(inert \|\| )?softDisabled \|\| undefined\}/.test(src)) offenders.push(rel);
      // and the merged value must exist
      if (!/const ariaDisabled\s*=/.test(src)) offenders.push(`${rel} (no merged value)`);
    }
    expect(offenders, "a carrier still writes a raw aria-disabled, or computes no merged value").toEqual([]);
  });
});
