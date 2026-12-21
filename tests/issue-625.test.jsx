import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { Accordion } from "../components/navigation/Accordion.jsx";

// #625 - variant="ghost" dropped the border, the radius, the background and the corner clipping but
// kept the trigger's INLINE padding, which is what size sets. A ghost disclosure lives by definition
// inside a container that already pads its own content, so inside a <Card padding="sm"> the label and
// the panel body sat 12px to the inline-start of the title above them and the footer below - an indent
// nothing else on the card shared, in the one layout the variant exists for. inset={false} zeroes the
// inline padding and keeps the BLOCK padding, which is the hit area (sm is already at the WCAG 2.5.8
// minimum). See docs/density-and-chrome.md section 4.

afterEach(() => { cleanup(); try { window.localStorage.clear(); } catch { /* jsdom w/o storage */ } });

describe("#625 Accordion inset={false} drops the inline padding only", () => {
  const ITEMS = [{ value: "a", label: "Labels", content: <div>body</div> }];
  const root = (c) => c.querySelector(".twc-accordion");

  it("emits data-inset only when it is off", () => {
    const on = render(<Accordion items={ITEMS} />);
    expect(root(on.container).hasAttribute("data-inset")).toBe(false);
    cleanup();
    const off = render(<Accordion items={ITEMS} inset={false} />);
    expect(root(off.container).getAttribute("data-inset")).toBe("false");
  });

  // jsdom does not substitute custom properties, so getComputedStyle().paddingLeft reads "0px" for
  // `padding: var(--_acc-pad-y) var(--_acc-pad-x)` whatever the variable holds - it cannot tell the
  // two states apart. These assert the mechanism from the stylesheet instead, which is the pattern
  // tests/issues-609-614.test.jsx established for token-driven rules.
  const sheet = () => Array.from(document.querySelectorAll("style"))
    .map((s) => s.textContent).find((t) => t && t.includes(".twc-accordion__trigger"));
  const ruleBody = (css, selector) => {
    const m = css.match(new RegExp(`${selector.replace(/[\\.[\]="*()]/g, "\\$&")}\\s*\\{([^}]*)\\}`));
    return m ? m[1] : null;
  };

  it("zeroes the one variable the trigger and the panel both read", () => {
    render(<Accordion items={ITEMS} inset={false} />);
    const css = sheet();
    expect(ruleBody(css, '.twc-accordion[data-inset="false"]')).toMatch(/--_acc-pad-x:\s*0px/);
    // Nothing else: the block padding is the hit area, and `sm` is already at the WCAG 2.5.8 minimum.
    expect(ruleBody(css, '.twc-accordion[data-inset="false"]')).not.toMatch(/--_acc-pad-y/);
    expect(ruleBody(css, ".twc-accordion__trigger")).toMatch(/padding:\s*var\(--_acc-pad-y\)\s*var\(--_acc-pad-x\)/);
    expect(ruleBody(css, ".twc-accordion__content")).toMatch(/padding:\s*0\s*var\(--_acc-pad-x\)\s*var\(--_acc-pad-y\)/);
  });

  it("the size scale still sets a non-zero inline inset, so the default does not move", () => {
    render(<Accordion items={ITEMS} />);
    const css = sheet();
    // Anchored on the declaration, not on the selector: `.twc-accordion {` opens two rules in this
    // stylesheet (the box, then the padding scale) and ruleBody would hand back the first.
    expect(css).toMatch(/\.twc-accordion\s*\{\s*--_acc-pad-y:\s*var\(--space-4\);\s*--_acc-pad-x:\s*var\(--space-4\);\s*\}/);
    expect(ruleBody(css, '.twc-accordion[data-size="sm"]')).toMatch(/--_acc-pad-x:\s*var\(--space-3\)/);
    expect(ruleBody(css, '.twc-accordion[data-size="lg"]')).toMatch(/--_acc-pad-x:\s*var\(--space-6\)/);
  });

  it("the rule sits below the size rules, which is what a specificity tie needs", () => {
    // Both selectors are (0,2,0): on a tie the cascade falls back to source order, so moving the
    // inset rule above the size rules would silently restore the padding for sm and lg.
    render(<Accordion items={ITEMS} inset={false} />);
    const css = sheet();
    expect(css).toBeTruthy();
    const iInset = css.indexOf('.twc-accordion[data-inset="false"]');
    const iSm = css.indexOf('.twc-accordion[data-size="sm"]');
    const iLg = css.indexOf('.twc-accordion[data-size="lg"]');
    expect(iInset).toBeGreaterThan(iSm);
    expect(iInset).toBeGreaterThan(iLg);
  });

  it("still opens and closes - the prop touches padding only", () => {
    const { container, getByRole } = render(<Accordion items={ITEMS} inset={false} />);
    const trigger = getByRole("button", { name: /Labels/ });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(container.querySelector(".twc-accordion__panel").getAttribute("data-open")).toBe("true");
  });
});
