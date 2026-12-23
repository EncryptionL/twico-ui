import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join, relative } from "node:path";
import { Checkbox } from "../components/inputs/Checkbox.jsx";
import { Switch } from "../components/inputs/Switch.jsx";
import { Radio } from "../components/inputs/Radio.jsx";
import { Button } from "../components/buttons/Button.jsx";

// #641 - follow-on to #639, same class of defect. #639 gated the pickers' hidden inputs on `disabled`
// and documented the #585 toggles as a *forced* divergence: a checked soft-disabled control stays in
// the payload "because dropping `name` would break radio-group exclusivity". That sentence was
// byte-identical on CheckboxProps, RadioProps and SwitchProps - the same 9-line, 801-byte block,
// LF-normalised the way the guard at the bottom of this file compares them - and is a sound reason on
// exactly one of them. (795 is that block TRIMMED and counted in characters, not bytes; its two em
// dashes are 3 bytes each, so the two figures differ. The first write-up of this used 795 for both.)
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

  it("the one consequence beyond the payload: name-keyed lookup goes too", () => {
    // Worth pinning rather than only writing down, because this is the half that can THROW:
    // `form.tos.checked` is the ordinary way to read an uncontrolled toggle on submit, and on a
    // soft-disabled one it is now a TypeError. Everything else about the element is untouched.
    // Measured in Edge 159 as well: namedItem -> null and form.tos -> undefined for the nameless
    // control, both resolving for a natively disabled one, with form.reset() unaffected either way.
    const soft = render(
      <form><Checkbox name="tos" value="y" defaultChecked disabled focusableWhenDisabled /></form>
    );
    const f = soft.container.querySelector("form");
    expect(f.elements.namedItem("tos"), "name-keyed lookup stops resolving").toBeNull();
    expect(f.elements.length, "but it is still in form.elements, by index").toBe(1);
    expect(f.elements[0].checked, "and still checked").toBe(true);
    f.elements[0].checked = false;
    f.reset();
    expect(f.elements[0].checked, "and form.reset() still restores its default").toBe(true);
    cleanup();
    // The contrast: a natively disabled control keeps the attribute, so it still resolves by name -
    // it is only barred from the payload. This is the gap between the two shapes, in one assertion.
    const hard = render(<form><Checkbox name="tos" value="y" defaultChecked disabled /></form>);
    const g = hard.container.querySelector("form");
    expect(g.elements.namedItem("tos"), "a hard-disabled control still resolves by name").not.toBeNull();
    expect(pay(hard.container, "tos"), "while submitting nothing, as it always did").toEqual([]);
  });

  it("positive controls: the other three rows of the truth table are unchanged", () => {
    const enabled = render(<form><Checkbox name="tags" value="alpha" defaultChecked /></form>);
    expect(enabled.container.querySelector("input").getAttribute("name")).toBe("tags");
    expect(pay(enabled.container, "tags")).toEqual(["alpha"]);
    cleanup();
    // The row that pins the gate to `softDisabled` and not to `focusableWhenDisabled` alone. The prop
    // is a policy and `disabled` is state, so passing the policy unconditionally and toggling the
    // state is the natural consumer shape - and a live, checked control must still submit. Keyed on
    // `focusableWhenDisabled` instead this returns [] while the control is fully enabled, and before
    // this row existed NOTHING in the repo noticed: measured, 2364/2364 green with that mutation.
    const policy = render(<form><Checkbox name="tags" value="alpha" defaultChecked focusableWhenDisabled /></form>);
    const live = policy.container.querySelector("input");
    expect(live.disabled, "precondition: not disabled at all, so the gate must not engage").toBe(false);
    expect(live.getAttribute("aria-disabled"), "and not soft-disabled either").toBeNull();
    expect(live.getAttribute("name")).toBe("tags");
    expect(pay(policy.container, "tags")).toEqual(["alpha"]);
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

  it("positive controls: the other three rows of the truth table are unchanged", () => {
    // The same three rows as Checkbox, because Switch had only the first of them. Without the third,
    // keying this gate on plain `disabled` survives the whole suite (measured) and a hard-disabled
    // Switch would silently leave form.elements under its name.
    const enabled = render(<form><Switch name="sw" value="on" defaultChecked /></form>);
    expect(enabled.container.querySelector("input").getAttribute("name")).toBe("sw");
    expect(pay(enabled.container, "sw")).toEqual(["on"]);
    cleanup();
    const policy = render(<form><Switch name="sw" value="on" defaultChecked focusableWhenDisabled /></form>);
    const live = policy.container.querySelector("input");
    expect(live.disabled).toBe(false);
    expect(live.getAttribute("aria-disabled")).toBeNull();
    expect(live.getAttribute("name")).toBe("sw");
    expect(pay(policy.container, "sw")).toEqual(["on"]);
    cleanup();
    const hard = render(<form><Switch name="sw" value="on" checked disabled onChange={() => {}} /></form>);
    expect(hard.container.querySelector("input").disabled, "precondition: natively disabled").toBe(true);
    expect(hard.container.querySelector("input").getAttribute("name"),
      "hard-disabled keeps the attribute - `disabled` is the gate there").toBe("sw");
    expect(pay(hard.container, "sw")).toEqual([]);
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
    expect(onSubmit, "the #398 click guard cancels activation, so no submission and no submitter")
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
      // EVERY declaration in the file, not just the first. RadioGroup.d.ts carries two - one on
      // RadioGroupOption and one on RadioGroupProps - and a findIndex sweep compared only the option
      // block, so the newest member of the family was the one block this guard did not cover. Keyed
      // by path-relative-to-components plus line, so two same-named .d.ts in different group dirs
      // cannot overwrite each other either.
      lines.forEach((line, i) => {
        if (!line.includes("focusableWhenDisabled?:") || line.trim().startsWith("*")) return;
        const block = [];
        for (let j = i - 1; j >= 0; j--) {
          const t = lines[j].trim();
          if (!t.startsWith("*") && !t.startsWith("/**")) break;
          block.unshift(lines[j]);
          if (t.startsWith("/**")) break;
        }
        blocks[`${relative(root, file).replace(/\\/g, "/")}:${i + 1}`] = block.join("\n");
      });
    }
    // Floors, so the sweep cannot pass by finding nothing: eight declarations across seven files
    // (Button, IconButton, Checkbox, MultiSelect, Radio, Switch, and RadioGroup TWICE).
    const names = Object.keys(blocks);
    expect(names.length, `found: ${names.join(", ")}`).toBeGreaterThanOrEqual(8);
    expect(new Set(names.map((k) => k.split(":")[0])).size).toBeGreaterThanOrEqual(7);
    // Named explicitly, because this pair is the gap the first version of this guard had: it read one
    // declaration per file, so the RadioGroupProps block #642 wrote was never compared with anything.
    expect(names.filter((k) => k.startsWith("inputs/RadioGroup.d.ts:")).length).toBe(2);
    const dupes = [];
    let pairs = 0;
    for (let a = 0; a < names.length; a++)
      for (let b = a + 1; b < names.length; b++) {
        pairs++;
        if (blocks[names[a]] === blocks[names[b]]) dupes.push(`${names[a]} == ${names[b]}`);
      }
    // THIS is what proves the comparison loop ran: a floor on the count. (`pairs === n(n-1)/2` reads
    // like a liveness check and is not one - `pairs++` is unconditional in that same loop, so it holds
    // by construction for every n including 0. It was in the first version of this guard, which is
    // the exact shape of inert check this file exists to catch.)
    expect(pairs, "the comparison loop never ran").toBeGreaterThanOrEqual(28);
    expect(dupes).toEqual([]);
  });
});
