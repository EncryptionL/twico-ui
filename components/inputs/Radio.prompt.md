Radio button. Group several with a shared `name`.

```jsx
import { Radio } from "./Radio";

<Radio name="plan" value="free" label="Free" defaultChecked />
<Radio name="plan" value="pro" label="Pro" description="$12 / month" />
```

Props: `label`, `description`, `size` (sm/md/lg), `focusableWhenDisabled`, plus native radio attrs.

`tone` sets the color intent (primary · success · warning · danger · info · neutral, default primary).

`focusableWhenDisabled` keeps a disabled control in the tab order — it renders `aria-disabled`
instead of the native attribute — so a `Tooltip` explaining *why* the control is refused can be
reached by keyboard. The toggle stays blocked from pointer and Space, and `onChange` never fires. Radio
is the **one** control that keeps its `name` while soft-disabled, so a *checked* one is still submitted:
the browser keys radio-group exclusivity and Arrow-key membership on that name, and withholding it would
leave two radios checked at once. `Checkbox` and `Switch` have neither property and submit nothing.
Use `RadioGroup`'s own `focusableWhenDisabled` to set this for a whole group.

```jsx
<Tooltip label="Archived items cannot be selected">
  <Radio label="Select Alpha" disabled focusableWhenDisabled />
</Tooltip>
```

An `error` forces `aria-invalid="true"` and its id **merges** into a caller's `aria-describedby`. With
no `error`, a caller's `aria-invalid` now passes through instead of being discarded (#647) — before that
a host could not mark this control invalid from outside at all. `aria-disabled` follows the same rule
(#646): a soft-disabled control forces `"true"`, and a caller's own value still passes through where
twico is not refusing, which is what `CardGrid` relies on for a refused card.
