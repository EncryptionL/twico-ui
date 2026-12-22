# QA notes — Accordion

- **Group:** navigation
- **Status:** clean
- **Reviewed:** 2026-12-21

> The size scale first shipped as `--_pad-y` / `--_pad-x` - the names FileUpload reads with a `var()`
> fallback. Custom properties inherit, so a default dropzone inside an accordion panel fell from
> 32px/24px to 16px/16px. Renamed to `--_acc-pad-*`, FileUpload now declares its own default, and a
> contract test forbids any new cross-component `--_*` name. See
> [density-and-chrome.md](../density-and-chrome.md).

## Open issues

- [x] **[#625] `variant="ghost"` kept the trigger's INLINE padding, so a nested disclosure indented past
  everything around it** - `ghost` dropped the border, radius, background and corner clipping but not the
  inline inset the `size` scale sets, and a ghost disclosure lives by definition inside a container that
  already pads its own content. Inside a `<Card padding="sm">` the label and the panel body sat 12px to the
  inline-start of the title above them and the footer below - an indent nothing else on the card shared, in
  the one layout the variant was added for. The host workaround was
  `style={{ marginInline: "calc(var(--space-3) * -1)" }}`, which restates the PARENT's padding token in a
  second file and silently misaligns the other way when that card becomes `padding="md"`.
  Fixed with `inset` (default `true`): `inset={false}` emits `data-inset="false"`, whose rule sets
  `--_acc-pad-x: 0px` - the one variable the trigger and the panel body both read - leaving the block
  padding, which is the hit area, untouched (`sm` is already at the WCAG 2.5.8 minimum). **Two traps the
  implementation had to clear:** the selector is `(0,2,0)`, tying with `[data-size]`, so it must stay BELOW
  the size rules or the cascade falls back to source order and `sm`/`lg` keep their padding - pinned by a
  source-order test; and the value is `0px`, not `0`, because it is substituted as a token and a bare `0`
  is invalid inside a `calc()`. Not made the `ghost` default, per the filer's own reasoning: `ghost`
  shipped in 1.62.0 and flipping it would move every disclosure that has adopted it. Note the hover tint
  then spans the container's **content** width, not its bleed edge - the full-bleed band the negative
  margin gave is still a negative margin's job, which is said in the prop doc.
  `components/navigation/Accordion.jsx`, `tests/issue-625.test.jsx` - fixed 2026-12-21

- [x] **[#634] `inset`'s own JSDoc told the reader to combine it with a negative `marginInline`** - which
  undoes the alignment the prop exists for. The margin worked, before the prop, *because* the inline
  padding was still there: pull the root out 12px and the trigger's own 12px of inline padding puts the
  text back flush. `inset={false}` sets `--_acc-pad-x: 0px`, and that variable is the ONLY inline-padding
  source on either consumer (`.twc-accordion__trigger`'s `padding: var(--_acc-pad-y) var(--_acc-pad-x)`
  and `.twc-accordion__content`'s `padding: 0 var(--_acc-pad-x) var(--_acc-pad-y)`), so with it at zero
  the margin moves the LABEL as well as the box and lands it 12px *past* the container's content edge -
  the #625 indent again, mirrored. They are alternatives, not companions. Doc-only fix across four
  surfaces (the prop JSDoc, `Accordion.prompt.md`, `docs/density-and-chrome.md` and this note); no CSS
  changed, because both flush states are legitimate and differ only in the tint. The filer's larger
  option (a `bleed` prop) was declined with their agreement: unlike `inset`, the bleed distance is the
  CONTAINER's padding, which the component does not know, so it would hand the host back the restated
  token #625 removed. `components/navigation/Accordion.d.ts`, `tests/issue-634.test.jsx` - fixed 2026-12-21

- [x] **[#446] collapsed panels always mounted their content; no way to defer or unmount** - a collapsed panel is
  hidden purely in CSS (`grid-template-rows: 0fr` + delayed `visibility`), so its whole subtree still mounted, ran
  its hooks and effects, and re-rendered with the parent. The reporter measured ~218 DOM elements / 36 React
  components per collapsed item, taking a 10-item page from ~1,100 to ~3,590 elements - past the 1,400 Lighthouse
  flags as excessive. Added two opt-in props (default behaviour unchanged): **`mountOnOpen`** renders content only
  once the item has first been opened and then KEEPS it mounted, because `0fr -> 1fr` interpolates from the row's
  real content contribution - an emptied panel collapses instantly, which is exactly why the naive consumer-side
  gate regresses the close animation. **`unmountOnClose`** drops it again after waiting out the collapse (240 ms,
  in lockstep with `--duration-base` 220 ms) and implies `mountOnOpen`. The ever-opened set is seeded from the
  already-derived `open`, so it is automatically correct for a controlled `open`, for `defaultOpen`, and for a
  restored "these were open last time" set - otherwise those panels would paint open-but-blank. The set is
  adjusted during render (React's sanctioned pattern) so the content and `data-open="true"` land in the SAME
  commit: no blank frame, and the open transition still runs. Only the item content is deferred - the
  panel/inner/content elements stay mounted, so `aria-controls` never dangles. No CSS change.
  `Accordion.jsx`/`.d.ts`; `tests/accordion-mount-on-open.test.jsx` (9). - fixed 2026-10-06

## Enhancements

- **[#614] `size` and `variant`** - Accordion had no density control and no way to drop its chrome, which
  made its most natural use (a one-item disclosure inside a Card) a bordered box inside an already-outlined
  container, spending ~54px of trigger padding to say one line. `size?: "sm" | "md" | "lg"` (default `md`,
  byte-identical to today) scales trigger AND panel padding through **one custom property per axis**
  (`--_acc-pad-y` / `--_acc-pad-x`), so the panel's inline padding cannot drift out of line with the trigger's -
  a structural guarantee rather than a comment. Steps follow `Table`, the library's other padding-sized
  container: 8/12 - 16/16 - 20/24. Font size deliberately does **not** scale (the trigger is wrapped in a
  heading element; `--text-xs` at `sm` would put a 12px semibold heading above its own 14px body), which is
  also what the whole input family does. `variant?: "outline" | "ghost"` (default `outline`, today's look)
  drops border, radius, surface and the corner clipping; it KEEPS the per-item divider and the trigger
  hover. Rejected: `plain` (no such word in twico's variant vocabulary) and `bordered={false}` (a name the
  repo is retiring - EmptyState deprecated it in 1.4 - and a negative-default boolean that cannot express
  "border off, surface on"). Ant Design independently ships `size` + `ghost` and deprecated its own
  `bordered` in 5.6.0. See [density-and-chrome.md](../density-and-chrome.md). - added 2026-12-18

- **Known hole in `ghost`:** inside `<Card variant="soft">` the trigger's hover tint and the card's own
  background both resolve to `--color-surface-sunken`, so `ghost` has **no visible hover state** there -
  in both themes, and in precisely the nesting case the variant was designed for. `outline` hid the
  collision by painting its own surface first. The fix is to mix the hover from `currentColor` (as
  Button's `neutral` tone does), which wants its own contrast pass across both themes and all three Card
  variants; stated in the prop doc until then. - open 2026-12-18

- **`ghost` fixes a pre-existing clip:** `--ring` is an outward `box-shadow` and the root has no padding,
  so the first and last trigger's focus ring is clipped at the root's edge. `ghost` sets
  `overflow: visible` and un-clips it. `outline` still clips (fixing it there needs the radius). - 2026-12-18

## Verified OK

- **Disclosure semantics:** trigger is a `<button type="button">` with `aria-expanded` and `aria-controls` pointing at the panel; panel is `role="region"` with `aria-labelledby` back to the trigger. IDs are derived from `React.useId()` so they are stable and SSR-collision-free. `components/navigation/Accordion.jsx:62-73`.
- **Height animation:** uses the `grid-template-rows: 0fr → 1fr` technique with an `overflow:hidden` inner wrapper — animates real content height with no JS measurement, so it works for any content. `components/navigation/Accordion.jsx:21-25`.
- **Visibility timing:** `visibility: hidden` with `transition: …, visibility 0s var(--duration-base)` keeps the closing panel reachable through the collapse, then removes it from the a11y tree and tab order once collapsed; opening flips visibility immediately (`visibility 0s`). Correct on both directions. `components/navigation/Accordion.jsx:21-24`.
- **Controlled/uncontrolled:** `open` (controlled) vs `defaultOpen` (uncontrolled) handled via `openProp !== undefined`; `onOpenChange` always fires with the next `[...set]`. Single vs `multiple` toggle logic is correct (single mode clears the set before adding). `components/navigation/Accordion.jsx:46-56`.
- **Keys:** items keyed by `it.value` (stable), not index. `components/navigation/Accordion.jsx:65`.
- **Chevron:** rotates 180° on open via `data-open`, `aria-hidden`, decorative. Not direction-sensitive, so RTL-safe.
- **RTL:** `text-align: start` on the trigger and `gap`-based layout; no physical-side assumptions.
- **SSR-safe:** style injection in `useInsertionEffect`; no `window`/`document` at module/render scope.
- **Reduced-motion:** transitions are short and token-driven; the global reduced-motion handling in the design system collapses them. No focus-trap or motion-dependent behavior here.
- **Headings (#147):** each trigger is wrapped in an `h{headingLevel}` (default 3, per-item override) with `.twc-accordion__heading { margin:0; font:inherit }` for zero visual change — satisfies the APG "each header is a heading" requirement.
- **Roving focus (#146):** real DOM focus between `.twc-accordion__trigger` buttons — ArrowUp/Down wrap, Home/End jump; the consumer `onKeyDown` runs first and keydowns inside panel controls are ignored.
- **Per-item disabled (#148):** `disabled` sets native `disabled` + `aria-disabled` + `data-disabled`, removes the header from tab order and the roving list, and makes `toggle()` a no-op so `onOpenChange` never fires for it.
