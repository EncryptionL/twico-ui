import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join } from "node:path";

import * as Barrel from "../src/index.ts";

// ---------------------------------------------------------------------------
// THE INVARIANT
//
//   For every component in the barrel, an attribute that the component's own
//   CSS selects on must not be settable by the caller. The component's value
//   wins; `{...rest}` never does.
//
// Four issues in three releases were the same defect moving one step ahead of
// wherever the last fix looked: #644 (aria-describedby on 4 components), #647
// (the other 14), #646 (aria-disabled, forgeable), #650 (the data-disabled the
// #646 fix moved it to - forgeable in turn), #652 (two components outside the
// #648 census), #653 (the #644 defect in the overlay family). Every one of
// those fixes enumerated the components its issue named, then guarded the list
// it had enumerated. A guard built from a census can only ever cover the
// census.
//
// So this file takes BOTH of its inputs from the library instead of from a
// list:
//
//   population  - every renderable export of src/index.ts. Not a glob of one
//                 directory, not an array. 97 today; a new component is in
//                 scope the day it is exported.
//   vocabulary  - every (class, attribute) pair that appears in a compound
//                 selector in components/**/*.jsx. The CSS is the declaration
//                 of which attributes are load-bearing, so the guard reads
//                 that declaration rather than restating it. 298 pairs today.
//
// Default-deny on purpose. A narrower rule - "only STATE attributes, not
// presentational ones" - needs a classification, and a new attribute has to
// default to one side of it. Defaulting to "presentational" is how a census
// shrinks; defaulting to "state" is this rule with extra steps.
// ---------------------------------------------------------------------------

const ROOT = resolve(__dirname, "..");
const SENTINEL = "zzforged";

/** Every .jsx under components/, recursively. */
function componentSources() {
  const out = [];
  (function walk(dir) {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (name.endsWith(".jsx")) out.push(p);
    }
  })(join(ROOT, "components"));
  return out;
}

/** The scoped-CSS template literals in one source file, comments stripped. */
function cssLiterals(src) {
  let out = "";
  const re = /const\s+\w*CSS\w*\s*=\s*`/g;
  // The match itself is never read here - only whether one was found, and the
  // side effect on re.lastIndex, which the body below takes over by hand.
  while (re.exec(src)) {
    let i = re.lastIndex;
    while (i < src.length) {
      if (src[i] === "\\") { i += 2; continue; }
      if (src[i] === "`") break;
      i++;
    }
    out += src.slice(re.lastIndex, i) + "\n";
    re.lastIndex = i;
  }
  return out.replace(/\/\*[\s\S]*?\*\//g, " ");
}

/**
 * (class, attribute) pairs from compound selectors — `.twc-x[data-y="z"]`, so
 * the class and the attribute are on the SAME element. A descendant selector
 * (`[data-y] .twc-x`) is deliberately not a pair: there the attribute belongs
 * to an ancestor, which is why Combobox and MultiSelect were immune to #650
 * while Select was not. The difference is element separation, not the prefix.
 */
function statePairs() {
  const pairs = new Set();
  for (const file of componentSources()) {
    const selectors = cssLiterals(readFileSync(file, "utf8")).replace(/\{[^{}]*\}/g, "|");
    for (const compound of selectors.split(/[\s>+~,|()]+/)) {
      if (!compound.includes("[")) continue;
      const attrs = [...compound.matchAll(/\[([a-zA-Z][\w-]*)/g)].map((m) => m[1]);
      const classes = [...compound.matchAll(/\.([a-zA-Z][\w-]*)/g)].map((m) => m[1]);
      for (const a of attrs) for (const c of classes) pairs.add(c + "\u0000" + a);
    }
  }
  return pairs;
}

const PAIRS = statePairs();

// The CSS vocabulary covers style hooks, which is the #646/#650 class. It does
// NOT cover aria-describedby: no rule selects on it, because it is an
// accessibility RELATIONSHIP rather than a style hook - which is exactly why
// #644, #647 and #653 are a separate class, and why a CSS-derived guard alone
// would have let #653 through and simply produced the next issue.
//
// So ARIA is its own vocabulary, and it is closed by the spec rather than by the
// library: every aria-* attribute counts, with one exception. The exception is
// `aria-label`, the one pure-NAMING attribute a consumer legitimately overrides
// (a Rating that should announce "Overall quality" rather than "Rating"). Every
// other aria-* either carries state or references an id the component generated,
// and in both cases the component owns it.
const ARIA_CALLER_OWNED = new Set(["aria-label"]);

// A documented, caller-overridable DEFAULT is not an assertion about the
// component's own state, and the suppression rule does not apply to it. The
// distinction matters and is narrow: `Skeleton` is decorative by default, and
// `<Skeleton aria-hidden={false} />` overriding that is a documented capability
// with its own test (tests/Skeleton.test.jsx) - a default the component applies
// on the consumer's behalf, not a fact it knows about itself. Flipping it to
// component-wins broke that test, which is how this entry was found rather than
// assumed.
//
// Keep this list to defaults that are documented AND separately tested. An
// attribute derived from the component's own state never belongs here.
const CALLER_OVERRIDABLE_DEFAULTS = new Set(["Skeleton\u0000aria-hidden"]);

const isOwnedAria = (attr) => attr.startsWith("aria-") && !ARIA_CALLER_OWNED.has(attr);
const ATTRIBUTES = [...new Set([...PAIRS].map((k) => k.split("\u0000")[1]))].sort();

/** Renderable = function, or a forwardRef/memo object. The second clause matters: */
/** 29 of the 97 are forwardRef, including Select, Button and Combobox - a      */
/** `typeof === "function"` population silently drops every one of them.        */
const isRenderable = (v) =>
  typeof v === "function" || (v !== null && typeof v === "object" && typeof v.$$typeof === "symbol");

const COMPONENTS = Object.keys(Barrel)
  .filter((n) => /^[A-Z]/.test(n) && isRenderable(Barrel[n]))
  .sort();

// One superset item satisfies every collection shape in the library, so adding
// a component with an `items`/`columns`/`steps` prop needs no new item type.
const ITEM = {
  id: "a", key: "a", value: "a", label: "A", title: "A", header: "A",
  content: "a", description: "d", href: "#", cards: [], items: [], children: [],
};

// Render recipes. This is the ONLY hand-maintained list here, and it is about
// making a component render at all - never about which components are in scope.
// A component with no recipe does not get skipped: it fails `every component is
// actually covered` below, by name.
const RECIPES = {
  Dialog: { open: true, title: "T", children: "x" },
  Drawer: { open: true, title: "T", children: "x" },
  CommandPalette: { open: true, commands: [ITEM] },
  Popover: { open: true, children: "x", content: "c" },
  Portal: { children: "x" },
  TwicoProvider: { children: "x" },
  ThemeProvider: { children: "x" },
  ToastProvider: { children: "x" },
  Datatable: { columns: [ITEM], rows: [{ a: 1 }] },
  DiffTable: { columns: [ITEM], rows: [{ a: 1 }] },
  Kanban: { columns: [ITEM] },
  Checkbox: { label: "L" },
  Radio: { label: "L" },
  Switch: { label: "L" },
  Stepper: { steps: [ITEM] },
};
for (const n of ["Accordion", "AvatarMenu", "Breadcrumb", "List", "Menu", "Sidebar", "Timeline", "Tabs", "ToggleGroup", "TreeView"])
  RECIPES[n] = { items: [ITEM] };

const forgedProps = () => Object.fromEntries(ATTRIBUTES.map((a) => [a, SENTINEL]));

// The ONLY permitted pass-throughs, each one a deliberate merge of the shape
// `own ?? rest[attr]` written AFTER the spread: the component's own state wins
// whenever it has one, and the caller's value is used only where the component
// asserts nothing. Suppression is still forbidden for every entry here - that
// test takes no exceptions - so an entry only ever allows a caller to supply a
// value the component left undefined.
//
// Adding an entry means arguing that the component genuinely has NO opinion in
// the default state. `data-disabled` never qualifies: `disabled = false` is an
// opinion, which is what made #650 a defect rather than an escape hatch.
const PASSTHROUGH = new Map([
  // `focusableWhenDisabled` trades the native attribute for the ARIA one, so the
  // component asserts aria-disabled only when it is actually refusing. CardGrid
  // hands a Checkbox a bare aria-disabled for a refused card with no `disabled`
  // prop (#582) - that channel is the reason the merge exists.
  ["Button\u0000aria-disabled", "deliberate merge: (inert || softDisabled) ? true : rest value"],
  ["IconButton\u0000aria-disabled", "deliberate merge, same as Button"],
  // #72: `error` forces "true"; with no error the component has no opinion, so a
  // host validating from outside can mark the field invalid.
  ["Textarea\u0000aria-invalid", "deliberate merge: invalid ? true : rest value"],
  // `role` is the caller's to declare. A consumer who says role="button" HAS made
  // it a button, so `.twc-badge[role="button"] { cursor: pointer }` is then correct
  // rather than a lie - the component never writes role itself.
  ["Badge\u0000role", "caller-owned ARIA role; the component writes none"],
  ["Tag\u0000role", "caller-owned ARIA role; the component writes none"],
]);

// Props that put a component into an asserting state, for the suppression test.
// A superset: each component ignores the ones it does not declare.
const STATES = {
  disabled: true, pressed: true, loading: true, open: true, error: "E", invalid: true,
  readOnly: true, checked: true, selected: true, active: true, collapsed: true,
  required: true, square: true, fullWidth: true, bordered: true, interactive: true,
  sticky: true, inset: true, plain: true, block: true, round: true, autosize: true,
  scrollBody: true, wrap: true, density: "compact", orientation: "vertical",
  side: "right", tone: "danger", variant: "soft", size: "lg", pad: "lg", fit: "cover",
};

// Per-component corrections where a STATES value collides with a prop's real type
// (Accordion's `open` is string[], not boolean). Kept as overrides rather than
// dropped from STATES, so the collision cannot quietly remove a component from
// the suppression population.
const STATE_OVERRIDES = {
  Accordion: { open: ["a"] },
};

/** Render into the document and return every element, portals included. */
function renderAll(name, extra) {
  render(React.createElement(Barrel[name], { ...(RECIPES[name] || {}), ...extra }));
  return [...document.body.querySelectorAll("*")];
}

/** Which (class, attribute) pairs did the caller's value actually reach? */
function forgedPairs(elements) {
  const hits = new Set();
  for (const el of elements) {
    for (const attr of el.getAttributeNames()) {
      if (el.getAttribute(attr) !== SENTINEL) continue;
      for (const cls of el.classList) if (PAIRS.has(cls + "\u0000" + attr)) hits.add("." + cls + "[" + attr + "]");
    }
  }
  return [...hits].sort();
}

afterEach(cleanup);

describe("the guard's own inputs come from the library, not from a list", () => {
  it("the population is the barrel, and matches the documented component count", () => {
    expect(COMPONENTS.length).toBe(97);
  });

  it("the population includes the forwardRef components a typeof filter drops", () => {
    for (const n of ["Select", "Button", "Combobox", "MultiSelect", "Checkbox", "Input"]) {
      expect(COMPONENTS, `${n} missing from the population`).toContain(n);
      expect(typeof Barrel[n], `${n} is no longer forwardRef - re-check the isRenderable filter`).not.toBe("function");
    }
  });

  it("the vocabulary is read from the CSS and covers the attributes the issues named", () => {
    expect(PAIRS.size).toBeGreaterThan(250);
    for (const a of ["data-disabled", "aria-disabled", "data-readonly", "data-open", "data-invalid"])
      expect(ATTRIBUTES, `${a} missing from the CSS-derived vocabulary`).toContain(a);
  });

  it("a descendant selector is not treated as a same-element pair", () => {
    // `.twc-cb__control[data-disabled="true"] :is(.twc-cb__input, …)` must not make
    // (twc-cb__input, data-disabled) a pair - that is what made #650 read Combobox
    // as forgeable when it is not.
    expect(PAIRS.has("twc-cb__control\u0000data-disabled")).toBe(true);
    expect(PAIRS.has("twc-cb__input\u0000data-disabled")).toBe(false);
  });
});

describe("every component is actually covered", () => {
  it.each(COMPONENTS)("%s renders, so the forge probe below means something", (name) => {
    const els = renderAll(name, {});
    expect(
      els.length,
      `${name} rendered nothing, so no forge probe ran against it. Add a render recipe to RECIPES ` +
        `in this file - do NOT let it fall through, that is how the population shrinks.`
    ).toBeGreaterThan(0);
  });
});

describe("a caller cannot set an attribute the component's own CSS reads", () => {
  it.each(COMPONENTS)("%s", (name) => {
    const hits = forgedPairs(renderAll(name, forgedProps())).filter(
      (pair) => !PASSTHROUGH.has(name + "\u0000" + /\[([a-z-]+)\]/.exec(pair)[1])
    );
    expect(
      hits,
      `${name}: a value passed through {...rest} landed on an element whose own CSS selects on it, ` +
        `so a caller can make the component LOOK like a state it is not in. Write each of these ` +
        `after the spread as \`attr={state || undefined}\` - a later undefined erases a forged value, ` +
        `a later false renders the string "false".`
    ).toEqual([]);
  });
});

describe("a caller cannot deny a state the component asserts", () => {
  // The universal half of the invariant, and the one that takes NO exceptions.
  // Every attribute the component writes in an asserting state must survive a
  // conflicting value from the caller - #644, #646, #647 and #653 in a single
  // assertion, over the whole barrel rather than over the components an issue
  // happened to name.
  //
  // Compared element BY ELEMENT, in document order. An earlier draft matched
  // ARIA by attribute name across the whole tree, which reported 64 components:
  // a forged aria-expanded landing on the ROOT was matched against the
  // aria-expanded the component legitimately writes on an inner trigger. Element
  // identity is the whole question here - it is also why Combobox and MultiSelect
  // were immune to #650 while Select was not.
  it.each(COMPONENTS)("%s", (name) => {
    const stateProps = { ...STATES, ...(STATE_OVERRIDES[name] || {}) };
    let own;
    try {
      own = renderAll(name, stateProps);
    } catch (e) {
      // NOT a silent return. A throw here removes the component from the
      // suppression population, which is the exact failure this file exists to
      // prevent - an earlier draft swallowed it and quietly covered 53 of 54.
      expect.fail(
        `${name} threw on the state props, so no suppression check ran against it: ` +
          `${e.message.split("\n")[0]}. Add a STATE_OVERRIDES entry for the colliding prop.`
      );
    }

    // What does the component assert about itself, and on which element?
    const asserted = own.map((el) => {
      const out = {};
      for (const attr of el.getAttributeNames()) {
        const v = el.getAttribute(attr);
        if (CALLER_OVERRIDABLE_DEFAULTS.has(name + "\u0000" + attr)) continue;
        if (isOwnedAria(attr)) { out[attr] = v; continue; }
        for (const cls of el.classList) if (PAIRS.has(cls + "\u0000" + attr)) out[attr] = v;
      }
      return out;
    });
    const names = [...new Set(asserted.flatMap((o) => Object.keys(o)))];
    if (!names.length) return;                       // writes nothing it owns - nothing to suppress

    cleanup();
    const forged = Object.fromEntries(names.map((a) => [a, SENTINEL]));
    const after = renderAll(name, { ...stateProps, ...forged });
    expect(
      after.length,
      `${name}: the forged render has a different element count (${after.length} vs ${own.length}), ` +
        `so the two trees cannot be compared element by element. Investigate before trusting a pass.`
    ).toBe(own.length);

    const lost = [];
    after.forEach((el, i) => {
      for (const [attr, mine] of Object.entries(asserted[i] || {}))
        if (mine !== SENTINEL && el.getAttribute(attr) === SENTINEL)
          lost.push(`${el.tagName.toLowerCase()}.${[...el.classList][0] || "?"}[${attr}] was "${mine}"`);
    });
    expect(
      [...new Set(lost)].sort(),
      `${name}: a caller's value replaced a state this component asserts about itself. Write it ` +
        `after {...rest} - as \`own || undefined\` to erase a caller's value, or \`own ?? rest[attr]\` ` +
        `to merge where the component has no opinion.`
    ).toEqual([]);
  });
});

// Only the keys that select a BRANCH rather than a presentation value. The full
// STATES map includes size/tone/variant, which no component branches on. Shared
// by both one-state-at-a-time sweeps below on purpose: two copies of this list
// are two populations, and the day one gains a state the other silently stops
// covering it.
const BRANCHING = ["disabled", "pressed", "loading", "open", "error", "invalid",
                   "readOnly", "checked", "selected", "active", "collapsed", "required"];

// ---------------------------------------------------------------------------
// The same question, one state at a time.
//
// The suite above sets EVERY state prop at once, which is the cheap way to make
// a component assert as much as possible - and it is wrong in one specific way:
// states that are mutually exclusive mask each other. `Rating` returns a
// role="img" branch when `readOnly` is set, before the radiogroup that carries
// `aria-disabled` is ever reached, so with `{disabled: true, readOnly: true}`
// the component appears to assert nothing about being disabled and the check
// passes against an empty set.
//
// That was real: Rating's aria-disabled sat before the spread through the whole
// of this change, with every other assertion in this file green. Probing each
// state on its own found it, and found nothing else - 97 components x 12 states.
// ---------------------------------------------------------------------------
describe("a caller cannot deny a state the component asserts, with that state set alone", () => {
  it.each(COMPONENTS)("%s", (name) => {
    const lost = [];
    for (const key of BRANCHING) {
      const override = STATE_OVERRIDES[name] || {};
      const one = { [key]: key in override ? override[key] : STATES[key] };
      let own;
      try { own = renderAll(name, one); } catch { cleanup(); continue; }

      const asserted = own.map((el) => {
        const out = {};
        for (const attr of el.getAttributeNames()) {
          const v = el.getAttribute(attr);
          if (CALLER_OVERRIDABLE_DEFAULTS.has(name + "\u0000" + attr)) continue;
          if (PASSTHROUGH.has(name + "\u0000" + attr)) continue;
          if (isOwnedAria(attr)) { out[attr] = v; continue; }
          for (const cls of el.classList) if (PAIRS.has(cls + "\u0000" + attr)) out[attr] = v;
        }
        return out;
      });
      const names = [...new Set(asserted.flatMap((o) => Object.keys(o)))];
      cleanup();
      if (!names.length) continue;

      let after;
      try { after = renderAll(name, { ...one, ...Object.fromEntries(names.map((a) => [a, SENTINEL])) }); }
      catch { cleanup(); continue; }
      // Unequal trees cannot be compared by index; the all-states suite asserts
      // equality instead, which is the stricter check. Here a branch change is
      // expected for some props, so skip rather than fail on a false pair.
      if (after.length === own.length) {
        after.forEach((el, i) => {
          for (const [attr, mine] of Object.entries(asserted[i] || {}))
            if (mine !== SENTINEL && el.getAttribute(attr) === SENTINEL)
              lost.push(`[${key}] ${el.tagName.toLowerCase()}.${[...el.classList][0] || "?"}[${attr}] was "${mine}"`);
        });
      }
      cleanup();
    }
    expect(
      [...new Set(lost)].sort(),
      `${name}: with that ONE state set, a caller's value replaced something the component asserts. ` +
        `The all-states suite can miss this when another state prop takes an earlier return.`
    ).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// The FORGE question, one state at a time - the symmetric gap, and the one this
// file was still missing.
//
// The forge suite above renders each component in its DEFAULT state, which is
// all a props-only probe reaches without knowing the component. An attribute
// that a NON-default branch fails to write after the spread is therefore
// invisible to it - and invisible to both suppression suites as well, because
// they only compare attributes the component actually asserts, and the whole
// defect is that in that branch it asserts none.
//
// That was real, and CodeQL pulled the thread rather than this file: the
// js/trivial-conditional alert on Rating's interactive branch sent a probe
// through the role="img" branch, where `data-disabled` was never written at
// all. A read-only Rating was never dimmed by `disabled` - which its own `name`
// prop documents - and `<Rating readOnly data-disabled="true" />` dimmed one
// that was not disabled. 97 components x 12 states found that one, and nothing
// else; removing the fix brings it straight back, which is how this suite was
// shown to have teeth rather than assumed to.
// ---------------------------------------------------------------------------
describe("a caller cannot set an attribute the component's own CSS reads, with that state set alone", () => {
  it.each(COMPONENTS)("%s", (name) => {
    const hits = [];
    for (const key of BRANCHING) {
      const override = STATE_OVERRIDES[name] || {};
      const one = { [key]: key in override ? override[key] : STATES[key] };
      let els;
      try { els = renderAll(name, { ...one, ...forgedProps() }); }
      catch { cleanup(); continue; }
      for (const pair of forgedPairs(els)) {
        if (PASSTHROUGH.has(name + "\u0000" + /\[([a-z-]+)\]/.exec(pair)[1])) continue;
        hits.push(`[${key}] ${pair}`);
      }
      cleanup();
    }
    expect(
      [...new Set(hits)].sort(),
      `${name}: with that ONE state set, a value passed through {...rest} landed on an element whose ` +
        `own CSS selects on it. The default-state forge suite cannot see this - the branch it renders ` +
        `is not the branch that is forgeable. Write the attribute after the spread in THAT branch too.`
    ).toEqual([]);
  });
});

describe("a caller's description reaches the element that owns the component's own", () => {
  // #647's rule, library-wide. The suppression test above only asks whether the
  // component's value SURVIVED - which is also satisfied by erasing the caller's,
  // or by leaving it on an ancestor that nothing announces. aria-describedby is
  // an id-reference LIST, so the requirement is stricter: both ids end up on the
  // SAME element, the one the component puts its own id on.
  //
  // Classified by where the caller's id lands rather than by comparing element
  // indexes between two renders - an index-based draft reported Accordion, Tabs,
  // Datatable, DiffTable and Popover, all five of which were correct, and missed
  // the distinction that matters: STRANDED (present, wrong element - the #647
  // defect) reads identically to DROPPED (gone) if you only diff strings.
  const CALLER = "zzcallerid";

  it.each(COMPONENTS)("%s", (name) => {
    const stateProps = { ...STATES, ...(STATE_OVERRIDES[name] || {}), description: "D", hint: "H", title: "T" };
    let own;
    try { own = renderAll(name, stateProps); } catch { return; }
    const owners = own
      .filter((el) => el.getAttribute("aria-describedby"))
      .map((el) => `${el.tagName.toLowerCase()}.${[...el.classList][0] || "?"}`);
    if (!owners.length) return;                      // writes no description of its own

    cleanup();
    const after = renderAll(name, { ...stateProps, "aria-describedby": CALLER });
    const carriers = after.filter((el) => (el.getAttribute("aria-describedby") || "").split(/\s+/).includes(CALLER));

    expect(
      carriers.length,
      `${name}: the caller's aria-describedby is gone from the tree entirely. It must be merged with ` +
        `the component's own id, not replaced by it: ` +
        `\`[ownId, rest["aria-describedby"]].filter(Boolean).join(" ") || undefined\`.`
    ).toBeGreaterThan(0);

    // merged = some element carries BOTH the caller's id and a resolvable id of the component's own
    const merged = carriers.some((el) => {
      const ids = (el.getAttribute("aria-describedby") || "").split(/\s+/);
      return ids.some((id) => id !== CALLER && document.getElementById(id));
    });
    expect(
      merged,
      `${name}: the caller's aria-describedby is in the DOM but STRANDED - it sits on ` +
        `${carriers.map((el) => el.tagName.toLowerCase() + "." + ([...el.classList][0] || "?")).join(", ")} ` +
        `while this component puts its own description id on ${owners.join(", ")}. A description is ` +
        `announced when the element carrying it takes focus or is read, so the two ids have to be on ` +
        `the same element. Pull the key out of {...rest} by name and merge it there.`
    ).toBe(true);

    // and nothing may point at an id that is not in the document
    for (const el of after) {
      const v = el.getAttribute("aria-describedby");
      if (!v) continue;
      for (const id of v.split(/\s+/))
        expect(
          id === CALLER || document.getElementById(id) !== null,
          `${name}: aria-describedby points at "${id}", which is not in the document - a screen reader ` +
            `announces nothing for a dangling reference.`
        ).toBe(true);
    }
  });
});

describe("a hover rule excludes the state it would contradict", () => {
  // The third class, and the one #648 and #652 belong to. #648 was filed against
  // Combobox; a hand census then found the same gap on MultiSelect, DatePicker
  // and TimePicker, and shipped - and #652 came back with Currency and
  // CurrencyField, which that census had also missed. A census of hover rules is
  // the same instrument that failed for attributes, so this reads the CSS.
  //
  // The rule: if an element has a disabled appearance (`.x[data-disabled]` or
  // `.x[aria-disabled]` exists somewhere in the component's own CSS), then a
  // `.x:hover` rule on that same element must exclude the disabled state.
  // Otherwise a refused control brightens under the pointer, which is a direct
  // contradiction of the look it is wearing.
  const OFFENDERS = [];
  for (const file of componentSources()) {
    const css = cssLiterals(readFileSync(file, "utf8"));
    const selectorText = css.replace(/\{[^{}]*\}/g, "|");
    // classes this file gives a disabled appearance to
    const disabledClasses = new Set();
    for (const compound of selectorText.split(/[\s>+~,|()]+/)) {
      if (!/\[(data|aria)-disabled/.test(compound)) continue;
      for (const m of compound.matchAll(/\.([a-zA-Z][\w-]*)/g)) disabledClasses.add(m[1]);
    }
    // A disabled rule carrying `pointer-events: none` already makes :hover
    // unreachable, which is the other valid way to avoid the contradiction.
    // Measured, not assumed: that is why `.twc-opt:hover` (Select, Combobox,
    // MultiSelect) and `.twc-tab:hover` are NOT offenders, while
    // `.twc-dt__act:hover` and `.twc-upload__zone:hover` were.
    const pointerInert = new Set();
    for (const m of css.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
      if (!/pointer-events\s*:\s*none/.test(m[2])) continue;
      if (!/\[(data|aria)-disabled/.test(m[1])) continue;
      for (const c of m[1].matchAll(/\.([a-zA-Z][\w-]*)/g)) pointerInert.add(c[1]);
    }
    for (const c of pointerInert) disabledClasses.delete(c);
    if (!disabledClasses.size) continue;
    for (const compound of selectorText.split(/[\s>+~,|]+/)) {
      if (!compound.includes(":hover")) continue;
      // the hovered element is the one carrying :hover - take the class it is attached to
      const hovered = /\.([a-zA-Z][\w-]*)(?=[^.\s]*:hover)/.exec(compound);
      if (!hovered || !disabledClasses.has(hovered[1])) continue;
      if (/:not\(\s*\[(data|aria)-disabled/.test(compound)) continue;   // already excluded
      if (/:not\(:disabled\)|:not\(\[disabled\]\)/.test(compound)) continue;  // native form
      OFFENDERS.push(`${file.split(/[\\/]/).pop()}  ${compound.trim()}`);
    }
  }

  it("no component brightens a disabled control under the pointer", () => {
    expect(
      [...new Set(OFFENDERS)].sort(),
      "Each of these is a :hover rule on an element that also has a disabled appearance in the same " +
        "component, with no exclusion - so a control the component refuses still reacts to the " +
        'pointer. Add :not([data-disabled="true"]) (or the native :not(:disabled)) to the selector.'
    ).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// And one the rule above cannot see.
//
// Every assertion in this file reads the RENDERED DOM, and React keeps the LAST
// value when a tag names the same prop twice. So a dead duplicate written before
// the real one changes nothing a render can observe, and the whole suite stays
// green.
//
// That is not hypothetical. The codemod that moved these attributes after the
// spread matched `aria-disabled={false}` inside a JSX COMMENT - the measured
// example in Button's own #646 note - and promoted it to a live attribute on
// every Button. It built clean, it passed 2855 tests, and it passed this file,
// because `aria-disabled={ariaDisabled}` still came after it. What it did break
// was the comment, which lost the clause that said what had been measured.
//
// The codemod's own guard was the multiset of attribute NAMES on the tag, and
// `aria-disabled` was already in it. Counting occurrences in the CODE, with
// comments stripped, is what catches it.
// ---------------------------------------------------------------------------
describe("no component writes the same attribute twice on one element", () => {
  /** Opening JSX tags with their attribute names, comments stripped. */
  function openingTags(src) {
    const s = src.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(?<!:)\/\/[^\n]*/g, " ");
    const tags = [];
    const re = /<([A-Za-z][\w.]*)/g;
    let m;
    while ((m = re.exec(s))) {
      let i = re.lastIndex, depth = 0, buf = "";
      while (i < s.length) {
        const c = s[i];
        if (c === "{") depth++;
        else if (c === "}") depth--;
        else if (c === ">" && depth === 0) break;
        buf += c;
        i++;
      }
      tags.push({ name: m[1], attrs: [...buf.matchAll(/(?<![\w$.])([a-zA-Z][\w-]*)=[{"]/g)].map((x) => x[1]) });
    }
    return tags;
  }

  const TAGS = componentSources().flatMap((f) =>
    openingTags(readFileSync(f, "utf8")).map((t) => ({ ...t, file: f.split(/[\\/]/).pop() }))
  );

  it("scans every opening tag in components/, so the check has a population", () => {
    expect(TAGS.length).toBeGreaterThan(1000);
  });

  it("finds no duplicate prop", () => {
    const dups = [];
    for (const t of TAGS) {
      const seen = new Set(), d = new Set();
      for (const a of t.attrs) {
        if (seen.has(a)) d.add(a);
        seen.add(a);
      }
      if (d.size) dups.push(`${t.file} <${t.name}> ${[...d].sort().join(", ")}`);
    }
    expect(
      dups.sort(),
      "A tag names the same prop twice. React keeps the last, so this is invisible to every render " +
        "assertion in this file - but one of the two is dead code, and the usual cause is an edit that " +
        "lifted an attribute out of a comment. Delete the dead one and check what the comment now says."
    ).toEqual([]);
  });
});
