import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup, fireEvent, act } from "@testing-library/react";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join, relative } from "node:path";
import { Select } from "../components/inputs/Select.jsx";
import { Combobox } from "../components/inputs/Combobox.jsx";
import { Input } from "../components/inputs/Input.jsx";
import { Tooltip } from "../components/overlay/Tooltip.jsx";
import { RadioGroup } from "../components/inputs/RadioGroup.jsx";

// #644 - `aria-describedby` is additive by specification: a space-separated id list. Eight of the
// controls built on this shape merged a caller's value with the id of their own hint/error; Select,
// Combobox and RadioGroup did not, AND spread `{...rest}` after the explicit key, so the caller's value
// did not drop - it WON. (RadioGroup was missed by the issue's own "two of ten" count and caught by a
// pre-release review; docs/selects.md §5 states the measured population, and the seven wrapper-shaped
// controls that are a DIFFERENT, pre-existing defect and are not covered here.) Both halves are needed: merging alone leaves `rest` re-applying the raw value, and moving the
// write alone would silently discard the caller's id instead of the control's.
//
// The shape that makes it dangerous is a Tooltip. It clones its child with
//   [children.props["aria-describedby"], show ? id : undefined].filter(Boolean).join(" ") || undefined
// so while CLOSED the whole expression is `undefined` - which still overrode the control's descId.
// Nothing looked wrong: the hint rendered, and was simply no longer attached to the control.
//
// The same late spread had the same effect one attribute over: `aria-invalid`. #72's rule is that a real
// `error` forces it true and a consumer value wins only otherwise; on these two a consumer could paint
// aria-invalid="false" on a control showing an error message. Measured before the fix, both components.

const opts = [{ value: "a", label: "A" }, { value: "b", label: "B" }];
const described = (el) =>
  (el.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent ?? `<NO ELEMENT #${id}>`);

afterEach(cleanup);

describe("#644 a caller's aria-describedby merges with the hint/error id", () => {
  it("Select: merged, in caller order, with the control's own id first", () => {
    const { container } = render(
      <>
        <span id="mine">Extra guidance</span>
        <Select label="P" hint="Pick one" options={opts} value="a" onChange={() => {}} aria-describedby="mine" />
      </>
    );
    const trigger = container.querySelector('[role="combobox"]');
    // Both, not one: the assertion is on resolved TEXT, so an id pointing at nothing fails loudly
    // rather than passing as a plausible-looking id list.
    expect(described(trigger)).toEqual(["Pick one", "Extra guidance"]);
  });

  it("Combobox: the same", () => {
    const { container } = render(
      <>
        <span id="mine">Extra guidance</span>
        <Combobox label="P" hint="Pick one" options={opts} value="a" onChange={() => {}} aria-describedby="mine" />
      </>
    );
    expect(described(container.querySelector("input.twc-cb__input"))).toEqual(["Pick one", "Extra guidance"]);
  });

  it("and with nothing to merge, neither invents an empty attribute", () => {
    const a = render(<Select label="P" options={opts} value="a" onChange={() => {}} />);
    expect(a.container.querySelector('[role="combobox"]').getAttribute("aria-describedby")).toBeNull();
    cleanup();
    const b = render(<Combobox label="P" options={opts} value="a" onChange={() => {}} />);
    expect(b.container.querySelector("input.twc-cb__input").getAttribute("aria-describedby")).toBeNull();
  });
});

describe("#644 a Tooltip keeps the hint attached in BOTH of its states", () => {
  // The closed state is the one that was broken and the one nothing would have shown you.
  for (const [name, node, sel] of [
    ["Select", <Select label="P" hint="Pick one" options={opts} value="a" onChange={() => {}} />, '[role="combobox"]'],
    ["Combobox", <Combobox label="P" hint="Pick one" options={opts} value="a" onChange={() => {}} />, "input.twc-cb__input"],
  ]) {
    it(`${name}: closed -> the hint; open -> the hint AND the tooltip`, async () => {
      const { container } = render(<Tooltip label="Why it is refused">{node}</Tooltip>);
      const el = container.querySelector(sel);
      expect(described(el), "closed: the tooltip contributes nothing and must take nothing away")
        .toEqual(["Pick one"]);

      await act(async () => {
        fireEvent.focus(container.querySelector(".twc-tooltip-wrap"));
        await new Promise((r) => setTimeout(r, 260));
      });
      // Precondition: the tooltip really did open. Without it the "open" assertion could pass by
      // simply never having opened, which is the closed case again under a different name.
      expect(document.querySelector('[role="tooltip"]'), "precondition: the tooltip is shown").not.toBeNull();
      expect(described(el)).toEqual(["Pick one", "Why it is refused"]);
    });
  }
});

describe("#644 an error forces aria-invalid, and a consumer wins only without one", () => {
  it("Select", () => {
    const bad = render(<Select label="P" error="Bad" options={opts} value="a" onChange={() => {}} aria-invalid={false} />);
    expect(bad.container.querySelector('[role="combobox"]').getAttribute("aria-invalid"),
      "a control showing an error message cannot say it is valid").toBe("true");
    cleanup();
    const ok = render(<Select label="P" options={opts} value="a" onChange={() => {}} aria-invalid />);
    expect(ok.container.querySelector('[role="combobox"]').getAttribute("aria-invalid"),
      "with no error the consumer still owns it - this is #72, not a veto").toBe("true");
    cleanup();
    const plain = render(<Select label="P" options={opts} value="a" onChange={() => {}} />);
    expect(plain.container.querySelector('[role="combobox"]').getAttribute("aria-invalid")).toBeNull();
  });

  it("Combobox", () => {
    const bad = render(<Combobox label="P" error="Bad" options={opts} value="a" onChange={() => {}} aria-invalid={false} />);
    expect(bad.container.querySelector("input.twc-cb__input").getAttribute("aria-invalid")).toBe("true");
    cleanup();
    // Found by injection: without this row, reverting the merge to `Boolean(error) || undefined` is
    // invisible here, because writing it after the spread already forces true on the error case. What
    // the merge actually buys is the OTHER direction - no error, consumer value, which the late write
    // would otherwise clobber with undefined. Select had this row; Combobox did not.
    const ok = render(<Combobox label="P" options={opts} value="a" onChange={() => {}} aria-invalid />);
    expect(ok.container.querySelector("input.twc-cb__input").getAttribute("aria-invalid"),
      "with no error the consumer still owns it (#72)").toBe("true");
    cleanup();
    const plain = render(<Combobox label="P" options={opts} value="a" onChange={() => {}} />);
    expect(plain.container.querySelector("input.twc-cb__input").getAttribute("aria-invalid")).toBeNull();
  });
});

describe("#644 RadioGroup, the control the original count missed", () => {
  // Found by a pre-release review, not by the issue: RadioGroup is in the same directory, takes the
  // same hint/error/required, renders the same descId, and wrote BOTH keys before {...rest} exactly as
  // the two selects did. Its own d.ts promised "Error text below the group; sets `aria-invalid`" - a
  // promise a caller could silently revoke. These three rows are the Select/Combobox rows, re-aimed.
  it("a caller's id merges with the group's hint instead of replacing it", () => {
    const { container } = render(
      <><span id="mine">M</span>
        <RadioGroup label="P" hint="H" value="a" onChange={() => {}} options={opts} aria-describedby="mine" /></>
    );
    expect(described(container.querySelector('[role="radiogroup"]'))).toEqual(["H", "M"]);
  });

  it("a CLOSED Tooltip does not detach the group's hint", () => {
    // The invisible case: Tooltip's clone is `aria-describedby: undefined` while closed, and written
    // after the spread that still wins. Before the fix the group had NO aria-describedby at all here.
    const { container } = render(
      <Tooltip label="Why"><RadioGroup label="P" hint="H" value="a" onChange={() => {}} options={opts} /></Tooltip>
    );
    const group = container.querySelector('[role="radiogroup"]');
    expect(group.getAttribute("aria-describedby"), "the hint was detached while the tooltip was closed")
      .toBeTruthy();
    expect(described(group)).toEqual(["H"]);
  });

  it("an error forces aria-invalid, and a consumer wins only without one", () => {
    const { container, rerender } = render(
      <RadioGroup label="P" error="Bad" value="a" onChange={() => {}} options={opts} aria-invalid={false} />
    );
    expect(container.querySelector('[role="radiogroup"]').getAttribute("aria-invalid"),
      "a consumer painted aria-invalid=false on a group showing an error").toBe("true");
    // The other direction - no error, so the consumer's value is the one that is right.
    rerender(<RadioGroup label="P" value="a" onChange={() => {}} options={opts} aria-invalid />);
    expect(container.querySelector('[role="radiogroup"]').getAttribute("aria-invalid")).toBe("true");
    rerender(<RadioGroup label="P" value="a" onChange={() => {}} options={opts} />);
    expect(container.querySelector('[role="radiogroup"]').getAttribute("aria-invalid")).toBe(null);
  });
});

describe("#644 the whole family, so the next control cannot drift back out", () => {
  it("(behaviour) every control that takes hint + aria-describedby merges them", () => {
    // Behaviour, not source: the point is the rendered attribute, whatever the implementation.
    const cases = [
      ["Select", <Select label="P" hint="H" options={opts} value="a" onChange={() => {}} aria-describedby="mine" />, '[role="combobox"]'],
      ["Combobox", <Combobox label="P" hint="H" options={opts} value="a" onChange={() => {}} aria-describedby="mine" />, "input.twc-cb__input"],
      ["Input", <Input label="P" hint="H" value="" onChange={() => {}} aria-describedby="mine" />, "input"],
      // The one the original count missed. Its id goes on the GROUP, not on a child radio.
      ["RadioGroup", <RadioGroup label="P" hint="H" value="a" onChange={() => {}} options={opts} aria-describedby="mine" />, '[role="radiogroup"]'],
    ];
    const seen = [];
    for (const [name, node, sel] of cases) {
      const { container } = render(<><span id="mine">M</span>{node}</>);
      seen.push([name, described(container.querySelector(sel))]);
      cleanup();
    }
    expect(seen).toEqual([["Select", ["H", "M"]], ["Combobox", ["H", "M"]], ["Input", ["H", "M"]],
      ["RadioGroup", ["H", "M"]]]);
  });

  it("(source guard) every control that owns a hint/error id merges a caller's", () => {
    // Rewritten after a pre-release review: the first version keyed on the literal `const describedBy`,
    // which is the shape of the controls that ALREADY merged - so the one control that still had the bug
    // (RadioGroup, which wrote the ternary inline) was invisible to it, and its floor was set to exactly
    // the number of files it could see, so a new control added in the inline form could never raise it.
    // This version keys on the DEFECT's surface instead: any component that writes an aria-describedby
    // built from its own hint/error id. Two consequences that matter - a control cannot escape the guard
    // by inlining the ternary, and the wrapper-shaped exemptions below are named, so they cannot rot.
    const root = resolve(__dirname, "..", "components");
    const walk = (dir) => readdirSync(dir).flatMap((e) => {
      const p = join(dir, e);
      return statSync(p).isDirectory() ? walk(p) : p.endsWith(".jsx") ? [p] : [];
    });

    // NOT merging, and deliberately not fixed by #644: each spreads {...rest} onto a role-less wrapper
    // div while its descId goes on an inner focusable node, so a caller's value is not overwritten - it
    // lands somewhere a screen reader never reads it. A different, pre-existing defect (#420-class);
    // merging in place would not fix it. docs/selects.md §5 states this population.
    const WRAPPER_SHAPED = [
      "inputs/ColorPicker.jsx", "inputs/DatePicker.jsx", "inputs/DateRangePicker.jsx",
      "inputs/DateTimePicker.jsx", "inputs/FileUpload.jsx", "inputs/Slider.jsx", "inputs/TimePicker.jsx",
    ];
    // Tooltip is the SOURCE of a caller value elsewhere, not a consumer of one: it owns no hint/error.
    // Dialog/Drawer describe themselves from a `description` prop, a different mechanism.
    const NOT_A_FORM_CONTROL = ["overlay/Tooltip.jsx", "overlay/Dialog.jsx", "overlay/Drawer.jsx"];

    const merging = [], notMerging = [];
    for (const file of walk(root)) {
      const src = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
      const rel = relative(root, file).replace(/\\/g, "/");
      if (NOT_A_FORM_CONTROL.includes(rel)) continue;
      // Does this component compose an aria-describedby out of its own hint/error id at all?
      const ownsDescId = /aria-describedby=\{[^}]*descId/.test(src) || /const describedBy\s*=/.test(src);
      if (!ownsDescId) continue;
      (src.includes('rest["aria-describedby"]') ? merging : notMerging).push(rel);
    }

    // The guard proper: nothing outside the named exemptions may skip the merge.
    expect(notMerging.slice().sort(), "a control composes its own descId but drops the caller's id")
      .toEqual(WRAPPER_SHAPED.slice().sort());
    // And the exemption list cannot rot: every entry must still exist and still be non-merging. If one
    // gets fixed, this fails and the list has to shrink - the opposite of a floor that can never rise.
    expect(WRAPPER_SHAPED.filter((f) => !notMerging.includes(f)), "a listed exemption no longer applies")
      .toEqual([]);
    // A floor on the merging side too, so a sweep that matched nothing cannot report success.
    expect(merging.length, "the sweep found no merging control at all").toBeGreaterThanOrEqual(11);
    expect(merging, "the three controls #644 fixed must be in the merging set")
      .toEqual(expect.arrayContaining(["inputs/Select.jsx", "inputs/Combobox.jsx", "inputs/RadioGroup.jsx"]));
  });
});
