import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup, fireEvent, act } from "@testing-library/react";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join, relative } from "node:path";
import { Select } from "../components/inputs/Select.jsx";
import { Combobox } from "../components/inputs/Combobox.jsx";
import { Input } from "../components/inputs/Input.jsx";
import { Tooltip } from "../components/overlay/Tooltip.jsx";

// #644 - `aria-describedby` is additive by specification: a space-separated id list. Eight of the
// library's ten form controls merged a caller's value with the id of their own hint/error; Select and
// Combobox did not, AND spread `{...rest}` after the explicit key, so the caller's value did not drop -
// it WON. Both halves are needed: merging alone leaves `rest` re-applying the raw value, and moving the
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

describe("#644 the whole family, so the next control cannot drift back out", () => {
  it("(behaviour) every control that takes hint + aria-describedby merges them", () => {
    // Behaviour, not source: the point is the rendered attribute, whatever the implementation.
    const cases = [
      ["Select", <Select label="P" hint="H" options={opts} value="a" onChange={() => {}} aria-describedby="mine" />, '[role="combobox"]'],
      ["Combobox", <Combobox label="P" hint="H" options={opts} value="a" onChange={() => {}} aria-describedby="mine" />, "input.twc-cb__input"],
      ["Input", <Input label="P" hint="H" value="" onChange={() => {}} aria-describedby="mine" />, "input"],
    ];
    const seen = [];
    for (const [name, node, sel] of cases) {
      const { container } = render(<><span id="mine">M</span>{node}</>);
      seen.push([name, described(container.querySelector(sel))]);
      cleanup();
    }
    expect(seen).toEqual([["Select", ["H", "M"]], ["Combobox", ["H", "M"]], ["Input", ["H", "M"]]]);
  });

  it("(source guard) no control computes describedBy without merging rest's value", () => {
    const root = resolve(__dirname, "..", "components");
    const walk = (dir) => readdirSync(dir).flatMap((e) => {
      const p = join(dir, e);
      return statSync(p).isDirectory() ? walk(p) : p.endsWith(".jsx") ? [p] : [];
    });
    const offenders = [];
    let found = 0;
    for (const file of walk(root)) {
      const text = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
      const rel = relative(root, file).replace(/\\/g, "/");
      const lines = text.split("\n");
      lines.forEach((line, i) => {
        if (!/const describedBy\b/.test(line)) return;
        found++;
        // Tooltip builds its own id and has no hint/error of its own to merge - it is the SOURCE of a
        // caller value elsewhere, not a consumer of one. Named explicitly so the exemption is visible.
        if (rel === "overlay/Tooltip.jsx") return;
        // The expression may wrap, so look at the statement rather than the one line.
        const stmt = lines.slice(i, i + 4).join(" ");
        if (!stmt.includes('rest["aria-describedby"]')) offenders.push(`${rel}:${i + 1}`);
      });
    }
    // A floor, so a sweep that matched nothing cannot report success: ten controls plus Tooltip.
    expect(found, "the sweep found no describedBy at all").toBeGreaterThanOrEqual(11);
    expect(offenders).toEqual([]);
  });
});
