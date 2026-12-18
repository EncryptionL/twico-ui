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

Items: `{ value, label, content, icon?, disabled?, headingLevel? }`. `multiple` allows several open at
once. Each trigger is wrapped in a heading (`headingLevel`, default `h3`) for document outline, and the
headers are arrow-key navigable (ArrowUp/Down wrap, Home/End jump). A `disabled` item can't be opened
or focused.
