Multi-select, MUI-Autocomplete style — type among the chips to filter; the
overlay shows checkable options. Supports groups + two-line options.

`options` is the option *pool* and a label *lookup*; `value` is what gets displayed. It need not contain
an option for every selected value — one that is missing renders as a chip labelled with its raw value
rather than vanishing. Chips render in `value` order. `onInputChange` is **typing only**; use
`onQueryChange(query, reason)` to also see the clears the component makes itself (a pick, Escape,
click-away, Clear-all).

```jsx
import { MultiSelect } from "./MultiSelect";

const [tags, setTags] = React.useState(["react", "tailwind"]);
<MultiSelect
  label="Tech stack"
  placeholder="Add technologies"
  value={tags}
  onChange={setTags}
  options={[
    { group: "Frameworks", options: [
      { value: "react", label: "React", description: "UI library" },
      { value: "vue", label: "Vue", description: "Progressive framework" },
    ]},
    { group: "Tooling", options: ["tailwind", "typescript"] },
  ]}
/>
```

Props: `options` (strings / {value,label,description} / {group,options}; an option may set `disabled`),
`value`/`defaultValue` (string[]), `onChange(values)`, `max` (cap selections — over-cap options disable),
`maxTagCount` (collapse chips to a "+N more" pill — tap or click it to expand the full list in place, press
`F2` on the focused field to do the same from the keyboard, hover for the `title`, and the whole selection is
in the field's `aria-describedby`), `name` (one hidden form field per value; a `disabled` field submits
none of them, `focusableWhenDisabled` included — the prop buys keyboard reach to the pill, not a live
field), `loading`, `emptyText`,
plus field props. Backspace on empty input removes the last chip; `F2` toggles the `+N more` pill (the pill is
not a tab stop, so the key is on the input; inert when nothing is hidden, and unavailable while `disabled`,
where a disabled input takes no focus — add `focusableWhenDisabled` to get it back, which swaps the native
`disabled` for `aria-disabled` + `readonly` so the field still focuses but still cannot be changed - pair it
with `maxTagCount`, since without a pill to open the prop warns and only adds a dead tab stop); chip
remove buttons are out of the tab order. Disabling a field also closes an open listbox, but leaves an
expanded `+N more` pill expanded: the selection stays readable, only the operable surface shuts.
For very long lists set `virtualized` (optional `overscan`, default 8) to render only the visible option slice.
Richer options: an option may add `icon` (leading node) and/or `hint` (trailing muted node). For full control pass
`renderOption(option, { selected, active }) => node` — twico keeps the row chrome including the selection checkbox,
you own the body. `renderOption` takes precedence over `icon`/`hint` and disables `virtualized` (custom rows aren't a fixed height).
Set `tone` (`primary` default, `success`/`warning`/`danger`/`info`/`neutral`) to recolor the focus/open accent.

`aria-disabled` and `readOnly` are merges written after `{...rest}` (#646): `disabled
focusableWhenDisabled` forces both and a caller cannot switch either off. Until 1.67 a caller could,
which let a field that refuses every interaction announce itself enabled.
