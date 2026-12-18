# QA notes — Card

- **Group:** data-display
- **Status:** clean
- **Reviewed:** 2026-12-18

## Open issues

(none)

## Enhancements

- **[#612] `padding` gained an `sm` step** - the scale was `none | md (20px) | lg (24px)`, so Card was the
  odd one out against the library's usual `sm | md | lg`, and it is the component where density matters
  most (a card is the thing you render a grid of: at four columns, md spends ~64px of surface per row on
  inner margin). The only way down was `padding="none"` plus an `sx` that re-stated a token by hand, which
  also made the JSX read as a lie. `sm` is `var(--space-3)`, the step directly below md. Purely additive;
  `md` stays the default. `padding={3}` (a spacing step, as `Box`'s `p` already takes) was reviewed and
  deferred to [design-suggestions.md](../design-suggestions.md). - added 2026-12-18

- **`fullHeight` is `min-height: 100%`, not `height: 100%`** - found while fixing FileUpload #606, which
  carries the same rule for the same reason. Beyond filling a flex row, this stops content TALLER than a
  definite-height parent being eaten by the root's `overflow: hidden` - a 90px parent used to swallow
  108px of card. **That half is a behaviour change, not a pure fix**: a host who used `fullHeight` to pin
  a tile to a fixed-height cell now gets reflow where they got a clean clip. Stated in the prop doc.
  - fixed 2026-12-18

## Verified OK

- **Variant rendering:** elevated (shadow), outline (border), soft (sunken bg) all render correctly. Elevated shows hover: box-shadow boost + border-color tint.
- **Interactive hover-lift:** translateY(-3px) + shadow-lg on interactive cards; translateY reverses on active press (scale: 0.9).
- **Padding options:** none/**sm**/md/lg correctly apply var(--space-*) - 0 / 12 / 20 / 24px, `sm` added in #612. padding="none" allows content to manage its own spacing.
- **Full height:** data-full="true" sets **min-height: 100%** to fill grid/flex cells. It was `height: 100%` until 2026-12-18, which *cancelled* a flex parent's `align-items: stretch` and then resolved against an indefinite height - measured in Chromium, a `fullHeight` card beside a 300px sibling in a `display:flex` row rendered **98px**, leaving 203px of dead row, while passing no prop at all rendered 300. Grid rows and definite-height block parents are byte-identical under both spellings. See [density-and-chrome.md](../density-and-chrome.md).
- **Header layout:** title + subtitle flex column with 2px gap; subtitle uses text-muted color.
- **Footer:** flex row with space-2 gap, appears only when footer prop exists.
- **Accessibility:** Semantic <div>, no ARIA needed for presentational container.
- **RTL:** No physical positioning; safe.
