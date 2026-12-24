Searchable single-select, MUI-Autocomplete style — type directly in the field
to filter; the overlay shows only options. Supports groups + two-line options.

A `value` with no matching option shows the raw value rather than an empty field. `onInputChange` is
**typing only**; `onQueryChange(query, reason)` also reports the pick, the close and the `defaultQuery`
seed, and `onOpenChange` reports every open/close.

```jsx
import { Combobox } from "./Combobox";

const [country, setCountry] = React.useState(null);
<Combobox
  label="Country"
  placeholder="Search a country"
  clearable
  value={country}
  onChange={setCountry}
  options={[
    { group: "Asia", options: [
      { value: "id", label: "Indonesia", description: "Jakarta" },
      { value: "jp", label: "Japan", description: "Tokyo" },
    ]},
    { group: "Europe", options: [
      { value: "de", label: "Germany", description: "Berlin" },
    ]},
  ]}
/>
```

Props: `options` (strings / {value,label,description} / {group,options}), `value`/`defaultValue`,
`onChange`, `placeholder`, `clearable`, `size`, plus field props. Keyboard: ↑/↓, Enter, Esc; Backspace on an
empty input clears the selection. For **async/remote** options pass `onInputChange` (raw query — debounce it),
`filter={false}` (skip client filtering of server-ranked results), and `loading`. An option may set `disabled`;
`name` submits the value via a hidden form field, and a `disabled` Combobox submits nothing, as a disabled
control does natively; `focusableWhenDisabled` keeps a disabled field in the tab order via `aria-disabled`
plus `readonly`, so a `Tooltip` giving the reason is reachable by keyboard (the menu still never opens and
the query cannot change); `emptyText` customizes the no-results text.
For very long client-side lists set `virtualized` (optional `overscan`, default 8) to render only the visible slice;
prefer the async `onInputChange` + `filter={false}` path for server-backed sets.
Set `wrapOptions` to let long labels/descriptions wrap onto multiple lines instead of truncating to one line — handy
when options share a long common prefix and differ only in a tail that would otherwise be cut off. It takes precedence
over `virtualized` (wrapped rows aren't a fixed height).

Richer options: an option may add `icon` (leading node) and/or `hint` (trailing muted node, e.g. a shortcut or count)
for a quick lift with no custom render. For full control pass `renderOption(option, { selected, active }) => node` — twico
still owns the row chrome (keyboard nav, ARIA `aria-selected`/active state, and the clear affordance), you own the body.
`renderOption` takes precedence over `icon`/`hint` and, like `wrapOptions`, disables `virtualized` (custom rows aren't a fixed height).

`tone` (`primary` | `success` | `warning` | `danger` | `info` | `neutral`, default `primary`) recolors the focus/open border and ring accent.

As a **cell editor** (or any host that stages the typed query): `defaultQuery` seeds the search box each time the menu
opens (caret at the end) without emitting an `onInputChange`. It is the search **text** (matched against option
labels/descriptions, not the option `value`), so to pre-fill on the current selection for a one-character correction
pass its label (e.g. `"Japan"`, not `"jp"`). `onOpenChange(open)` fires on every open↔close transition — including the
silent `close()` (chevron, Escape, outside click) that resets the typed query — so the host can withdraw whatever it
staged when the control drops it.

A caller-supplied `aria-describedby` **merges** with the id of the `hint`/`error` rather than replacing it,
and an `error` forces `aria-invalid="true"` (#644) — so a `Tooltip` around the field keeps the hint
announced in both tooltip states, as it always did on `Input` and the other seven controls.

`aria-disabled` and `readOnly` follow the same rule (#646): `disabled focusableWhenDisabled` forces both
and a caller cannot switch either off, while `readOnly` still works as an ordinary prop on an enabled
field. The chevron refuses on `disabled` too — before #648 it focused the field and painted the focus
ring on a control that refuses everything.
