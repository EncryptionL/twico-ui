import { describe, it, expect, vi, afterEach } from "vitest";
import { render } from "@testing-library/react";
import { Grid } from "../components/layout/Grid.jsx";
import { CardGrid } from "../components/data-display/CardGrid.jsx";

// #637: `minChildWidth` compiled to exactly one template - `repeat(auto-fill, minmax(min(W, 100%), 1fr))`
// - and nothing in the API reached either of the two decisions baked into it. The reported symptom was a
// grid holding fewer items than it has room for stranding them beside reserved whitespace, but the cause
// underneath is narrower and worth pinning as its own fact: `1fr` tracks total exactly the container, so
// `justifyContent` - a prop Grid already had - has no free space to distribute and is inert. Measured in
// Chromium at a 1536px container, minChildWidth="22rem", gap 24px:
//
//   template                                     | 1 child          | 3 children
//   repeat(auto-fill, minmax(min(22rem,100%),1fr))| x=0   w=366      | x=0 w=366, 390px slack
//   ...the same, plus justifyContent="center"    | x=0   w=366      | (unchanged - the prop is inert)
//   repeat(auto-fit,  minmax(min(22rem,100%),1fr))| x=0   w=1536     | w=496 each (over the intended max)
//   repeat(auto-fit,  minmax(min(22rem,100%),26rem))| x=0 w=416      | x=0 w=416, 240px slack
//   ...the same, plus justifyContent="center"    | x=560 w=416      | x=120 w=416 (centred)
//   repeat(auto-fill, minmax(min(22rem,100%),26rem))| x=120 w=416    | x=120 w=416
//
// The last row is why the auto-fill -> auto-fit switch rides along with the max instead of being a second
// prop, and why it is load-bearing rather than cosmetic: with a max but still `auto-fill`, one child sits
// at the left edge of a centred three-track block (x=120), not centred itself (x=560).
// Narrow container, measured too: at 300px, `minmax(min(22rem, 100%), 26rem)` still resolves to a single
// 300px track with scrollWidth 300 - the `min(…, 100%)` overflow floor survives the change.

const tpl = (c) => c.querySelector(".twc-grid").style.gridTemplateColumns;
const cardTpl = (c) => c.querySelector(".twc-cardgrid__grid").style.gridTemplateColumns;
const ROWS = [{ id: 1 }];
const renderCard = (r) => <div>{r.id}</div>;

// `warnOnce` dedupes by key for the life of the module registry, and vitest gives one registry per test
// FILE - so each key below can fire at most once in here. The warning block therefore comes FIRST, and
// nothing above it may render the condition it is waiting for.
describe("Grid maxChildWidth - the two silent no-ops warn (#637)", () => {
  afterEach(() => vi.restoreAllMocks());

  it("warns when maxChildWidth is passed without minChildWidth, and leaves the template alone", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { container } = render(<Grid maxChildWidth="26rem"><div /></Grid>);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain("`maxChildWidth` needs `minChildWidth`");
    // There is no auto-repeat template to bound, so it falls through to the fixed-column branch.
    expect(tpl(container)).toBe("repeat(1, minmax(0px, 1fr))");
  });

  it("warns when a numeric maxChildWidth is below a numeric minChildWidth", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<Grid minChildWidth={352} maxChildWidth={160}><div /></Grid>);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain("is below `minChildWidth`");
  });

  it("says nothing for a valid pairing", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<Grid minChildWidth="22rem" maxChildWidth="26rem"><div /></Grid>);
    expect(warn).not.toHaveBeenCalled();
  });
});

describe("Grid maxChildWidth - the emitted template (#637)", () => {
  it("bounds the track AND switches to auto-fit", () => {
    const { container } = render(<Grid minChildWidth="22rem" maxChildWidth="26rem"><div /></Grid>);
    expect(tpl(container)).toBe("repeat(auto-fit, minmax(min(22rem, 100%), 26rem))");
  });

  it("changes nothing when it is absent - auto-fill and 1fr, exactly as before", () => {
    const { container } = render(<Grid minChildWidth="22rem"><div /></Grid>);
    expect(tpl(container)).toBe("repeat(auto-fill, minmax(min(22rem, 100%), 1fr))");
  });

  it("the max is what flips the repeat mode, and the only thing that does", () => {
    // Asserted as a pair on one rerendered element so a fix that hard-codes either mode fails here:
    // hard-code auto-fill and the first expectation breaks, hard-code auto-fit and the second does.
    const { container, rerender } = render(<Grid minChildWidth="22rem" maxChildWidth="26rem"><div /></Grid>);
    expect(tpl(container)).toContain("repeat(auto-fit,");
    rerender(<Grid minChildWidth="22rem"><div /></Grid>);
    expect(tpl(container)).toContain("repeat(auto-fill,");
    expect(tpl(container)).not.toContain("auto-fit");
  });

  it("numbers become px on both ends; the min(…, 100%) overflow floor is kept", () => {
    const { container } = render(<Grid minChildWidth={352} maxChildWidth={416}><div /></Grid>);
    expect(tpl(container)).toBe("repeat(auto-fit, minmax(min(352px, 100%), 416px))");
  });

  it("any CSS length works as the max, percentages included", () => {
    const { container } = render(<Grid minChildWidth="22rem" maxChildWidth="30%"><div /></Grid>);
    expect(tpl(container)).toBe("repeat(auto-fit, minmax(min(22rem, 100%), 30%))");
  });

  it("justifyContent lands on the same element, so the documented pairing is really wired", () => {
    const { container } = render(<Grid minChildWidth="22rem" maxChildWidth="26rem" justifyContent="center"><div /></Grid>);
    const el = container.querySelector(".twc-grid");
    expect(el.style.gridTemplateColumns).toBe("repeat(auto-fit, minmax(min(22rem, 100%), 26rem))");
    expect(el.style.justifyContent).toBe("center");
  });

  it("minChildWidth still outranks columns, so the max applies through that pairing too", () => {
    const { container } = render(<Grid minChildWidth="22rem" maxChildWidth="26rem" columns={3}><div /></Grid>);
    expect(tpl(container)).toBe("repeat(auto-fit, minmax(min(22rem, 100%), 26rem))");
  });
});

// The issue asked for this ordering explicitly - "`sx`'s flat style is spread after the component's own
// `style`, so overriding `gridTemplateColumns` from `sx` is reliable rather than a race … it would be good
// not to lose it" - because that override is what the filer shipped as a workaround. It stays supported.
describe("Grid - sx/style still override the generated template (#637)", () => {
  it("sx beats the component's own gridTemplateColumns", () => {
    const { container } = render(<Grid minChildWidth="22rem" sx={{ gridTemplateColumns: "repeat(2, 1fr)" }}><div /></Grid>);
    expect(tpl(container)).toBe("repeat(2, 1fr)");
  });

  it("a plain style prop beats it too", () => {
    const { container } = render(<Grid minChildWidth="22rem" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}><div /></Grid>);
    expect(tpl(container)).toBe("repeat(4, 1fr)");
  });

  it("and sx beats style, which is the order that makes the workaround deterministic", () => {
    const { container } = render(
      <Grid minChildWidth="22rem" style={{ gridTemplateColumns: "repeat(4, 1fr)" }} sx={{ gridTemplateColumns: "repeat(2, 1fr)" }}><div /></Grid>,
    );
    expect(tpl(container)).toBe("repeat(2, 1fr)");
  });
});

// CardGrid is the component the issue's repro is actually about: it is the library's card grid and it
// ALWAYS has a minChildWidth (its own "18rem" default), so every CardGrid holding one card reserved the
// rest of the row. Both props are pass-throughs, and `justifyContent` comes with `maxChildWidth` because
// a bounded track with nowhere to put the freed space is only half the fix.
describe("CardGrid forwards the responsive-grid props (#637)", () => {
  it("forwards maxChildWidth and justifyContent to its Grid", () => {
    const { container } = render(
      <CardGrid rows={ROWS} renderCard={renderCard} maxChildWidth="26rem" justifyContent="center" />,
    );
    const el = container.querySelector(".twc-cardgrid__grid");
    expect(el.style.gridTemplateColumns).toBe("repeat(auto-fit, minmax(min(18rem, 100%), 26rem))");
    expect(el.style.justifyContent).toBe("center");
  });

  it("is untouched without them", () => {
    const { container } = render(<CardGrid rows={ROWS} renderCard={renderCard} />);
    expect(cardTpl(container)).toBe("repeat(auto-fill, minmax(min(18rem, 100%), 1fr))");
    expect(container.querySelector(".twc-cardgrid__grid").style.justifyContent).toBe("");
  });

  it("honours an explicit minChildWidth under the max", () => {
    const { container } = render(<CardGrid rows={ROWS} renderCard={renderCard} minChildWidth="12rem" maxChildWidth="20rem" />);
    expect(cardTpl(container)).toBe("repeat(auto-fit, minmax(min(12rem, 100%), 20rem))");
  });

  // Found while wiring the above, and pinned here because CardGrid.d.ts claimed the opposite until #637:
  // Grid gives `minChildWidth` priority and CardGrid always supplies one, so `columns` alone does nothing.
  it("columns is inert on CardGrid unless minChildWidth is nulled - the d.ts used to claim it won", () => {
    const { container, rerender } = render(<CardGrid rows={ROWS} renderCard={renderCard} columns={3} />);
    expect(cardTpl(container)).toBe("repeat(auto-fill, minmax(min(18rem, 100%), 1fr))");
    rerender(<CardGrid rows={ROWS} renderCard={renderCard} columns={3} minChildWidth={null} />);
    expect(cardTpl(container)).toBe("repeat(3, minmax(0px, 1fr))");
  });
});
