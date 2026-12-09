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
reached by keyboard. The toggle stays blocked from pointer and Space, and `onChange` never fires.

```jsx
<Tooltip label="Archived items cannot be selected">
  <Radio label="Select Alpha" disabled focusableWhenDisabled />
</Tooltip>
```
