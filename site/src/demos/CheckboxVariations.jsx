import React from "react";
import { Checkbox, Tooltip } from "twico-ui";

function CheckboxAllProps() {
  const [checked, setChecked] = React.useState(true);
  return (
    <Checkbox
      label="Email notifications"
      description="Get a summary of new activity every morning"
      indeterminate={false}
      size="md"                    // sm | md | lg
      tone="success"               // primary | success | warning | danger | info | neutral
      checked={checked}            // or defaultChecked for uncontrolled
      onChange={(e) => setChecked(e.target.checked)}
      required={false}
      disabled={false}
      focusableWhenDisabled={false}  // true + disabled: stays focusable so a Tooltip reason is reachable
      error={undefined}            // a string here replaces nothing — it adds a red message below + tints the box
    />
  );
}

const variations = [
  {
    title: "Basic states",
    description: "Unchecked, checked, and the mixed (indeterminate) dash.",
    code: `<Checkbox label="Unchecked" />
<Checkbox label="Checked" defaultChecked />
<Checkbox label="Indeterminate" indeterminate />`,
    render: () => (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <Checkbox label="Unchecked" />
        <Checkbox label="Checked" defaultChecked />
        <Checkbox label="Indeterminate" indeterminate />
      </div>
    ),
  },
  {
    title: "With description",
    description: "A secondary line of helper text under the label.",
    code: `<Checkbox
  label="Notifications"
  description="Get email alerts for new activity"
  defaultChecked
/>`,
    render: () => (
      <div style={{ width: 340, maxWidth: "100%" }}>
        <Checkbox
          label="Notifications"
          description="Get email alerts for new activity"
          defaultChecked
        />
      </div>
    ),
  },
  {
    title: "Sizes",
    description: "Two sizes for dense or comfortable layouts.",
    code: `<Checkbox size="sm" label="Small" defaultChecked />
<Checkbox size="md" label="Medium" defaultChecked />`,
    render: () => (
      <>
        <Checkbox size="sm" label="Small" defaultChecked />
        <Checkbox size="md" label="Medium" defaultChecked />
      </>
    ),
  },
  {
    title: "Disabled",
    description: "Non-interactive, in both unchecked and checked states.",
    code: `<Checkbox label="Disabled" disabled />
<Checkbox label="Disabled checked" defaultChecked disabled />`,
    render: () => (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <Checkbox label="Disabled" disabled />
        <Checkbox label="Disabled checked" defaultChecked disabled />
      </div>
    ),
  },
  {
    title: "Tones",
    description: "Recolor the checked state with any of the six semantic intents.",
    code: `<Checkbox tone="success" label="Success" defaultChecked />
<Checkbox tone="danger" label="Danger" defaultChecked />`,
    render: () => (
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <Checkbox tone="primary" label="Primary" defaultChecked />
        <Checkbox tone="success" label="Success" defaultChecked />
        <Checkbox tone="warning" label="Warning" defaultChecked />
        <Checkbox tone="danger" label="Danger" defaultChecked />
        <Checkbox tone="info" label="Info" defaultChecked />
      </div>
    ),
  },
  {
    title: "Refused, with a reason (#585)",
    description:
      "focusableWhenDisabled keeps a disabled checkbox in the tab order - it renders aria-disabled rather than the native attribute - so the Tooltip saying why is reachable by keyboard. Tab through these two: focus lands on Alpha and skips Beta, and neither one can be ticked. Radio and Switch take the same prop.",
    code: `<Tooltip label="Archived items cannot be selected" placement="right">
  <Checkbox label="Select Alpha" disabled focusableWhenDisabled />
</Tooltip>

{/* Native disabled: dimmed identically, but Tab skips it and the reason is pointer-only. */}
<Tooltip label="Archived items cannot be selected" placement="right">
  <Checkbox label="Select Beta" disabled />
</Tooltip>`,
    render: () => (
      <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
        <Tooltip label="Archived items cannot be selected" placement="right">
          <Checkbox label="Select Alpha" disabled focusableWhenDisabled />
        </Tooltip>
        <Tooltip label="Archived items cannot be selected" placement="right">
          <Checkbox label="Select Beta" disabled />
        </Tooltip>
      </div>
    ),
  },
  {
    title: "All props",
    description:
      "Every Checkbox-specific prop in one place: label, description, indeterminate, size, tone, the controlled checked + onChange pair, required, disabled, and error.",
    code: `const [checked, setChecked] = React.useState(true);

<Checkbox
  label="Email notifications"
  description="Get a summary of new activity every morning"
  indeterminate={false}
  size="md"                    // sm | md | lg
  tone="success"               // primary | success | warning | danger | info | neutral
  checked={checked}            // or defaultChecked for uncontrolled
  onChange={(e) => setChecked(e.target.checked)}
  required={false}
  disabled={false}
  focusableWhenDisabled={false} // with disabled: stays focusable so a Tooltip reason is reachable
  error={undefined}            // pass a string to show a red message below + tint the box
/>`,
    render: () => <CheckboxAllProps />,
  },
];

export default variations;
