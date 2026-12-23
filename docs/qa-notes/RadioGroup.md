# QA notes — RadioGroup

- **Group:** inputs
- **Status:** clean
- **Reviewed:** 2026-12-23

> No file existed for this component until #642 — `RadioGroup` is one of the barrel's wrappers with
> no docs-site page of its own (see CLAUDE.md §1), so the original 61-component review pass skipped
> it. The gap below is the kind that goes with not having a page: nothing listed the group's props
> next to the props of the control it builds.

## Open issues

- [x] **[#642] `focusableWhenDisabled` was neither declared nor forwarded** — `Radio` has taken the
  prop since #585; the group did not pass it on. Three paths, all measured before the fix:
  - **`options` — unreachable.** The group builds each `Radio` itself from a fixed prop set, and
    `RadioGroupOption` had no such field, so there was no route per group *and* none per option. This
    is the path that matters: a `RadioGroup` is normally disabled **as a group** — one condition, one
    `disabled`, often with a `Tooltip` giving the reason — which is exactly what `options` is for, so
    the case the prop exists to serve was the case with no way to opt in.
  - **`children` — worked, per child only.** `cloneElement` overrides a fixed set and leaves the rest
    alone, so a hand-written `<Radio focusableWhenDisabled />` survived. The neighbours are what mark
    the gap as an omission rather than a decision: `disabled`, `required`, `size` and `tone` all had a
    group-level default a child could override.
  - **The group itself — went nowhere.** It fell into `...rest`, reached the wrapper `div`, and React
    logged *"does not recognize the `focusableWhenDisabled` prop on a DOM element"* (measured: one
    `console.error`, and the attribute never landed — React drops it rather than writing it).

  Now declared on `RadioGroupProps` as a group-level default and on `RadioGroupOption` per option,
  forwarded on **both** paths with the `child.props.x ?? groupLevel` precedence its neighbours use.
  `RadioGroup.jsx` — fixed 2026-12-23. See [overlays.md](../overlays.md) → "And a *forwarder*", and
  `tests/issue-642.test.jsx`.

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
