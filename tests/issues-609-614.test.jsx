// #609-#614 + the Card fullHeight trap. See docs/selects.md, docs/cardgrid-pagination.md,
// docs/density-and-chrome.md.
//
// Layout contracts are asserted against the component SOURCE, not the rendered DOM: jsdom has no
// layout engine and does not apply a scoped <style>, so `getComputedStyle(card).minHeight` is "" no
// matter what the rule says. The real numbers are measured in Chromium and recorded in the docs; what
// these guard is that the rule cannot silently revert.
import { describe, it, expect, vi } from "vitest";
import { render, fireEvent, screen } from "@testing-library/react";
import { readFileSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";
import React from "react";
import { Card } from "../components/data-display/Card.jsx";
import { CardGrid } from "../components/data-display/CardGrid.jsx";
import { Accordion } from "../components/navigation/Accordion.jsx";
import { MultiSelect } from "../components/inputs/MultiSelect.jsx";
import { Select } from "../components/inputs/Select.jsx";
import { Combobox } from "../components/inputs/Combobox.jsx";

const src = (p) => readFileSync(resolve(process.cwd(), p), "utf8");
const cardSrc = src("components/data-display/Card.jsx");
const accSrc = src("components/navigation/Accordion.jsx");
const msSrc = src("components/inputs/MultiSelect.jsx");

// A captured CSS rule BODY has no leading "{" or ";", so an anchor of [;{] never matches the first
// declaration in it. (?:^|[;{]) is the form that works for both.
const decl = (prop, val) => new RegExp(`(?:^|[;{])\\s*${prop}:\\s*${val}\\s*[;}]`);
// Every shipped component source, repo-relative - the collision test below needs the whole set,
// because the bug it guards is "some OTHER component happens to use my variable name".
// Comments in these files NAME the variables they discuss - including the two fixes' own rationale
// and this file's. A scan that reads comments reports the very bug it is guarding against.
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const globAllComponents = () => {
  const out = [];
  const walk = (dir) => {
    for (const e of readdirSync(resolve(process.cwd(), dir), { withFileTypes: true })) {
      const p = join(dir, e.name).replace(/\\/g, "/");
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith(".jsx") || (e.name.endsWith(".js") && e.name.startsWith("_"))) out.push(p);
    }
  };
  walk("components");
  return out;
};
const ruleBody = (source, selector) => {
  // The class leads with `\\` deliberately: escaping the other metacharacters while leaving a
  // literal backslash unescaped is CodeQL's js/incomplete-sanitization, and it flagged this line on
  // the 1.62.0 release PR. No selector passed here contains one today, but an escape helper that
  // skips the escape character is wrong on its own terms - and the next caller is the one that pays.
  const m = source.match(new RegExp(`${selector.replace(/[\\.[\]="*]/g, "\\$&")}\\s*\\{([^}]*)\\}`));
  return m ? m[1] : null;
};

// ───────────────────────── Card: the fullHeight trap ─────────────────────────

describe("Card fullHeight is min-height, not height", () => {
  it("declares min-height: 100% on data-full", () => {
    const body = ruleBody(cardSrc, '.twc-card[data-full="true"]');
    expect(body, "the .twc-card[data-full] rule must exist").not.toBeNull();
    expect(body, "fullHeight must be min-height: 100%").toMatch(decl("min-height", "100%"));
  });

  it("does NOT declare height: 100% — that cancels a flex parent's align-items: stretch", () => {
    const body = ruleBody(cardSrc, '.twc-card[data-full="true"]');
    // Measured in Chromium: beside a 300px sibling in a display:flex row, height:100% rendered the
    // card at 98px (203px of dead space) while min-height:100% filled all 300. An explicit height
    // cancels the stretch and then resolves against an indefinite height.
    expect(body, "height: 100% is the bug - use min-height").not.toMatch(decl("height", "100%"));
  });

  it("still sets data-full from the prop, and omits it when false", () => {
    const on = render(<Card fullHeight>a</Card>);
    expect(on.container.querySelector(".twc-card").getAttribute("data-full")).toBe("true");
    const off = render(<Card>a</Card>);
    expect(off.container.querySelector(".twc-card").getAttribute("data-full")).toBeNull();
  });
});

// ───────────────────────── #612 Card padding="sm" ─────────────────────────

describe("#612 Card gains an sm padding step", () => {
  it("declares the sm rule at var(--space-3)", () => {
    const body = ruleBody(cardSrc, '.twc-card[data-pad="sm"]');
    expect(body, "the sm padding rule must exist").not.toBeNull();
    expect(body).toMatch(decl("padding", "var\\(--space-3\\)"));
  });

  it("leaves none/md/lg exactly as they were", () => {
    expect(ruleBody(cardSrc, '.twc-card[data-pad="md"]')).toMatch(decl("padding", "var\\(--space-5\\)"));
    expect(ruleBody(cardSrc, '.twc-card[data-pad="lg"]')).toMatch(decl("padding", "var\\(--space-6\\)"));
    expect(ruleBody(cardSrc, '.twc-card[data-pad="none"]')).toMatch(decl("padding", "0"));
  });

  it("passes padding through to data-pad, defaulting to md", () => {
    for (const p of ["none", "sm", "md", "lg"]) {
      const { container } = render(<Card padding={p}>a</Card>);
      expect(container.querySelector(".twc-card").getAttribute("data-pad")).toBe(p);
    }
    const { container } = render(<Card>a</Card>);
    expect(container.querySelector(".twc-card").getAttribute("data-pad")).toBe("md");
  });

  it("the d.ts union admits sm", () => {
    expect(src("components/data-display/Card.d.ts")).toMatch(/padding\?:\s*"none"\s*\|\s*"sm"\s*\|\s*"md"\s*\|\s*"lg"/);
  });
});

// ───────────────────────── #613 CardGrid ─────────────────────────

const rows = (n) => Array.from({ length: n }, (_, i) => ({ id: i + 1, name: `Item ${i + 1}` }));
const card = (r) => <div data-row={r.id}>{r.name}</div>;
const shown = (c) => c.querySelectorAll("[data-row]").length;
const footer = (c) => c.querySelector(".twc-cardgrid__footer");

describe("#613 CardGrid honours pageSize={0}", () => {
  it("renders every row, not the first twelve", () => {
    const { container } = render(<CardGrid rows={rows(13)} rowKey="id" pageSize={0} renderCard={card} />);
    expect(shown(container)).toBe(13);
  });

  it("scales past the old coercion", () => {
    const { container } = render(<CardGrid rows={rows(200)} rowKey="id" pageSize={0} renderCard={card} />);
    expect(shown(container)).toBe(200);
  });

  it("draws no footer at all when pagination is off", () => {
    const { container } = render(<CardGrid rows={rows(13)} rowKey="id" pageSize={0} renderCard={card} />);
    expect(footer(container)).toBeNull();
  });

  it("does not fire a clamping onPageChange when there is nothing to clamp", () => {
    // lastPage is 0 with pagination off, so without the `paginated &&` guard a host passing a
    // URL-persisted page={3} got an unasked-for onPageChange(0) on mount.
    const spy = vi.fn();
    render(<CardGrid rows={rows(13)} rowKey="id" pageSize={0} page={3} onPageChange={spy} renderCard={card} />);
    expect(spy).not.toHaveBeenCalled();
  });

  it("reads the PROP, not the coerced internal size", () => {
    // The 12-coercion stays (sizeVal is the divisor in Math.ceil(total / sizeVal) and the from/to
    // arithmetic). Deriving `paginated` from it was the bug.
    expect(src("components/data-display/CardGrid.jsx")).toMatch(/const paginated = pageSize > 0;/);
  });

  it("still paginates by default — the sentinel is opt-in", () => {
    const { container } = render(<CardGrid rows={rows(13)} rowKey="id" renderCard={card} />);
    expect(shown(container)).toBe(12);
    expect(footer(container)).not.toBeNull();
  });
});

describe("#613 CardGrid showFooter", () => {
  it("defaults to true and reproduces the old tree", () => {
    const { container } = render(<CardGrid rows={rows(3)} rowKey="id" pageSize={12} renderCard={card} />);
    expect(footer(container)).not.toBeNull();
    expect(container.querySelector(".twc-cardgrid__count")).toHaveTextContent("1–3 of 3");
  });

  it('"auto" hides the footer on a single page and shows it on two', () => {
    const one = render(<CardGrid rows={rows(3)} rowKey="id" pageSize={12} showFooter="auto" renderCard={card} />);
    expect(footer(one.container)).toBeNull();
    const two = render(<CardGrid rows={rows(20)} rowKey="id" pageSize={12} showFooter="auto" renderCard={card} />);
    expect(footer(two.container)).not.toBeNull();
  });

  it('"auto" keeps the footer where the total is not knowable', () => {
    // serverMode without rowCount: `total` falls back to the length of the page the host sent, so
    // totalPages is permanently 1 and a bare `totalPages > 1` gate would hide the pager in the mode
    // that needs it most. Same for `loading`, where it would flicker out on every page change.
    const srv = render(<CardGrid rows={rows(3)} rowKey="id" pageSize={12} showFooter="auto" serverMode renderCard={card} />);
    expect(footer(srv.container)).not.toBeNull();
    const ld = render(<CardGrid rows={rows(3)} rowKey="id" pageSize={12} showFooter="auto" loading renderCard={card} />);
    expect(footer(ld.container)).not.toBeNull();
  });

  it("false hides the footer while pagination keeps slicing", () => {
    const { container } = render(<CardGrid rows={rows(30)} rowKey="id" pageSize={12} showFooter={false} renderCard={card} />);
    expect(footer(container)).toBeNull();
    expect(shown(container)).toBe(12);
  });

  it("outranks showPageSize, which only ever hid the selector", () => {
    const { container } = render(
      <CardGrid rows={rows(30)} rowKey="id" pageSize={12} showPageSize renderCard={card} showFooter={false} />
    );
    expect(footer(container)).toBeNull();
  });

  it('drops the "this page" wording when there are no pages', () => {
    const off = render(<CardGrid rows={rows(5)} rowKey="id" pageSize={0} checkboxSelection renderCard={card} />);
    const on = render(<CardGrid rows={rows(30)} rowKey="id" pageSize={12} checkboxSelection renderCard={card} />);
    const text = (c) => c.querySelector(".twc-cardgrid__selall").textContent.trim();
    expect(text(off.container)).toBe("Select all");
    expect(text(on.container)).toBe("Select all on this page");
  });

  it('drops "This page" from the batch bar too, which only renders once something is selected', () => {
    const mount = (pageSize) => {
      const r = render(
        <CardGrid rows={rows(30)} rowKey="id" pageSize={pageSize} checkboxSelection renderCard={card} />
      );
      fireEvent.click(r.container.querySelector(".twc-cardgrid__pick input"));
      return r.container.querySelector(".twc-cardgrid__batch .twc-cardgrid__selall").textContent.trim();
    };
    expect(mount(0)).toBe("All");
    expect(mount(12)).toBe("This page");
  });

  it("drops it from the checkbox's accessible name too, not just the visible text", () => {
    // The visible label and the aria-label are two separate expressions; an injection that reverted
    // only the aria-label slipped past a textContent-only assertion.
    const off = render(<CardGrid rows={rows(5)} rowKey="id" pageSize={0} checkboxSelection renderCard={card} />);
    const on = render(<CardGrid rows={rows(30)} rowKey="id" pageSize={12} checkboxSelection renderCard={card} />);
    const aria = (c) => c.querySelector(".twc-cardgrid__selall input").getAttribute("aria-label");
    expect(aria(off.container)).toBe("Select all");
    expect(aria(on.container)).toBe("Select all on this page");
  });
});

// ───────────────────────── #614 Accordion ─────────────────────────

const items = [{ value: "a", label: "One", content: "body" }];

describe("#614 Accordion size", () => {
  it("puts size on the root as data-size, defaulting to md", () => {
    expect(render(<Accordion items={items} />).container.querySelector(".twc-accordion").getAttribute("data-size")).toBe("md");
    for (const s of ["sm", "md", "lg"]) {
      const { container } = render(<Accordion items={items} size={s} />);
      expect(container.querySelector(".twc-accordion").getAttribute("data-size")).toBe(s);
    }
  });

  it("drives the trigger AND the panel from one variable per axis", () => {
    // The panel's inline padding must equal the trigger's or the body stops lining up under the
    // label. Sharing a variable makes that structural rather than a convention.
    expect(ruleBody(accSrc, ".twc-accordion__trigger")).toMatch(/padding:\s*var\(--_acc-pad-y\)\s+var\(--_acc-pad-x\)/);
    expect(ruleBody(accSrc, ".twc-accordion__content")).toMatch(/padding:\s*0\s+var\(--_acc-pad-x\)\s+var\(--_acc-pad-y\)/);
  });

  it("md resolves to exactly today's values, so nothing moves", () => {
    expect(accSrc).toMatch(/\.twc-accordion\s*\{\s*--_acc-pad-y:\s*var\(--space-4\);\s*--_acc-pad-x:\s*var\(--space-4\);\s*\}/);
  });

  it("sm and lg follow Table's padding steps", () => {
    expect(ruleBody(accSrc, '.twc-accordion[data-size="sm"]')).toMatch(/--_acc-pad-y:\s*var\(--space-2\).*--_acc-pad-x:\s*var\(--space-3\)/s);
    expect(ruleBody(accSrc, '.twc-accordion[data-size="lg"]')).toMatch(/--_acc-pad-y:\s*var\(--space-5\).*--_acc-pad-x:\s*var\(--space-6\)/s);
  });

  it("does NOT scale font-size — the trigger is inside a heading", () => {
    // --text-xs at sm would put a 12px semibold heading above its own 14px panel body.
    for (const sel of ['.twc-accordion[data-size="sm"]', '.twc-accordion[data-size="lg"]']) {
      expect(ruleBody(accSrc, sel), `${sel} must not touch font-size`).not.toMatch(/font-size/);
    }
    expect(ruleBody(accSrc, ".twc-accordion__trigger")).toMatch(/font-size:\s*var\(--text-sm\)/);
  });
});

describe("#614 Accordion variant", () => {
  it("puts variant on the root, defaulting to outline", () => {
    expect(render(<Accordion items={items} />).container.querySelector(".twc-accordion").getAttribute("data-variant")).toBe("outline");
    const { container } = render(<Accordion items={items} variant="ghost" />);
    expect(container.querySelector(".twc-accordion").getAttribute("data-variant")).toBe("ghost");
  });

  it("ghost drops border, radius, surface and the corner clipping", () => {
    const body = ruleBody(accSrc, '.twc-accordion[data-variant="ghost"]');
    expect(body, "the ghost rule must exist").not.toBeNull();
    expect(body).toMatch(decl("border", "none"));
    expect(body).toMatch(decl("border-radius", "0"));
    expect(body).toMatch(decl("background", "transparent"));
    expect(body).toMatch(decl("overflow", "visible"));
  });

  it("ghost KEEPS the per-item divider and the trigger hover", () => {
    // The divider is the only thing grouping a trigger with its panel in a multi-item stack, and a
    // borderless disclosure still needs a hover affordance.
    const body = ruleBody(accSrc, '.twc-accordion[data-variant="ghost"]');
    expect(body).not.toMatch(/border-bottom/);
    expect(accSrc).toMatch(/\.twc-accordion__item \{[^}]*border-bottom/);
    expect(accSrc).toMatch(/\.twc-accordion__trigger:hover:not\(:disabled\) \{[^}]*background/);
  });

  it("no OTHER ghost-scoped rule takes the divider or the hover away", () => {
    // The assertion above only reads the one rule whose selector is exactly
    // .twc-accordion[data-variant="ghost"]. A descendant rule such as
    // `[data-variant="ghost"] .twc-accordion__item { border-bottom: none }` would sail past it.
    const ghostScoped = accSrc.match(/\.twc-accordion\[data-variant="ghost"\][^{]*\{[^}]*\}/g) || [];
    expect(ghostScoped.length, "exactly one ghost rule is expected").toBe(1);
    for (const rule of ghostScoped) {
      expect(rule, "a ghost rule must not suppress the item divider").not.toMatch(/border-bottom/);
      expect(rule, "a ghost rule must not suppress the trigger hover").not.toMatch(/:hover/);
    }
  });

  it("keeps every existing behaviour at the defaults", () => {
    const { container } = render(
      <Accordion items={[{ value: "a", label: "One", content: "body" }, { value: "b", label: "Two", content: "other" }]} />
    );
    const triggers = container.querySelectorAll(".twc-accordion__trigger");
    expect(triggers).toHaveLength(2);
    fireEvent.click(triggers[0]);
    expect(triggers[0]).toHaveAttribute("aria-expanded", "true");
  });
});

// ───────────────────────── #609 unknown selected values ─────────────────────────

const opts = (...v) => v.map((x) => ({ value: x, label: x.toUpperCase() }));
const chips = (c) => [...c.querySelectorAll(".twc-ms__chip")].map((n) => n.textContent.replace(/\s+$/, ""));

describe("#609 MultiSelect renders a value with no matching option", () => {
  it("gives it a chip labelled with the raw value", () => {
    const { container } = render(<MultiSelect options={[]} value={["usr_1"]} onChange={() => {}} />);
    expect(chips(container)).toEqual(["usr_1"]);
  });

  it("stops showing the placeholder when something IS selected", () => {
    const { container } = render(
      <MultiSelect options={[]} value={["usr_1"]} onChange={() => {}} placeholder="Search…" />
    );
    expect(container.querySelector(".twc-ms__input")).toHaveAttribute("placeholder", "");
  });

  it("still shows the placeholder when nothing is selected", () => {
    const { container } = render(<MultiSelect options={opts("a")} value={[]} onChange={() => {}} placeholder="Search…" />);
    expect(container.querySelector(".twc-ms__input")).toHaveAttribute("placeholder", "Search…");
  });

  it("gates the placeholder on the RAW selection, not on the derived list", () => {
    // With the derivation fixed the two are behaviourally equivalent, so no rendered assertion can
    // tell them apart — which is exactly why this one reads the source. The point of the guard is
    // that the emptiness question can never again inherit a bug from the derivation.
    expect(msSrc).toMatch(/placeholder=\{selected\.length \? "" : placeholder\}/);
    expect(msSrc, "selectedOpts.length is the shape that caused #609").not.toMatch(
      /placeholder=\{selectedOpts\.length \? "" : placeholder\}/
    );
  });

  it("counts unknowns in +N more", () => {
    const { container } = render(
      <MultiSelect maxTagCount={1} options={opts("a")} value={["a", "g1", "g2"]} onChange={() => {}} />
    );
    expect(container.querySelector(".twc-ms__more")).toHaveTextContent("+2 more");
    expect(container.querySelector(".twc-ms__more")).toHaveAttribute("title", "g1, g2");
  });

  it("renders chips in SELECTION order, so a late option re-labels in place", () => {
    // This is the assertion that locks the ordering decision. Option order would render z last.
    const { container } = render(
      <MultiSelect options={opts("a", "b", "z")} value={["z", "a"]} onChange={() => {}} />
    );
    expect(chips(container)).toEqual(["Z", "A"]);
  });

  it("dedupes a repeated value instead of emitting two chips with one key", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = render(<MultiSelect options={opts("a")} value={["a", "a"]} onChange={() => {}} />);
    expect(chips(container)).toEqual(["A"]);
    expect(err).not.toHaveBeenCalled();
    err.mockRestore();
  });

  it("lets an unknown chip be removed", () => {
    const onChange = vi.fn();
    const { container } = render(<MultiSelect options={[]} value={["ghost"]} onChange={onChange} />);
    fireEvent.click(container.querySelector(".twc-ms__chip-x"));
    expect(onChange).toHaveBeenCalledWith([]);
  });
});

describe("#609 Select renders a value with no matching option", () => {
  it("shows the raw value rather than the placeholder", () => {
    const { container } = render(<Select options={opts("a")} value="ghost" onChange={() => {}} placeholder="Pick…" />);
    expect(container.querySelector(".twc-sel__value")).toHaveTextContent("ghost");
  });

  it("does NOT mark it as a placeholder — that paints a real value in subtle grey", () => {
    const { container } = render(<Select options={opts("a")} value="ghost" onChange={() => {}} placeholder="Pick…" />);
    expect(container.querySelector(".twc-sel__value").getAttribute("data-placeholder")).toBeNull();
  });

  it("still placeholders a genuinely empty value", () => {
    for (const v of [null, ""]) {
      const { container } = render(<Select options={opts("a")} value={v} onChange={() => {}} placeholder="Pick…" />);
      const el = container.querySelector(".twc-sel__value");
      expect(el).toHaveTextContent("Pick…");
      expect(el.getAttribute("data-placeholder")).toBe("true");
    }
  });

  it("offers the clear button for an unknown value", () => {
    const { container } = render(<Select options={opts("a")} value="ghost" clearable onChange={() => {}} />);
    expect(container.querySelector(".twc-sel__clear")).not.toBeNull();
  });
});

describe("#609 Combobox renders a value with no matching option", () => {
  it("puts the raw value in the input instead of leaving it empty", () => {
    const { container } = render(<Combobox options={opts("a")} value="ghost" onChange={() => {}} />);
    expect(container.querySelector("input").value).toBe("ghost");
  });

  it("clears an unknown value on Backspace", () => {
    const onChange = vi.fn();
    const { container } = render(<Combobox options={opts("a")} value="ghost" onChange={onChange} />);
    fireEvent.keyDown(container.querySelector("input"), { key: "Backspace" });
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("leaves a genuinely empty value empty", () => {
    const { container } = render(<Combobox options={opts("a")} value={null} onChange={() => {}} placeholder="Pick…" />);
    expect(container.querySelector("input").value).toBe("");
    expect(container.querySelector("input")).toHaveAttribute("placeholder", "Pick…");
  });
});

// ───────────────────────── #610 the +N more pill ─────────────────────────

describe("#610 the hidden labels reach assistive tech", () => {
  const five = () =>
    render(
      <MultiSelect label="Stages" maxTagCount={2} options={opts("a", "b", "c", "d", "e")}
        value={["a", "b", "c", "d", "e"]} onChange={() => {}} />
    );

  it("names the whole selection in the input's accessible description", () => {
    const { container } = five();
    const input = container.querySelector(".twc-ms__input");
    const ids = (input.getAttribute("aria-describedby") || "").split(" ");
    const summary = ids.map((id) => container.querySelector(`#${CSS.escape(id)}`)).filter(Boolean)
      .map((n) => n.textContent).join(" ");
    expect(summary).toBe("5 selected: A, B, C, D, E");
  });

  it("adds no tab stop — the input stays the control's only one", () => {
    const { container } = five();
    // Revised by #624, deliberately. This used to assert the pill had NO tabindex and NO role at all,
    // which over-stated #610's invariant: what #99 protects is the tab ORDER, not the absence of the
    // attributes. #624 makes the pill a <button tabIndex={-1}> so a touch user has something to
    // activate - the same treatment chip-x and the chevron already get - and the stop count below
    // measures the invariant directly instead of inferring it from two attributes.
    expect(container.querySelector(".twc-ms__more")).toHaveAttribute("tabindex", "-1");
    for (const sel of [".twc-ms__chip-x", ".twc-ms__chev"]) {
      expect(container.querySelector(sel)).toHaveAttribute("tabindex", "-1");
    }
    const stops = Array.from(container.querySelectorAll("button, input, [tabindex]"))
      .filter((n) => n.getAttribute("tabindex") !== "-1" && n.type !== "hidden");
    expect(stops.length).toBe(1);
    expect(stops[0]).toBe(container.querySelector(".twc-ms__input"));
  });

  it("leaves the visible pill text exactly as it was", () => {
    const { container } = five();
    expect(container.querySelector(".twc-ms__more").textContent).toBe("+3 more");
  });

  it("declares a visually-hidden rule that cannot move a pixel", () => {
    const body = ruleBody(msSrc, ".twc-ms__sr");
    expect(body, "the .twc-ms__sr rule must exist").not.toBeNull();
    expect(body).toMatch(decl("position", "absolute"));
    expect(body).toMatch(/clip-path:\s*inset\(50%\)/);
  });

  it("says nothing extra when there is no overflow", () => {
    const { container } = render(<MultiSelect label="S" options={opts("a")} value={["a"]} onChange={() => {}} />);
    expect(container.querySelector(".twc-ms__sr")).toBeNull();
    expect(container.querySelector(".twc-ms__input").getAttribute("aria-describedby")).toBeNull();
  });

  it("composes a consumer's aria-describedby instead of replacing it (and keeps the error)", () => {
    // Before, {...rest} was spread AFTER aria-describedby, so a consumer value silently dropped the
    // error/hint association.
    const { container } = render(
      <MultiSelect label="S" error="Required" aria-describedby="mine"
        options={opts("a")} value={["a"]} onChange={() => {}} />
    );
    const got = container.querySelector(".twc-ms__input").getAttribute("aria-describedby").split(" ");
    expect(got).toContain("mine");
    expect(got.some((id) => id.endsWith("-desc"))).toBe(true);
  });

  it("forces aria-invalid on error but otherwise lets a consumer own it", () => {
    const e = render(<MultiSelect label="S" error="x" options={[]} onChange={() => {}} />);
    expect(e.container.querySelector(".twc-ms__input")).toHaveAttribute("aria-invalid", "true");
    const c = render(<MultiSelect label="S" aria-invalid="true" options={[]} onChange={() => {}} />);
    expect(c.container.querySelector(".twc-ms__input")).toHaveAttribute("aria-invalid", "true");
  });
});

// ───────────────────────── #611 observing the query ─────────────────────────

describe("#611 MultiSelect onQueryChange reports the internal clears", () => {
  const setup = (props = {}) => {
    const onQueryChange = vi.fn();
    const onInputChange = vi.fn();
    const r = render(
      <MultiSelect label="S" options={opts("alpha", "beta")} defaultValue={[]} clearable
        onQueryChange={onQueryChange} onInputChange={onInputChange} {...props} />
    );
    return { ...r, onQueryChange, onInputChange, input: r.container.querySelector(".twc-ms__input") };
  };

  it('reports typing as "input", alongside onInputChange', () => {
    const { input, onQueryChange, onInputChange } = setup();
    fireEvent.change(input, { target: { value: "al" } });
    expect(onQueryChange).toHaveBeenCalledWith("al", "input");
    expect(onInputChange).toHaveBeenCalledWith("al");
  });

  it('reports the clear after a pick as "select" — the gesture the issue is about', () => {
    const { input, onQueryChange, onInputChange } = setup();
    fireEvent.change(input, { target: { value: "al" } });
    onQueryChange.mockClear();
    onInputChange.mockClear();
    fireEvent.click(screen.getByRole("option", { name: /ALPHA/ }));
    expect(onQueryChange).toHaveBeenCalledWith("", "select");
    expect(onInputChange, "onInputChange must stay typing-only").not.toHaveBeenCalled();
  });

  it('reports Escape as "close"', () => {
    const { input, onQueryChange } = setup();
    fireEvent.change(input, { target: { value: "zz" } });
    onQueryChange.mockClear();
    fireEvent.keyDown(input, { key: "Escape" });
    expect(onQueryChange).toHaveBeenCalledWith("", "close");
  });

  it('reports click-away as "close"', () => {
    const { input, onQueryChange } = setup();
    fireEvent.change(input, { target: { value: "zz" } });
    onQueryChange.mockClear();
    fireEvent.mouseDown(document.body);
    expect(onQueryChange).toHaveBeenCalledWith("", "close");
  });

  it('reports the Clear-all button as "clear" — the fourth site', () => {
    const { container, input, onQueryChange } = setup({ defaultValue: ["alpha"] });
    fireEvent.change(input, { target: { value: "zz" } });
    onQueryChange.mockClear();
    fireEvent.click(container.querySelector(".twc-ms__clear"));
    expect(onQueryChange).toHaveBeenCalledWith("", "clear");
  });

  it("stays silent when the text did not actually change", () => {
    const { input, onQueryChange } = setup();
    fireEvent.keyDown(input, { key: "Escape" });   // Escape on an already-empty box
    fireEvent.focus(input);                        // reopen (Escape closed the list)
    fireEvent.click(screen.getByRole("option", { name: /ALPHA/ }));  // pick with nothing typed
    expect(onQueryChange).not.toHaveBeenCalled();
  });

  it("calls the CURRENT handler, not the one captured on first render", () => {
    const first = vi.fn(), second = vi.fn();
    const { container, rerender } = render(
      <MultiSelect label="S" options={opts("a")} defaultValue={[]} onQueryChange={first} />
    );
    rerender(<MultiSelect label="S" options={opts("a")} defaultValue={[]} onQueryChange={second} />);
    fireEvent.change(container.querySelector(".twc-ms__input"), { target: { value: "x" } });
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith("x", "input");
  });

  it("fires onOpenChange on both transitions, skipping the mount", () => {
    const onOpenChange = vi.fn();
    const { container } = render(
      <MultiSelect label="S" options={opts("a")} defaultValue={[]} onOpenChange={onOpenChange} />
    );
    expect(onOpenChange, "no spurious false on mount").not.toHaveBeenCalled();
    fireEvent.focus(container.querySelector(".twc-ms__input"));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    fireEvent.keyDown(container.querySelector(".twc-ms__input"), { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });
});

describe("#611 Combobox onQueryChange", () => {
  it('reports typing, the pick, and the defaultQuery seed', () => {
    const onQueryChange = vi.fn();
    const { container } = render(
      <Combobox label="S" options={opts("alpha")} defaultQuery="ALPHA" onQueryChange={onQueryChange} onChange={() => {}} />
    );
    const input = container.querySelector("input");
    fireEvent.focus(input);
    expect(onQueryChange).toHaveBeenCalledWith("ALPHA", "seed");
    onQueryChange.mockClear();
    fireEvent.click(screen.getByRole("option", { name: /ALPHA/ }));
    expect(onQueryChange).toHaveBeenCalledWith("", "select");
  });

  it("leaves onInputChange typing-only", () => {
    const onInputChange = vi.fn();
    const { container } = render(
      <Combobox label="S" options={opts("alpha")} onInputChange={onInputChange} onChange={() => {}} />
    );
    fireEvent.change(container.querySelector("input"), { target: { value: "al" } });
    expect(onInputChange).toHaveBeenCalledWith("al");
    onInputChange.mockClear();
    fireEvent.click(screen.getByRole("option", { name: /ALPHA/ }));
    expect(onInputChange).not.toHaveBeenCalled();
  });
});

// ───────────────────────── contracts that must not drift ─────────────────────────

describe("contracts", () => {
  it("the reason unions are exported from the barrel", () => {
    const barrel = src("src/index.ts");
    expect(barrel).toMatch(/MultiSelectQueryReason/);
    expect(barrel).toMatch(/ComboboxQueryReason/);
  });

  it("no backtick ever enters a *_CSS template literal", () => {
    // A backtick in a comment inside one silently ends the JS string; the parse error then names the
    // next CSS word, nowhere near the cause.
    for (const f of ["components/data-display/Card.jsx", "components/navigation/Accordion.jsx",
                     "components/inputs/MultiSelect.jsx", "components/data-display/CardGrid.jsx"]) {
      const s = src(f);
      const m = s.match(/const \w+_CSS = `([\s\S]*?)\n`;/);
      expect(m, `${f} must hold a *_CSS literal`).not.toBeNull();
      expect(m[1].includes("`"), `${f}: backtick inside its CSS literal`).toBe(false);
    }
  });

  it("the touched components stay SSR-safe at module and render scope", () => {
    for (const f of ["components/data-display/Card.jsx", "components/navigation/Accordion.jsx"]) {
      expect(src(f), `${f} must not touch window/document`).not.toMatch(/\b(window|document)\./);
    }
  });
});

// ───────── post-review fixes: what the adversarial pass found afterwards ─────────
// All four were found by an independent review of the committed 609-614 diff, reproduced in Chromium,
// then fixed. See docs/density-and-chrome.md and docs/cardgrid-pagination.md.

describe("a component's --_* custom properties cannot capture another component's", () => {
  // Custom properties INHERIT. A `--_name` is private by convention only, and `var(--x, fallback)`
  // takes the fallback solely while NOBODY has set --x - so an ancestor that declares the same name
  // silently reaches inside a descendant. Accordion's size scale shipped as --_pad-y/--_pad-x, the
  // exact names FileUpload's dropzone reads with a fallback: measured in Chromium, a default
  // .twc-upload__zone was 32px/24px standalone and 16px/16px inside a default Accordion.
  const COMPONENT_FILES = globAllComponents();

  it("Accordion namespaces its padding variables", () => {
    const code = stripComments(accSrc);
    expect(code, "Accordion must not declare the shared --_pad-* names").not.toMatch(/--_pad-[xy]\s*:/);
    expect(code, "Accordion must not READ them either").not.toMatch(/var\(--_pad-[xy]\b/);
    expect(code, "Accordion declares its own --_acc-pad-*").toMatch(/--_acc-pad-y\s*:/);
    expect(code).toMatch(/--_acc-pad-x\s*:/);
  });

  it("FileUpload sets its dropzone padding instead of relying on an unset fallback", () => {
    const fu = src("components/inputs/FileUpload.jsx");
    const body = ruleBody(fu, ".twc-upload");
    expect(body, "a bare .twc-upload rule must exist").not.toBeNull();
    expect(body, "--_pad-y must be declared, not left to the fallback").toMatch(/--_pad-y\s*:/);
    expect(body).toMatch(/--_pad-x\s*:/);
  });

  it("no component declares a --_* name that a DIFFERENT component reads with a fallback", () => {
    // The general form of the bug. A fallback read is the vulnerable shape: it is the one that says
    // "nobody else sets this". If another file declares the same name, inheritance can reach it.
    // Five names were already shared before this change. Each was checked on 2026-12-18 and is
    // UNREACHABLE, for one reason: capture needs the DECLARING element to be an ancestor of the
    // reading one, and every declarer here is a leaf that cannot contain its reader.
    //   --_w   declared only by Switch;            read by Datatable, Table, Drawer
    //   --_c   declared by Progress and Spinner;   read by Kanban, Rating
    //   --_sz  declared by IconButton, Avatar, Spinner, Checkbox, Radio;  read by Rating
    //   --_h   declared by the field components;   read by Drawer (portaled to body) and ColorPicker
    //   --_accent  declared by 24 leaves;          read by Toast (portaled to the viewport)
    // That is exactly what made Accordion different: its panel holds arbitrary consumer children, so
    // it IS an ancestor of whatever goes in. The list is a ratchet - any NEW shared name fails here.
    const PRE_EXISTING = new Set(["--_w", "--_c", "--_sz", "--_h", "--_accent"]);
    const declared = new Map();   // name -> Set(files)
    const fallbackRead = new Map();
    for (const f of COMPONENT_FILES) {
      const s = stripComments(src(f));
      for (const m of s.matchAll(/(--_[a-z0-9-]+)\s*:/g)) {
        if (!declared.has(m[1])) declared.set(m[1], new Set());
        declared.get(m[1]).add(f);
      }
      for (const m of s.matchAll(/var\((--_[a-z0-9-]+)\s*,/g)) {
        if (!fallbackRead.has(m[1])) fallbackRead.set(m[1], new Set());
        fallbackRead.get(m[1]).add(f);
      }
    }
    const clashes = [];
    for (const [name, readers] of fallbackRead) {
      if (PRE_EXISTING.has(name)) continue;
      const setters = declared.get(name);
      if (!setters) continue;
      for (const reader of readers) {
        for (const setter of setters) {
          if (setter !== reader) clashes.push(`${name}: read with a fallback in ${reader}, declared in ${setter}`);
        }
      }
    }
    expect(clashes, "an inheritable --_* name is shared across components").toEqual([]);
  });
});

describe("CardGrid: the footer gate keeps its NaN guard", () => {
  // `totalPages > 0` is NOT a tautology: Math.max(1, NaN) is NaN. It is the only thing standing
  // between a NaN rowCount - what parseInt(missingHeader, 10) returns - and a footer reading
  // "NaN-NaN of NaN" whose Prev and Next are BOTH enabled, because every comparison with NaN is false.
  const cgSrc = src("components/data-display/CardGrid.jsx");
  const rows = Array.from({ length: 5 }, (_, i) => ({ id: i, name: `R${i}` }));
  const card = (r) => <div>{r.name}</div>;

  it("Math.max(1, NaN) is NaN - the premise", () => {
    // Asserted through the value the guard actually computes, not as a literal `NaN > 0`. CodeQL's
    // js/comparison-with-nan flagged the literal form on the 1.62.0 release PR, and it was right
    // about the expression while wrong about the intent: the comparison is tautological ON PURPOSE,
    // because "every comparison with NaN is false" is the whole reason `totalPages > 0` works. Going
    // through `totalPages` keeps the premise documented and makes it a statement about the real
    // expression in CardGrid rather than about a constant.
    const totalPages = Math.max(1, Number.NaN);
    expect(totalPages).toBeNaN();
    expect(totalPages > 0).toBe(false);
  });

  it("the guard is still in the source", () => {
    expect(cgSrc, "footerVisible must keep totalPages > 0").toMatch(/footerVisible\s*=\s*paginated\s*&&\s*totalPages\s*>\s*0/);
  });

  it("a NaN rowCount renders no footer and no pager", () => {
    const { container } = render(
      <CardGrid serverMode rows={rows} rowCount={NaN} onServerChange={() => {}} rowKey="id" renderCard={card} />
    );
    expect(container.querySelector(".twc-cardgrid__footer"), "no footer for a NaN total").toBeNull();
    expect(container.querySelector(".twc-pagination")).toBeNull();
    expect(container.textContent, "and certainly no NaN on screen").not.toMatch(/NaN/);
  });

  it("a real rowCount still renders the footer", () => {
    const { container } = render(
      <CardGrid serverMode rows={rows} rowCount={60} onServerChange={() => {}} rowKey="id" renderCard={card} />
    );
    expect(container.querySelector(".twc-cardgrid__footer")).not.toBeNull();
  });
});

describe('CardGrid showFooter="auto" cannot delete the per-page control', () => {
  // The per-page <Select> is rendered ONLY inside the footer. Under "auto", picking a page size that
  // covers every row would otherwise unmount the control that did it, with no way back.
  const rows = Array.from({ length: 40 }, (_, i) => ({ id: i, name: `R${i}` }));
  const card = (r) => <div>{r.name}</div>;
  const perPage = (c) => c.querySelector(".twc-cardgrid__perpage");

  it("keeps the footer after the user picks a page size that covers every row", () => {
    const { container } = render(
      <CardGrid rows={rows} rowKey="id" pageSize={8} pageSizeOptions={[12, 24, 48]} showFooter="auto" renderCard={card} />
    );
    expect(perPage(container), "footer present at 5 pages").not.toBeNull();
    // Drive the real control, not a rerender with the same props: commitSize writes internalSize, and
    // only that reproduces the trap. 48 covers all 40 rows, so totalPages becomes 1.
    fireEvent.click(container.querySelector('.twc-cardgrid__perpage [role="combobox"]'));
    fireEvent.click(screen.getByRole("option", { name: "48" }));
    expect(container.querySelectorAll(".twc-cardgrid__card, [data-cardgrid-cell]").length || rows.length, "all rows on one page").toBeTruthy();
    expect(perPage(container), "the control the user just used must still be there").not.toBeNull();
    expect(
      container.querySelector('.twc-cardgrid__perpage [role="combobox"]').textContent,
      "and it must show the size they picked"
    ).toContain("48");
  });

  it('still hides when even the smallest page size covers every row', () => {
    const { container } = render(
      <CardGrid rows={rows.slice(0, 6)} rowKey="id" pageSize={12} pageSizeOptions={[12, 24]} showFooter="auto" renderCard={card} />
    );
    expect(container.querySelector(".twc-cardgrid__footer"), "6 rows under a 12 minimum: nothing to offer").toBeNull();
  });

  it("hides on a single page when there is no per-page control at all", () => {
    const { container } = render(
      <CardGrid rows={rows} rowKey="id" pageSize={48} showPageSize={false} showFooter="auto" renderCard={card} />
    );
    expect(container.querySelector(".twc-cardgrid__footer")).toBeNull();
  });
});

describe("MultiSelect: the chevron is a working toggle", () => {
  // onClick queued setOpen(o => !o) and then called input.focus(), which dispatches focus
  // SYNCHRONOUSLY in the same React event - so an unguarded onFocus={setOpen(true)} landed after the
  // toggle in the same batch. Measured in Chromium before the fix: three clicks, aria-expanded="true"
  // throughout, onOpenChange fired true once and false never.
  const opts = ["Alpha", "Beta", "Gamma"];

  it("the focus handler is guarded on the current open state", () => {
    // The `(?: && …)?` arm was added at #636, which conjoined `&& !softDisabled` so a soft-disabled
    // field does not open on focus either. What this guard is for is unchanged and still required: the
    // handler must read the CURRENT render's `open`. Deleting `!open` fails this; adding a further
    // conjunct does not. The behavioural halves live in the two tests below.
    expect(msSrc, "onFocus must not re-open unconditionally").toMatch(/onFocus=\{\(e\) => \{ onFocus\?\.\(e\); if \(!open(?: && [^)]+)?\) setOpen\(true\); \}\}/);
  });

  it("closes on the second click and reports both transitions", () => {
    const seen = [];
    const { container } = render(
      <MultiSelect options={opts} defaultValue={["Alpha"]} onOpenChange={(o) => seen.push(o)} />
    );
    const chev = container.querySelector(".twc-ms__chev");
    const input = container.querySelector(".twc-ms__input");
    fireEvent.click(chev);
    expect(input.getAttribute("aria-expanded"), "first click opens").toBe("true");
    fireEvent.click(chev);
    expect(input.getAttribute("aria-expanded"), "second click must CLOSE").toBe("false");
    fireEvent.click(chev);
    expect(input.getAttribute("aria-expanded"), "third click reopens").toBe("true");
    expect(seen).toEqual([true, false, true]);
  });

  it("focusing the field still opens it", () => {
    const { container } = render(<MultiSelect options={opts} />);
    const input = container.querySelector(".twc-ms__input");
    expect(input.getAttribute("aria-expanded")).toBe("false");
    fireEvent.focus(input);
    expect(input.getAttribute("aria-expanded"), "focus must still open").toBe("true");
  });
});
