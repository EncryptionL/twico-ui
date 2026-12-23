# QA notes — RadioGroup

- **Group:** inputs
- **Status:** clean
- **Reviewed:** 2026-12-23

> No file existed for this component until #642 — `RadioGroup` is one of the barrel's wrappers with
> no docs-site page of its own (see CLAUDE.md §1), so the original 61-component review pass skipped
> it. The gap below is the kind that goes with not having a page: nothing listed the group's props
> next to the props of the control it builds.

## Open issues

- [x] **[#644] a caller's `aria-describedby` REPLACED the group's hint/error link, and `aria-invalid` could be
  overridden on a group showing an error** - the same late-spread defect as Select and Combobox, in the same
  directory, and **missed by the issue's own count**, which said "two of ten". Found by a pre-release review
  of the Select/Combobox fix. RadioGroup takes the same `hint`/`error`/`required`, renders the same `descId`,
  and wrote both keys before `{...rest}` - so a caller's value did not drop, it won. Measured: `<RadioGroup
  hint="Pick one" aria-describedby="mine">` rendered `aria-describedby="mine"` on the `role="radiogroup"`
  element with the hint span orphaned; and inside a **closed** `Tooltip` the group rendered no
  `aria-describedby` at all, because the clone passes `undefined` and the late spread still wrote it. That
  second shape is not hypothetical here - `RadioGroup.prompt.md` ends with exactly that `Tooltip` + soft-
  disabled example, so the documented pattern on the page detached the hint it was showing. The component's
  own contract was self-contradicting too: `RadioGroup.d.ts` promised "Error text below the group; sets
  `aria-invalid`", a promise `aria-invalid={false}` from a caller silently revoked - measured as
  `aria-invalid="false"` on a group displaying an error. Fixed in the Input/Select/Combobox shape: merge
  `rest["aria-describedby"]`, force `aria-invalid` from `error`, both keys after the spread.
  `RadioGroup.jsx` - fixed 2026-12-23. The population is now stated rather than counted - see
  [selects.md](../selects.md) §5, which also names the seven wrapper-shaped controls that are a
  *different*, pre-existing defect and are deliberately **not** fixed here. Tests in
  `tests/issue-644.test.jsx` (3 RadioGroup rows + the family sweep + a rewritten source guard that keys on
  the defect's surface rather than on `const describedBy`, so a control cannot hide by inlining the
  ternary, and whose exemption list fails if an entry goes stale).

- [x] **[#642] `focusableWhenDisabled` was neither declared nor forwarded** — `Radio` has taken the
  prop since #585; the group did not pass it on. Three paths, all measured before the fix:
  - **`options` — unreachable.** The group builds each `Radio` itself from a fixed prop set, and
    `RadioGroupOption` had no such field, so there was no route per group *and* none per option. This
    is the path that matters: a `RadioGroup` is normally disabled **as a group** — one condition, one
    `disabled`, often with a `Tooltip` giving the reason — which is exactly what `options` is for, so
    the case the prop exists to serve was the case with no way to opt in.
  - **`children` — worked, per child only.** `cloneElement` overrides a fixed set and leaves the rest
    alone, so a hand-written `<Radio focusableWhenDisabled />` survived. The neighbours are what mark
    the gap as an omission rather than a decision: on this path `disabled`, `required`, `size` and
    `tone` all had a group-level default a child could override.
  - **The group itself — went nowhere.** It fell into `...rest`, reached the wrapper `div`, and React
    logged *"does not recognize the `focusableWhenDisabled` prop on a DOM element"* (measured: one
    `console.error`). No attribute landed either, but on its own that proves nothing: React removes a
    boolean value from any non-data/non-aria attribute, so the wrapper carries no
    `focusablewhendisabled` whether the prop leaked or not. The warning is the only observable
    difference, and it is latched per prop name for the life of a module graph — see below.

  Now declared on `RadioGroupProps` as a group-level default and on `RadioGroupOption` per option,
  forwarded on **both** paths with a `perItem ?? groupLevel` precedence — an option or child wins in
  **both** directions. That is the same precedence as its neighbours on `children` and *stronger* than
  any of them on `options`, where `disabled` only composes (`disabled || o.disabled`) and
  `required`/`size`/`tone` have no per-option field at all. The first write-up of this flattened the
  two into "the precedence its neighbours use", which implies a per-option `focusableWhenDisabled: false`
  is as inert as a per-option `disabled: false` — it is not, and the behaviour is the right one.
  `RadioGroup.jsx` — fixed 2026-12-23. See [overlays.md](../overlays.md) → "And a *forwarder*",
  `tests/issue-642.test.jsx`, and `tests/issue-642-wrapper-leak.test.jsx`.

  **A second correction, to this commit's own test.** The wrapper-leak assertions first sat at the end
  of `tests/issue-642.test.jsx`, after six tests that each render `<RadioGroup … focusableWhenDisabled>`.
  React latches its *"does not recognize"* warning per prop **name** in a module-global table and vitest
  isolates module state per **file**, so those six had already spent it. Measured against the exact
  pre-#642 source: the whole-file run was 5 failed / 3 passed and **both** leak assertions were among
  the three that passed — green while the leak was live. The injection test that certified them was
  scoped to that describe with `-t`, which skips the six earlier renders, so the scoping is what made
  it fail. They now live in their own file as one `it` with two ordered steps (real component first
  while the latch is cold, then a deliberate leak of the same prop name), both halves injection-tested.

  **One correction to the report**, measured both ways: it says the group-level attempt "typechecks".
  For a TypeScript consumer writing it inline it does **not** — an undeclared prop on `RadioGroup` is a
  TS2322, which is TypeScript correctly reporting that the prop does not exist. The genuinely silent
  routes are a JavaScript consumer and a TypeScript consumer spreading a wider object, where
  excess-property checks do not apply. That changes the symptom, not the fix: the `options` path had no
  route at all, for everyone. `tests/types/radiogroup-types.tsx` now pins the declaration, since a prop
  that silently compiles cannot be caught by a `.jsx` runtime test.

## Verified OK

- `options` and `children` are alternatives; `children` get `name`/`checked`/`onChange` injected.
- Controlled (`value`) and uncontrolled (`defaultValue`) both work; `onChange` receives the **value**,
  not an event.
- Real `<input type="radio">` sharing one `name`, so roving tabindex and Arrow-key selection come from
  the browser — no custom key handling.
- `name` is auto-generated from the field id when omitted, so two groups on a page stay independent.
- Group `label` is hoisted to `aria-labelledby` on the `role="radiogroup"` container; `hint`/`error`
  land in `aria-describedby` and are announced once for the whole group, not per radio.
- `disabled`, `required`, `size` and `tone` apply group-wide, each overridable per child.
- `orientation="horizontal"` wraps; `reserveFooter` holds the footer lane open (#494).
