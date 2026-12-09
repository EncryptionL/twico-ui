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
reached by keyboard. The toggle stays blocked from pointer and Space, and `onChange` never fires.

```jsx
<Tooltip label="Archived items cannot be selected">
  <Checkbox label="Select Alpha" disabled focusableWhenDisabled />
</Tooltip>
```
