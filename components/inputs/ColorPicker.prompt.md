Color picker — saturation/value square, hue slider, hex input, and preset swatches.

```jsx
import { ColorPicker } from "./ColorPicker";

const [color, setColor] = React.useState("#6366F1");
<ColorPicker label="Brand color" value={color} onChange={setColor} />
<ColorPicker defaultValue="#14B8A6" presets={["#6366F1","#14B8A6","#F43F5E"]} />
```

Props: `value`/`defaultValue` (hex), `presets` (hex[]), `alpha` (adds an alpha slider and emits 8-digit
`#RRGGBBAA`), `onChange(hex)`. The hex input accepts `#RGB`/`#RRGGBB` (and `#RRGGBBAA` when `alpha`), flags
invalid input via `aria-invalid`, and reverts on blur. Opens a popover; closes on outside-click / Esc. Set
`tone` to recolor the hex input's focus accent. Focus is trapped in the popover (aria-modal).

A caller-supplied `aria-describedby` **merges** with the id of the `hint`/`error`, and both it and
`aria-invalid` are written on the element that takes **focus** — not on the root that `{...rest}` lands
on (#647). Before that fix the caller's value reached a `role`-less wrapper where assistive tech never
read it, and an `error` plus `aria-invalid="false"` put the two values on different elements.
