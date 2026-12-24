Custom select with a rounded popover (replaces the native browser dropdown).
Supports grouped options and two-line (title + subtitle) options.

```jsx
import { Select } from "./Select";

const [v, setV] = React.useState(null);
<Select
  label="Assignee"
  placeholder="Pick a teammate"
  value={v}
  onChange={setV}
  options={[
    { group: "Design", options: [
      { value: "ada", label: "Ada Park", description: "Product designer" },
      { value: "sam", label: "Sam Lee", description: "Brand designer" },
    ]},
    { group: "Engineering", options: [
      { value: "jo", label: "Jo Kim", description: "Frontend" },
    ]},
  ]}
/>
```

A `value` with no matching option renders the raw value rather than falling back to the placeholder —
`options` is a label lookup, so a value that arrives before its options load, or from a row the list no
longer carries, still shows (and `clearable` still clears it). Pass `null` or `""` for "nothing selected".

Options: strings, `{value,label,description}`, or `{group,options}` groups. An option may set
`disabled` (skipped by keyboard nav, not selectable). More props: `name` (hidden form field — a
`disabled` Select submits nothing, as a disabled control does natively), `focusableWhenDisabled` (keep a
disabled trigger in the tab order via `aria-disabled`, so a `Tooltip` giving the reason is reachable by
keyboard — the menu still never opens and no key changes the value),
`loading` (spinner row), `emptyText`, `matchTriggerWidth={false}` (size the popover to its content alone,
dropping the trigger-width floor — the menu may end up narrower than the trigger). By default the menu is at
least as wide as the trigger and grows to the widest option, so a label is never ellipsised in the menu.
Keyboard: ↑/↓ move, Enter select, Esc close, and printable characters type-ahead-jump on the closed trigger.
The trigger is the APG select-only combobox — `role="combobox"` with `aria-haspopup="listbox"`, as
MUI's Select is too — so query it by the **combobox** role, not by `button`. Give it a `label` (or
`aria-label`): that role takes its name from the label, not from the selected value. A host-language
`<label htmlFor>` or a wrapping `<label>` works too - the component checks the DOM and only names
itself after the `placeholder` when nothing else names it, so its fallback can never override yours.
`tone` ("primary" | "success" | "warning" | "danger" | "info" | "neutral", default "primary") sets the focus/open border and ring color.
For very long lists set `virtualized` (with optional `overscan`, default 8) to render only the visible option slice; keyboard nav still scrolls unrendered options into view.
Richer options: an option may add `icon` (leading node) and/or `hint` (trailing muted node). For full control pass
`renderOption(option, { selected, active }) => node` — twico keeps the row chrome (keyboard nav, ARIA, selected checkmark),
you own the body. `renderOption` takes precedence over `icon`/`hint` and disables `virtualized` (custom rows aren't a fixed height).

A caller-supplied `aria-describedby` **merges** with the id of the `hint`/`error` rather than replacing it,
and an `error` forces `aria-invalid="true"` — so wrapping a Select in a `Tooltip` keeps its hint announced
in both tooltip states (#644). Before that fix it replaced them, and the damage was invisible: a closed
`Tooltip` clones its child with `aria-describedby: undefined`, which still won.

`aria-disabled` follows the same rule (#646): `disabled focusableWhenDisabled` forces `"true"` and a
caller cannot switch it off, while a caller's own value still passes through on a control twico is not
refusing. The disabled *appearance* keys on `data-disabled`, computed from the prop — so passing
`aria-disabled="true"` by hand no longer makes an operable Select look disabled.
