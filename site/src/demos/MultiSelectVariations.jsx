import React from "react";
import { MultiSelect } from "twico-ui";

const fruitOptions = ["Apple", "Banana", "Cherry", "Mango", "Orange", "Pear"];

const stackOptions = [
  {
    group: "Frameworks",
    options: [
      { value: "react", label: "React", description: "UI library" },
      { value: "vue", label: "Vue", description: "Progressive framework" },
      { value: "svelte", label: "Svelte", description: "Compiler-based" },
    ],
  },
  { group: "Tooling", options: ["tailwind", "typescript", "vite"] },
];

function MultiSelectAllProps() {
  const [value, setValue] = React.useState(["react", "tailwind"]);
  return (
    <div style={{ width: 340, maxWidth: "100%" }}>
      <MultiSelect
        label="Tech stack"
        hint="Type to filter; Backspace removes the last chip" // error replaces hint when set
        required
        size="md"
        tone="primary"
        placeholder="Add technologies"
        options={stackOptions}
        value={value} // or defaultValue for uncontrolled
        onChange={setValue}
        clearable
        disabled={false}
        placement="bottom"
        portal
        minWidth={320}
        maxTagCount={4}
        onQueryChange={() => {}}
        onOpenChange={() => {}}
        onFocus={() => {}}
        onKeyDown={() => {}}
      />
    </div>
  );
}

const variations = [
  {
    title: "Basic",
    description: "Plain string options with a placeholder and an uncontrolled default.",
    code: `<MultiSelect
  label="Fruits"
  placeholder="Add fruits"
  options={["Apple", "Banana", "Cherry", "Mango", "Orange", "Pear"]}
  defaultValue={["Apple", "Cherry"]}
/>`,
    render: () => (
      <div style={{ width: 340, maxWidth: "100%" }}>
        <MultiSelect
          label="Fruits"
          placeholder="Add fruits"
          options={fruitOptions}
          defaultValue={["Apple", "Cherry"]}
        />
      </div>
    ),
  },
  {
    title: "Grouped & two-line options",
    description: "Grouped headings with optional descriptions under each label.",
    code: `<MultiSelect
  label="Tech stack"
  placeholder="Add technologies"
  hint="Type to filter, Backspace removes the last chip"
  options={[
    { group: "Frameworks", options: [
      { value: "react", label: "React", description: "UI library" },
      { value: "vue", label: "Vue", description: "Progressive framework" },
      { value: "svelte", label: "Svelte", description: "Compiler-based" },
    ]},
    { group: "Tooling", options: ["tailwind", "typescript", "vite"] },
  ]}
  defaultValue={["react", "tailwind"]}
/>`,
    render: () => (
      <div style={{ width: 340, maxWidth: "100%" }}>
        <MultiSelect
          label="Tech stack"
          placeholder="Add technologies"
          hint="Type to filter, Backspace removes the last chip"
          options={stackOptions}
          defaultValue={["react", "tailwind"]}
        />
      </div>
    ),
  },
  {
    title: "Required with error",
    description: "Marks the field required and shows a validation message.",
    code: `<MultiSelect
  label="Categories"
  required
  error="Pick at least one category"
  placeholder="Choose categories"
  options={["Design", "Engineering", "Marketing", "Sales"]}
/>`,
    render: () => (
      <div style={{ width: 340, maxWidth: "100%" }}>
        <MultiSelect
          label="Categories"
          required
          error="Pick at least one category"
          placeholder="Choose categories"
          options={["Design", "Engineering", "Marketing", "Sales"]}
        />
      </div>
    ),
  },
  {
    title: "Disabled",
    description: "Non-interactive, preserving its selected chips.",
    code: `<MultiSelect
  label="Fruits"
  disabled
  options={["Apple", "Banana", "Cherry", "Mango", "Orange", "Pear"]}
  defaultValue={["Apple", "Mango"]}
/>`,
    render: () => (
      <div style={{ width: 340, maxWidth: "100%" }}>
        <MultiSelect
          label="Fruits"
          disabled
          options={fruitOptions}
          defaultValue={["Apple", "Mango"]}
        />
      </div>
    ),
  },
  {
    title: "Disabled, but still readable from the keyboard",
    description:
      "A disabled input takes no focus, so F2 — the only keyboard route to the \"+N more\" pill — is dead " +
      "exactly where the pill is most useful. focusableWhenDisabled renders aria-disabled + readonly " +
      "instead, so the field keeps its tab stop and its focus ring: Tab to it and press F2. Nothing else " +
      "comes back — the listbox will not open and the value cannot change.",
    code: `<MultiSelect
  label="Fruits"
  disabled
  focusableWhenDisabled
  maxTagCount={2}
  options={["Apple", "Banana", "Cherry", "Mango", "Orange", "Pear"]}
  defaultValue={["Apple", "Mango", "Cherry", "Pear"]}
/>`,
    render: () => (
      <div style={{ width: 340, maxWidth: "100%" }}>
        <MultiSelect
          label="Fruits"
          disabled
          focusableWhenDisabled
          maxTagCount={2}
          options={fruitOptions}
          defaultValue={["Apple", "Mango", "Cherry", "Pear"]}
        />
      </div>
    ),
  },
  {
    title: "Tones",
    description:
      "The tone prop colors the selected chips and focus accent — primary, success, warning, danger, and info.",
    code: `<MultiSelect tone="primary" label="Primary" options={fruitOptions} defaultValue={["Apple", "Cherry"]} />
<MultiSelect tone="success" label="Success" options={fruitOptions} defaultValue={["Apple", "Cherry"]} />
<MultiSelect tone="warning" label="Warning" options={fruitOptions} defaultValue={["Apple", "Cherry"]} />
<MultiSelect tone="danger"  label="Danger"  options={fruitOptions} defaultValue={["Apple", "Cherry"]} />
<MultiSelect tone="info"    label="Info"    options={fruitOptions} defaultValue={["Apple", "Cherry"]} />`,
    render: () => (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: 16,
          width: "100%",
        }}
      >
        {(/** @type {("primary" | "success" | "warning" | "danger" | "info")[]} */ (["primary", "success", "warning", "danger", "info"])).map((tone) => (
          <MultiSelect
            key={tone}
            tone={tone}
            label={tone[0].toUpperCase() + tone.slice(1)}
            placeholder="Add fruits"
            options={fruitOptions}
            defaultValue={["Apple", "Cherry"]}
          />
        ))}
      </div>
    ),
  },
  {
    title: "Custom option rendering",
    description:
      "Add `icon` (leading) and/or `hint` (trailing, muted) to an option for a lift with no custom render, or pass `renderOption(option, { selected, active })` to own the row body entirely — twico keeps the row chrome including the selection checkbox, plus keyboard nav and ARIA. Custom/variable-height rows disable `virtualized`.",
    code: `const envs = [
  { value: "prod", label: "Production", icon: "🔴", hint: "live" },
  { value: "stg", label: "Staging", icon: "🟡", hint: "qa" },
  { value: "dev", label: "Development", icon: "🟢", hint: "local" },
];

{/* lightweight: option icon + hint */}
<MultiSelect label="Environments" options={envs} defaultValue={["stg"]} />

{/* full control: renderOption owns the body (checkbox/nav/ARIA stay) */}
<MultiSelect
  label="Environments (renderOption)"
  options={envs}
  defaultValue={["stg", "dev"]}
  renderOption={(o, { selected }) => (
    <span style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: selected ? 700 : 500 }}>
      <span>{o.icon}</span>{o.label}
    </span>
  )}
/>`,
    render: () => {
      const envs = [
        { value: "prod", label: "Production", icon: "🔴", hint: "live" },
        { value: "stg", label: "Staging", icon: "🟡", hint: "qa" },
        { value: "dev", label: "Development", icon: "🟢", hint: "local" },
      ];
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, width: 340, maxWidth: "100%" }}>
          <MultiSelect label="Environments" options={envs} defaultValue={["stg"]} />
          <MultiSelect
            label="Environments (renderOption)"
            options={envs}
            defaultValue={["stg", "dev"]}
            renderOption={(o, { selected }) => (
              <span style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: selected ? 700 : 500 }}>
                <span>{o.icon}</span>{o.label}
              </span>
            )}
          />
        </div>
      );
    },
  },
  {
    title: "Collapsed chips",
    description: 'maxTagCount keeps the field one line tall: the first N selections stay as chips and the rest collapse into a "+K more" pill. Every route in reaches the hidden labels — tap or click the pill to expand the whole list in place (it becomes "Show less"), hover it for the same list as a tooltip, and the full selection is published as the field\'s accessible description, so a screen reader reads "5 selected: Apple, Banana, Cherry, Mango, Orange" rather than stopping at the pill. The pill is not a tab stop: the text input stays the control\'s only one.',
    code: `<MultiSelect
  label="Fruits"
  maxTagCount={2}
  options={["Apple", "Banana", "Cherry", "Mango", "Orange", "Pear"]}
  defaultValue={["Apple", "Banana", "Cherry", "Mango", "Orange"]}
/>`,
    render: () => (
      <div style={{ width: 340, maxWidth: "100%" }}>
        <MultiSelect
          label="Fruits"
          maxTagCount={2}
          options={fruitOptions}
          defaultValue={["Apple", "Banana", "Cherry", "Mango", "Orange"]}
        />
      </div>
    ),
  },
  {
    title: "A value with no matching option",
    description: "options is the option pool and the label lookup, not the gate on what may be selected. A value with no matching option still renders — as a chip labelled with the raw value — so a selection restored from storage, or one whose option has since been retired, stays visible and removable instead of vanishing while the form still submits it. Chips follow value order.",
    code: `// "ember" is not in options - it still shows, labelled with its raw value
<MultiSelect
  label="Tech stack"
  options={stackOptions}
  defaultValue={["react", "ember"]}
/>`,
    render: () => (
      <div style={{ width: 340, maxWidth: "100%" }}>
        <MultiSelect
          label="Tech stack"
          options={stackOptions}
          defaultValue={["react", "ember"]}
        />
      </div>
    ),
  },
  {
    title: "All props",
    description:
      "Every MultiSelect-specific prop in one place — label/hint (error replaces hint), required, size, tone, placeholder, grouped options, controlled value + onChange, clearable, disabled, placement, portal, minWidth, maxTagCount, the onQueryChange/onOpenChange reporters, plus the composed onFocus and onKeyDown handlers. The value is controlled here; swap in defaultValue for an uncontrolled field.",
    code: `const [value, setValue] = React.useState(["react", "tailwind"]);

<MultiSelect
  label="Tech stack"
  hint="Type to filter; Backspace removes the last chip" // error replaces hint when set
  required
  size="md"             // sm | md | lg
  tone="primary"        // primary | success | warning | danger | info | neutral
  placeholder="Add technologies"
  options={[
    { group: "Frameworks", options: [
      { value: "react", label: "React", description: "UI library" },
      { value: "vue", label: "Vue", description: "Progressive framework" },
      { value: "svelte", label: "Svelte", description: "Compiler-based" },
    ]},
    { group: "Tooling", options: ["tailwind", "typescript", "vite"] },
  ]}
  value={value}         // or defaultValue for uncontrolled
  onChange={setValue}
  clearable
  disabled={false}
  focusableWhenDisabled={false} // true keeps a disabled field focusable, so F2 still reaches the pill
  placement="bottom"    // bottom | top
  portal                // false renders the dropdown inline
  minWidth={320}        // min popover width in px when portaled
  maxTagCount={4}       // collapse chips past 4 into a "+K more" pill (tap to expand)
  onQueryChange={(q, reason) => {}} // "input" | "select" | "clear" | "close"
  onOpenChange={(open) => {}}
  onFocus={(e) => {}}   // runs before the field's open-on-focus
  onKeyDown={(e) => {}} // runs before the field's keyboard nav
/>`,
    render: () => <MultiSelectAllProps />,
  },
];

export default variations;
