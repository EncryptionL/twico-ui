Expandable disclosure panels with smooth open/close animation.

```jsx
import { Accordion } from "./Accordion";

<Accordion
  multiple
  defaultOpen={["a"]}
  items={[
    { value: "a", label: "Is Twico UI free?", content: "Yes — MIT licensed, forever." },
    { value: "b", label: "Does it support dark mode?", content: "Out of the box." },
  ]}
/>
```

`size` (`sm | md | lg`, default `md`) scales the trigger's and the panel's padding together — `sm` is
for a one-item disclosure nested in a card, where the default spends ~54px saying one line. `variant`
(`outline | ghost`, default `outline`) drops the border, the rounded corners and the surface background,
for exactly that nested case. Note `sm`'s ~34px trigger meets WCAG 2.5.8 (AA) but not 2.5.5 (AAA), and
`ghost` has no visible hover inside `<Card variant="soft">` (the two tokens collide).

`inset={false}` drops the trigger's and panel's *inline* padding to 0 and keeps the *block* padding (the
hit area), so a nested disclosure lines up with the inline edges of its container instead of indenting
past them — pair it with `ghost` inside a padded `Card`. Without it the host has to restate the card's
own padding token as a negative `marginInline`. The hover tint then spans the container's content width,
and that is the trade: the negative `marginInline` is the *other* answer to the same misalignment, not a
companion to this one (#634). It worked *because* the inline padding was still there to push the text
back in, so on top of `inset={false}` — which zeroes the only inline-padding source either consumer has —
it carries the label out past the container's content edge too. Flush label with a content-width tint, or
default padding plus a negative margin for a flush label with a full-bleed tint; not both.

Items: `{ value, label, content, icon?, disabled?, headingLevel? }`. `multiple` allows several open at
once. Each trigger is wrapped in a heading (`headingLevel`, default `h3`) for document outline, and the
headers are arrow-key navigable (ArrowUp/Down wrap, Home/End jump). A `disabled` item can't be opened
or focused.
