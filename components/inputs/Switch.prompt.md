Toggle switch with a springy thumb, for instant on/off settings.

```jsx
import { Switch } from "./Switch";

<Switch label="Dark mode" defaultChecked />
<Switch label="Email notifications" description="Send me product updates" />
```

Props: `label`, `description`, `size` (sm/md/lg), `focusableWhenDisabled`, plus native checkbox
attrs (role=switch).

`tone` sets the color intent (primary · success · warning · danger · info · neutral, default primary).

`focusableWhenDisabled` keeps a disabled control in the tab order — it renders `aria-disabled`
instead of the native attribute — so a `Tooltip` explaining *why* the control is refused can be
reached by keyboard. The toggle stays blocked from pointer and Space, and `onChange` never fires.

```jsx
<Tooltip label="Archived items cannot be selected">
  <Switch label="Select Alpha" disabled focusableWhenDisabled />
</Tooltip>
```
