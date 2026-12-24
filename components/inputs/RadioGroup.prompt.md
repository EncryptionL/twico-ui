Grouped radio buttons with one controlled value, a group label, and a single hoisted error —
so you don't hand-wire a shared `name` or duplicate the error on every `<Radio>`.

```jsx
import { RadioGroup } from "./RadioGroup";

const [plan, setPlan] = React.useState("pro");
<RadioGroup
  label="Plan"
  value={plan}
  onChange={setPlan}
  options={[
    { value: "free", label: "Free", description: "For hobby projects" },
    { value: "pro", label: "Pro", description: "For teams" },
    { value: "ent", label: "Enterprise", disabled: true },
  ]}
/>

{/* or pass <Radio> children — name/checked/onChange are injected */}
<RadioGroup label="Size" defaultValue="m" orientation="horizontal">
  <Radio value="s" label="Small" />
  <Radio value="m" label="Medium" />
  <Radio value="l" label="Large" />
</RadioGroup>
```

The container is a `role="radiogroup"` named by `label`; `error`/`hint` render once for the whole group
and set `aria-invalid`/`aria-describedby`. Since the radios are real inputs sharing one `name`, the browser
handles roving tabindex + Arrow-key selection natively. Props: `value`/`defaultValue`, `onChange(value)`,
`options` or `children`, `name`, `label`, `hint`, `error`, `orientation`, `disabled`, `required`, `size`, `tone`,
`focusableWhenDisabled`.

`focusableWhenDisabled` is the group-level default for `Radio`'s prop: with `disabled` it keeps the radios
in the tab order (`aria-disabled` instead of the native attribute) so a `Tooltip` explaining why the group
is refused is reachable by keyboard, not only by pointer. It reaches both construction paths — a
`<Radio focusableWhenDisabled>` child and a per-option `focusableWhenDisabled` each override it in **both**
directions. On the `children` path that is the precedence `disabled`/`required`/`size`/`tone` already use;
on the `options` path it is stronger than any neighbour, where `disabled` only composes (`disabled ||
o.disabled`) and `required`/`size`/`tone` have no per-option field at all — so a single
`{ value, disabled: true, focusableWhenDisabled: false }` really does hard-disable that one choice.

```jsx
<Tooltip label="Your plan is fixed for this billing period">
  <RadioGroup label="Plan" value={plan} onChange={setPlan} disabled focusableWhenDisabled options={plans} />
</Tooltip>
```

A caller-supplied `aria-describedby` **merges** with the id of the `hint`/`error` rather than replacing it,
and an `error` forces `aria-invalid="true"` (#644). This matters most for the `Tooltip` example above: while
the tooltip is **closed** its clone passes `aria-describedby: undefined`, and before the fix that still
overrode the group's own id — so the documented pattern on this page detached the hint it was showing.

`focusableWhenDisabled` on the group is a default **forwarded** to the `Radio`s it builds; the group
writes no `aria-disabled` of its own, so the #646 merge rule applies on each `Radio` rather than here.
