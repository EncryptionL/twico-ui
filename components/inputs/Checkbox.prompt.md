Checkbox with an animated checkmark, optional description, and indeterminate state.

```jsx
import { Checkbox } from "./Checkbox";

<Checkbox label="Subscribe to updates" defaultChecked />
<Checkbox label="Select all" indeterminate />
<Checkbox label="Notifications" description="Get email alerts for new activity" />
```

`tone` sets the color intent (primary · success · warning · danger · info · neutral, default primary).

Props: `label`, `description`, `indeterminate`, `size` (sm/md/lg), `tone`, `focusableWhenDisabled`,
plus native checkbox attrs.

`focusableWhenDisabled` keeps a disabled control in the tab order — it renders `aria-disabled`
instead of the native attribute — so a `Tooltip` explaining *why* the control is refused can be
reached by keyboard. The toggle stays blocked from pointer and Space, and `onChange` never fires. The
`name` goes out with the native `disabled` too, so a soft-disabled checkbox submits nothing — two
checkboxes sharing a name are independent, so withholding it costs nothing here. (`Radio` is the one
control that keeps its name, and is still submitted.)

```jsx
<Tooltip label="Archived items cannot be selected">
  <Checkbox label="Select Alpha" disabled focusableWhenDisabled />
</Tooltip>
```

An `error` forces `aria-invalid="true"` and its id **merges** into a caller's `aria-describedby`. With
no `error`, a caller's `aria-invalid` now passes through instead of being discarded (#647) — before that
a host could not mark this control invalid from outside at all. `aria-disabled` follows the same rule
(#646): a soft-disabled control forces `"true"`, and a caller's own value still passes through where
twico is not refusing, which is what `CardGrid` relies on for a refused card.
