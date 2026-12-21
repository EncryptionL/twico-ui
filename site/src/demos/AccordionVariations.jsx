import React from "react";
import { Accordion, Card, Text } from "twico-ui";

const HelpIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" /><path d="M12 17h.01" /></svg>
);
const ShieldIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
);
const SparkleIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" /></svg>
);

const faq = [
  { value: "a", label: "Is Twico UI free?", content: "Yes — MIT licensed, forever." },
  { value: "b", label: "Does it support dark mode?", content: "Out of the box." },
  { value: "c", label: "Can I open multiple panels?", content: "Set the multiple prop to true." },
];

function AccordionAllProps() {
  const [open, setOpen] = React.useState(["help"]);
  return (
    <div style={{ width: 480, maxWidth: "100%" }}>
      <Accordion
        multiple
        size="md"
        variant="outline"
        inset
        open={open}
        onOpenChange={setOpen}
        items={[
          { value: "help", label: "Getting started", content: "Install with npm and import the component you need.", icon: <HelpIcon /> },
          { value: "security", label: "Security", content: "No CDNs, SSR-safe, zero runtime dependencies.", icon: <ShieldIcon /> },
          { value: "motion", label: "Motion & polish", content: "Smooth height animation with token-driven easing.", icon: <SparkleIcon /> },
        ]}
      />
    </div>
  );
}

const variations = [
  {
    title: "Single (default)",
    description: "Only one panel can be open at a time — opening one closes the others.",
    code: `<Accordion
  items={[
    { value: "a", label: "Is Twico UI free?", content: "Yes — MIT licensed, forever." },
    { value: "b", label: "Does it support dark mode?", content: "Out of the box." },
    { value: "c", label: "Can I open multiple panels?", content: "Set the multiple prop to true." },
  ]}
/>`,
    render: () => (
      <div style={{ width: 480, maxWidth: "100%" }}>
        <Accordion items={faq} />
      </div>
    ),
  },
  {
    title: "Multiple open",
    description: "With multiple, any number of panels can stay expanded simultaneously.",
    code: `<Accordion
  multiple
  items={[
    { value: "a", label: "Is Twico UI free?", content: "Yes — MIT licensed, forever." },
    { value: "b", label: "Does it support dark mode?", content: "Out of the box." },
    { value: "c", label: "Can I open multiple panels?", content: "Set the multiple prop to true." },
  ]}
/>`,
    render: () => (
      <div style={{ width: 480, maxWidth: "100%" }}>
        <Accordion multiple items={faq} />
      </div>
    ),
  },
  {
    title: "Open on first render",
    description: "Use defaultOpen to expand chosen panels uncontrolled when the accordion mounts.",
    code: `<Accordion
  multiple
  defaultOpen={["a", "c"]}
  items={[
    { value: "a", label: "Is Twico UI free?", content: "Yes — MIT licensed, forever." },
    { value: "b", label: "Does it support dark mode?", content: "Out of the box." },
    { value: "c", label: "Can I open multiple panels?", content: "Set the multiple prop to true." },
  ]}
/>`,
    render: () => (
      <div style={{ width: 480, maxWidth: "100%" }}>
        <Accordion multiple defaultOpen={["a", "c"]} items={faq} />
      </div>
    ),
  },
  {
    title: "With icons",
    description: "Each item can carry an optional icon rendered before its label.",
    code: `<Accordion
  defaultOpen={["help"]}
  items={[
    { value: "help", label: "Getting started", content: "Install with npm and import the component you need.", icon: <HelpIcon /> },
    { value: "security", label: "Security", content: "No CDNs, SSR-safe, zero runtime dependencies.", icon: <ShieldIcon /> },
    { value: "motion", label: "Motion & polish", content: "Smooth height animation with token-driven easing.", icon: <SparkleIcon /> },
  ]}
/>`,
    render: () => (
      <div style={{ width: 480, maxWidth: "100%" }}>
        <Accordion
          defaultOpen={["help"]}
          items={[
            { value: "help", label: "Getting started", content: "Install with npm and import the component you need.", icon: <HelpIcon /> },
            { value: "security", label: "Security", content: "No CDNs, SSR-safe, zero runtime dependencies.", icon: <ShieldIcon /> },
            { value: "motion", label: "Motion & polish", content: "Smooth height animation with token-driven easing.", icon: <SparkleIcon /> },
          ]}
        />
      </div>
    ),
  },
  {
    title: "Sizes",
    description: "size scales the trigger and the panel padding together. md is the default; sm is for a disclosure nested inside a card, where md spends about 54px of height saying one line; lg suits a standalone FAQ that is the page.",
    code: `<Accordion size="sm" items={faq} />
<Accordion size="md" items={faq} />   // default
<Accordion size="lg" items={faq} />`,
    render: () => (
      <div style={{ display: "grid", gap: 16, width: 480, maxWidth: "100%" }}>
        {["sm", "md", "lg"].map((s) => (
          <div key={s}>
            <Text size="sm" tone="muted" style={{ marginBottom: 6 }}>size="{s}"</Text>
            <Accordion size={s} items={faq.slice(0, 2)} />
          </div>
        ))}
      </div>
    ),
  },
  {
    title: "Ghost - no chrome",
    description: 'variant="ghost" drops the border, the rounded corners and the surface background, leaving only the triggers and the divider between them. Use it when the accordion already sits inside a card or a sidebar, so the frame is not drawn twice.',
    code: `<Card title="Shipping">
  <Accordion variant="ghost" size="sm" items={faq} />
</Card>`,
    render: () => (
      <div style={{ width: 480, maxWidth: "100%" }}>
        <Card title="Shipping">
          <Accordion variant="ghost" size="sm" items={faq} />
        </Card>
      </div>
    ),
  },
  {
    title: "Flush inside a padded container",
    description: 'A ghost accordion lives inside something that already pads its own content, so the trigger\'s inline padding is double padding: the label indents past the card title above it. inset={false} drops the inline padding only — the block padding, which is the hit area, stays — so the label, the chevron and the panel body all line up with the rest of the card. Compare the two below.',
    code: `<Card title="Shipping" padding="sm">
  {/* default: the label sits one padding step in from the title */}
  <Accordion variant="ghost" size="sm" items={faq} />
</Card>

<Card title="Shipping" padding="sm">
  {/* inset={false}: the label lines up with the title */}
  <Accordion variant="ghost" size="sm" inset={false} items={faq} />
</Card>`,
    render: () => (
      <div style={{ display: "flex", flexDirection: "column", gap: 16, width: 480, maxWidth: "100%" }}>
        <div>
          <Text size="xs" tone="muted" style={{ display: "block", marginBottom: 6 }}>Default — indented past the title</Text>
          <Card title="Shipping" padding="sm">
            <Accordion variant="ghost" size="sm" items={faq} />
          </Card>
        </div>
        <div>
          <Text size="xs" tone="muted" style={{ display: "block", marginBottom: 6 }}>inset={"{false}"} — flush with the title</Text>
          <Card title="Shipping" padding="sm">
            <Accordion variant="ghost" size="sm" inset={false} items={faq} />
          </Card>
        </div>
      </div>
    ),
  },
  {
    title: "All props",
    description: "Every Accordion-specific prop in one place — items (with value/label/content/icon), multiple, size, variant, inset, and the controlled open + onOpenChange pair (use defaultOpen instead for uncontrolled open-on-mount).",
    code: `const [open, setOpen] = React.useState(["help"]);

<Accordion
  multiple                       // allow several panels open at once
  size="md"                      // sm | md | lg - trigger + panel padding
  variant="outline"              // outline | ghost - ghost drops the frame
  inset                          // false drops the INLINE padding (hit area stays)
  open={open}                    // controlled open values...
  onOpenChange={setOpen}         // ...paired with onOpenChange
  // defaultOpen={["help"]}      // or defaultOpen for uncontrolled open-on-mount
  items={[
    { value: "help", label: "Getting started", content: "Install with npm and import the component you need.", icon: <HelpIcon /> },
    { value: "security", label: "Security", content: "No CDNs, SSR-safe, zero runtime dependencies.", icon: <ShieldIcon /> },
    { value: "motion", label: "Motion & polish", content: "Smooth height animation with token-driven easing.", icon: <SparkleIcon /> },
  ]}
/>`,
    render: () => <AccordionAllProps />,
  },
];

export default variations;
