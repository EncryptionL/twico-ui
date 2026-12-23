import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join } from "node:path";
import { Checkbox } from "../components/inputs/Checkbox.jsx";
import { Switch } from "../components/inputs/Switch.jsx";
import { Radio } from "../components/inputs/Radio.jsx";
import { Button } from "../components/buttons/Button.jsx";

// #641 - follow-on to #639, same class of defect. #639 gated the pickers' hidden inputs on `disabled`
// and documented the #585 toggles as a *forced* divergence: a checked soft-disabled control stays in
// the payload "because dropping `name` would break radio-group exclusivity". That sentence was
// byte-identical on CheckboxProps, RadioProps and SwitchProps - 795 bytes, measured - and is a sound
// reason on exactly one of them.
//
//   Radio destructures `name` explicitly, because the browser keys radio-group exclusivity AND
// Arrow-key group membership on it. Checkbox and Switch never touched `name` at all - it arrived
// through `...rest` - and have neither property: two checkboxes sharing a name are independent, and a
// Switch is a checkbox with role="switch". So on those two the sentence defended the behaviour with a
// property they do not have, and the correct behaviour was available for free.
//
//   Both halves of that are measured below rather than argued, because #639's own write-up is where
// the over-general claim came from: it repeated the inherited sentence instead of checking which
// component it was true of.

const pay = (c, k) => new FormData(c.querySelector("form")).getAll(k);
afterEach(cleanup);

describe("#641 a soft-disabled Checkbox withholds its name and submits nothing", () => {
  it("soft-disabled submits nothing, while staying focusable and soft-disabled", () => {
    const { container } = render(
      <form><Checkbox name="tags" value="alpha" checked disabled focusableWhenDisabled onChange={() => {}} /></form>
    );
    const input = container.querySelector("input");
    // Preconditions: without these the payload assertion passes on a merely hard-disabled control,
    // i.e. it never sees the case it exists for.
    expect(input.disabled, "not natively disabled - that is what soft-disabled means").toBe(false);
    expect(input.getAttribute("aria-disabled")).toBe("true");
    input.focus();
    expect(document.activeElement, "still focusable - the whole point of the prop").toBe(input);

    expect(input.getAttribute("name"), "the name is withheld").toBeNull();
    expect(pay(container, "tags")).toEqual([]);
  });

  it("positive controls: enabled submits, and hard-disabled keeps its name", () => {
    const enabled = render(<form><Checkbox name="tags" value="alpha" defaultChecked /></form>);
    expect(pay(enabled.container, "tags")).toEqual(["alpha"]);
    cleanup();
    // Hard-disabled keeps the attribute and is barred by `disabled` itself - the gate is keyed on
    // softDisabled, not on disabled, so this half must be unchanged. It also matches native shape:
    // a disabled control is still in form.elements under its name, just not in the payload.
    const hard = render(<form><Checkbox name="tags" value="alpha" checked disabled onChange={() => {}} /></form>);
    expect(hard.container.querySelector("input").getAttribute("name")).toBe("tags");
    expect(pay(hard.container, "tags")).toEqual([]);
  });
});

describe("#641 a soft-disabled Switch withholds its name and submits nothing", () => {
  it("soft-disabled submits nothing, while staying focusable and soft-disabled", () => {
    const { container } = render(
      <form><Switch name="sw" value="on" checked disabled focusableWhenDisabled onChange={() => {}} /></form>
    );
    const input = container.querySelector("input");
    expect(input.disabled).toBe(false);
    expect(input.getAttribute("aria-disabled")).toBe("true");
    input.focus();
    expect(document.activeElement).toBe(input);
    expect(input.getAttribute("name")).toBeNull();
    expect(pay(container, "sw")).toEqual([]);
  });

  it("positive control: enabled submits", () => {
    const { container } = render(<form><Switch name="sw" value="on" defaultChecked /></form>);
    expect(pay(container, "sw")).toEqual(["on"]);
  });
});

describe("#641 Radio is the exception, and the reason is measured not asserted", () => {
  it("a soft-disabled Radio keeps its name and is still submitted", () => {
    const { container } = render(
      <form><Radio name="plan" value="pro" checked disabled focusableWhenDisabled onChange={() => {}} /></form>
    );
    const input = container.querySelector("input");
    expect(input.disabled).toBe(false);
    expect(input.getAttribute("aria-disabled")).toBe("true");
    expect(input.getAttribute("name"), "Radio keeps it - see the next two tests for why").toBe("plan");
    expect(pay(container, "plan")).toEqual(["pro"]);
  });

  it("WHY: a radio without a name stays checked beside a checked sibling", () => {
    // The cost of applying the Checkbox gate to Radio, rendered rather than argued. The third radio
    // stands in for a soft-disabled one that had withheld its name.
    const { container } = render(
      <form>
        <Radio name="plan" value="a" defaultChecked />
        <Radio name="plan" value="b" />
        <Radio value="c" defaultChecked />
      </form>
    );
    const radios = [...container.querySelectorAll('input[type="radio"]')];
    expect(radios.filter((r) => r.checked).length,
      "two filled dots at once: exclusivity is keyed on the shared name").toBe(2);
    expect(radios.find((r) => r.value === "c").getAttribute("name")).toBeNull();
    // ...and it has also left the group a keyboard user arrow-keys through, which is the opposite of
    // what focusableWhenDisabled is for.
    expect(pay(container, "plan")).toEqual(["a"]);
  });

  it("WHY NOT for Checkbox: two checkboxes sharing a name are independent", () => {
    // The property the inherited sentence appealed to. It does not exist here: the name groups values
    // in the payload and the browser enforces nothing across them.
    const { container } = render(
      <form>
        <Checkbox name="tags" value="a" defaultChecked />
        <Checkbox name="tags" value="b" defaultChecked />
      </form>
    );
    const boxes = [...container.querySelectorAll('input[type="checkbox"]')];
    expect(boxes.filter((b) => b.checked).length, "both stay checked - no exclusivity to protect").toBe(2);
    expect(pay(container, "tags")).toEqual(["a", "b"]);
  });
});

describe("#641 the rest of the #585 family, audited as the issue asked", () => {
  // "Worth a look at whether anything else in the #585 family was shared the same way." Seven
  // components declare the prop: Button, IconButton, Checkbox, Radio, Switch, MultiSelect and (since
  // #642) RadioGroup. Button and IconButton are the other two that could in principle reach a
  // payload - a <button name value> contributes to the form data when it is the SUBMITTER - so the
  // question is whether a soft-disabled one can become it.
  it("a soft-disabled Button cannot submit the form, so it never becomes the submitter", () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    const { container } = render(
      <form onSubmit={onSubmit}>
        <input type="hidden" name="keep" value="1" />
        <Button type="submit" name="action" value="save" disabled focusableWhenDisabled>Save</Button>
      </form>
    );
    const btn = container.querySelector("button");
    // Preconditions, because Button writes its own `type` - before {...rest}, so a consumer's
    // type="submit" wins (measured). Without this assertion a future change that forced
    // type="button" would make the whole test vacuous while still passing.
    expect(btn.getAttribute("type"), "it really is a submit button").toBe("submit");
    expect(btn.disabled, "precondition: soft-disabled, so natively clickable").toBe(false);
    expect(btn.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(btn);
    expect(onSubmit, "the #585 click guard cancels activation, so no submission and no submitter")
      .not.toHaveBeenCalled();
    // Measured in Edge 159 with a trusted Enter keystroke, which is the path this cannot reach:
    // implicit submission does fire a click at the default button (control: submit=1, submitter=
    // "action"), the guard's preventDefault cancels it (submit=0), and a natively disabled first
    // submit button receives no click at all (submit=0). Same outcome either way, so no change here.
    expect([...new FormData(container.querySelector("form")).keys()],
      "a plain FormData never carries button name/value in the first place").toEqual(["keep"]);
  });

  it("(source guard) no two focusableWhenDisabled JSDoc blocks are byte-identical", () => {
    // The defect was ONE sentence copied verbatim onto three components. This fails if it happens
    // again, to any pair, rather than pinning the particular wording that was wrong.
    const root = resolve(__dirname, "..", "components");
    const walk = (dir) => readdirSync(dir).flatMap((e) => {
      const p = join(dir, e);
      return statSync(p).isDirectory() ? walk(p) : p.endsWith(".d.ts") ? [p] : [];
    });
    const blocks = {};
    for (const file of walk(root)) {
      const lines = readFileSync(file, "utf8").replace(/\r\n/g, "\n").split("\n");
      const i = lines.findIndex((l) => l.includes("focusableWhenDisabled?:") && !l.trim().startsWith("*"));
      if (i < 0) continue;
      const block = [];
      for (let j = i - 1; j >= 0; j--) {
        const t = lines[j].trim();
        if (!t.startsWith("*") && !t.startsWith("/**")) break;
        block.unshift(lines[j]);
        if (t.startsWith("/**")) break;
      }
      blocks[file.split(/[\\/]/).pop()] = block.join("\n");
    }
    // A floor, so the sweep cannot pass by finding nothing: seven components declare the prop.
    expect(Object.keys(blocks).length).toBeGreaterThanOrEqual(7);
    const dupes = [];
    const names = Object.keys(blocks);
    let pairs = 0;
    for (let a = 0; a < names.length; a++)
      for (let b = a + 1; b < names.length; b++) {
        pairs++;
        if (blocks[names[a]] === blocks[names[b]]) dupes.push(`${names[a]} == ${names[b]}`);
      }
    // The loop is live: n(n-1)/2 comparisons actually ran. A guard whose inner loop never executes
    // reports "no duplicates" forever, which is the same shape of inert check this file exists for.
    expect(pairs).toBe((names.length * (names.length - 1)) / 2);
    expect(pairs).toBeGreaterThanOrEqual(21);
    expect(dupes).toEqual([]);
  });
});
