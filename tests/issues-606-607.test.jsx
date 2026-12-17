import { describe, it, expect, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { createRef } from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { FileUpload } from "../components/inputs/FileUpload.jsx";

// #606 FileUpload: the dropzone could not fill its container - stretching the root left the dashed
//      box at its natural height with dead space below it.
// #607 FileUpload: no way to use the dropzone without its built-in file list - pinning value={[]}
//      worked but silently scoped maxFiles (and the duplicate check) to a single gesture.

const src = () => readFileSync(resolve(process.cwd(), "components/inputs/FileUpload.jsx"), "utf8");

const mkFile = (name, size = 10, type = "", lastModified = 1) => {
  const f = new File(["x"], name, { type, lastModified });
  Object.defineProperty(f, "size", { value: size });
  return f;
};
const zoneOf = (c) => c.querySelector(".twc-upload__zone");
const drop = (zone, files) => fireEvent.drop(zone, { dataTransfer: { files } });
const names = (call) => call[0].map((f) => f.name);

// ------------------------------------------------------------------------------- #606 (layout)
// jsdom does no layout and applies no scoped <style>, so the fill behaviour itself cannot be
// asserted here - it was measured in Chromium across 14 container shapes. What these guard is the
// CSS contract those measurements settled on, so neither declaration can be quietly reverted.
describe("#606 the dropzone fills the height its root is given", () => {
  const zoneRule = () => {
    // The LAST bare `.twc-upload__zone { ... }` rule - the one the fix adds. Anchored on the rule
    // body, not on the file, so a match cannot come from a comment restating it.
    const all = [...src().matchAll(/\n\.twc-upload__zone\s*\{([^}]*)\}/g)].map((m) => m[1]);
    expect(all.length, "no bare .twc-upload__zone rule found").toBeGreaterThan(0);
    return all.join(" ");
  };

  it("the zone grows into whatever free space the root has", () => {
    // NOT toContain("flex-grow: 1") - a comment mentioning it would satisfy that, and the whole
    // point is to pin the declaration. Match a real declaration, terminated.
    expect(zoneRule(), "the zone must declare flex-grow: 1").toMatch(/(?:^|[;{])\s*flex-grow:\s*1\s*[;}]/);
  });

  it("the zone is never given min-height: 0, which would crush it", () => {
    // Measured: with min-height: 0 the automatic minimum size goes away and a 163px zone collapses
    // into a 90px root, clipping the icon and the prompt. flex-grow alone keeps content as a floor.
    expect(zoneRule()).not.toMatch(/(?:^|[;{])\s*min-height:\s*0\s*[;}]/);
  });

  it("fullHeight makes the root claim its parent's height with min-height, not height", () => {
    const rule = src().match(/\.twc-upload\[data-full="true"\]\s*\{([^}]*)\}/);
    expect(rule, "no .twc-upload[data-full=\"true\"] rule").toBeTruthy();
    expect(rule[1]).toMatch(/(?:^|[;{])\s*min-height:\s*100%\s*[;}]/);
    // An explicit height CANCELS a flex parent's align-items: stretch and then resolves against an
    // indefinite height: measured as collapsing an already-stretched 300px box to its 20px content.
    // That is worse than the bug, so the bare declaration must stay out.
    expect(rule[1], "height: 100% breaks the stretch case - use min-height").not.toMatch(/(?:^|[;{])\s*height:\s*100%/);
  });

  it("fullHeight is opt-in and reflects as data-full on the root", () => {
    const { container: off } = render(<FileUpload />);
    expect(off.querySelector(".twc-upload").getAttribute("data-full")).toBeNull();
    const { container: on } = render(<FileUpload fullHeight />);
    expect(on.querySelector(".twc-upload").getAttribute("data-full")).toBe("true");
  });

  it("neither new prop leaks onto the DOM as an unknown attribute", () => {
    const { container } = render(<FileUpload fullHeight showList={false} />);
    const attrs = [...container.querySelector(".twc-upload").attributes].map((a) => a.name);
    expect(attrs).not.toContain("fullheight");
    expect(attrs).not.toContain("showlist");
  });

  it("headless trigger mode renders no zone, so it carries no data-full", () => {
    const { container } = render(<FileUpload fullHeight trigger={<button>Attach</button>} />);
    expect(zoneOf(container)).toBeNull();
    expect(container.querySelector(".twc-upload").getAttribute("data-full")).toBeNull();
  });
});

// ------------------------------------------------------------------------- #607 (host-owned list)
describe("#607 showList lets the host draw the files without owning them", () => {
  it("the built-in list still renders by default", () => {
    const { container } = render(<FileUpload multiple />);
    drop(zoneOf(container), [mkFile("a.txt")]);
    expect(container.querySelector(".twc-upload__list")).not.toBeNull();
  });

  it("showList={false} drops the list and leaves no empty wrapper, keeping the dropzone", () => {
    const { container } = render(<FileUpload multiple showList={false} label="Attachments" error="nope" />);
    drop(zoneOf(container), [mkFile("a.txt")]);
    expect(container.querySelector(".twc-upload__list")).toBeNull();
    // the root's gap must not space a phantom child
    const kids = [...container.querySelector(".twc-upload").children].map((e) => e.className);
    expect(kids.join(" ")).not.toContain("twc-upload__list");
    // everything else still there
    expect(zoneOf(container)).not.toBeNull();
    expect(container.querySelector(".twc-field__label")).not.toBeNull();
    expect(container.querySelector(".twc-field__error")).not.toBeNull();
  });

  // THE headline assertion of #607: this is what pinning value={[]} silently broke.
  it("maxFiles still counts across gestures, not per gesture", () => {
    const onChange = vi.fn(), onReject = vi.fn();
    const { container } = render(
      <FileUpload multiple maxFiles={2} showList={false} onChange={onChange} onReject={onReject} />);
    const z = zoneOf(container);
    drop(z, [mkFile("a.txt", 10, "", 1)]);
    drop(z, [mkFile("b.txt", 10, "", 2)]);
    drop(z, [mkFile("c.txt", 10, "", 3)]); // over budget
    expect(names(onChange.mock.calls[0])).toEqual(["a.txt"]);
    expect(names(onChange.mock.calls[1])).toEqual(["a.txt", "b.txt"]);
    expect(onChange).toHaveBeenCalledTimes(2); // the third gesture adds nothing
    expect(onReject.mock.calls.at(-1)[0].map((r) => r.reason)).toEqual(["count"]);
  });

  it("the duplicate check still spans gestures", () => {
    const onChange = vi.fn();
    const { container } = render(<FileUpload multiple showList={false} onChange={onChange} />);
    const z = zoneOf(container);
    drop(z, [mkFile("same.txt", 10, "", 9)]);
    drop(z, [mkFile("same.txt", 10, "", 9)]);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("onChange keeps handing over the accumulated list, not the delta", () => {
    const onChange = vi.fn();
    const { container } = render(<FileUpload multiple showList={false} onChange={onChange} />);
    const z = zoneOf(container);
    drop(z, [mkFile("a.txt", 10, "", 1)]);
    drop(z, [mkFile("b.txt", 10, "", 2)]);
    expect(names(onChange.mock.calls[1])).toEqual(["a.txt", "b.txt"]);
  });

  it("showList is inert in headless trigger mode, which draws no list either way", () => {
    for (const showList of [true, false]) {
      const { container } = render(
        <FileUpload multiple showList={showList} trigger={<button>Attach</button>} />);
      expect(container.querySelector(".twc-upload__list")).toBeNull();
    }
  });

  it("showList={false} works controlled too, without taking over the state", () => {
    const onChange = vi.fn();
    const { container } = render(
      <FileUpload multiple showList={false} value={[mkFile("held.txt")]} onChange={onChange} />);
    expect(container.querySelector(".twc-upload__list")).toBeNull();
    drop(zoneOf(container), [mkFile("new.txt", 10, "", 2)]);
    expect(names(onChange.mock.calls[0])).toEqual(["held.txt", "new.txt"]);
  });
});

describe("#607 the ref handle is the write path a host-drawn list needs", () => {
  it("exposes open, remove, clear and a live files reader", () => {
    const ref = createRef();
    render(<FileUpload multiple ref={ref} />);
    expect(typeof ref.current.open).toBe("function");
    expect(typeof ref.current.remove).toBe("function");
    expect(typeof ref.current.clear).toBe("function");
    expect(Array.isArray(ref.current.files)).toBe(true);
  });

  // Without this, showList={false} is a net regression: the component keeps accumulating files the
  // host can never prune, so maxFiles is silently reached while the host shows fewer rows.
  it("remove() frees the maxFiles budget the hidden selection was holding", () => {
    const ref = createRef();
    const onChange = vi.fn(), onReject = vi.fn();
    const a = mkFile("a.txt", 10, "", 1);
    const { container } = render(
      <FileUpload multiple maxFiles={1} showList={false} ref={ref} onChange={onChange} onReject={onReject} />);
    const z = zoneOf(container);
    drop(z, [a]);
    drop(z, [mkFile("b.txt", 10, "", 2)]);
    expect(onReject.mock.calls.at(-1)[0][0].reason).toBe("count"); // budget full
    ref.current.remove(a);
    expect(names(onChange.mock.calls.at(-1))).toEqual([]);
    drop(z, [mkFile("b.txt", 10, "", 2)]);
    expect(names(onChange.mock.calls.at(-1))).toEqual(["b.txt"]); // now it fits
  });

  it("remove() matches on file identity, so a host's own row order cannot misfire it", () => {
    const ref = createRef();
    const onChange = vi.fn();
    const { container } = render(<FileUpload multiple showList={false} ref={ref} onChange={onChange} />);
    drop(zoneOf(container), [mkFile("a.txt", 10, "", 1), mkFile("b.txt", 20, "", 2), mkFile("c.txt", 30, "", 3)]);
    // a structurally identical File, not the instance that was dropped
    ref.current.remove(mkFile("b.txt", 20, "", 2));
    expect(names(onChange.mock.calls.at(-1))).toEqual(["a.txt", "c.txt"]);
  });

  it("remove() ignores a file that is not in the selection", () => {
    const ref = createRef();
    const onChange = vi.fn();
    const { container } = render(<FileUpload multiple showList={false} ref={ref} onChange={onChange} />);
    drop(zoneOf(container), [mkFile("a.txt", 10, "", 1)]);
    onChange.mockClear();
    ref.current.remove(mkFile("ghost.txt", 10, "", 99));
    expect(onChange).not.toHaveBeenCalled();
  });

  // The handle must read the LIVE selection. With the old `[]` dep array it would have closed over
  // the first render's empty list, and two removes in one tick would each start from the same
  // snapshot - the second resurrecting what the first removed.
  it("two removes in one tick do not resurrect each other", () => {
    const ref = createRef();
    const onChange = vi.fn();
    const a = mkFile("a.txt", 10, "", 1), b = mkFile("b.txt", 20, "", 2), c = mkFile("c.txt", 30, "", 3);
    const { container } = render(<FileUpload multiple showList={false} ref={ref} onChange={onChange} />);
    drop(zoneOf(container), [a, b, c]);
    ref.current.remove(a);
    ref.current.remove(b);
    expect(names(onChange.mock.calls.at(-1))).toEqual(["c.txt"]);
    expect(ref.current.files.map((f) => f.name)).toEqual(["c.txt"]);
  });

  it("files reads live, inside the same tick as a mutation", () => {
    const ref = createRef();
    const a = mkFile("a.txt", 10, "", 1);
    const { container } = render(<FileUpload multiple showList={false} ref={ref} />);
    drop(zoneOf(container), [a, mkFile("b.txt", 20, "", 2)]);
    expect(ref.current.files.map((f) => f.name)).toEqual(["a.txt", "b.txt"]);
    ref.current.remove(a);
    expect(ref.current.files.map((f) => f.name)).toEqual(["b.txt"]);
  });

  it("files hands back a copy, so a host cannot mutate the selection behind the component", () => {
    const ref = createRef();
    const { container } = render(<FileUpload multiple ref={ref} />);
    drop(zoneOf(container), [mkFile("a.txt")]);
    ref.current.files.push(mkFile("sneaky.txt", 10, "", 7));
    expect(ref.current.files.map((f) => f.name)).toEqual(["a.txt"]);
  });

  it("clear() empties the selection and fires onChange once", () => {
    const ref = createRef();
    const onChange = vi.fn();
    const { container } = render(<FileUpload multiple showList={false} ref={ref} onChange={onChange} />);
    drop(zoneOf(container), [mkFile("a.txt", 10, "", 1), mkFile("b.txt", 20, "", 2)]);
    onChange.mockClear();
    ref.current.clear();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toEqual([]);
    ref.current.clear(); // already empty - no second call
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  // #342: a disabled FileUpload is read-only. The ref must not be a way around that.
  it("disabled blocks remove() and clear() (#342)", () => {
    const ref = createRef();
    const onChange = vi.fn();
    const a = mkFile("a.txt", 10, "", 1);
    render(<FileUpload multiple disabled defaultValue={[a]} ref={ref} onChange={onChange} />);
    ref.current.remove(a);
    ref.current.clear();
    expect(onChange).not.toHaveBeenCalled();
    expect(ref.current.files.map((f) => f.name)).toEqual(["a.txt"]);
  });

  // A handle built with an empty dep array passes every test above, because they hold `onChange`
  // and `disabled` steady across renders and the methods read the file list through a ref either
  // way. These two are what actually distinguish a live handle from a frozen one.
  it("respects a disabled that flipped after mount (#342)", () => {
    const ref = createRef();
    const onChange = vi.fn();
    const a = mkFile("a.txt", 10, "", 1);
    const { container, rerender } = render(
      <FileUpload multiple showList={false} ref={ref} onChange={onChange} />);
    drop(zoneOf(container), [a]);
    onChange.mockClear();
    rerender(<FileUpload multiple showList={false} ref={ref} onChange={onChange} disabled />);
    ref.current.remove(a);
    ref.current.clear();
    expect(onChange).not.toHaveBeenCalled();
    expect(ref.current.files.map((f) => f.name)).toEqual(["a.txt"]);
  });

  it("calls the CURRENT onChange, not the one captured on first render", () => {
    const ref = createRef();
    const first = vi.fn(), second = vi.fn();
    const a = mkFile("a.txt", 10, "", 1);
    const { container, rerender } = render(
      <FileUpload multiple showList={false} ref={ref} onChange={first} />);
    drop(zoneOf(container), [a]);
    rerender(<FileUpload multiple showList={false} ref={ref} onChange={second} />);
    first.mockClear();
    ref.current.remove(a);
    expect(second).toHaveBeenCalledTimes(1);
    expect(first).not.toHaveBeenCalled();
  });

  it("open() still works, and the handle survives in headless trigger mode", () => {
    const ref = createRef();
    const { container } = render(<FileUpload ref={ref} trigger={<button>Attach</button>} />);
    const input = container.querySelector(".twc-upload__input");
    const click = vi.spyOn(input, "click").mockImplementation(() => {});
    ref.current.open();
    expect(click).toHaveBeenCalledTimes(1);
  });
});

// ------------------------------------------------------- the list #607 calls "a second, poorer list"
describe("the built-in file row clamps a long name", () => {
  it("the name's container is blockified, so overflow/text-overflow actually apply", () => {
    // overflow and text-overflow do nothing on an INLINE box, and both children of
    // .twc-upload__file-main are bare spans - so the ellipsis declared on .twc-upload__file-name had
    // never engaged. Measured in Chromium: a 48-character filename laid out 401px wide inside a
    // 192px slot and spilled 158px past the right edge of its own row.
    const rule = src().match(/\.twc-upload__file-main\s*\{([^}]*)\}/);
    expect(rule, "no .twc-upload__file-main rule").toBeTruthy();
    expect(rule[1]).toMatch(/(?:^|[;{])\s*display:\s*flex\s*[;}]/);
    expect(rule[1], "the clamp needs min-width: 0 to engage").toMatch(/(?:^|[;{])\s*min-width:\s*0\s*[;}]/);
    expect(src()).toMatch(/\.twc-upload__file-name\s*\{[^}]*text-overflow:\s*ellipsis/);
  });
});

// ------------------------------------------------------------------- contracts the fixes must keep
describe("the fixes disturb nothing that was already working", () => {
  it("the dropzone keeps its a11y wiring", () => {
    const { container } = render(
      <FileUpload fullHeight showList={false} label="Attachments" required error="Pick one" id="fu" />);
    const z = zoneOf(container);
    expect(z.getAttribute("role")).toBe("button");
    expect(z.getAttribute("tabindex")).toBe("0");
    expect(z.getAttribute("aria-required")).toBe("true");
    expect(z.getAttribute("aria-invalid")).toBe("true");
    expect(z.getAttribute("aria-labelledby")).toBe("fu-label fu-title");
    expect(z.getAttribute("aria-describedby")).toBe("fu-desc");
    const input = container.querySelector(".twc-upload__input");
    expect(input.getAttribute("tabindex")).toBe("-1");
    expect(input.getAttribute("aria-hidden")).toBe("true");
  });

  it("the component stays tree-shakeable and SSR-safe", () => {
    const s = src();
    expect(s).toMatch(/export const FileUpload = \/\*#__PURE__\*\/ React\.forwardRef\(/);
    expect(s).not.toMatch(/FileUpload\.displayName/);
    // CLAUDE.md 4.5: no window/document outside effects/handlers. The component touches neither.
    expect(s).not.toMatch(/\b(window|document)\./);
    // one scoped-style id, still rendered through the shared helper
    expect(s.match(/useScopedStyles\(/g)).toHaveLength(1);
  });

  it("all of the new CSS lives in the one existing scoped literal", () => {
    const s = src();
    const body = s.slice(s.indexOf("const UPLOAD_CSS = `") + 20, s.indexOf("`;", s.indexOf("const UPLOAD_CSS = `")));
    // A stray backtick inside this literal silently ends the JS string and the error names the next
    // CSS word, so the new comments must not contain one.
    expect(body).not.toContain("`");
    expect(body).toContain(".twc-upload__zone { flex-grow: 1; }");
    expect(body).toContain('.twc-upload[data-full="true"]');
  });
});
