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
reached by keyboard. The toggle stays blocked from pointer and Space, and `onChange` never fires. The
`name` goes out with the native `disabled` too, so a soft-disabled switch submits nothing — a Switch is
a checkbox with `role="switch"` and has no group keyed on its name. (`Radio` is the one control that
keeps its name, and is still submitted.)

```jsx
<Tooltip label="Archived items cannot be selected">
  <Switch label="Select Alpha" disabled focusableWhenDisabled />
</Tooltip>
```

An `error` forces `aria-invalid="true"` and its id **merges** into a caller's `aria-describedby`. With
no `error`, a caller's `aria-invalid` now passes through instead of being discarded (#647) — before that
a host could not mark this control invalid from outside at all. `aria-disabled` follows the same rule
(#646): a soft-disabled control forces `"true"`, and a caller's own value still passes through where
twico is not refusing, which is what `CardGrid` relies on for a refused card.
