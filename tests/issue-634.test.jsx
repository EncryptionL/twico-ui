import React from "react";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { Accordion } from "../components/navigation/Accordion.jsx";

// #634 - inset={false} (#625) does what it says, but the prop's own JSDoc ended
// "combine with a negative `marginInline` if you want a full-bleed hover band", and applied, that
// reintroduces the misalignment the prop exists to remove.
//   The negative margin worked BEFORE the prop existed *because* the inline padding was still there:
// pull the root out 12px and the trigger's own 12px of inline padding puts the text back flush. The
// margin moved the box; the padding moved the text back. inset={false} sets --_acc-pad-x to 0px, so
// only the first half survives - the label travels out with the box and lands 12px PAST the
// container's content edge, which is the #625 indent again, mirrored. They are alternatives.
//   Two things are asserted here, and they are different kinds of claim. The first is the MECHANISM
// the corrected doc reasons from: that --_acc-pad-x is the ONLY inline-padding source either consumer
// has. #625's test pins that both consumers READ the variable; nothing pinned that nothing else
// ALSO pads them, and the moment something does, the doc's reasoning is quietly false while every
// existing test still passes. The second is the doc text itself.
// See docs/density-and-chrome.md section 4 and docs/qa-notes/Accordion.md.

const HERE = path.dirname(fileURLToPath(import.meta.url));
const read = (p) => fs.readFileSync(path.join(HERE, "..", p), "utf8");

afterEach(() => { cleanup(); });

describe("#634 inset={false} and a negative marginInline are alternatives, not companions", () => {
  const ITEMS = [{ value: "a", label: "Labels", content: <div>body</div> }];

  const sheet = () => Array.from(document.querySelectorAll("style"))
    .map((s) => s.textContent).find((t) => t && t.includes(".twc-accordion__trigger"));

  // Every declaration block whose selector list mentions the given class. Not ruleBody(): that takes
  // the FIRST match, and the point here is to sweep ALL of them.
  const blocksFor = (css, cls) => {
    const out = [];
    const re = /([^{}]+)\{([^{}]*)\}/g;
    let m;
    while ((m = re.exec(css))) if (m[1].includes(cls)) out.push({ selector: m[1].trim(), body: m[2] });
    return out;
  };

  // Declarations that can put inline padding on an element. `padding` shorthand is allowed only when
  // its inline components come from --_acc-pad-x; the longhands are never allowed.
  const INLINE_PAD_LONGHAND = /(^|;)\s*padding-(inline|inline-start|inline-end|left|right)\s*:/;

  it("--_acc-pad-x is the ONLY inline-padding source on the trigger and the panel body", () => {
    render(<Accordion items={ITEMS} inset={false} />);
    const css = sheet();
    expect(css).toBeTruthy();

    for (const cls of [".twc-accordion__trigger", ".twc-accordion__content"]) {
      const blocks = blocksFor(css, cls);
      // Guard the guard: if the class is renamed, this must not pass by sweeping nothing.
      expect(blocks.length, `no rules found for ${cls}`).toBeGreaterThan(0);
      let sawVarPadding = false;
      for (const { selector, body } of blocks) {
        expect(body, `${selector} sets inline padding with a longhand, which --_acc-pad-x cannot zero`)
          .not.toMatch(INLINE_PAD_LONGHAND);
        const shorthand = body.match(/(^|;)\s*padding\s*:([^;]*)/);
        if (shorthand) {
          // A shorthand is fine only if every inline component it sets is the variable (or 0).
          const parts = shorthand[2].trim().split(/\s+(?![^(]*\))/);
          const inline = parts.length === 1 ? [parts[0]]
            : parts.length === 2 ? [parts[1]]
            : parts.length === 3 ? [parts[1]]
            : [parts[1], parts[3]];
          for (const v of inline) {
            expect(v, `${selector} pads inline with ${v}, which inset={false} cannot reach`)
              .toMatch(/var\(--_acc-pad-x\)|^0(px)?$/);
            if (v.includes("--_acc-pad-x")) sawVarPadding = true;
          }
        }
      }
      expect(sawVarPadding, `${cls} never reads --_acc-pad-x at all`).toBe(true);
    }
  });

  // The two surfaces a consumer actually reads for this prop. docs/ is deliberately NOT swept: the
  // contributor record quotes the wrong sentence in order to explain why it was wrong.
  const SURFACES = [
    ["components/navigation/Accordion.d.ts", (t) => {
      const i = t.indexOf("inset?: boolean");
      expect(i, "inset?: boolean not found in Accordion.d.ts").toBeGreaterThan(-1);
      return t.slice(t.lastIndexOf("/**", i), i);
    }],
    ["components/navigation/Accordion.prompt.md", (t) => {
      const i = t.indexOf("`inset={false}`");
      expect(i, "the inset paragraph is missing from Accordion.prompt.md").toBeGreaterThan(-1);
      return t.slice(i, t.indexOf("\n\n", i));
    }],
  ];

  // Phrases that tell a reader to apply BOTH. Each is the literal shape one of the two surfaces
  // shipped in 1.64.0, plus the near neighbours a rewrite could land on.
  const COMBINING = [
    /combine\s+(it\s+)?with\s+a\s+negative/i,
    /add\s+a\s+negative\s+`?marginInline`?\s+on\s+top/i,
    /the\s+two\s+compose/i,
    /pair\s+(it\s+)?with\s+a\s+negative/i,
    /negative\s+`?marginInline`?\s+as\s+well/i,
  ];

  // ...and the positive claim that has to be present, so deleting the caveat outright cannot pass the
  // check above vacuously.
  const DISJOINT = /alternatives|not\s+a\s+companion|not\s+both|pick\s+one|the\s+\*?other\*?\s+answer/i;

  it.each(SURFACES)("%s does not tell a reader to combine the two", (file, extract) => {
    const block = extract(read(file));
    // Vacuity guard: the guidance has to be in this block at all for its absence to mean anything.
    expect(block, `${file}: the inset doc never mentions marginInline`).toMatch(/marginInline/);
    for (const re of COMBINING) {
      expect(block, `${file}: ${re} recommends combining inset={false} with a negative margin`)
        .not.toMatch(re);
    }
    expect(block, `${file}: says nothing about the two being alternatives`).toMatch(DISJOINT);
  });

  it("names the content-width tint as the trade in both surfaces, so the caveat is not just deleted", () => {
    for (const [file, extract] of SURFACES) {
      const block = extract(read(file));
      expect(block, `${file}: no longer says the tint spans the content width`)
        .toMatch(/content.{0,2}width|\*\*content\*\* width/i);
    }
  });
});
