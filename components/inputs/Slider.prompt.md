Range slider with filled track, value bubble while dragging, optional ticks, and keyboard support.

```jsx
import { Slider } from "./Slider";

const [vol, setVol] = React.useState(40);
<Slider label="Volume" value={vol} onChange={setVol} />
<Slider label="Price" min={0} max={1000} step={50} showTicks
  formatValue={(v) => `$${v}`} defaultValue={250} />

{/* dual-thumb range: a tuple value (or range) enables two thumbs; onChange emits [lo, hi] */}
<Slider label="Budget" value={[200, 800]} min={0} max={1000} step={50} onChange={setRange} />

{/* editable: type an exact value (two inputs in range mode), synced with the thumbs */}
<Slider label="Budget" defaultValue={[200, 800]} min={0} max={1000} step={50} editable />
```

Props: `value`/`defaultValue` (a `[number, number]` tuple — or `range` — enables **dual-thumb range mode**),
`editable` (typed numeric input(s) in the header, synced with the thumbs; commit on blur/Enter, ArrowUp/Down step),
`min`, `max`, `step`, `pageStep`, `precision`, `showValue`, `showTicks`, `formatValue`, `getAriaValueText`
(announce a node `formatValue` to AT), `name` (hidden form field — two sharing the name in range mode, and
a `disabled` Slider submits neither), `disabled`.
`tone` sets the color intent (primary · success · warning · danger · info · neutral, default primary).
Values are clamped into `[min, max]`. Keyboard: ←/→/↑/↓ step, PageUp/PageDown large-step, Home/End to ends.

A caller-supplied `aria-describedby` **merges** with the id of the `hint`/`error`, and both it and
`aria-invalid` are written on the element that takes **focus** — not on the root that `{...rest}` lands
on (#647). Before that fix the caller's value reached a `role`-less wrapper where assistive tech never
read it, and an `error` plus `aria-invalid="false"` put the two values on different elements.
