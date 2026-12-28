# Attribute ownership

How the library decides who owns a rendered attribute — the component or the caller — and the
barrel-wide guard that enforces it (`tests/attribute-ownership.test.jsx`, 589 assertions).

Written after four issues in three releases turned out to be one defect moving one step ahead of
wherever the last fix looked. Read §1 for the rule, §5 for why the guard takes both of its inputs
from the library instead of from a list.

---

## 1. The rule

> For every component, an attribute that the component derives from its own props or state must beat
> `{...rest}`. The component's value wins; a caller's value is used only where the component has no
> opinion, and for an id-reference list the two are **merged** on the same element.

In practice that is one placement rule: **write the attribute after the spread.**

```jsx
<button {...rest}
  data-disabled={disabled || undefined}        /* erases a forged value, asserts a real one */
  aria-disabled={softDisabled ? true : (rest["aria-disabled"] ?? undefined)}   /* merge */
  aria-describedby={[descId, rest["aria-describedby"]].filter(Boolean).join(" ") || undefined}>
```

`|| undefined` matters and `|| false` does not work: a later `undefined` removes an attribute the
spread already set, while `data-disabled={false}` renders the **string `"false"`**, which a bare
`[data-disabled]` selector still matches. Measured, not assumed.

---

## 2. The three directions it covers

| direction | what a caller can do | the issues |
| --- | --- | --- |
| **suppression** | deny a state the component asserts — `<Select disabled aria-disabled={false}>` announcing *enabled* on a control that refuses everything | #644, #646, #647, #653 |
| **forgery** | assert a state the component denies — `<Select data-disabled="true">` wearing the full disabled look while its listbox still opens | #646, #650 |
| **stranding** | leave a description on an ancestor nothing announces, while the focusable element carries only the component's own id | #647, #651 |

A fourth class travels with them: a `:hover` rule that contradicts the disabled look it is painted
over (#648, #652). It is CSS rather than attribute placement, but it has the same shape — a rule
that was fixed per-component, by census, three times.

And a fifth, which this change produced rather than inherited: **a dead duplicate**. React keeps the
last value when a tag names the same prop twice, so writing `aria-disabled={false}` before the real
`aria-disabled={ariaDisabled}` changes nothing any render can observe. Every assertion in this file
reads the rendered DOM, so the guard could not see it either. It is in scope because the dead write
is a *claim about ownership* that contradicts the live one, and because the thing that produced it
was the fix for the other four. §6 has what happened.

---

## 3. What the guard found

The filed issues named 3 components for forgery, 2 for stranding and 2 for the hover gap. Run over
the barrel, the real numbers were:

| check | population | found | after |
| --- | --- | --- | --- |
| every component renders, so the probes mean something | **97** | 0 uncovered | 0 |
| forgery of a CSS-keyed attribute | 97 | **34 components, 83 (class, attribute) pairs** | 0 + 5 justified pass-throughs |
| suppression of an owned state or ARIA attribute | 97 (54 assert something) | **190 state pairs at risk** | 0 |
| a caller's description reaches the owning element | 97 (34 write one) | 20 merged, **14 stranded**, 0 dropped | 34 merged |
| a hover rule excludes the disabled state | 96 files | 7 flagged, **3 genuine** | 0 |
| suppression with ONE state set, not all of them | 97 (70 assert something; 819 of 1,164 pairs) | **1** - `Rating`'s `aria-disabled`, masked by `readOnly`'s earlier return | 0 |
| no tag writes the same prop twice | 1,547 opening tags | **1** - `Button`, lifted out of a JSX comment by the codemod | 0 |

The 14 stranded were **every chart**: the caller's `aria-describedby` landed on the root
`div.twc-chart` while the accessible object — the `<svg role="img">` — carried only the chart's own
link to its data table, so a screen reader reading the image never announced it. No issue has ever
named a chart. The 3 hover gaps were `Datatable`'s action button (twice) and `FileUpload`'s
dropzone — also never filed.

### The justified exceptions

Five pass-throughs, each a deliberate merge written after the spread, so **suppression is still
impossible** and the entry only lets a caller supply a value the component left undefined:

| component | attribute | why |
| --- | --- | --- |
| `Button`, `IconButton` | `aria-disabled` | `focusableWhenDisabled` trades the native attribute for the ARIA one, so the component asserts it only when actually refusing. `CardGrid` hands a `Checkbox` a bare `aria-disabled` for a refused card (#582) — that channel is why the merge exists. |
| `Textarea` | `aria-invalid` | #72: `error` forces `"true"`; with no error the component has no opinion, so a host validating from outside can mark the field invalid. |
| `Badge`, `Tag` | `role` | Caller-owned. A consumer who says `role="button"` **has** made it a button, so `.twc-badge[role="button"] { cursor: pointer }` is then correct rather than a lie. The component never writes `role` itself. |

Plus two caller-overridable **defaults**, which are not assertions about the component's own state:
`aria-label` everywhere (pure naming), and `Skeleton`'s `aria-hidden` — decorative by default, with
`<Skeleton aria-hidden={false} />` a documented capability covered by its own test. That entry was
found by breaking `tests/Skeleton.test.jsx`, not by being anticipated.

`data-disabled` never qualifies: `disabled = false` is an opinion, which is exactly what made #650 a
defect rather than an escape hatch.

---

## 4. Why the fix is a placement and not a filter

Stripping the library's state vocabulary out of `rest` would work too, and is worse: it breaks
legitimate pass-through (the `#582` channel), it has to know the vocabulary at runtime, and it
silently drops props a consumer can see themselves passing. Placement is free, local, and visible in
the diff — and it closes both suppression and forgery in the same line, because a later `undefined`
erases as well as asserts.

---

## 5. Why the guard reads the library instead of a list

This is the part that matters, and it is the reason the previous three fixes did not hold. Each one
enumerated the components its issue named, then added a guard over the list it had enumerated. **A
guard built from a census can only ever cover the census.** The #644 guard went further and failed
worse: it named seven controls as exemptions, said in its own comment that the list would shrink if
one were fixed — and when all seven were fixed it went on **passing**, because it looked for a
literal `rest["aria-describedby"]` and the seven merge through a destructured key.

So both inputs come from the library:

- **Population** — every renderable export of `src/index.ts`. Not a glob of one directory, not an
  array. 97 today, asserted against the documented count; a new component is in scope the day it is
  exported.
- **Vocabulary** — every `(class, attribute)` pair in a compound selector in `components/**/*.jsx`
  (298 pairs, 107 distinct attributes, from the 830 compound selectors that carry one), union every `aria-*` attribute
  any component writes. **The CSS is the library's own declaration of which attributes are
  load-bearing**, so the guard reads that declaration rather than restating it.
  - A *same-element* pair, so `[data-x] .twc-y` is not one: there the attribute is on an ancestor,
    which is the whole reason `Combobox` and `MultiSelect` were immune to #650 while `Select` was not.
    The difference is element separation, not the `data-` prefix.
  - The splitter breaks on `(` and `)`, so the contents of a `:not(...)` never become a pair. That is
    deliberate and worth knowing when reading the counts: adding the three hover exclusions in this
    change left the vocabulary at 298, because forging an attribute a rule *excludes* can only remove
    styling, never put on an appearance the component denies. The hover check therefore reads the raw
    CSS text instead of the pair set.

A component that cannot be rendered is **not skipped** — it fails `every component is actually
covered`, by name, telling the author to add a render recipe. Silent skipping is how a population
shrinks, and the guard's own first drafts did it three times (see §6).

### Default-deny, on purpose

A narrower rule — "only STATE attributes, not presentational ones" — needs a classification, and a
new attribute has to default to one side of it. Defaulting to "presentational" is how a census
shrinks; defaulting to "state" is this rule with extra steps. So every CSS-keyed attribute is
covered, and the exceptions above are explicit, few, and individually argued.

---

## 6. Four false positives in the measurement, one in the fix, and two in the probe

Recorded because each is a way of measuring that *looks* right and is not — and three of them are
the same mistake the issues were about.

| draft | reported | actually |
| --- | --- | --- |
| population filtered by `typeof v === "function"` | 68 components | **97** — 29 are `forwardRef` objects, including `Select`, `Button` and `Combobox`, i.e. every component in the issues |
| forged attribute matched anywhere in the markup | all 7 pickers forgeable | **3** — `Combobox`/`MultiSelect` are immune by *element separation*, which is also why `Select` was not |
| ARIA matched by attribute name across the tree | 64 components suppressible | **13** — a forged `aria-expanded` on the root was matched against the one the component writes on an inner trigger |
| id lists compared by literal string across two renders | 30 components dropping ids | **0** — React's `useId` yields a different value on each mount (`_r_90_-error` → `_r_91_-error`) |

The index-based version of the stranding check also reported `Accordion`, `Tabs`, `Datatable`,
`DiffTable` and `Popover`, all five correct, while missing the distinction that matters: **stranded**
(present, wrong element) reads identically to **dropped** (gone) if you only diff strings.

### A fifth, in the fix rather than the measurement — and it survived the fix for it

The first codemod matched `aria-disabled={false}` inside a **JSX comment** — the measured example in
`Button`'s own #646 note — and promoted it to a live attribute on every `Button`. Valid JSX, and
`npm run build` was perfectly happy. The replacement codemod was given two rules: only move an
attribute that owns a whole line, and refuse any edit that changes the tag's multiset of attribute
names.

**It let the same edit through anyway.** `Button`'s tag already carried `aria-disabled={ariaDisabled}`
after the spread, so the name was already in the multiset and the count did not change. The promoted
line landed *above* the real one, React kept the last value, and nothing could see it: the build, 2855
tests and all 393 of this file's own assertions were green, because every one of them reads the
rendered DOM. What it had actually broken was the comment, now missing the clause that said what had
been measured.

It was found by reading the staged diff before committing, and then confirmed by counting attribute
occurrences in the **code** of each changed file — comments stripped — against `HEAD`: `aria-disabled`
had gone from 2 to 3 in `Button.jsx`, and nothing else had moved except in the five files this change
deliberately adds an occurrence to: `Datatable` twice and `Currency`, `CurrencyField`, `FileUpload`
once each (the hover exclusions, which are CSS text) plus `Rating`'s new `data-readonly`. That count is the check the codemod's name-multiset rule should have been; the tag-level
version of it is now the guard's sixth suite, and the two assertions it adds are the difference
between 393 and 395.

### A sixth, in the probe: every state at once hides the states that exclude each other

The suppression suite sets every state prop in one render, which is the cheap way to make a component
assert as much as it can. It is wrong in one specific way. `Rating` returns a `role="img"` branch when
`readOnly` is set, before the `role="radiogroup"` that carries `aria-disabled` is ever reached — so
with `{disabled: true, readOnly: true}` the component appears to assert nothing about being disabled,
`names` comes back empty, and the check passes against the empty set.

`Rating`'s `aria-disabled` sat **before the spread for the whole of this change** with every other
assertion green, and `<Rating disabled aria-disabled={false} />` rendered `aria-disabled="false"`
beside `data-disabled="true"` — #646's defect, surviving the change that exists to end it. It was
found by noticing the attribute order while reading the staged diff, and confirmed by probing each
state on its own: 97 components × 12 branching states, which reported `Rating [disabled]` and nothing
else. That probe is the file's seventh suite, and it is the difference between 395 and 492.

The all-states suite is kept rather than replaced: it asserts that the two trees have the same element
count, which the per-state one cannot, because a branching prop is *expected* to change the tree. The
two answer the same question under opposite assumptions.

A guard that asserts nothing is the failure this file is about, so the per-state suite's own coverage
was measured rather than assumed: **819 of the 1,164 (component, state) pairs assert at least one
owned attribute, across 70 of the 97 components.** The all-states suite reaches 54 components and 190
state pairs. Masking is the whole difference — probing one state at a time does not just catch a case
the other missed, it covers 16 more components.

Two lessons, both already visible above. A rule stated in a comment is not a rule that ran — the #644
guard said its exemption list would shrink and it did not, and this codemod said it preserved the
multiset while preserving it in the one way that did not help. And a guard that can only see rendered
output cannot see a write that rendering discards.

### A seventh, in the probe again: the forge half only ever rendered the default state

The fix for the sixth gave the *suppression* question a per-state sweep and left the *forgery*
question with a single render in the component's default state — which is all a props-only probe
reaches without knowing the component. So an attribute that a **non-default branch** fails to write
after the spread was invisible to it, and invisible to both suppression suites as well: those compare
only the attributes a component actually asserts, and the whole defect is that in that branch it
asserts none.

`Rating` again, and found from outside this file. CodeQL's `js/trivial-conditional` flagged
`data-readonly={readOnly || undefined}` on the interactive branch, which can only ever pick
`undefined` there because `readOnly` takes the `role="img"` return above it. Probing that branch to
decide whether the write was dead showed that it is not — the suppression is the whole point of the
write, and deleting it fails this file twice — but the same probe carried on into the `role="img"`
branch, where `data-disabled` was **never written at all**. Two consequences, both measured against
the built bundle rather than the source:

- `<Rating readOnly disabled />` was never dimmed. `disabled` is documented as "disable all
  interaction and dim the control", the dimming is
  `.twc-rating[data-disabled="true"] { opacity: 0.55 }`, and `readOnly` + `disabled` is a documented
  combination — the `name` prop's own contract turns on it ("a `disabled` Rating submits nothing;
  `readOnly` alone still submits, as a readonly field does natively").
- `<Rating readOnly data-disabled="true" />` dimmed one that is not disabled, which is #650 exactly.

The eighth suite is therefore the forge probe run one state at a time. It shares the `BRANCHING` list
with the seventh rather than keeping a second copy — two lists are two populations, and the day one
gains a state the other silently stops covering it. Over 97 components × 12 states it reports that one
case and nothing else, and removing the fix brings it straight back, which is how it was shown to have
teeth rather than assumed to. It is the difference between 492 and 589.

No `aria-disabled` was added alongside it: that element is `role="img"`, where the state is not
supported. The dimming is a style hook, not a widget state — which is also why the CSS-derived
vocabulary, not the ARIA one, is what catches this.

The pattern worth keeping. This was the fourth round of the same defect, and what found it was not the
guard written to end the class. It was a *quality* alert about an expression, followed far enough to
reach the branch next door.

---

## 7. Running it

```bash
npx vitest run tests/attribute-ownership.test.jsx    # 589 assertions
```

When it fails it names the component, the element, the attribute and the fix shape. Adding a
component needs nothing unless it cannot render with no props — then add a `RECIPES` entry, which is
about rendering, never about scope.

### Injection-tested

A guard that cannot fail certifies nothing, and the #644 guard this one replaces passed a library in
which all seven of its own exemptions had been fixed. So each class was reverted individually and
required to produce a failure:

| injection | result |
| --- | --- |
| `Select`'s `data-disabled` moved back before the spread | **2 failed** |
| `PieChart`'s `aria-describedby` merge back to a raw `tableId` | **2 failed** |
| `FileUpload`'s `:not([data-disabled="true"])` removed from the hover rule | **1 failed** |
| `Select`'s `aria-expanded` moved back before the spread | **1 failed** |
| `Dialog`'s describedby merge back to a raw write (#653 restored) | **1 failed** |
| the `Stepper` render recipe deleted, so the component throws | **3 failed**, named: *"Stepper renders, so the forge probe below means something"* |
| the `Accordion` `STATE_OVERRIDES` entry deleted | **1 failed**: *"Accordion threw on the state props, so no suppression check ran against it"* |
| `aria-disabled={false}` re-added above `Button`'s real one | **1 failed**: *"Button.jsx &lt;Tag&gt; aria-disabled"* |
| `Rating`'s `aria-disabled` moved back before the spread | **1 failed**: *"[disabled] div.twc-rating[aria-disabled] was \"true\""* — and only in the per-state suite |
| `Rating`'s `data-disabled` removed from the `role="img"` branch | **1 failed**, and only in the new per-state FORGE suite — the default-state one stays green, which is the gap it exists to close |
| `Rating`'s `data-readonly={undefined}` deleted as "dead code" | **2 failed**: `.twc-rating[data-readonly]` in the default-state forge suite, 11 pairs in the per-state one |

The last two are the ones that matter for rot. A component that stops rendering is the quiet way a
guard's population shrinks to nothing while it keeps reporting success - the first draft of the
suppression suite did exactly that with a `catch { return }`, and hid `Accordion` for an afternoon.
Both now fail by name and say what to add.

The first attempt at this matrix was itself wrong and silently so: the helper's anchors used `\n`
against CRLF files and matched zero times, and its abort message went to a pipe I had sent to
`/dev/null`, so every injection reported "393 passed" and looked like a guard with holes in it. The
helper normalises EOLs and writes to stderr now.

See also: `docs/selects.md` §6 (the #646/#647/#648 round), `docs/prop-conventions.md` (the passthrough
contract), `docs/overlays.md` (the overlay merge).
