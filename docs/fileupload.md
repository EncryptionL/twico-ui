# FileUpload — filling a container, and letting the host draw the list

Two things a consumer could not express through `FileUpload`'s props, both filed on 2026-12-17:
**#606** the dropzone could not be made to fill its container, and **#607** there was no way to keep
the drop target but suppress the built-in file list. Both had workarounds that reached past the
public API, and #607's was quietly lossy.

---

## #606 — the dropzone fills the height its root is given

### What was wrong

`style` *is* forwarded to the root (it falls into `...rest`), so `style={{ flex: 1, minHeight: 0 }}`
did stretch `.twc-upload`. The dashed box did not follow it:

```css
.twc-upload       { display: flex; flex-direction: column; gap: var(--space-3); }
.twc-upload__zone { /* no height, no flex */ }
```

The zone was a flex item at the default `flex: 0 1 auto`, so it kept its natural ~163px, and
everything the root gained became blank space under the dashed border. The drop target ended up
**smaller than the empty area around it** — the opposite of what a full-bleed dropzone is for.

Nothing in the prop surface reached it: `size` scales padding by ~±20px, `className`/`style` land on
the root, `children` is deliberately dropped (#406), and `trigger` removes the dropzone entirely.
The only way through was naming an internal class from a parent's `sx`, which silently stops
applying the day the class is renamed — and the failure is cosmetic, so nothing goes red.

### The fix: one unconditional rule, plus one prop

```css
.twc-upload__zone             { flex-grow: 1; }      /* unconditional */
.twc-upload[data-full="true"] { min-height: 100%; }  /* the fullHeight prop */
```

They do different halves of the job, and **both are needed**:

| | makes the zone grow | gives a content-sized root a height |
| --- | --- | --- |
| `flex-grow: 1` on the zone | ✅ | ❌ |
| `fullHeight` on the root | ❌ | ✅ |

A consumer who already stretches the root (a flex or grid item, or their own `style`) needs only the
first. A consumer who just wants a full-bleed dropzone in a dialog or panel writes `<FileUpload
fullHeight />` and nothing else — no `style`, no scoped selectors.

### Why `flex-grow` is safe to ship unconditionally

It only ever distributes **positive free space**, so it cannot do anything where the root is sized by
its children. Measured in Chromium across fourteen container shapes:

| Shape | before (zone/root) | after | Δ |
| --- | --- | --- | --- |
| content-sized (every call site in this repo) | 163 / 163 | 163 / 163 | **0** |
| block parent *with* a height, root auto | 163 / 163 | 163 / 163 | **0** |
| Dialog `scrollBody`, Drawer body, AppShell content | 163 | 163 | **0** |
| all four FieldRow shapes | 163 | 163 | **0** |
| `Card fullHeight` body, table cell, Tabs/Accordion panel | 163 | 163 | **0** |
| root **shorter** than the zone (`height: 90`) | 163 / 90 | 163 / 90 | **0** |
| root given `flex: 1` in a column parent *(the issue)* | 163 / 342 | **342** / 342 | +179 |
| direct child of a flex **row**, stretched | 163 / 300 | **300** / 300 | +137 |
| direct **grid** item, stretched | 163 / 280 | **280** / 280 | +117 |
| explicit `height: 320` on the root | 163 / 320 | **320** / 320 | +157 |

A block wrapper anywhere between a flex row and the component absorbs the stretch, so the common
real-world shape (`<div style={{flex:1}}><FileUpload/></div>`) is also unaffected. The label, hint,
file list and error keep their exact heights — the zone is the only child that grows.

> No pixel baseline covers FileUpload. `site/tests/visual.spec.ts` shoots seven routes
> (home, components index, installation, button, select, card, datatable) and none renders one;
> the component's own route has no baseline.

### Two corrections to the issue's own analysis

**`flex: 1` does not overflow.** The issue warns that `flex: 1` sets `flex-basis: 0` and the zone's
padding then overflows. Measured, `flex: 1` and `flex-grow: 1` are **identical in all ten layouts** —
the zone's automatic minimum size (`min-height: auto`) floors it at content height regardless of
basis. The real hazard is **`min-height: 0`**, which removes that floor: it crushed a 163px zone into
a 90px root, clipping the icon and the prompt. So the rule is bare `flex-grow`, never paired with
`min-height: 0`. `tests/issues-606-607.test.jsx` pins both halves.

**`fullHeight` uses `min-height: 100%`, not `height: 100%`.** `Card.fullHeight` reflects the same
`data-full="true"` attribute but implements it as `height: 100%`. That spelling is wrong here,
because an explicit height **cancels a flex parent's `align-items: stretch`** and then resolves
against an indefinite height. Measured in isolation:

| declaration | height in a stretch row beside a 300px sibling |
| --- | --- |
| `height: auto` (no prop) | 300px |
| `height: 100%` | **20px** ← collapses |
| `min-height: 100%` | 300px |

`min-height` leaves `height: auto` intact, so stretch still applies, *and* it still resolves against
a definite height in a block or column-flex parent. It was the only variant that filled correctly in
all ten layouts. (The same trap applies to `Card.fullHeight` in a flex row — not changed here, since
Card is outside these two issues and `card-light.png`/`card-dark.png` *are* in the visual suite.)

**The generalisation worth keeping:** *an explicit height is not a stronger version of stretch — it
replaces it.* Reach for `min-height` whenever "fill" has to survive a parent that was already
stretching you.

---

## #607 — the host draws the list without having to own the files

### What was wrong

The common shape is *dropzone from the library, file list owned by the host* — the host renders each
picked file as a row in its own grid with its own per-file controls, so the built-in
`.twc-upload__list` underneath is a second, poorer list of the same files. No prop said "give me the
drop target, I will show the files".

The only way through was to pin `value` to a constant empty array. That works, but it is a trick
rather than an intent, and it is **quietly lossy**: `partitionFiles` is called with `current: files`,
so pinning `value` empty scopes `maxFiles` and the duplicate check to **one gesture** instead of the
session. Confirmed against the released 1.60.0:

```jsx
<FileUpload multiple maxFiles={2} value={NO_FILES} … />
// four files accepted across two drops, and onReject never fires
```

A host wanting its own list had to give up `maxFiles` and re-implement it — which neither prop's doc
mentioned. And a guessed `showList` was dropped by React with no attribute and no warning, so
guessing failed in total silence.

### The fix: `showList={false}` plus a write path on the ref

```jsx
const ref = React.useRef(null);

<FileUpload ref={ref} multiple maxFiles={5} showList={false} onChange={setRows} />
// ref.current.remove(file) | .clear() | .files | .open()
```

The component stays **uncontrolled**, so `maxFiles` and the duplicate check keep counting across
gestures, and `onChange` keeps its existing contract.

### Why `showList` alone would have been a net regression

This is the part the issue does not spell out. `showList={false}` stops the component *drawing* the
files, but it still **holds** them — and that hidden state is exactly what `maxFiles` and the dedupe
check count. Without a way to un-pick one, a host-side remove leaves a phantom file that:

1. silently eats the `maxFiles` budget while the host shows fewer rows, and
2. makes re-dropping that same file a no-op with **no `onChange`, no `onReject`, and no visible
   change** — because `partitionFiles` `continue`s on a duplicate before building a rejection.

That is quieter and more compounding than the `value={[]}` trick it replaces, which at least holds no
stale state. So `showList` and the handle methods ship together or not at all. Every library that
lets the host draw the list hands over a removal action in the same breath (Ark UI `deleteFile` /
`clearFiles`, react-dropzone `removeFile`, Ant Design's `showUploadList` + `onRemove`).

### Handle details that are deliberate

- **`remove(file)` matches on identity, not index** — `fileKey` (name + size + lastModified), the
  same function the dedupe uses. A host drawing its rows sorted or filtered has indices that do not
  line up with ours. An unknown file is a no-op.
- **No dep array** on `useImperativeHandle`, matching `ImageViewer` (#414). The old `[]` froze the
  first render's closure; that was safe for `open()` (ref-only) but would make `remove` evaluate
  `disabled` and `onChange` as they were at mount.
- **A live `filesRef`, written eagerly inside `set()`**, so two removes in one tick (a host looping
  over its own selected rows) cannot each start from the same render snapshot and have the second
  resurrect what the first removed. It re-syncs from `files` every render, so a controlled host that
  ignores `onChange` self-corrects.
- **`files` returns a copy**, so a host cannot mutate the selection behind the component.
- **`disabled` blocks `remove` and `clear`** (#342) — the ref must not be a way around read-only.

### What was deliberately not built

- **`renderList(files, remove)`** (the issue's suggestion 2). Its output renders *inside*
  `.twc-upload`, between the zone and the error — so it cannot place rows in the host's own grid,
  which is literally what #607 asks for. It would also be silently inert in headless `trigger` mode.
  `showList={false}` plus the handle is strictly more capable; see
  [design-suggestions.md](./design-suggestions.md).
- **A `"duplicate"` reason on `onReject`.** The silent dedupe is a real gap — with a host-drawn list
  there is nothing to point at — but it widens a public union that consumers switch on and changes
  runtime behaviour for every existing caller. Recorded as a follow-up, not shipped here.

### Documentation, which was half the issue

#607's third suggestion was simply to say what the API already does. `onChange` hands back the
**full accumulated selection**, not the files just picked, so a host that appends gets 2 rows, then
6, then 12. That now says so in `FileUpload.d.ts`, the docs-site prop table and `llms.txt`, as does
the cost of pinning `value` empty.

---

## Also fixed: the file row's ellipsis had never worked

Found while reading the list #607 calls "a second, poorer list". `.twc-upload__file-name` declares
`white-space: nowrap; overflow: hidden; text-overflow: ellipsis`, but it and its sibling are bare
`<span>`s inside `.twc-upload__file-main`, which was a plain block — **`overflow` and
`text-overflow` do nothing on an inline box**. Measured: a 48-character filename laid out 401px wide
inside a 192px slot and spilled **158px past the right edge of its own row**.

Blockifying the two children (making `.twc-upload__file-main` a column flex container) is what makes
the declared clamp real: the name now measures 192px with a 401px `scrollWidth`, and stays inside
the row.

> The generalisation: **`text-overflow: ellipsis` on an inline box is a no-op that reads as a
> working clamp** — it only engages on a block-level box with a constrained width.

---

## Verifying a change here

jsdom does no layout and does not apply the scoped `<style>`, so the fill behaviour itself cannot be
asserted in a unit test. `tests/issues-606-607.test.jsx` therefore guards the **CSS contract** the
browser measurements settled on (the zone declares `flex-grow: 1` and never `min-height: 0`;
`data-full` uses `min-height: 100%` and never `height: 100%`) alongside the real behavioural tests
for #607. Re-measure in Chromium before changing either declaration — every number in this document
came from there, not from reasoning about the spec.

All sixteen parts of the fix are injection-tested: reverting any one of them individually makes at
least one assertion fail.

## The dropzone's hover rule ignored `disabled` (#650 guard)

`.twc-upload__zone:hover` raised the border and tinted the background with no disabled exclusion, so a
refused dropzone still lit up under the cursor — an affordance for a control that will not accept a drop.
Found by the barrel-wide sweep in `tests/attribute-ownership.test.jsx`, not by a report; it is now
`.twc-upload__zone:hover:not([data-disabled="true"])`. `pointer-events: none` would have been the other
valid exclusion and is what `.twc-opt` and `.twc-tab` use — the guard accepts either, and counts a rule
unreachable by the pointer as already excluded. See [attribute-ownership.md](./attribute-ownership.md).
