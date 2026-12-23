// AUTO-GENERATED — gen-docs.mjs (component reference) then enrich-props.mjs (inherited DOM props). Do not edit by hand.
export const components = [
  {
    "name": "AppShell",
    "slug": "app-shell",
    "group": "Layout",
    "importName": "AppShell",
    "summary": "Full-height application shell: a fixed sidebar beside a scrollable content area with an optional fixed topbar. The content fills the remaining width and scrolls independently, so the sidebar and header stay put.",
    "propsRows": [
      {
        "prop": "sidebar",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "The sidebar element (e.g. a Sidebar), rendered full-height on the inline-start side of the shell."
      },
      {
        "prop": "header",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Topbar content in a fixed header above the content; a flex row with space-between, so pass a left and a right group."
      },
      {
        "prop": "children",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Main content; fills the remaining space and scrolls independently of the fixed sidebar and header."
      },
      {
        "prop": "height",
        "type": "string | number",
        "required": false,
        "default": "\"100dvh\"",
        "description": "Overall shell height; pass a fixed value to embed the shell inside a smaller region (e.g. a demo)."
      },
      {
        "prop": "padded",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Pads the scrollable content region with the standard page padding; set false for edge-to-edge content."
      },
      {
        "prop": "sidebarOpen",
        "type": "boolean",
        "required": false,
        "default": "—",
        "description": "Open state of the sidebar's off-canvas drawer on mobile; providing this (or onSidebarOpenChange) makes the shell forward overlay/open/onOpenChange to the sidebar element."
      },
      {
        "prop": "onSidebarOpenChange",
        "type": "(open: boolean) => void",
        "required": false,
        "default": "—",
        "description": "Called when the sidebar drawer requests open or close; wire a Navbar's onMenuClick to () => onSidebarOpenChange(true) for the mobile menu button."
      },
      {
        "prop": "mainId",
        "type": "string",
        "required": false,
        "default": "\"twc-main\"",
        "description": "Id for the `<main>` content region and the skip-link target."
      },
      {
        "prop": "skipLinkLabel",
        "type": "React.ReactNode | false",
        "required": false,
        "default": "\"Skip to content\"",
        "description": "Label for the visually-hidden-until-focused skip-to-content link (the shell's first child). Pass `false`/`null` to opt out."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { AppShell, Sidebar, Button } from \"twico-ui\";\n\n<AppShell\n  sidebar={\n    <Sidebar\n      brand={<b>Acme</b>}\n      items={[{ label: \"Home\", active: true }, { label: \"Settings\" }]}\n    />\n  }\n  header={\n    <>\n      <b>Dashboard</b>\n      <Button size=\"sm\">New</Button>\n    </>\n  }\n>\n  <h1>Welcome back</h1>\n</AppShell>",
    "tagline": "Full-height sidebar + topbar + content frame"
  },
  {
    "name": "Accordion",
    "slug": "accordion",
    "group": "Navigation",
    "summary": "Accordion renders vertically stacked, expandable disclosure panels with a smooth open/close height animation. Use it to organize content like FAQs or settings into collapsible sections, optionally allowing several panels open at once.",
    "importName": "Accordion",
    "propsRows": [
      {
        "prop": "items",
        "type": "AccordionItem[]",
        "required": true,
        "default": "—",
        "description": "The array of disclosure panels to render, each an { value, label, content, icon? } object keyed by its unique value."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Scales the trigger and panel padding together — sm suits a disclosure nested inside a card, lg a standalone FAQ."
      },
      {
        "prop": "variant",
        "type": "\"outline\" | \"ghost\"",
        "required": false,
        "default": "\"outline\"",
        "description": "\"ghost\" drops the border, the rounded corners and the surface background, so the accordion sits flush inside a card or sidebar."
      },
      {
        "prop": "inset",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Set false to drop the inline padding (the hit area stays) so a nested disclosure aligns with its container instead of indenting past it."
      },
      {
        "prop": "multiple",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "When true, lets several panels stay open simultaneously instead of collapsing others as each new panel expands."
      },
      {
        "prop": "defaultOpen",
        "type": "string[]",
        "required": false,
        "default": "[]",
        "description": "The list of item values that should start expanded on first render, useful for surfacing key sections by default."
      },
      {
        "prop": "open",
        "type": "string[]",
        "required": false,
        "default": "—",
        "description": "Controlled open panel values; pair with onOpenChange. When set, internal state is bypassed and defaultOpen is ignored."
      },
      {
        "prop": "onOpenChange",
        "type": "(values: string[]) => void",
        "required": false,
        "default": "—",
        "description": "Called with the next open values whenever a panel trigger is toggled (fires in both controlled and uncontrolled modes)."
      },
      {
        "prop": "headingLevel",
        "type": "1 | 2 | 3 | 4 | 5 | 6",
        "required": false,
        "default": "3",
        "description": "Heading level wrapping each trigger button (document-outline semantics)."
      },
      {
        "prop": "mountOnOpen",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Render each panel's content only after its first open, then keep it mounted - cuts the DOM and hook cost of a page full of collapsed panels."
      },
      {
        "prop": "unmountOnClose",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Also unmount a panel's content when it closes, waiting out the collapse animation first. Implies mountOnOpen."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Accordion } from \"twico-ui\";\n\n<Accordion\n  multiple\n  defaultOpen={[\"a\"]}\n  items={[\n    { value: \"a\", label: \"Is Twico UI free?\", content: \"Yes — MIT licensed, forever.\" },\n    { value: \"b\", label: \"Does it support dark mode?\", content: \"Out of the box.\" },\n  ]}\n/>",
    "tagline": "Expandable, stacked disclosure panels"
  },
  {
    "name": "Alert",
    "slug": "alert",
    "group": "Feedback",
    "summary": "Alert is an inline message banner with four semantic tones (info, success, warning, danger), an optional bold title, a default or custom icon, and an optional dismiss button. Use it to surface contextual feedback inline within a page, such as success confirmations, warnings, or errors.",
    "importName": "Alert",
    "propsRows": [
      {
        "prop": "tone",
        "type": "\"info\" | \"success\" | \"warning\" | \"danger\" | \"primary\" | \"neutral\"",
        "required": false,
        "default": "\"info\"",
        "description": "Sets the semantic color from six intents (info, success, warning, danger, primary, neutral); defaults to info."
      },
      {
        "prop": "variant",
        "type": "\"soft\" | \"solid\" | \"outline\"",
        "required": false,
        "default": "\"soft\"",
        "description": "Chooses the fill style between soft (tinted), solid (filled), and outline; defaults to soft."
      },
      {
        "prop": "title",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders a bold heading line above the body, useful for summarizing the alert before its supporting detail."
      },
      {
        "prop": "icon",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Overrides the default tone icon with your own node when you need a more specific or branded visual cue."
      },
      {
        "prop": "onClose",
        "type": "() => void",
        "required": false,
        "default": "—",
        "description": "When provided, shows a dismiss button and runs this callback so the alert can be closed by the user."
      },
      {
        "prop": "children",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "The main body content of the alert, typically the descriptive message shown beneath the optional title."
      },
      {
        "prop": "live",
        "type": "\"assertive\" | \"polite\" | \"off\"",
        "required": false,
        "default": "tone-aware",
        "description": "Live-region politeness. Tone-aware default: danger/warning → `\"assertive\"` (role=\"alert\"), success/info → `\"polite\"` (role=\"status\"), primary/neutral → `\"off\"` (no live region, for static banners). Set explicitly to override."
      },
      {
        "prop": "closeLabel",
        "type": "string",
        "required": false,
        "default": "\"Dismiss\"",
        "description": "Accessible label for the dismiss button (shown only when `onClose` is set)."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Alert } from \"twico-ui\";\n\n<Alert tone=\"success\" title=\"Saved\" onClose={() => {}}>\n  Your changes are live.\n</Alert>\n\n<Alert tone=\"warning\">\n  Your trial ends in 3 days.\n</Alert>",
    "tagline": "Inline message banner with semantic tones"
  },
  {
    "name": "Avatar",
    "slug": "avatar",
    "group": "Data display",
    "summary": "Avatar displays a user's image with a graceful fallback to initials and an optional presence dot. Use it to represent people or entities in lists, headers, comments, and profile menus.",
    "importName": "Avatar",
    "propsRows": [
      {
        "prop": "src",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "The image URL to display, gracefully falling back to derived initials when it is missing or fails to load."
      },
      {
        "prop": "name",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "The person's full name, used to derive the displayed initials and the avatar's accessible label."
      },
      {
        "prop": "size",
        "type": "\"xs\" | \"sm\" | \"md\" | \"lg\" | \"xl\"",
        "required": false,
        "default": "\"md\"",
        "description": "Sets the overall avatar dimensions from xs to xl to suit lists, headers, comments, or profile menus."
      },
      {
        "prop": "square",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "When true, renders the avatar as a rounded square instead of the default circle for a different visual style."
      },
      {
        "prop": "status",
        "type": "\"online\" | \"busy\" | \"away\" | \"offline\"",
        "required": false,
        "default": "—",
        "description": "Shows a small presence dot indicating online, busy, away, or offline state on the avatar."
      },
      {
        "prop": "ring",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "When true, adds a brand-colored ring around the avatar to emphasize or highlight the user."
      },
      {
        "prop": "statusLabel",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Accessible text for the presence dot, folded into the avatar's spoken name (e.g. \"Jane Doe, Online\"). Defaults to a capitalized `status`."
      },
      {
        "prop": "statusLabels",
        "type": "Partial<Record<\"online\" | \"busy\" | \"away\" | \"offline\", string>>",
        "required": false,
        "default": "—",
        "description": "Localized presence labels keyed by status value."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Avatar } from \"twico-ui\";\n\n<Avatar src=\"/u/jane.jpg\" name=\"Jane Doe\" />\n<Avatar name=\"Sam Lee\" status=\"online\" />\n<Avatar name=\"Twico\" size=\"lg\" square ring />",
    "tagline": "User image with initials fallback and presence dot"
  },
  {
    "name": "AvatarMenu",
    "slug": "avatarmenu",
    "group": "Data display",
    "summary": "AvatarMenu is a user avatar that opens a portaled account dropdown with a rich header (avatar, name, email) above the menu items. Use it for the classic account menu — avatar-only in a navbar, or with name/email/chevron in a sidebar.",
    "importName": "AvatarMenu",
    "propsRows": [
      {
        "prop": "name",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "The user's full name, driving the derived initials and the rich header shown atop the dropdown."
      },
      {
        "prop": "src",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "The avatar image URL shown in both the trigger and the dropdown header, falling back to initials when absent."
      },
      {
        "prop": "email",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "The email address shown in the dropdown header, and in the trigger when showName is enabled."
      },
      {
        "prop": "subtitle",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Overrides the secondary line in the header and trigger, defaulting to the email when not provided."
      },
      {
        "prop": "status",
        "type": "\"online\" | \"busy\" | \"away\" | \"offline\"",
        "required": false,
        "default": "—",
        "description": "Shows a presence dot indicating online, busy, away, or offline state on the trigger avatar."
      },
      {
        "prop": "size",
        "type": "\"xs\" | \"sm\" | \"md\" | \"lg\" | \"xl\"",
        "required": false,
        "default": "\"sm\"",
        "description": "Sets the trigger avatar dimensions from xs to xl to fit a compact navbar or a roomier sidebar."
      },
      {
        "prop": "items",
        "type": "MenuItemDef[]",
        "required": true,
        "default": "—",
        "description": "The account menu entries to render in the dropdown, using the same MenuItemDef shape as Menu's items."
      },
      {
        "prop": "showName",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "When true, displays the name and email beside the avatar in the trigger instead of showing the avatar alone."
      },
      {
        "prop": "showChevron",
        "type": "boolean",
        "required": false,
        "default": "showName",
        "description": "When true, shows a chevron in the trigger to hint at the dropdown, defaulting to the showName value."
      },
      {
        "prop": "align",
        "type": "\"start\" | \"end\"",
        "required": false,
        "default": "\"end\"",
        "description": "Aligns the dropdown's start or end edge to the trigger, defaulting to end for right-anchored account menus."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { AvatarMenu } from \"twico-ui\";\n\n<AvatarMenu\n  name=\"Ada Park\"\n  email=\"ada@twico.dev\"\n  status=\"online\"\n  showName\n  items={[\n    { label: \"Profile\", onClick: () => {} },\n    { label: \"Settings\", shortcut: \"⌘,\", onClick: () => {} },\n    { separator: true },\n    { label: \"Sign out\", danger: true, onClick: () => {} },\n  ]}\n/>",
    "tagline": "Avatar that opens an account dropdown"
  },
  {
    "name": "Badge",
    "slug": "badge",
    "group": "Data display",
    "summary": "Badge is a compact status label or count chip available in six semantic tones and three fill styles. Use it to flag state (active, pending, draft), categories, or small counts inline next to text, list items, or table rows.",
    "importName": "Badge",
    "propsRows": [
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Sets the semantic color from six options like success or danger to convey the badge's state or category."
      },
      {
        "prop": "variant",
        "type": "\"soft\" | \"solid\" | \"outline\"",
        "required": false,
        "default": "\"soft\"",
        "description": "Chooses the fill style between soft, solid, and outline to control how prominently the badge reads."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Adds a new \"sm\" option (smaller font padding/height than md) to the existing size scale; md/lg unchanged and md remains the default."
      },
      {
        "prop": "dot",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "When true, shows a small leading status dot before the label to reinforce the badge's state."
      },
      {
        "prop": "as",
        "type": "React.ElementType",
        "required": false,
        "default": "\"span\"",
        "description": "Render a different element or component - as={Link} gives a linked badge that owns its own focus ring."
      },
      {
        "prop": "children",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "The badge content, typically a short status label or a small count shown inline next to text."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Badge } from \"twico-ui\";\n\n<Badge tone=\"success\" dot>Active</Badge>\n<Badge tone=\"warning\" variant=\"solid\">Pending</Badge>\n<Badge tone=\"neutral\" variant=\"outline\">Draft</Badge>\n<Badge tone=\"info\" size=\"lg\">12 new</Badge>",
    "tagline": "Compact status label or count chip"
  },
  {
    "name": "Box",
    "slug": "box",
    "group": "Layout",
    "importName": "Box",
    "summary": "Generic, token-styled box — the building block for non-flex layout (padding, margin, background, border, radius, shadow) without writing CSS.",
    "propsRows": [
      {
        "prop": "p, px, py, pt, pr, pb, pl",
        "type": "number | string",
        "required": false,
        "default": "—",
        "description": "Sets inner padding on the matching side(s), accepting a spacing-scale step (number) or any raw CSS length string."
      },
      {
        "prop": "m, mx, my, mt, mr, mb, ml",
        "type": "number | string",
        "required": false,
        "default": "—",
        "description": "Sets outer margin on the matching side(s), accepting a spacing-scale step (number) or any raw CSS length string."
      },
      {
        "prop": "bg",
        "type": "\"surface\" | \"surface-raised\" | \"surface-sunken\" | \"bg\" | string",
        "required": false,
        "default": "—",
        "description": "Sets the background to a surface token like \"surface\" or \"surface-raised\", or to any custom CSS color value."
      },
      {
        "prop": "border",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "When true, draws a 1px border using the theme's border token, useful for visually separating the box from its surroundings."
      },
      {
        "prop": "radius",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Applies a border-radius from the radius token scale by suffix (e.g. \"lg\") to round the box's corners."
      },
      {
        "prop": "shadow",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Applies an elevation box-shadow from the shadow token scale by suffix (e.g. \"md\") to lift the box off the page."
      },
      {
        "prop": "as",
        "type": "ElementType",
        "required": false,
        "default": "\"div\"",
        "description": "Sets which element or tag the box renders as, defaulting to \"div\" but accepting any semantic HTML element type."
      },
      {
        "prop": "p",
        "type": "number | string",
        "required": false,
        "default": "—",
        "description": "Padding on all sides — a spacing-scale step (number) or any CSS length."
      },
      {
        "prop": "px",
        "type": "number | string",
        "required": false,
        "default": "—",
        "description": "Horizontal padding (inline start + end) — spacing step or CSS length."
      },
      {
        "prop": "py",
        "type": "number | string",
        "required": false,
        "default": "—",
        "description": "Vertical padding (block start + end) — spacing step or CSS length."
      },
      {
        "prop": "pt",
        "type": "number | string",
        "required": false,
        "default": "—",
        "description": "Padding top — spacing step or CSS length."
      },
      {
        "prop": "pr",
        "type": "number | string",
        "required": false,
        "default": "—",
        "description": "Padding right (inline end) — spacing step or CSS length."
      },
      {
        "prop": "pb",
        "type": "number | string",
        "required": false,
        "default": "—",
        "description": "Padding bottom — spacing step or CSS length."
      },
      {
        "prop": "pl",
        "type": "number | string",
        "required": false,
        "default": "—",
        "description": "Padding left (inline start) — spacing step or CSS length."
      },
      {
        "prop": "m",
        "type": "number | string",
        "required": false,
        "default": "—",
        "description": "Margin on all sides — a spacing-scale step (number) or any CSS length."
      },
      {
        "prop": "mx",
        "type": "number | string",
        "required": false,
        "default": "—",
        "description": "Horizontal margin (inline start + end) — spacing step or CSS length."
      },
      {
        "prop": "my",
        "type": "number | string",
        "required": false,
        "default": "—",
        "description": "Vertical margin (block start + end) — spacing step or CSS length."
      },
      {
        "prop": "mt",
        "type": "number | string",
        "required": false,
        "default": "—",
        "description": "Margin top — spacing step or CSS length."
      },
      {
        "prop": "mr",
        "type": "number | string",
        "required": false,
        "default": "—",
        "description": "Margin right (inline end) — spacing step or CSS length."
      },
      {
        "prop": "mb",
        "type": "number | string",
        "required": false,
        "default": "—",
        "description": "Margin bottom — spacing step or CSS length."
      },
      {
        "prop": "ml",
        "type": "number | string",
        "required": false,
        "default": "—",
        "description": "Margin left (inline start) — spacing step or CSS length."
      },
      {
        "prop": "sx",
        "type": "Sx",
        "required": false,
        "default": "—",
        "description": "Style escape hatch: flat CSS goes inline (wins over base); nested selectors/at-rules like \"&:hover\" or \"@media …\" compile to a scoped stylesheet."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Box } from \"twico-ui\";\n\n<Box p={4} bg=\"surface\" border radius=\"lg\" shadow=\"sm\">\n  Padded, bordered surface.\n</Box>",
    "tagline": "Token-styled box for non-flex layout"
  },
  {
    "name": "Breadcrumb",
    "slug": "breadcrumb",
    "group": "Navigation",
    "summary": "Breadcrumb renders a navigation trail to the current page, with optional per-item icons and a custom separator. Use it to show hierarchy and let users jump back up the path; it can collapse the middle of long trails into a \"…\" that expands on click.",
    "importName": "Breadcrumb",
    "propsRows": [
      {
        "prop": "items",
        "type": "BreadcrumbItem[]",
        "required": true,
        "default": "—",
        "description": "The ordered array of trail entries ({ label, href?, icon?, onClick? }), where the last item renders as the current, non-linked page."
      },
      {
        "prop": "separator",
        "type": "React.ReactNode",
        "required": false,
        "default": "<ChevronSep />",
        "description": "The node drawn between adjacent items, defaulting to a chevron but replaceable with any custom divider such as a slash."
      },
      {
        "prop": "maxItems",
        "type": "number",
        "required": false,
        "default": "0",
        "description": "Collapses the middle of the trail into an expandable ellipsis once the item count exceeds this number, with 0 disabling collapsing."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Breadcrumb } from \"twico-ui\";\n\n<Breadcrumb\n  items={[\n    { label: \"Home\", href: \"/\" },\n    { label: \"Projects\", href: \"/projects\" },\n    { label: \"Twico UI\" },\n  ]}\n/>\n\n<Breadcrumb\n  maxItems={3}\n  items={[\n    { label: \"Home\", href: \"/\" },\n    { label: \"Workspace\", href: \"/workspace\" },\n    { label: \"Projects\", href: \"/workspace/projects\" },\n    { label: \"Twico UI\", href: \"/workspace/projects/twico\" },\n    { label: \"Settings\" },\n  ]}\n/>",
    "tagline": "Navigation trail to the current page"
  },
  {
    "name": "Button",
    "slug": "button",
    "group": "Buttons & actions",
    "summary": "Button is a primary action button with solid, soft, outline, and ghost variants crossed with a primary or danger tone, four sizes (xs/sm/md/lg), loading state, optional left/right icons, and a click ripple effect. Use it for primary and secondary actions throughout the UI.",
    "importName": "Button",
    "propsRows": [
      {
        "prop": "variant",
        "type": "\"solid\" | \"soft\" | \"outline\" | \"ghost\"",
        "required": false,
        "default": "\"solid\"",
        "description": "Fill style: solid (primary CTA), soft (tinted), outline, or ghost. Cross with `tone` for color."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Color/intent, orthogonal to variant. Widened in #504 from ActionTone (primary | danger) to the full Tone scale, so a standalone affirmative action can be green — a row-level confirm beside a danger sibling reads as \"yes / no\", and before this the yes came out the same blue as every neutral action. ActionTone is still exported as a convenience alias for the two intents most actions want. neutral follows Badge's mapping rather than an accent ramp of its own (--color-text on --color-surface for solid); variant=\"ghost\" and variant=\"outline\" already express a quiet action, so reach for those first."
      },
      {
        "prop": "size",
        "type": "\"xs\" | \"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Adds a new \"xs\" size (~26px tall, smaller than \"sm\") to the existing union; sm/md/lg are unchanged. xs height is composed locally from space tokens (no global control-h-xs token)."
      },
      {
        "prop": "leftIcon",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders an icon node before the label, commonly used to reinforce the action with a leading visual cue."
      },
      {
        "prop": "rightIcon",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders an icon node after the label, often a chevron or arrow signaling navigation or progression."
      },
      {
        "prop": "loading",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "When true, swaps in a spinner and disables interaction to signal an in-flight action and prevent duplicate clicks."
      },
      {
        "prop": "fullWidth",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Stretches the button to fill its container's width, handy for full-width CTAs and stacked mobile action buttons."
      },
      {
        "prop": "as",
        "type": "\"button\" | \"a\"",
        "required": false,
        "default": "\"button\"",
        "description": "Chooses whether to render a native \"button\" or an \"a\" anchor, letting the button act as a real link when needed."
      },
      {
        "prop": "children",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "The label content rendered inside the button, typically text but accepting any inline node alongside the icons."
      },
      {
        "prop": "href",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Link destination — only used with as=\"a\"; scheme-sanitized (javascript:/data:/vbscript: render without href)."
      },
      {
        "prop": "target",
        "type": "React.HTMLAttributeAnchorTarget",
        "required": false,
        "default": "—",
        "description": "Anchor target — only used with as=\"a\" (e.g. \"_blank\")."
      },
      {
        "prop": "rel",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Anchor rel — only used with as=\"a\"; pair \"noopener noreferrer\" with target=\"_blank\"."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires on click/tap and on Enter or Space."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "type",
        "type": "\"button\" | \"submit\" | \"reset\"",
        "required": false,
        "default": "\"button\"",
        "description": "Native button type — use \"submit\" to submit a surrounding form."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disables the control — no interaction and a dimmed appearance."
      },
      {
        "prop": "autoFocus",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Focus the element automatically when it mounts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to <button>, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto <button> after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.ButtonHTMLAttributes<HTMLButtonElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for <button> — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Button } from \"twico-ui\";\n\nconst PlusIcon = () => (<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\" strokeLinecap=\"round\"><path d=\"M12 5v14M5 12h14\" /></svg>);\n\n<Button variant=\"solid\" size=\"md\" onClick={() => {}}>Save changes</Button>\n<Button variant=\"soft\" leftIcon={<PlusIcon />}>Add item</Button>\n<Button variant=\"outline\">Cancel</Button>\n<Button variant=\"ghost\">Skip</Button>\n<Button tone=\"danger\" loading>Deleting…</Button>",
    "tagline": "Action button with variants, tones, and loading state"
  },
  {
    "name": "Card",
    "slug": "card",
    "group": "Data display",
    "summary": "Card is a surface container for grouping related content, with an optional header (title/subtitle), body, and footer. Use it to present grouped information such as stats, summaries, or actions, optionally making it interactive with a hover-lift effect.",
    "importName": "Card",
    "propsRows": [
      {
        "prop": "title",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders a bold title in the card header, giving the grouped content a clear heading at the top."
      },
      {
        "prop": "subtitle",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders a muted subtitle beneath the title to add supporting context or a brief secondary description."
      },
      {
        "prop": "actions",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Header actions rendered top-right, opposite the title/subtitle (e.g. a button or overflow menu)."
      },
      {
        "prop": "footer",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders pinned footer content such as action buttons below the card body, separated from the main content."
      },
      {
        "prop": "variant",
        "type": "\"elevated\" | \"outline\" | \"soft\"",
        "required": false,
        "default": "\"elevated\"",
        "description": "Selects the surface treatment from elevated, outline, or soft to control how the card stands out from the page."
      },
      {
        "prop": "padding",
        "type": "\"none\" | \"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Sets the card's inner padding on the usual step scale: sm 12px, md 20px, lg 24px, or none for edge-to-edge media."
      },
      {
        "prop": "interactive",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "When true, adds a hover-lift effect and pointer cursor to signal the whole card is clickable."
      },
      {
        "prop": "fullHeight",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Stretches the card to fill its parent cell as min-height: 100%, so cards align to equal height in a grid row and in a flex row alike."
      },
      {
        "prop": "children",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "The main body content of the card, rendered between the optional header and footer regions."
      },
      {
        "prop": "sx",
        "type": "Sx",
        "required": false,
        "default": "—",
        "description": "Style escape hatch: flat CSS goes inline (wins over base); nested selectors/at-rules like \"&:hover\" or \"@media …\" compile to a scoped stylesheet."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Card } from \"twico-ui\";\n\n<Card\n  title=\"Monthly revenue\"\n  subtitle=\"June 2026\"\n  footer={<Button size=\"sm\">View report</Button>}\n>\n  Revenue grew 18% month over month.\n</Card>\n\n<Card variant=\"outline\" interactive>\n  Hover me — I lift.\n</Card>",
    "tagline": "Surface container with header, body, and footer"
  },
  {
    "name": "Carousel",
    "slug": "carousel",
    "group": "Data display",
    "summary": "Carousel is a sliding one-slide-per-view component with prev/next arrows, dot indicators, optional looping, and optional autoplay that pauses on hover. Use it to showcase a sequence of images or content panels where each child is a single slide.",
    "importName": "Carousel",
    "propsRows": [
      {
        "prop": "showArrows",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "When true, displays prev/next arrow controls so users can step manually between slides in either direction."
      },
      {
        "prop": "showDots",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "When true, displays dot indicators beneath the slides showing position and letting users jump to a specific slide."
      },
      {
        "prop": "loop",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "When true, wraps navigation around the ends so advancing past the last slide returns to the first and vice versa."
      },
      {
        "prop": "autoPlay",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "When true, automatically advances slides on a timer, pausing while the pointer hovers over the carousel."
      },
      {
        "prop": "interval",
        "type": "number",
        "required": false,
        "default": "4000",
        "description": "Sets the delay in milliseconds between automatic slide advances when autoPlay is enabled, defaulting to 4000."
      },
      {
        "prop": "children",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "The slide elements, where each direct child is rendered as a single full-width slide in the carousel."
      },
      {
        "prop": "index",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Controlled active slide index — pair with onIndexChange."
      },
      {
        "prop": "defaultIndex",
        "type": "number",
        "required": false,
        "default": "0",
        "description": "Initial slide index when uncontrolled."
      },
      {
        "prop": "onIndexChange",
        "type": "(index: number) => void",
        "required": false,
        "default": "—",
        "description": "Fired when the active slide changes (arrows, dots, or autoplay)."
      },
      {
        "prop": "showPauseButton",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Show the pause/play toggle when `autoPlay` is on."
      },
      {
        "prop": "label",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Accessible name for the carousel region. Falls back to `aria-label`, then `\"Carousel\"`."
      },
      {
        "prop": "pauseLabel",
        "type": "string",
        "required": false,
        "default": "\"Pause\"",
        "description": "Accessible label for the pause button (paused → shows the play label)."
      },
      {
        "prop": "playLabel",
        "type": "string",
        "required": false,
        "default": "\"Play\"",
        "description": "Accessible label for the play button."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Carousel } from \"twico-ui\";\n\n<Carousel autoPlay interval={5000}>\n  <img src=\"/a.jpg\" alt=\"\" />\n  <img src=\"/b.jpg\" alt=\"\" />\n  <div>Any slide content</div>\n</Carousel>",
    "tagline": "Sliding one-slide-per-view with arrows and dots"
  },
  {
    "name": "Chart",
    "slug": "chart",
    "group": "Charts",
    "summary": "A lightweight, dependency-free SVG chart that renders bar or line graphs (single or multi-series) with grid, axes, animated entrance, tooltips, and an optional legend. Use it to visualize small datasets like daily metrics or trends without pulling in a charting library.",
    "importName": "Chart",
    "propsRows": [
      {
        "prop": "type",
        "type": "\"bar\" | \"line\"",
        "required": false,
        "default": "\"bar\"",
        "description": "Selects the rendering style, drawing the data as grouped bars or as connected lines for trends over time."
      },
      {
        "prop": "data",
        "type": "ChartDatum[]",
        "required": true,
        "default": "—",
        "description": "Supplies the array of data points, each carrying a label plus one numeric field for every named series."
      },
      {
        "prop": "series",
        "type": "string[]",
        "required": false,
        "default": "[\"value\"]",
        "description": "Names the numeric fields to plot, where multiple keys yield grouped bars or multiple lines per data point."
      },
      {
        "prop": "height",
        "type": "number",
        "required": false,
        "default": "220",
        "description": "Sets the chart's pixel height, controlling its vertical footprint while it scales horizontally to its container."
      },
      {
        "prop": "showGrid",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Draws horizontal grid lines behind the data, on by default, to make values easier to read against the scale."
      },
      {
        "prop": "showAxis",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Renders axis tick marks and label text, enabled by default, so viewers can map plotted values to categories."
      },
      {
        "prop": "showLegend",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Displays a legend keying each series to its color, off by default and most useful when plotting multiple series."
      },
      {
        "prop": "valueFormat",
        "type": "(value: number) => string",
        "required": false,
        "default": "—",
        "description": "Formats raw numeric values into display strings for tooltips, letting you add units, separators, or currency symbols."
      },
      {
        "prop": "colors",
        "type": "string[]",
        "required": false,
        "default": "built-in token palette",
        "description": "Per-series colors (any CSS color), cycled when shorter than series."
      },
      {
        "prop": "showValues",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Print each value as a small data label on the bars or points."
      },
      {
        "prop": "animate",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Play the entrance animation (bars grow, lines draw); respects prefers-reduced-motion."
      },
      {
        "prop": "onDataClick",
        "type": "(payload) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the clicked item's data + metadata; the clicked mark also toggles a persistent selected outline."
      },
      {
        "prop": "crosshair",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Show a vertical crosshair guide line at the hovered category on line/area/vertical-bar charts."
      },
      {
        "prop": "zoomable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Enable drag-to-zoom plus shift-drag pan, mouse-wheel zoom, and a reset button over the chart."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "ariaLabel",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Accessible name for the chart's <svg role=\"img\">; defaults to a description of the chart type."
      },
      {
        "prop": "stacked",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Stack multi-series bars/areas instead of grouping them side by side."
      },
      {
        "prop": "horizontal",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Render bars horizontally (value axis along the bottom). Ignored for line/area."
      },
      {
        "prop": "curve",
        "type": "\"straight\" | \"smooth\" | \"stepped\"",
        "required": false,
        "default": "\"straight\"",
        "description": "Line/area interpolation."
      },
      {
        "prop": "smooth",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Shorthand for `curve=\"smooth\"`."
      },
      {
        "prop": "showDots",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Show point markers on line charts."
      },
      {
        "prop": "tableFallback",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Render a visually-hidden data table as an accessible text alternative (WCAG 1.1.1)."
      },
      {
        "prop": "caption",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Caption for the hidden data table; defaults to the chart's accessible label."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Chart } from \"twico-ui\";\n\n<Chart\n  type=\"bar\"\n  data={[\n    { label: \"Mon\", value: 240 },\n    { label: \"Tue\", value: 310 },\n    { label: \"Wed\", value: 280 },\n  ]}\n  valueFormat={(v) => `$${v}`}\n/>\n\n<Chart\n  type=\"line\"\n  series={[\"signups\", \"active\"]}\n  showLegend\n  data={[\n    { label: \"Jan\", signups: 120, active: 80 },\n    { label: \"Feb\", signups: 180, active: 140 },\n  ]}\n/>",
    "tagline": "Dependency-free SVG bar and line charts"
  },
  {
    "name": "PieChart",
    "slug": "pie-chart",
    "group": "Charts",
    "importName": "PieChart",
    "summary": "A dependency-free inline-SVG pie or donut chart that renders proportional slices of a whole from a single value series, with per-slice tooltips, an optional legend, percentage labels, and a donut center label. Reach for it to show part-to-whole composition; use Chart for bar/line/area trends.",
    "propsRows": [
      {
        "prop": "data",
        "type": "PieChartDatum[]",
        "required": true,
        "default": "—",
        "description": "Slices to plot, each a { label, value, color? }; only positive values contribute a slice and negatives are treated as zero."
      },
      {
        "prop": "donut",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Render as a donut ring instead of a filled pie, using the default innerRadius."
      },
      {
        "prop": "innerRadius",
        "type": "number",
        "required": false,
        "default": "0.6 when donut, else 0",
        "description": "Inner-hole radius as a fraction (0..1) of the outer radius, letting you tune the ring thickness."
      },
      {
        "prop": "startAngle",
        "type": "number",
        "required": false,
        "default": "0",
        "description": "Angle in degrees, clockwise from 12 o'clock, where the first slice begins."
      },
      {
        "prop": "padAngle",
        "type": "number",
        "required": false,
        "default": "0",
        "description": "Gap in degrees inserted between adjacent slices to visually separate them."
      },
      {
        "prop": "showLabels",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Draw a percentage label centered on each non-hairline slice."
      },
      {
        "prop": "showLegend",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Show the slice legend below the chart."
      },
      {
        "prop": "centerLabel",
        "type": "React.ReactNode",
        "required": false,
        "default": "formatted total when donut",
        "description": "Content for a donut's center; defaults to the formatted total and is ignored for a solid pie."
      },
      {
        "prop": "valueFormat",
        "type": "(value: number) => string",
        "required": false,
        "default": "toLocaleString",
        "description": "Formatter for the tooltip and hidden data-table values."
      },
      {
        "prop": "height",
        "type": "number",
        "required": false,
        "default": "260",
        "description": "Pixel height of the chart; the square chart area is sized from this value."
      },
      {
        "prop": "colors",
        "type": "string[]",
        "required": false,
        "default": "built-in token palette",
        "description": "Per-slice colors (any CSS color), cycled when shorter than data; defaults to the built-in token palette."
      },
      {
        "prop": "ariaLabel",
        "type": "string",
        "required": false,
        "default": "\"pie chart\" / \"donut chart\"",
        "description": "Accessible name for the role=\"img\" SVG; per-slice values live in the hidden data table, not this label."
      },
      {
        "prop": "tableFallback",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Render a visually-hidden data table as an accessible text alternative for the chart (WCAG 1.1.1)."
      },
      {
        "prop": "caption",
        "type": "React.ReactNode",
        "required": false,
        "default": "chart's accessible label",
        "description": "Caption for the hidden data table; defaults to the chart's accessible label."
      },
      {
        "prop": "onDataClick",
        "type": "(payload) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the clicked item's data + metadata; the clicked mark also toggles a persistent selected outline."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { PieChart } from \"twico-ui\";\n\n<PieChart data={[\n  { label: \"Direct\", value: 340 },\n  { label: \"Referral\", value: 210 },\n  { label: \"Social\", value: 120 },\n]} />\n\n<PieChart donut showLabels centerLabel=\"100%\" data={[\n  { label: \"Done\", value: 62, color: \"var(--emerald-500)\" },\n  { label: \"In progress\", value: 28 },\n  { label: \"Blocked\", value: 10 },\n]} />",
    "tagline": "Proportional pie / donut slices of a whole"
  },
  {
    "name": "DonutChart",
    "slug": "donut-chart",
    "group": "Charts",
    "importName": "DonutChart",
    "summary": "A PieChart preset rendered as a ring with a hollow center, showing proportional slices of a single value series with tooltips, an optional legend, and a donut center label. Reach for it to visualize parts-of-a-whole (traffic sources, budget splits, storage breakdowns) when you want a total called out in the middle.",
    "propsRows": [
      {
        "prop": "data",
        "type": "PieChartDatum[]",
        "required": true,
        "default": "—",
        "description": "Slices to plot; each is a { label, value, color? } where only positive values contribute a slice."
      },
      {
        "prop": "donut",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Render as a donut (ring) instead of a filled pie; on by default for this preset, pass false for a solid pie."
      },
      {
        "prop": "innerRadius",
        "type": "number",
        "required": false,
        "default": "0.6",
        "description": "Inner-hole radius as a fraction (0..1) of the outer radius; 0.6 when donut, else 0."
      },
      {
        "prop": "startAngle",
        "type": "number",
        "required": false,
        "default": "0",
        "description": "Angle in degrees, clockwise from 12 o'clock, where the first slice starts."
      },
      {
        "prop": "padAngle",
        "type": "number",
        "required": false,
        "default": "0",
        "description": "Gap in degrees inserted between adjacent slices to visually separate them."
      },
      {
        "prop": "showLabels",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Draw a percentage label centered on each non-hairline slice directly on the ring."
      },
      {
        "prop": "showLegend",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Show the slice legend below the chart, mapping each color to its label."
      },
      {
        "prop": "centerLabel",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Content for the donut's center; defaults to the formatted total when donut, and is ignored for a solid pie."
      },
      {
        "prop": "valueFormat",
        "type": "(value: number) => string",
        "required": false,
        "default": "toLocaleString",
        "description": "Formatter applied to tooltip and hidden data-table values, e.g. adding a currency or percent sign."
      },
      {
        "prop": "height",
        "type": "number",
        "required": false,
        "default": "260",
        "description": "Pixel height of the chart; the square chart area is sized from this value."
      },
      {
        "prop": "colors",
        "type": "string[]",
        "required": false,
        "default": "—",
        "description": "Per-slice colors (any CSS color), cycled when shorter than data; defaults to the built-in token palette."
      },
      {
        "prop": "ariaLabel",
        "type": "string",
        "required": false,
        "default": "\"donut chart\"",
        "description": "Accessible name for the <svg role=\"img\">; per-slice values live in the hidden data table, not this label."
      },
      {
        "prop": "tableFallback",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Render a visually-hidden data table as an accessible text alternative to the SVG (WCAG 1.1.1)."
      },
      {
        "prop": "caption",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Caption for the hidden data table; defaults to the chart's accessible label."
      },
      {
        "prop": "onDataClick",
        "type": "(payload) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the clicked item's data + metadata; the clicked mark also toggles a persistent selected outline."
      }
    ],
    "snippet": "import { DonutChart } from \"twico-ui\";\n\n<DonutChart\n  data={[\n    { label: \"Direct\", value: 42 },\n    { label: \"Referral\", value: 28 },\n    { label: \"Social\", value: 30 },\n  ]}\n  centerLabel=\"Traffic\"\n  showLegend\n/>\n\n<DonutChart data={data} donut={false} />",
    "tagline": "Parts-of-a-whole as a ring, no deps"
  },
  {
    "name": "Gauge",
    "slug": "gauge",
    "group": "Charts",
    "importName": "Gauge",
    "summary": "A dependency-free inline-SVG radial gauge that renders a single value as a thick arc sweeping between two angles, with the value and an optional caption in the center. Reach for it to show a KPI, progress, or capacity reading — or pass `series` to draw several concentric rings as a radial-bar chart.",
    "propsRows": [
      {
        "prop": "value",
        "type": "number",
        "required": false,
        "default": "0",
        "description": "The value to display, mapped from the min..max domain onto the arc sweep."
      },
      {
        "prop": "min",
        "type": "number",
        "required": false,
        "default": "0",
        "description": "Lower bound of the value domain, mapped to the startAngle."
      },
      {
        "prop": "max",
        "type": "number",
        "required": false,
        "default": "100",
        "description": "Upper bound of the value domain, mapped to the endAngle."
      },
      {
        "prop": "startAngle",
        "type": "number",
        "required": false,
        "default": "-110",
        "description": "Sweep start angle in degrees, where 0 is the top and angles run clockwise."
      },
      {
        "prop": "endAngle",
        "type": "number",
        "required": false,
        "default": "110",
        "description": "Sweep end angle in degrees, where 0 is the top and angles run clockwise."
      },
      {
        "prop": "thickness",
        "type": "number",
        "required": false,
        "default": "0.16",
        "description": "Ring stroke width expressed as a fraction of the gauge radius."
      },
      {
        "prop": "showValue",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Show the formatted value in the center; applies to a single gauge only."
      },
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Small caption rendered under the center value for a single gauge."
      },
      {
        "prop": "valueFormat",
        "type": "(value: number) => string",
        "required": false,
        "default": "—",
        "description": "Formats the center value and hidden-table cells; defaults to a rounded integer."
      },
      {
        "prop": "color",
        "type": "string",
        "required": false,
        "default": "\"var(--color-primary)\"",
        "description": "Value-arc color, accepting any CSS color string."
      },
      {
        "prop": "trackColor",
        "type": "string",
        "required": false,
        "default": "\"var(--color-surface-sunken)\"",
        "description": "Background track color behind the value arc, accepting any CSS color string."
      },
      {
        "prop": "size",
        "type": "number",
        "required": false,
        "default": "200",
        "description": "SVG width and height in pixels; the gauge is always square."
      },
      {
        "prop": "series",
        "type": "GaugeSeries[]",
        "required": false,
        "default": "—",
        "description": "Multiple concentric radial bars; when set, the single value and label are ignored."
      },
      {
        "prop": "showLegend",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Show the legend for a multi-ring gauge driven by the series prop."
      },
      {
        "prop": "ariaLabel",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Accessible name for the SVG role=\"img\"; defaults to a value summary and also accepts aria-label."
      },
      {
        "prop": "tableFallback",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Render a visually-hidden data table as an accessible text alternative per WCAG 1.1.1."
      },
      {
        "prop": "caption",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Caption for the hidden data table; defaults to the gauge's accessible label."
      },
      {
        "prop": "onDataClick",
        "type": "(payload) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the clicked item's data + metadata; the clicked mark also toggles a persistent selected outline."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Gauge } from \"twico-ui\";\n\n<Gauge value={72} label=\"CPU\" valueFormat={(n) => `${Math.round(n)}%`} />\n\n<Gauge size={220} series={[\n  { value: 82, label: \"Complete\", color: \"var(--emerald-500)\" },\n  { value: 54, label: \"In review\" },\n  { value: 23, label: \"Blocked\" },\n]} />",
    "tagline": "Radial gauge and radial-bar chart, no deps"
  },
  {
    "name": "Sparkline",
    "slug": "sparkline",
    "group": "Charts",
    "importName": "Sparkline",
    "summary": "A minimal, word-sized trend chart — line, area, or bars — with no axes, grid, ticks, or legend. Reach for it to sit inline beside text or inside a table cell or stat tile; for a full chart with axes, tooltips, and a legend use Chart instead.",
    "propsRows": [
      {
        "prop": "data",
        "type": "SparklineDatum[]",
        "required": true,
        "default": "—",
        "description": "The points to plot: bare numbers, or `{ value, label }` objects whose label is used for tooltips and the hidden table."
      },
      {
        "prop": "type",
        "type": "\"line\" | \"area\" | \"bar\"",
        "required": false,
        "default": "\"line\"",
        "description": "Trend style: `area` fills below the line and `bar` draws thin columns instead of a continuous line."
      },
      {
        "prop": "area",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Shorthand for `type=\"area\"`, filling the region below the line without setting the full type prop."
      },
      {
        "prop": "color",
        "type": "string",
        "required": false,
        "default": "\"var(--color-primary)\"",
        "description": "Stroke and fill color; accepts any CSS color, including a design token like `var(--emerald-500)`."
      },
      {
        "prop": "width",
        "type": "number",
        "required": false,
        "default": "120",
        "description": "The SVG viewbox width in pixels; the rendered element still scales to fill its container width."
      },
      {
        "prop": "height",
        "type": "number",
        "required": false,
        "default": "40",
        "description": "Pixel height of the sparkline, controlling how tall the trend renders inline."
      },
      {
        "prop": "strokeWidth",
        "type": "number",
        "required": false,
        "default": "2",
        "description": "Line stroke width in pixels; ignored for the bar type, which draws columns rather than a stroke."
      },
      {
        "prop": "curve",
        "type": "\"straight\" | \"smooth\" | \"stepped\"",
        "required": false,
        "default": "\"smooth\"",
        "description": "Line and area interpolation: straight segments, a smooth spline, or stepped right-angle transitions between points."
      },
      {
        "prop": "showDots",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Emphasize the last data point with a filled dot to highlight the most recent value."
      },
      {
        "prop": "min",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Pin the low end of the value scale; when omitted it is derived from the data's minimum."
      },
      {
        "prop": "max",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Pin the high end of the value scale; when omitted it is derived from the data's maximum."
      },
      {
        "prop": "valueFormat",
        "type": "(value: number) => string",
        "required": false,
        "default": "toLocaleString",
        "description": "Formatter for values shown in tooltips and the hidden data table, e.g. adding a currency or percent unit."
      },
      {
        "prop": "ariaLabel",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Accessible name for the `<svg role=\"img\">`; defaults to a spoken summary of point count and first/last/min/max."
      },
      {
        "prop": "tableFallback",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Render a visually-hidden data table as a WCAG 1.1.1 text alternative; off by default since the aria-label usually suffices."
      },
      {
        "prop": "caption",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Caption for the hidden data table; defaults to the accessible label when not provided."
      },
      {
        "prop": "onDataClick",
        "type": "(payload) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the clicked item's data + metadata; the clicked mark also toggles a persistent selected outline."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Sparkline } from \"twico-ui\";\n\n<Sparkline data={[3, 5, 4, 8, 6, 9, 7, 12]} showDots />\n<Sparkline area color=\"var(--emerald-500)\" data={[120, 180, 140, 220]} />\n<Sparkline type=\"bar\" height={28} data={[4, 6, 2, 8, 5, 7]} />",
    "tagline": "Tiny inline trend line, no deps"
  },
  {
    "name": "ScatterChart",
    "slug": "scatter-chart",
    "group": "Charts",
    "importName": "ScatterChart",
    "summary": "A dependency-free inline-SVG scatter and bubble chart that plots x/y points across two nice-scaled numeric axes, with one or many series, grid, tooltips, an optional legend, and a hidden data table. Reach for it to show correlation or distribution between two numeric variables — add a per-point z value to encode a third dimension as bubble size.",
    "propsRows": [
      {
        "prop": "series",
        "type": "ScatterSeries[]",
        "required": true,
        "default": "—",
        "description": "The series to plot; each has an optional name/color and a list of { x, y, z?, label? } points."
      },
      {
        "prop": "bubble",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Size the dots by their z value (bubble chart); auto-enabled when any point has a numeric z."
      },
      {
        "prop": "maxBubble",
        "type": "number",
        "required": false,
        "default": "26",
        "description": "Maximum bubble radius in pixels — the largest z value maps to this size."
      },
      {
        "prop": "dotRadius",
        "type": "number",
        "required": false,
        "default": "4.5",
        "description": "Fixed dot radius in pixels used when the chart is not in bubble mode."
      },
      {
        "prop": "height",
        "type": "number",
        "required": false,
        "default": "300",
        "description": "Pixel height of the chart, which also sets the SVG aspect ratio so dots stay round."
      },
      {
        "prop": "xLabel",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Axis title drawn beneath the x axis."
      },
      {
        "prop": "yLabel",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Axis title drawn rotated beside the y axis."
      },
      {
        "prop": "showGrid",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Whether to draw the background grid lines behind the plotted points."
      },
      {
        "prop": "showLegend",
        "type": "boolean",
        "required": false,
        "default": "true when >1 series",
        "description": "Whether to show the series legend; defaults on when there is more than one series."
      },
      {
        "prop": "xFormat",
        "type": "(value: number) => string",
        "required": false,
        "default": "valueFormat",
        "description": "Formatter for x values in tooltips and the hidden table; defaults to valueFormat."
      },
      {
        "prop": "yFormat",
        "type": "(value: number) => string",
        "required": false,
        "default": "valueFormat",
        "description": "Formatter for y values in tooltips and the hidden table; defaults to valueFormat."
      },
      {
        "prop": "valueFormat",
        "type": "(value: number) => string",
        "required": false,
        "default": "locale-grouped numbers",
        "description": "Fallback value formatter for x, y, and z values; defaults to locale-grouped numbers."
      },
      {
        "prop": "ariaLabel",
        "type": "string",
        "required": false,
        "default": "\"scatter chart\" / \"bubble chart\"",
        "description": "Accessible name for the chart's role=\"img\" SVG; also accepts aria-label. Per-point values live in the hidden table."
      },
      {
        "prop": "tableFallback",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Render a visually-hidden data table as an accessible text alternative to the SVG (WCAG 1.1.1)."
      },
      {
        "prop": "caption",
        "type": "React.ReactNode",
        "required": false,
        "default": "chart's accessible label",
        "description": "Caption for the hidden data table; defaults to the chart's accessible label."
      },
      {
        "prop": "onDataClick",
        "type": "(payload) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the clicked item's data + metadata; the clicked mark also toggles a persistent selected outline."
      },
      {
        "prop": "zoomable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Enable drag-to-zoom plus shift-drag pan, mouse-wheel zoom, and a reset button over the chart."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { ScatterChart } from \"twico-ui\";\n\n<ScatterChart\n  xLabel=\"Weight\"\n  yLabel=\"Score\"\n  series={[\n    { name: \"Group A\", points: [{ x: 12, y: 30 }, { x: 20, y: 45 }] },\n    { name: \"Group B\", points: [{ x: 15, y: 22 }, { x: 28, y: 38 }] },\n  ]}\n/>\n\n// Bubble chart — a numeric z auto-enables sizing\n<ScatterChart\n  maxBubble={32}\n  series={[{ name: \"Markets\", points: [\n    { x: 40, y: 12, z: 900, label: \"US\" },\n    { x: 22, y: 30, z: 400, label: \"EU\" },\n  ] }]}\n/>",
    "tagline": "Scatter and bubble plots, no deps"
  },
  {
    "name": "BubbleChart",
    "slug": "bubble-chart",
    "group": "Charts",
    "importName": "BubbleChart",
    "summary": "A dependency-free SVG bubble chart — a ScatterChart preset that sizes each dot by a third value (z) across two nice-scaled numeric axes. Reach for it when you need to show a third dimension (volume, revenue, weight) on top of an x/y relationship.",
    "propsRows": [
      {
        "prop": "series",
        "type": "ScatterSeries[]",
        "required": true,
        "default": "—",
        "description": "The series to plot; each has an optional name/color and a list of { x, y, z?, label? } points."
      },
      {
        "prop": "bubble",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Size the dots by their z value; on by default for BubbleChart, and also auto-enabled when any point has a numeric z."
      },
      {
        "prop": "maxBubble",
        "type": "number",
        "required": false,
        "default": "26",
        "description": "Maximum bubble radius in pixels — the largest z value maps to this radius, with area scaling as radius ∝ √z."
      },
      {
        "prop": "dotRadius",
        "type": "number",
        "required": false,
        "default": "4.5",
        "description": "Fixed dot radius in pixels used when bubble sizing is turned off."
      },
      {
        "prop": "height",
        "type": "number",
        "required": false,
        "default": "300",
        "description": "Pixel height of the chart, which also sets the SVG aspect ratio so dots stay round."
      },
      {
        "prop": "xLabel",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Axis title drawn beneath the x axis."
      },
      {
        "prop": "yLabel",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Axis title drawn, rotated, beside the y axis."
      },
      {
        "prop": "showGrid",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Whether to render the background grid lines behind the plotted points."
      },
      {
        "prop": "showLegend",
        "type": "boolean",
        "required": false,
        "default": "true when >1 series",
        "description": "Whether to show the series legend; defaults on when there is more than one series."
      },
      {
        "prop": "xFormat",
        "type": "(value: number) => string",
        "required": false,
        "default": "—",
        "description": "Formatter for x values in tooltips and the hidden table; defaults to valueFormat."
      },
      {
        "prop": "yFormat",
        "type": "(value: number) => string",
        "required": false,
        "default": "—",
        "description": "Formatter for y values in tooltips and the hidden table; defaults to valueFormat."
      },
      {
        "prop": "valueFormat",
        "type": "(value: number) => string",
        "required": false,
        "default": "—",
        "description": "Fallback value formatter for x/y/z, using locale-grouped numbers by default."
      },
      {
        "prop": "ariaLabel",
        "type": "string",
        "required": false,
        "default": "\"bubble chart\"",
        "description": "Accessible name for the chart's role=\"img\" SVG; per-point values are exposed via the hidden data table instead."
      },
      {
        "prop": "tableFallback",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Render a visually-hidden data table as an accessible text alternative to the SVG (WCAG 1.1.1)."
      },
      {
        "prop": "caption",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Caption for the hidden data table; defaults to the chart's accessible label."
      },
      {
        "prop": "onDataClick",
        "type": "(payload) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the clicked item's data + metadata; the clicked mark also toggles a persistent selected outline."
      },
      {
        "prop": "zoomable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Enable drag-to-zoom plus shift-drag pan, mouse-wheel zoom, and a reset button over the chart."
      }
    ],
    "snippet": "import { BubbleChart } from \"twico-ui\";\n\n<BubbleChart\n  series={[\n    { name: \"Plans\", points: [\n      { x: 12, y: 40, z: 800, label: \"Starter\" },\n      { x: 26, y: 65, z: 2400, label: \"Team\" },\n      { x: 48, y: 82, z: 5200, label: \"Business\" },\n    ] },\n  ]}\n  xLabel=\"Seats\"\n  yLabel=\"Satisfaction\"\n/>",
    "tagline": "x/y points sized by a third value"
  },
  {
    "name": "RadarChart",
    "slug": "radar-chart",
    "group": "Charts",
    "importName": "RadarChart",
    "summary": "A dependency-free SVG radar (spider) chart that plots one or more series as closed polygons over a shared set of categorical axes radiating from a center. Reach for it to compare multi-dimensional profiles — skill sets, scorecards, feature ratings — where each entity is a shape across the same handful of metrics.",
    "propsRows": [
      {
        "prop": "data",
        "type": "RadarDatum<K>[]",
        "required": true,
        "default": "—",
        "description": "Data rows, one per axis; each carries a label plus one numeric field for every series key you plot."
      },
      {
        "prop": "series",
        "type": "K[]",
        "required": false,
        "default": "[\"value\"]",
        "description": "Series field names to draw as polygons; supplying more than one overlays several shapes on the same axes."
      },
      {
        "prop": "max",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Radial value at the outer ring; defaults to a nice ceiling computed from the largest datum."
      },
      {
        "prop": "levels",
        "type": "number",
        "required": false,
        "default": "4",
        "description": "Number of concentric grid rings drawn between the center and the outer edge of the chart."
      },
      {
        "prop": "fill",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Fills each polygon at low opacity in addition to its stroke; set false for a clean outline."
      },
      {
        "prop": "showLegend",
        "type": "boolean",
        "required": false,
        "default": "series.length > 1",
        "description": "Shows a series legend; defaults to true when more than one series is plotted, otherwise false."
      },
      {
        "prop": "showDots",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Draws a marker dot at each polygon vertex where an axis meets its series value."
      },
      {
        "prop": "colors",
        "type": "string[]",
        "required": false,
        "default": "—",
        "description": "Per-series CSS colors, cycled when shorter than series; defaults to the built-in design-token palette."
      },
      {
        "prop": "valueFormat",
        "type": "(value: number) => string",
        "required": false,
        "default": "—",
        "description": "Formats values shown in tooltips and the hidden accessible data-table cells."
      },
      {
        "prop": "height",
        "type": "number",
        "required": false,
        "default": "300",
        "description": "Pixel height of the chart, which renders on a square canvas of this size."
      },
      {
        "prop": "ariaLabel",
        "type": "string",
        "required": false,
        "default": "\"radar chart\"",
        "description": "Accessible name for the chart's role=\"img\" SVG; also accepts the aria-label attribute."
      },
      {
        "prop": "tableFallback",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Renders a visually-hidden data table as a text alternative to the SVG for screen readers (WCAG 1.1.1)."
      },
      {
        "prop": "caption",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Caption for the hidden data table; defaults to the chart's accessible label."
      },
      {
        "prop": "onDataClick",
        "type": "(payload) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the clicked item's data + metadata; the clicked mark also toggles a persistent selected outline."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { RadarChart } from \"twico-ui\";\n\n<RadarChart\n  series={[\"team\", \"rival\"]}\n  showLegend\n  data={[\n    { label: \"Speed\", team: 80, rival: 65 },\n    { label: \"Power\", team: 60, rival: 90 },\n    { label: \"Defense\", team: 85, rival: 60 },\n  ]}\n/>\n\n<RadarChart series={[\"score\"]} max={100} levels={5} data={scoreData} />",
    "tagline": "Compare multi-dimensional profiles as overlaid polygons"
  },
  {
    "name": "PolarAreaChart",
    "slug": "polar-area-chart",
    "group": "Charts",
    "importName": "PolarAreaChart",
    "summary": "A dependency-free inline-SVG polar-area (Coxcomb / Nightingale rose) chart of equal-angle slices whose radius encodes each value over concentric value rings. Reach for it to compare a handful of categories where slice area — scaled by the square root so it stays statistically honest — reads more naturally than bars or wedges.",
    "propsRows": [
      {
        "prop": "data",
        "type": "PolarAreaDatum[]",
        "required": true,
        "default": "—",
        "description": "Data points — one equal-angle slice each, ordered clockwise from startAngle, each with a label, value, and optional color."
      },
      {
        "prop": "max",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Radial maximum (the value at the outer ring); defaults to a nice ceiling of the largest value."
      },
      {
        "prop": "levels",
        "type": "number",
        "required": false,
        "default": "4",
        "description": "Number of concentric grid rings drawn, which also sets how many value tick labels appear."
      },
      {
        "prop": "startAngle",
        "type": "number",
        "required": false,
        "default": "0",
        "description": "Angle in degrees of the first slice's leading edge, measured clockwise from the 12 o'clock position."
      },
      {
        "prop": "showLegend",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Show the per-slice legend listing each category label with its swatch below the chart."
      },
      {
        "prop": "valueFormat",
        "type": "(value: number) => string",
        "required": false,
        "default": "fmtNumber",
        "description": "Formats values shown in the per-slice tooltip and the hidden data-table cells."
      },
      {
        "prop": "height",
        "type": "number",
        "required": false,
        "default": "280",
        "description": "Pixel height of the chart; the square plotting area is centered within the full-width container."
      },
      {
        "prop": "colors",
        "type": "string[]",
        "required": false,
        "default": "—",
        "description": "Per-slice colors (any CSS color) cycled across slices; defaults to the built-in token palette."
      },
      {
        "prop": "ariaLabel",
        "type": "string",
        "required": false,
        "default": "\"polar area chart\"",
        "description": "Accessible name for the chart's SVG role=\"img\"; aria-label is also accepted as an alternative."
      },
      {
        "prop": "tableFallback",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Render a visually-hidden data table as an accessible text alternative for screen readers (WCAG 1.1.1)."
      },
      {
        "prop": "caption",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Caption for the hidden data table; defaults to the chart's accessible label when omitted."
      },
      {
        "prop": "onDataClick",
        "type": "(payload) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the clicked item's data + metadata; the clicked mark also toggles a persistent selected outline."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { PolarAreaChart } from \"twico-ui\";\n\n<PolarAreaChart\n  data={[\n    { label: \"Mon\", value: 12 },\n    { label: \"Tue\", value: 30 },\n    { label: \"Wed\", value: 22 },\n    { label: \"Thu\", value: 41 },\n    { label: \"Fri\", value: 18, color: \"var(--rose-500)\" },\n  ]}\n  valueFormat={(v) => `${v}h`}\n/>\n\n<PolarAreaChart max={100} levels={5} startAngle={-90} showLegend={false} data={[\n  { label: \"N\", value: 40 }, { label: \"E\", value: 65 }, { label: \"S\", value: 25 }, { label: \"W\", value: 80 },\n]} />",
    "tagline": "Nightingale rose chart, area-honest and dependency-free"
  },
  {
    "name": "Heatmap",
    "slug": "heatmap",
    "group": "Charts",
    "importName": "Heatmap",
    "summary": "A dependency-free SVG matrix of colored cells keyed by (x, y), each shaded by a single-hue intensity scale between min and max. Reach for it to reveal density, correlation, or activity patterns across two categorical dimensions — think punch-card activity grids, cohort retention, or correlation matrices.",
    "propsRows": [
      {
        "prop": "data",
        "type": "HeatmapDatum[]",
        "required": true,
        "default": "—",
        "description": "Cells to plot as { x, y, value } objects; X columns and Y rows are derived from these in first-seen order."
      },
      {
        "prop": "min",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Low end of the color scale; defaults to the minimum value found in data."
      },
      {
        "prop": "max",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "High end of the color scale; defaults to the maximum value found in data."
      },
      {
        "prop": "colorScale",
        "type": "string",
        "required": false,
        "default": "\"var(--brand-500)\"",
        "description": "Base token color for the high end; cells mix it over transparent by their value intensity."
      },
      {
        "prop": "showValues",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Print each cell's formatted value at its center in addition to the color shading."
      },
      {
        "prop": "cellGap",
        "type": "number",
        "required": false,
        "default": "2",
        "description": "Gap in pixels between adjacent cells in the grid."
      },
      {
        "prop": "radius",
        "type": "number",
        "required": false,
        "default": "2",
        "description": "Cell corner radius in pixels."
      },
      {
        "prop": "xLabel",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Optional title rendered beneath the X-axis category labels."
      },
      {
        "prop": "yLabel",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Optional title rendered rotated alongside the Y-axis category labels."
      },
      {
        "prop": "showLegend",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Show the low-to-high gradient scale legend below the grid."
      },
      {
        "prop": "valueFormat",
        "type": "(value: number) => string",
        "required": false,
        "default": "fmtNumber",
        "description": "Formatter for tooltips, printed cell values, and the hidden data table."
      },
      {
        "prop": "height",
        "type": "number",
        "required": false,
        "default": "300",
        "description": "Pixel height of the chart."
      },
      {
        "prop": "ariaLabel",
        "type": "string",
        "required": false,
        "default": "\"heatmap\"",
        "description": "Accessible name for the chart's SVG role=\"img\"; also accepts aria-label, with per-cell values exposed via the hidden table."
      },
      {
        "prop": "tableFallback",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Render a visually-hidden data table as an accessible text alternative (WCAG 1.1.1)."
      },
      {
        "prop": "caption",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Caption for the hidden data table; defaults to the chart's accessible label."
      },
      {
        "prop": "onDataClick",
        "type": "(payload) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the clicked item's data + metadata; the clicked mark also toggles a persistent selected outline."
      },
      {
        "prop": "zoomable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Enable drag-to-zoom plus shift-drag pan, mouse-wheel zoom, and a reset button over the chart."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Heatmap } from \"twico-ui\";\n\n<Heatmap\n  xLabel=\"Hour\"\n  yLabel=\"Day\"\n  data={[\n    { x: \"9a\", y: \"Mon\", value: 12 }, { x: \"12p\", y: \"Mon\", value: 48 },\n    { x: \"9a\", y: \"Tue\", value: 20 }, { x: \"12p\", y: \"Tue\", value: 62 },\n  ]}\n/>\n\n<Heatmap showValues colorScale=\"var(--emerald-500)\" valueFormat={(v) => `${v}%`} data={cells} />",
    "tagline": "Colored (x, y) matrix on an intensity scale"
  },
  {
    "name": "FunnelChart",
    "slug": "funnel-chart",
    "group": "Charts",
    "importName": "FunnelChart",
    "summary": "A dependency-free inline-SVG funnel chart that draws descending stages as centered trapezoids tapering from each stage's value to the next. Reach for it to visualize conversion or drop-off flows where each step is a subset of the one above.",
    "propsRows": [
      {
        "prop": "data",
        "type": "FunnelDatum[]",
        "required": true,
        "default": "—",
        "description": "Funnel stages, each `{ label, value, color? }`, ordered from the widest/top stage down to the narrowest."
      },
      {
        "prop": "showValues",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Print each stage's formatted value in its centered caption."
      },
      {
        "prop": "showPercent",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Print each stage's percentage of the first (top) stage in its caption."
      },
      {
        "prop": "horizontal",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Lay the funnel out left→right (tapering vertically) instead of the default top→bottom flow."
      },
      {
        "prop": "gap",
        "type": "number",
        "required": false,
        "default": "2",
        "description": "Pixel gap between adjacent stage bands."
      },
      {
        "prop": "height",
        "type": "number",
        "required": false,
        "default": "300",
        "description": "Pixel height of the chart."
      },
      {
        "prop": "colors",
        "type": "string[]",
        "required": false,
        "default": "—",
        "description": "Per-stage colors (any CSS color), cycled when shorter than data; defaults to the token palette."
      },
      {
        "prop": "valueFormat",
        "type": "(value: number) => string",
        "required": false,
        "default": "toLocaleString",
        "description": "Formatter for captions, tooltips, and the hidden data-table cells."
      },
      {
        "prop": "ariaLabel",
        "type": "string",
        "required": false,
        "default": "\"funnel chart\"",
        "description": "Accessible name for the chart's `<svg role=\"img\">`; also accepts `aria-label`, with per-stage values in the hidden table."
      },
      {
        "prop": "tableFallback",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Render a visually-hidden data table as an accessible text alternative (WCAG 1.1.1)."
      },
      {
        "prop": "caption",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Caption for the hidden data table; defaults to the chart's accessible label."
      },
      {
        "prop": "onDataClick",
        "type": "(payload) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the clicked item's data + metadata; the clicked mark also toggles a persistent selected outline."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { FunnelChart } from \"twico-ui\";\n\n<FunnelChart\n  data={[\n    { label: \"Visits\", value: 8200 },\n    { label: \"Signups\", value: 4100 },\n    { label: \"Trials\", value: 1600 },\n    { label: \"Paid\", value: 540 },\n  ]}\n  valueFormat={(v) => v.toLocaleString()}\n/>\n\n<FunnelChart horizontal showPercent={false} height={220} data={[\n  { label: \"Leads\", value: 500, color: \"var(--sky-500)\" },\n  { label: \"Qualified\", value: 320 },\n  { label: \"Won\", value: 90 },\n]} />",
    "tagline": "Descending funnel stages for conversion flows"
  },
  {
    "name": "Treemap",
    "slug": "treemap",
    "group": "Charts",
    "importName": "Treemap",
    "summary": "A dependency-free SVG treemap that partitions a rectangle into tiles sized in proportion to a flat list of values, using a squarified layout that keeps tile aspect ratios near 1:1. Reach for it to show the relative weight of parts within a whole — spend by category, storage by bucket — where a pie would crowd or a bar chart would lose the sense of area.",
    "propsRows": [
      {
        "prop": "data",
        "type": "TreemapDatum[]",
        "required": true,
        "default": "—",
        "description": "Tiles to lay out; each has a label, a non-negative value driving its area, and an optional color override."
      },
      {
        "prop": "showValues",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Draw the formatted value under the label inside tiles tall enough to fit both lines of text."
      },
      {
        "prop": "valueFormat",
        "type": "(value: number) => string",
        "required": false,
        "default": "toLocaleString",
        "description": "Formatter applied to the tooltip, the in-tile value, and the hidden data-table cells."
      },
      {
        "prop": "height",
        "type": "number",
        "required": false,
        "default": "300",
        "description": "Pixel height, which also sets the SVG's aspect ratio; the width fills the container."
      },
      {
        "prop": "colors",
        "type": "string[]",
        "required": false,
        "default": "—",
        "description": "Tile colors cycled by index; defaults to the built-in token palette, and a datum's own color wins."
      },
      {
        "prop": "gap",
        "type": "number",
        "required": false,
        "default": "2",
        "description": "Gap in pixels inset between adjacent tiles so their boundaries read clearly."
      },
      {
        "prop": "ariaLabel",
        "type": "string",
        "required": false,
        "default": "\"treemap\"",
        "description": "Accessible name for the chart's role=\"img\" SVG; also accepts aria-label, with values exposed via the data table."
      },
      {
        "prop": "tableFallback",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Render a visually-hidden data table of value and share as an accessible text alternative (WCAG 1.1.1)."
      },
      {
        "prop": "caption",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Caption for the hidden data table; defaults to the chart's accessible label when omitted."
      },
      {
        "prop": "onDataClick",
        "type": "(payload) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the clicked item's data + metadata; the clicked mark also toggles a persistent selected outline."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Treemap } from \"twico-ui\";\n\n<Treemap\n  ariaLabel=\"Cloud spend by service\"\n  valueFormat={(v) => `$${v.toLocaleString()}`}\n  data={[\n    { label: \"Compute\", value: 4200 },\n    { label: \"Storage\", value: 2600 },\n    { label: \"Network\", value: 1800 },\n    { label: \"Other\", value: 700, color: \"var(--slate-500)\" },\n  ]}\n/>",
    "tagline": "Squarified area treemap for part-to-whole"
  },
  {
    "name": "Candlestick",
    "slug": "candlestick",
    "group": "Charts",
    "importName": "Candlestick",
    "summary": "An OHLC candlestick chart that draws one candle per period — a high→low wick and an open→close body colored by direction — as dependency-free inline SVG. Reach for it to visualize price or range data over time; use Chart for bars, lines and areas.",
    "propsRows": [
      {
        "prop": "data",
        "type": "CandlestickDatum[]",
        "required": true,
        "default": "—",
        "description": "OHLC data points, one candle each ({ label, open, high, low, close }), given in chronological order."
      },
      {
        "prop": "upColor",
        "type": "string",
        "required": false,
        "default": "\"var(--color-success)\"",
        "description": "Color for up candles where close is greater than or equal to open, accepting any CSS color."
      },
      {
        "prop": "downColor",
        "type": "string",
        "required": false,
        "default": "\"var(--color-danger)\"",
        "description": "Color for down candles where close is less than open, accepting any CSS color."
      },
      {
        "prop": "height",
        "type": "number",
        "required": false,
        "default": "300",
        "description": "Pixel height of the chart; the width always fills the container at 100 percent."
      },
      {
        "prop": "showGrid",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Whether to draw the horizontal value grid lines behind the candles."
      },
      {
        "prop": "showAxis",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Whether to render the value axis and the category (x) labels, which thin out automatically when dense."
      },
      {
        "prop": "valueFormat",
        "type": "(value: number) => string",
        "required": false,
        "default": "toLocaleString",
        "description": "Formats values in the per-candle tooltip and the hidden data-table cells."
      },
      {
        "prop": "ariaLabel",
        "type": "string",
        "required": false,
        "default": "\"candlestick chart\"",
        "description": "Accessible name for the chart's SVG role=\"img\"; aria-label is also accepted as an alternative."
      },
      {
        "prop": "tableFallback",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Renders a visually-hidden data table as an accessible text alternative to the SVG (WCAG 1.1.1)."
      },
      {
        "prop": "caption",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Caption for the hidden data table; defaults to the chart's accessible label when omitted."
      },
      {
        "prop": "onDataClick",
        "type": "(payload) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the clicked item's data + metadata; the clicked mark also toggles a persistent selected outline."
      },
      {
        "prop": "zoomable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Enable drag-to-zoom plus shift-drag pan, mouse-wheel zoom, and a reset button over the chart."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Candlestick } from \"twico-ui\";\n\n<Candlestick\n  valueFormat={(v) => `$${v}`}\n  data={[\n    { label: \"Mon\", open: 132, high: 138, low: 130, close: 136 },\n    { label: \"Tue\", open: 136, high: 141, low: 134, close: 135 },\n    { label: \"Wed\", open: 135, high: 137, low: 128, close: 129 },\n  ]}\n/>",
    "tagline": "Dependency-free OHLC candlestick chart"
  },
  {
    "name": "Boxplot",
    "slug": "boxplot",
    "group": "Charts",
    "importName": "Boxplot",
    "summary": "A dependency-free inline-SVG box-and-whisker chart that draws one box per category from a five-number summary (min, Q1, median, Q3, max) with whiskers and optional outlier points. Reach for it to compare the spread, skew, and outliers of distributions across groups where a bar or line chart would hide the shape of the data.",
    "propsRows": [
      {
        "prop": "data",
        "type": "BoxplotDatum[]",
        "required": true,
        "default": "—",
        "description": "The boxes to plot, one per category, each a five-number summary with an optional array of outlier values."
      },
      {
        "prop": "color",
        "type": "string",
        "required": false,
        "default": "\"var(--color-primary)\"",
        "description": "Box fill and stroke accent, accepting any CSS color including a design token reference."
      },
      {
        "prop": "height",
        "type": "number",
        "required": false,
        "default": "300",
        "description": "Pixel height of the chart; the width fills its container at 100%."
      },
      {
        "prop": "showGrid",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Whether to draw horizontal grid lines at the value axis ticks behind the boxes."
      },
      {
        "prop": "showAxis",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Whether to render the value axis and the category labels under each box."
      },
      {
        "prop": "valueFormat",
        "type": "(value: number) => string",
        "required": false,
        "default": "toLocaleString",
        "description": "Formatter applied to values in the per-box tooltip and the hidden data table."
      },
      {
        "prop": "ariaLabel",
        "type": "string",
        "required": false,
        "default": "\"box plot\"",
        "description": "Accessible name for the chart's role=\"img\" SVG; per-box values are exposed via the hidden data table."
      },
      {
        "prop": "tableFallback",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Renders a visually-hidden data table as an accessible text alternative for screen readers (WCAG 1.1.1)."
      },
      {
        "prop": "caption",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Caption for the hidden data table; defaults to the chart's accessible label when omitted."
      },
      {
        "prop": "onDataClick",
        "type": "(payload) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the clicked item's data + metadata; the clicked mark also toggles a persistent selected outline."
      },
      {
        "prop": "zoomable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Enable drag-to-zoom plus shift-drag pan, mouse-wheel zoom, and a reset button over the chart."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Boxplot } from \"twico-ui\";\n\n<Boxplot\n  data={[\n    { label: \"API\", min: 12, q1: 24, median: 33, q3: 42, max: 58, outliers: [72] },\n    { label: \"Web\", min: 18, q1: 30, median: 41, q3: 52, max: 66 },\n    { label: \"Cache\", min: 8, q1: 20, median: 27, q3: 38, max: 49 },\n  ]}\n  valueFormat={(v) => `${v}ms`}\n/>",
    "tagline": "Box-and-whisker distribution chart"
  },
  {
    "name": "RangeChart",
    "slug": "range-chart",
    "group": "Charts",
    "importName": "RangeChart",
    "summary": "A dependency-free inline-SVG chart for values that span a min→max range: horizontal range bars for a timeline/Gantt of one band per row, or a range area shading the band between a per-category min line and max line. Reach for it when each data point is an interval (start→end, low→high) rather than a single value.",
    "propsRows": [
      {
        "prop": "type",
        "type": "\"bar\" | \"area\"",
        "required": false,
        "default": "\"bar\"",
        "description": "Chooses horizontal range bars (a timeline/Gantt) or a range area shading the band between a min and max line."
      },
      {
        "prop": "data",
        "type": "RangeDatum[]",
        "required": true,
        "default": "—",
        "description": "Range points, each a { label, min, max, color? }; bars run top→bottom while the area runs left→right."
      },
      {
        "prop": "height",
        "type": "number",
        "required": false,
        "default": "300",
        "description": "Pixel height of the chart; the SVG stretches to fill 100% of its container width."
      },
      {
        "prop": "showGrid",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Toggles the value grid lines — vertical for bars, horizontal for the area band."
      },
      {
        "prop": "showAxis",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Toggles the value axis together with the per-category labels drawn alongside the chart."
      },
      {
        "prop": "colors",
        "type": "string[]",
        "required": false,
        "default": "—",
        "description": "Palette for bar fills and the area band, cycled by index; defaults to the built-in token palette."
      },
      {
        "prop": "valueFormat",
        "type": "(value: number) => string",
        "required": false,
        "default": "toLocaleString",
        "description": "Formats numbers in tooltips and the hidden data-table cells, e.g. adding units or currency symbols."
      },
      {
        "prop": "ariaLabel",
        "type": "string",
        "required": false,
        "default": "\"range <type> chart\"",
        "description": "Accessible name for the chart's role=\"img\" SVG; aria-label is also accepted as an alias."
      },
      {
        "prop": "tableFallback",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Renders a visually-hidden min/max data table as an accessible text alternative for screen readers (WCAG 1.1.1)."
      },
      {
        "prop": "caption",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Caption for the hidden data table; defaults to the chart's accessible label when omitted."
      },
      {
        "prop": "onDataClick",
        "type": "(payload) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the clicked item's data + metadata; the clicked mark also toggles a persistent selected outline."
      },
      {
        "prop": "zoomable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Enable drag-to-zoom plus shift-drag pan, mouse-wheel zoom, and a reset button over the chart."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { RangeChart } from \"twico-ui\";\n\n<RangeChart type=\"bar\" data={[\n  { label: \"Design\", min: 0, max: 4 },\n  { label: \"Build\", min: 3, max: 9 },\n]} />\n\n<RangeChart type=\"area\" data={[\n  { label: \"Mon\", min: 12, max: 20 },\n  { label: \"Tue\", min: 14, max: 24 },\n]} />",
    "tagline": "Range bars and min–max area bands"
  },
  {
    "name": "Checkbox",
    "slug": "checkbox",
    "group": "Inputs",
    "summary": "An accessible checkbox with an animated checkmark, optional label and description, and an indeterminate (mixed) state. Use it for binary on/off choices in forms, or as a \"select all\" control that can show a partially-selected dash.",
    "importName": "Checkbox",
    "propsRows": [
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders text or a node beside the box, serving as the clickable caption that describes what the checkbox toggles."
      },
      {
        "prop": "description",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Shows secondary helper text below the label to clarify the option's meaning or consequences without crowding it."
      },
      {
        "prop": "indeterminate",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Displays the mixed dash state instead of a check, ideal for a select-all that is only partially selected."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\"",
        "required": false,
        "default": "\"md\"",
        "description": "Adjusts the checkbox dimensions between sm and md to match the density of the surrounding form layout."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Sets the accent color of the checked/active state from six semantic intents like success, danger, or info."
      },
      {
        "prop": "checked",
        "type": "boolean",
        "required": false,
        "default": "—",
        "description": "Drives the checked state in controlled mode, requiring an onChange handler to keep the input in sync."
      },
      {
        "prop": "defaultChecked",
        "type": "boolean",
        "required": false,
        "default": "—",
        "description": "Sets the initial checked state for uncontrolled usage, after which the input manages its own value internally."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Blocks interaction and dims the control when true, signaling the option is currently unavailable to the user."
      },
      {
        "prop": "focusableWhenDisabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Keeps a disabled control keyboard-reachable via aria-disabled for a refusal Tooltip; its name is withheld, so it submits nothing."
      },
      {
        "prop": "onChange",
        "type": "React.ChangeEventHandler<HTMLInputElement>",
        "required": false,
        "default": "—",
        "description": "Fires on every toggle with the native change event, letting you read the new checked state and update state."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Sets the input's id used to associate the label, auto-generated when omitted so the click target stays connected."
      },
      {
        "prop": "className",
        "type": "string",
        "required": false,
        "default": "\"\"",
        "description": "Appends extra class names to the wrapping label element for custom spacing, alignment, or layout overrides."
      },
      {
        "prop": "error",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Error message shown below the control; tints the box red and wires aria-invalid/aria-describedby."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "name",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Form field name submitted with the value."
      },
      {
        "prop": "placeholder",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Placeholder text shown while the field is empty."
      },
      {
        "prop": "readOnly",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Makes the field non-editable while still focusable/selectable."
      },
      {
        "prop": "required",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Marks the field required for native form validation."
      },
      {
        "prop": "autoComplete",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Browser autocomplete hint (e.g. \"email\", \"off\")."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto <input> after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.InputHTMLAttributes<HTMLInputElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for <input> — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Checkbox } from \"twico-ui\";\n\n<Checkbox label=\"Subscribe to updates\" defaultChecked />\n<Checkbox label=\"Select all\" indeterminate />\n<Checkbox\n  label=\"Notifications\"\n  description=\"Get email alerts for new activity\"\n/>\n<Checkbox label=\"Disabled option\" disabled />\n<Checkbox label=\"Compact\" size=\"sm\" />",
    "tagline": "Accessible checkbox with an indeterminate state"
  },
  {
    "name": "Code",
    "slug": "code",
    "group": "Typography",
    "importName": "Code",
    "summary": "Inline code with a mono font and a subtle token-styled surface — use it instead of a bare code tag.",
    "propsRows": [
      {
        "prop": "as",
        "type": "ElementType",
        "required": false,
        "default": "\"code\"",
        "description": "Overrides the rendered element, defaulting to a code tag but allowing any tag when the semantics differ."
      },
      {
        "prop": "children",
        "type": "ReactNode",
        "required": false,
        "default": "—",
        "description": "Provides the inline code text or nodes shown in the mono font on the subtle token-styled surface."
      },
      {
        "prop": "block",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Render a scrollable multi-line `<pre>` block instead of the inline pill; defaults `as` to \"pre\"."
      },
      {
        "prop": "copyable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Show a copy-to-clipboard button (typically with `block`)."
      },
      {
        "prop": "copyLabel",
        "type": "string",
        "required": false,
        "default": "\"Copy code\"",
        "description": "Accessible label for the copy button."
      },
      {
        "prop": "copiedLabel",
        "type": "string",
        "required": false,
        "default": "\"Copied\"",
        "description": "Accessible label announced after a successful copy."
      },
      {
        "prop": "href",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Link destination — only used with as=\"a\"; scheme-sanitized (javascript:/data:/vbscript: render without href)."
      },
      {
        "prop": "target",
        "type": "React.HTMLAttributeAnchorTarget",
        "required": false,
        "default": "—",
        "description": "Anchor target — only used with as=\"a\" (e.g. \"_blank\")."
      },
      {
        "prop": "rel",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Anchor rel — only used with as=\"a\"; pair \"noopener noreferrer\" with target=\"_blank\"."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Code, Text } from \"twico-ui\";\n\n<Text>Install with <Code>npm install twico-ui</Code>.</Text>",
    "tagline": "Inline code with a mono surface"
  },
  {
    "name": "ColorPicker",
    "slug": "colorpicker",
    "group": "Inputs",
    "summary": "ColorPicker is a popover-based color input featuring a saturation/value square, a hue slider, a hex text field, and preset swatches, with the value represented as a hex string. Use it when you need users to choose a color (e.g. a brand or theme color), either controlled via value/onChange or uncontrolled via defaultValue.",
    "importName": "ColorPicker",
    "propsRows": [
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders an optional caption above the trigger to describe which color the picker controls, such as a brand color."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Recolors the hex-input focus accent using one of six semantic intents; defaults to primary."
      },
      {
        "prop": "value",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Sets the selected hex color in controlled mode, pairing with onChange to keep the displayed color in sync."
      },
      {
        "prop": "defaultValue",
        "type": "string",
        "required": false,
        "default": "\"#6366F1\"",
        "description": "Provides the initial hex color for uncontrolled usage, after which the picker tracks selection internally."
      },
      {
        "prop": "presets",
        "type": "string[]",
        "required": false,
        "default": "8 default swatches (e.g. #6366F1, #0EA5E9, #14B8A6, ...)",
        "description": "Lists hex swatch colors shown below the picker for quick one-click selection of common or brand-approved colors."
      },
      {
        "prop": "onChange",
        "type": "(hex: string) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the new hex string whenever the user adjusts saturation, hue, the text field, or picks a preset."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disable all interaction (the popover cannot be opened)."
      },
      {
        "prop": "hint",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Helper text shown below when there is no error."
      },
      {
        "prop": "reserveFooter",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Always render the footer lane, empty when there is nothing to say, so this field is the same height as one that has a hint, an error or a counter. A row of fields aligned with align=\"flex-end\" splits onto two lines the moment ONE of them has a hint — that field grows a footer and the others do not, so the caption ends up moving a different control. align cannot fix it: flex-start lines up the labels instead, so the controls part company as soon as one label wraps. Set it per field, or once on any ancestor (data-reserve-footer) for everything inside — the safer habit in a row, since with a per-field prop alone, adding a field later and forgetting it brings the misalignment straight back."
      },
      {
        "prop": "error",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Error message — turns the field red and replaces the hint."
      },
      {
        "prop": "alpha",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Show an alpha slider and emit 8-digit `#RRGGBBAA`; the hex input then accepts 3/6/8-digit hex."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Control size."
      },
      {
        "prop": "required",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Marks the field required (adds an asterisk to the label)."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { ColorPicker } from \"twico-ui\";\n\n// Controlled\nconst [color, setColor] = React.useState(\"#6366F1\");\n<ColorPicker label=\"Brand color\" value={color} onChange={setColor} />\n\n// Uncontrolled with custom presets\n<ColorPicker\n  defaultValue=\"#14B8A6\"\n  presets={[\"#6366F1\", \"#14B8A6\", \"#F43F5E\"]}\n/>",
    "tagline": "Popover color input with hue and swatches"
  },
  {
    "name": "Combobox",
    "slug": "combobox",
    "group": "Inputs",
    "summary": "Combobox is a searchable single-select dropdown (MUI-Autocomplete style) where you type directly in the field to filter options, with support for grouped options and two-line (title + subtitle) entries. Use it when a select list is long enough that users benefit from typeahead filtering rather than scrolling.",
    "importName": "Combobox",
    "propsRows": [
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders a caption above the control to identify the field and improve accessibility for the searchable select."
      },
      {
        "prop": "hint",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Shows helper text below the field to guide input, displayed only while no error message is present."
      },
      {
        "prop": "reserveFooter",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Always render the footer lane, empty when there is nothing to say, so this field is the same height as one that has a hint, an error or a counter. A row of fields aligned with align=\"flex-end\" splits onto two lines the moment ONE of them has a hint — that field grows a footer and the others do not, so the caption ends up moving a different control. align cannot fix it: flex-start lines up the labels instead, so the controls part company as soon as one label wraps. Set it per field, or once on any ancestor (data-reserve-footer) for everything inside — the safer habit in a row, since with a per-field prop alone, adding a field later and forgetting it brings the misalignment straight back."
      },
      {
        "prop": "error",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Displays an error message, marks the field invalid, and replaces the hint to flag a failed validation."
      },
      {
        "prop": "virtualized",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Virtualize the option list — render only the visible slice (plus overscan) so long lists open fast."
      },
      {
        "prop": "overscan",
        "type": "number",
        "required": false,
        "default": "8",
        "description": "Extra option rows rendered above/below the viewport when virtualized, smoothing fast scrolling."
      },
      {
        "prop": "wrapOptions",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Wrap long option labels/descriptions onto multiple lines instead of truncating; takes precedence over virtualized."
      },
      {
        "prop": "renderOption",
        "type": "(option, state) => React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Render a custom body per option; twico keeps the row chrome, keyboard nav, and ARIA. Disables virtualized."
      },
      {
        "prop": "required",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Adds a required asterisk next to the label, signaling that the user must select a value before submitting."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Sets the control height across sm, md, or lg to match the density of the surrounding form."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Recolors the focus/open accent (border + ring) using one of six semantic intents; defaults to primary."
      },
      {
        "prop": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"Select…\"",
        "description": "Sets the muted text shown in the empty field before the user types to filter or selects an option."
      },
      {
        "prop": "options",
        "type": "Array<string | ComboboxOption | ComboboxGroup>",
        "required": true,
        "default": "—",
        "description": "Defines the selectable items as plain strings, value/label/description objects, or grouped option collections."
      },
      {
        "prop": "value",
        "type": "string | null",
        "required": false,
        "default": "—",
        "description": "Sets the selected option's value in controlled mode; a value with no matching option displays the raw value rather than an empty field."
      },
      {
        "prop": "defaultValue",
        "type": "string | null",
        "required": false,
        "default": "null",
        "description": "Provides the initial selection for uncontrolled usage, defaulting to null so the field starts empty."
      },
      {
        "prop": "defaultQuery",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Seeds the search text each time the menu opens (caret at the end), silent to onInputChange but reported to onQueryChange as \"seed\"; matched against option labels/descriptions, so a cell editor pre-fills with the option's label, not its value."
      },
      {
        "prop": "onChange",
        "type": "(value: string | null) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the newly selected value, or null when the selection is cleared, so you can update state."
      },
      {
        "prop": "clearable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Adds a clear button when a value is selected, letting users reset the field back to an empty selection."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Blocks typing and selection while dimming the field; see focusableWhenDisabled to keep its tab stop."
      },
      {
        "prop": "focusableWhenDisabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Keeps a disabled field focusable via aria-disabled plus readonly, so a Tooltip giving the reason is keyboard-reachable."
      },
      {
        "prop": "placement",
        "type": "\"bottom\" | \"top\"",
        "required": false,
        "default": "\"bottom\"",
        "description": "Open the menu upward instead of down (e.g. near a viewport bottom)."
      },
      {
        "prop": "portal",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Render the dropdown in a portal (position:fixed on document.body) so it is never clipped by a scrolling/overflow-hidden ancestor; auto-flips up near the viewport bottom."
      },
      {
        "prop": "minWidth",
        "type": "number",
        "required": false,
        "default": "0",
        "description": "Minimum popover width in px when portaled (useful when the control is narrow)."
      },
      {
        "prop": "onInputChange",
        "type": "(query: string) => void",
        "required": false,
        "default": "—",
        "description": "Called with the raw query on every keystroke only — drive a debounced remote fetch (with `loading` + `filter={false}`); onQueryChange adds the internal clears."
      },
      {
        "prop": "onQueryChange",
        "type": "(query: string, reason: ComboboxQueryReason) => void",
        "required": false,
        "default": "—",
        "description": "Fires on every query change with why it changed — \"input\", \"select\", \"close\" or \"seed\" — including the clears the component makes itself."
      },
      {
        "prop": "onOpenChange",
        "type": "(open: boolean) => void",
        "required": false,
        "default": "—",
        "description": "Fires with true when the menu opens and false when it closes, including the close that resets the typed query (onQueryChange reports that reset too)."
      },
      {
        "prop": "filter",
        "type": "boolean | ((option: ComboboxOption, query: string) => boolean)",
        "required": false,
        "default": "—",
        "description": "Client-side filtering: `false` shows options as-is (server-ranked); a function replaces the default label/description match."
      },
      {
        "prop": "loading",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Show a loading row instead of the option list / empty state."
      },
      {
        "prop": "emptyText",
        "type": "string",
        "required": false,
        "default": "\"No results found\"",
        "description": "Text shown when no options match."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "name",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Name for a hidden form field so the value is submitted natively; a disabled Combobox submits nothing, focusableWhenDisabled included."
      },
      {
        "prop": "readOnly",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Makes the field non-editable while still focusable/selectable."
      },
      {
        "prop": "autoComplete",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Browser autocomplete hint (e.g. \"email\", \"off\")."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to <input>, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto <input> after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.InputHTMLAttributes<HTMLInputElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for <input> — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Combobox } from \"twico-ui\";\n\nconst [country, setCountry] = useState(null);\n\n<Combobox\n  label=\"Country\"\n  placeholder=\"Search a country\"\n  clearable\n  value={country}\n  onChange={setCountry}\n  options={[\n    { group: \"Asia\", options: [\n      { value: \"id\", label: \"Indonesia\", description: \"Jakarta\" },\n      { value: \"jp\", label: \"Japan\", description: \"Tokyo\" },\n    ]},\n    { group: \"Europe\", options: [\n      { value: \"de\", label: \"Germany\", description: \"Berlin\" },\n    ]},\n  ]}\n/>",
    "tagline": "Searchable single-select with typeahead filtering"
  },
  {
    "name": "CommandPalette",
    "slug": "commandpalette",
    "group": "Overlay",
    "summary": "A ⌘K-style command palette overlay with searchable, grouped commands and full keyboard navigation (↑/↓, Enter, Esc). Use it to give users a fast, central way to run actions or jump around the app, typically opened on Cmd/Ctrl+K.",
    "importName": "CommandPalette",
    "propsRows": [
      {
        "prop": "open",
        "type": "boolean",
        "required": true,
        "default": "—",
        "description": "Controls whether the palette overlay is visible; you own this state and typically toggle it on Cmd/Ctrl+K."
      },
      {
        "prop": "onClose",
        "type": "() => void",
        "required": false,
        "default": "—",
        "description": "Fires when the palette should dismiss, such as on Esc, an overlay click, or after a command is selected."
      },
      {
        "prop": "commands",
        "type": "Command[]",
        "required": true,
        "default": "—",
        "description": "The list of Command objects to search, group, and render, each typically defining a label, action, and optional group."
      },
      {
        "prop": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"Type a command or search…\"",
        "description": "Sets the search input's placeholder text, defaulting to \"Type a command or search…\" to hint at the expected query."
      },
      {
        "prop": "emptyText",
        "type": "string",
        "required": false,
        "default": "\"No results found\"",
        "description": "The message shown when no command matches the current query, defaulting to \"No results found\"."
      },
      {
        "prop": "searchLabel",
        "type": "string",
        "required": false,
        "default": "\"Command palette search\"",
        "description": "Accessible name for the search input."
      },
      {
        "prop": "onClick",
        "type": "() => void",
        "required": false,
        "default": "—",
        "description": "Alias for onSelect, matching the other item-array APIs (Menu, List, Sidebar, ...) — used when onSelect is absent; palette closes after it runs."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { CommandPalette } from \"twico-ui\";\n\nconst [open, setOpen] = React.useState(false);\nReact.useEffect(() => {\n  const h = (e) => {\n    if ((e.metaKey || e.ctrlKey) && e.key === \"k\") { e.preventDefault(); setOpen(true); }\n  };\n  window.addEventListener(\"keydown\", h);\n  return () => window.removeEventListener(\"keydown\", h);\n}, []);\n\n<CommandPalette\n  open={open}\n  onClose={() => setOpen(false)}\n  commands={[\n    { group: \"Navigation\", label: \"Go to Dashboard\", shortcut: \"G D\", onSelect: () => {} },\n    { group: \"Actions\", label: \"New project\", keywords: \"create add\", onSelect: () => {} },\n  ]}\n/>",
    "tagline": "Cmd-K command overlay with keyboard navigation"
  },
  {
    "name": "Container",
    "slug": "container",
    "group": "Layout",
    "importName": "Container",
    "summary": "Centers content and caps its width with responsive horizontal padding — the outer wrapper for a page or section.",
    "propsRows": [
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\" | \"xl\" | \"full\" | string",
        "required": false,
        "default": "\"lg\"",
        "description": "Caps the maximum width using a named token (sm through xl, or full) or any CSS length, defaulting to \"lg\"."
      },
      {
        "prop": "padded",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Adds responsive horizontal padding so content does not touch the viewport edges; enabled by default, set false to remove it."
      },
      {
        "prop": "as",
        "type": "ElementType",
        "required": false,
        "default": "\"div\"",
        "description": "Chooses the rendered HTML element or component (such as \"section\" or \"main\"), defaulting to \"div\" for semantic flexibility."
      },
      {
        "prop": "sx",
        "type": "Sx",
        "required": false,
        "default": "—",
        "description": "Style escape hatch: flat CSS goes inline (wins over base); nested selectors/at-rules like \"&:hover\" or \"@media …\" compile to a scoped stylesheet."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Container, Heading } from \"twico-ui\";\n\n<Container size=\"lg\">\n  <Heading level={1}>Page title</Heading>\n</Container>",
    "tagline": "Centers and caps page content width"
  },
  {
    "name": "Currency",
    "slug": "currency",
    "group": "Inputs",
    "summary": "Currency is a text input for monetary amounts with a fixed currency defined in code: it renders the currency symbol as a prefix, the currency code as a suffix, and enforces the currency's decimal precision as you type. Use it when the currency is known up front (use CurrencyField when the user should pick one).",
    "importName": "Currency",
    "propsRows": [
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders a label above the input describing the monetary field, accepting any ReactNode for icons or rich text."
      },
      {
        "prop": "hint",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Shows helper text below the input to guide entry, displayed only when no error is present."
      },
      {
        "prop": "reserveFooter",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Always render the footer lane, empty when there is nothing to say, so this field is the same height as one that has a hint, an error or a counter. A row of fields aligned with align=\"flex-end\" splits onto two lines the moment ONE of them has a hint — that field grows a footer and the others do not, so the caption ends up moving a different control. align cannot fix it: flex-start lines up the labels instead, so the controls part company as soon as one label wraps. Set it per field, or once on any ancestor (data-reserve-footer) for everything inside — the safer habit in a row, since with a per-field prop alone, adding a field later and forgetting it brings the misalignment straight back."
      },
      {
        "prop": "error",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Displays an error message below the input and marks the field invalid, overriding any hint while set."
      },
      {
        "prop": "required",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Marks the field as required and renders an asterisk beside the label; off by default."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Sets the input height and padding (sm, md, or lg) to match the surrounding form's density, defaulting to \"md\"."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Recolors the focus/open accent (border + ring) using one of six semantic intents; defaults to primary."
      },
      {
        "prop": "currency",
        "type": "string",
        "required": false,
        "default": "\"USD\"",
        "description": "Selects the fixed currency by code from the built-in table (e.g. USD, EUR, IDR, JPY), driving symbol and precision."
      },
      {
        "prop": "precision",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Overrides the number of decimal digits enforced while typing, instead of the currency's default precision."
      },
      {
        "prop": "symbol",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Overrides the prefix symbol shown before the amount, useful when the built-in symbol for the currency isn't desired."
      },
      {
        "prop": "code",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Overrides the suffix code displayed after the amount, replacing the default currency code label."
      },
      {
        "prop": "value",
        "type": "string | number",
        "required": false,
        "default": "—",
        "description": "Sets the controlled amount as a string or number, keeping the input value driven entirely by your state."
      },
      {
        "prop": "defaultValue",
        "type": "string | number",
        "required": false,
        "default": "\"\"",
        "description": "Sets the initial amount for uncontrolled usage, after which the input manages its own value; defaults to an empty string."
      },
      {
        "prop": "onChange",
        "type": "(e: React.ChangeEvent<HTMLInputElement>) => void",
        "required": false,
        "default": "—",
        "description": "The native change handler receiving the raw input event, useful when you need the underlying DOM event."
      },
      {
        "prop": "onValueChange",
        "type": "(value: number | null, formatted: string) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the parsed numeric value (or null) and the formatted display string whenever the amount changes."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "name",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Form field name submitted with the value."
      },
      {
        "prop": "placeholder",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Placeholder text shown while the field is empty."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disables the control — no interaction and a dimmed appearance."
      },
      {
        "prop": "readOnly",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Makes the field non-editable while still focusable/selectable."
      },
      {
        "prop": "autoComplete",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Browser autocomplete hint (e.g. \"email\", \"off\")."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to <input>, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto <input> after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.InputHTMLAttributes<HTMLInputElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for <input> — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Currency } from \"twico-ui\";\n\nconst [price, setPrice] = useState(0);\n\n<Currency label=\"Price\" currency=\"USD\" value={price} onValueChange={setPrice} />\n<Currency label=\"Harga\" currency=\"IDR\" />\n<Currency label=\"Total\" currency=\"JPY\" />\n<Currency label=\"Custom\" symbol=\"₿\" code=\"BTC\" precision={8} />",
    "tagline": "Money input with a fixed currency and precision"
  },
  {
    "name": "CurrencyField",
    "slug": "currencyfield",
    "group": "Inputs",
    "summary": "CurrencyField is a currency amount input where the user picks the currency from a searchable dropdown, and that choice drives the prefix symbol, suffix code, and enforced decimal precision. Use it when you need to capture a monetary amount whose currency can be chosen and changed by the user (switching currency re-clamps the amount to the new precision).",
    "importName": "CurrencyField",
    "propsRows": [
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders a label above the field describing the amount, accepting any ReactNode for icons or formatted text."
      },
      {
        "prop": "hint",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Shows helper text below the field to guide entry, displayed only when no error message is present."
      },
      {
        "prop": "reserveFooter",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Always render the footer lane, empty when there is nothing to say, so this field is the same height as one that has a hint, an error or a counter. A row of fields aligned with align=\"flex-end\" splits onto two lines the moment ONE of them has a hint — that field grows a footer and the others do not, so the caption ends up moving a different control. align cannot fix it: flex-start lines up the labels instead, so the controls part company as soon as one label wraps. Set it per field, or once on any ancestor (data-reserve-footer) for everything inside — the safer habit in a row, since with a per-field prop alone, adding a field later and forgetting it brings the misalignment straight back."
      },
      {
        "prop": "error",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Displays an error message and marks the field invalid when set, taking visual precedence over the hint."
      },
      {
        "prop": "required",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Marks the field as required and renders an asterisk beside the label; off by default."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Sets the input and dropdown height (sm, md, or lg) to match the surrounding form's density, defaulting to \"md\"."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Recolors the focus/open accent (border + ring) using one of six semantic intents; defaults to primary."
      },
      {
        "prop": "currency",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Controls the selected currency code from your state, keeping the chosen currency driven externally."
      },
      {
        "prop": "defaultCurrency",
        "type": "string",
        "required": false,
        "default": "\"USD\"",
        "description": "Sets the initially selected currency code for uncontrolled usage, defaulting to \"USD\"."
      },
      {
        "prop": "onCurrencyChange",
        "type": "(code: string) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the new code when the user picks a different currency from the searchable dropdown."
      },
      {
        "prop": "currencies",
        "type": "Array<string | CurrencyOption>",
        "required": false,
        "default": "—",
        "description": "Restricts the selectable currencies to the given codes or {value,label} options, instead of the full built-in list."
      },
      {
        "prop": "value",
        "type": "string | number",
        "required": false,
        "default": "—",
        "description": "Sets the controlled amount as a string or number, keeping the entered value driven entirely by your state."
      },
      {
        "prop": "defaultValue",
        "type": "string | number",
        "required": false,
        "default": "\"\"",
        "description": "Sets the initial amount for uncontrolled usage, after which the field manages its own value; defaults to an empty string."
      },
      {
        "prop": "onValueChange",
        "type": "(value: number | null, formatted: string, currency: string) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the parsed number (or null), the formatted string, and the active currency code whenever either changes."
      },
      {
        "prop": "onChange",
        "type": "(e: React.ChangeEvent<HTMLInputElement>) => void",
        "required": false,
        "default": "—",
        "description": "Native change handler (receives the event); fires alongside onValueChange, matching Currency. Previously typed-out via Omit and silently dropped at runtime."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "name",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Form field name submitted with the value."
      },
      {
        "prop": "placeholder",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Placeholder text shown while the field is empty."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disables the control — no interaction and a dimmed appearance."
      },
      {
        "prop": "readOnly",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Makes the field non-editable while still focusable/selectable."
      },
      {
        "prop": "autoComplete",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Browser autocomplete hint (e.g. \"email\", \"off\")."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to <input>, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto <input> after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.InputHTMLAttributes<HTMLInputElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for <input> — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { CurrencyField } from \"twico-ui\";\n\n<CurrencyField\n  label=\"Amount\"\n  defaultCurrency=\"USD\"\n  onValueChange={(n, str, code) => {}}\n/>\n\n{/* limit the currency choices */}\n<CurrencyField\n  label=\"Amount\"\n  defaultCurrency=\"EUR\"\n  currencies={[\"USD\", \"EUR\", \"GBP\", \"IDR\"]}\n/>",
    "tagline": "Money input with a selectable currency"
  },
  {
    "name": "Datatable",
    "slug": "datatable",
    "group": "Data display",
    "summary": "Datatable is an advanced, MUI Data Grid-style data table with sortable, filterable, hideable, pinnable, reorderable, and resizable columns, plus a toolbar, density control, multi-format export, optional checkbox selection with batch actions, an actions column, pagination, and a skeleton loading state. Use it to display large tabular datasets that need interactive sorting, filtering, grouping, aggregation, or a server-side mode where only the current page is loaded.",
    "importName": "Datatable",
    "propsRows": [
      {
        "prop": "columns",
        "type": "DatatableColumn array",
        "required": true,
        "default": "-",
        "description": "Defines each column's field, header, type, and behavior, controlling sorting, filtering, formatting, and pinning across the grid."
      },
      {
        "prop": "rows",
        "type": "any array",
        "required": true,
        "default": "-",
        "description": "Supplies the row objects to render, holding only the current page's data when serverMode is enabled."
      },
      {
        "prop": "loading",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Replaces the grid body with skeleton rows while data is being fetched; off by default."
      },
      {
        "prop": "rowKey",
        "type": "(row,index)=>key",
        "required": false,
        "default": "(r,i)=>r.id??i",
        "description": "Returns a stable unique key per row, defaulting to the row's id or its index; index is its position in rows, not in the current view, so keys survive sorting and paging."
      },
      {
        "prop": "checkboxSelection",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Adds a leading checkbox column for selecting rows, enabling batch actions; off by default."
      },
      {
        "prop": "batchActions",
        "type": "DatatableBatchAction array",
        "required": false,
        "default": "[]",
        "description": "Actions in the selection toolbar that operate on the selected rows; each action's disabled/hidden can be a predicate (keys, rows) => boolean evaluated against the current selection."
      },
      {
        "prop": "selectionSummary",
        "type": "React.ReactNode | ((keys: Array<string | number>, rows: T[]) => React.ReactNode)",
        "required": false,
        "default": "—",
        "description": "Extra node in the SELECTION toolbar, beside the \"N selected\" count and before the batch actions — for the number the count does not carry. A batch capped by total size refuses on gigabytes, not on items, so \"12 selected\" is not the number the user needs and \"12 selected · 2.4 GB\" is. Prefer the function form: it receives the same (keys, rows) the batch actions get, so you supply one pure function and keep no selection state of your own. Complements disabledReason, which explains the refusal once a cap is exceeded — this is the running total before that point."
      },
      {
        "prop": "onRowSelectionChange",
        "type": "(keys,rows)=>void",
        "required": false,
        "default": "-",
        "description": "Fires when the checkbox row selection changes, with the selected keys and rows — an OUTPUT, for driving a batch action's disabled state. To change the selection, see selectedKeys."
      },
      {
        "prop": "isRowSelectable",
        "type": "(row,index)=>boolean",
        "required": false,
        "default": "-",
        "description": "Which rows may be selected; a row returning false renders a disabled checkbox, is skipped by select-all, and never enters the reported selection."
      },
      {
        "prop": "rowSelectionDisabledReason",
        "type": "(row,index)=>ReactNode",
        "required": false,
        "default": "-",
        "description": "Tooltip for a checkbox isRowSelectable rejected — a disabled control with no reason reads as broken; the box stays keyboard-reachable."
      },
      {
        "prop": "selectedKeys",
        "type": "Array<string | number>",
        "required": false,
        "default": "-",
        "description": "The selected row keys. Uncontrolled when omitted, controlled when passed — lets a host prune keys whose rows a refresh removed."
      },
      {
        "prop": "onSelectionChange",
        "type": "(keys)=>void",
        "required": false,
        "default": "-",
        "description": "Fires from the gesture that changes the selection with the complete next key list; pair with selectedKeys to control it."
      },
      {
        "prop": "density",
        "type": "compact|standard|comfortable",
        "required": false,
        "default": "comfortable",
        "description": "Sets the row height preset (compact, standard, or comfortable) to trade vertical space for readability, defaulting to comfortable."
      },
      {
        "prop": "pageSize",
        "type": "number",
        "required": false,
        "default": "10",
        "description": "Rows per page; 0 disables pagination entirely — every row renders, the pager goes away, and serverMode reports pageSize: 0. Controlled when onPageSizeChange is set."
      },
      {
        "prop": "page",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Controlled current page (0-based); when set, the table renders this page and reports changes via onPageChange."
      },
      {
        "prop": "onPageChange",
        "type": "(page: number) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the next 0-based page on user pagination (and when a size/query change resets to page 0). Required to control page."
      },
      {
        "prop": "onPageSizeChange",
        "type": "(pageSize: number) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the next rows-per-page when the user picks one; supplying it makes pageSize controlled."
      },
      {
        "prop": "pageSizeOptions",
        "type": "number array",
        "required": false,
        "default": "[5,10,25,50]",
        "description": "Lists the selectable rows-per-page values offered in the pagination control, defaulting to [5,10,25,50]."
      },
      {
        "prop": "height",
        "type": "number",
        "required": false,
        "default": "440",
        "description": "Scroll height of the grid body in pixels before rows scroll internally; the starting value when heightResize is on."
      },
      {
        "prop": "heightResize",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Let the user drag the grid's own height from a grip on the bottom edge; persists as DatatableState.height."
      },
      {
        "prop": "heightMax",
        "type": "number | false",
        "required": false,
        "default": "-",
        "description": "Ceiling for a heightResize drag. Defaults to 95% of the window; a number sets one, false removes it."
      },
      {
        "prop": "onHeightResize",
        "type": "(height)=>void",
        "required": false,
        "default": "-",
        "description": "Fires once per completed height gesture with the new px, or null when the user double-clicks to reset."
      },
      {
        "prop": "serverMode",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Switches to server-side data handling so sorting, filtering, and paging are delegated to your backend; off by default."
      },
      {
        "prop": "rowCount",
        "type": "number",
        "required": false,
        "default": "-",
        "description": "Tells the grid the server-side total so pagination renders correctly in serverMode; omit it while paginated and it reports aria-rowcount=\"-1\" (total unknown)."
      },
      {
        "prop": "onServerChange",
        "type": "(state)=>void",
        "required": false,
        "default": "-",
        "description": "Fires (debounced) with the serverMode query — sort, filters, filterLogic ('and'|'or'), page, pageSize (0 = no limit, not LIMIT 0), quickFilter, and visibleColumns/hiddenColumns — so you fetch and project the data."
      },
      {
        "prop": "onColumnVisibilityChange",
        "type": "(visible)=>void",
        "required": false,
        "default": "-",
        "description": "Fires with the visible column fields whenever the built-in Columns menu shows or hides a column, so a server can project columns."
      },
      {
        "prop": "showExport",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Shows the toolbar Export button (CSV split button with a format menu); hidden by default — enable it to expose exporting."
      },
      {
        "prop": "showDensity",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Shows the toolbar density button that cycles compact/standard/comfortable; hidden by default (the density prop still sets the row height)."
      },
      {
        "prop": "showPivot",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Shows the toolbar Pivot button; hidden by default, but appears automatically when a pivot model or pivotMode is provided."
      },
      {
        "prop": "showColumns",
        "type": "boolean",
        "required": false,
        "default": "auto",
        "description": "Show the Columns toolbar button; omit for the smart default (only when a column is hideable or rowNumbers is on), or force on/off."
      },
      {
        "prop": "showFilters",
        "type": "boolean",
        "required": false,
        "default": "auto",
        "description": "Show the Filters toolbar button; omit for the smart default (only when a column is filterable), or force on/off with true/false."
      },
      {
        "prop": "exportFilename",
        "type": "string",
        "required": false,
        "default": "export",
        "description": "Sets the base filename used for exported files, defaulting to \"export\"."
      },
      {
        "prop": "aggregationValues",
        "type": "object|null",
        "required": false,
        "default": "null",
        "description": "Supplies precomputed footer aggregation values for serverMode, where totals cannot be calculated client-side; null by default."
      },
      {
        "prop": "disableColumnReorder",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Prevents users from dragging columns into a new order, locking the column arrangement; off by default."
      },
      {
        "prop": "emptyMessage",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Message shown when there are no rows; the default is filter-aware (\"No rows match your filters\" vs \"No rows\")."
      },
      {
        "prop": "renderEmpty",
        "type": "() => React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Render a custom empty state inside the table body (e.g. the shipped EmptyState); overrides emptyMessage."
      },
      {
        "prop": "disableColumnResize",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Prevents resizing columns, locking their widths; off by default. When enabled, drag a header's right edge to resize, or double-click it to auto-fit the column to its content (Excel-style)."
      },
      {
        "prop": "editMode",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Makes all columns editable inline so users can change cell values directly; off by default."
      },
      {
        "prop": "onRowUpdate",
        "type": "(updated,original,field)=>void",
        "required": false,
        "default": "-",
        "description": "Fires when an inline cell edit is committed, receiving the updated row, the original row, and the edited field."
      },
      {
        "prop": "onRowsChange",
        "type": "(rows)=>void",
        "required": false,
        "default": "-",
        "description": "Fires with the full next array of rows after an edit, letting you persist the new dataset."
      },
      {
        "prop": "onBatchUpdate",
        "type": "(rows,patch,keys,detail)=>void",
        "required": false,
        "default": "-",
        "description": "Fires when a batch edit is applied: (changedRows, patch, selectedKeys, detail). changedRows is authoritative; detail gives rowPatches (exact per-row subset) and skippedKeys (selected rows nothing applied to)."
      },
      {
        "prop": "showPageJumper",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Shows a go-to-page input in the pagination footer for jumping directly to a page number; enabled by default."
      },
      {
        "prop": "selectionMode",
        "type": "none|row|cell",
        "required": false,
        "default": "none",
        "description": "Sets click-to-select granularity (none, row, or cell), controlling what gets highlighted on click, defaulting to none."
      },
      {
        "prop": "onRowClick",
        "type": "(row,key)=>void",
        "required": false,
        "default": "-",
        "description": "Fires with the clicked row and its key, useful for navigation or opening a detail view."
      },
      {
        "prop": "activeRowId",
        "type": "string | number | null",
        "required": false,
        "default": "-",
        "description": "Controlled highlighted row key for selectionMode=\"row\": the grid highlights this row (not internal state) and reports clicks via onRowClick so you update it; null clears it. Lets an external selection drive the highlight."
      },
      {
        "prop": "scrollActiveRowIntoView",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Scroll the controlled active row into view when activeRowId changes; works on a virtualized grid and only in row selection mode."
      },
      {
        "prop": "onCellClick",
        "type": "(value,row,field)=>void",
        "required": false,
        "default": "-",
        "description": "Fires with the clicked cell's value, its row, and the field name when a cell is clicked."
      },
      {
        "prop": "onActiveCellChange",
        "type": "(cell|null)=>void",
        "required": false,
        "default": "-",
        "description": "Fires when the active cell changes via keyboard or click, receiving the new cell descriptor or null."
      },
      {
        "prop": "onCellSelectionChange",
        "type": "(cells)=>void",
        "required": false,
        "default": "-",
        "description": "Fires when the rectangular cell selection changes in cell mode (Shift+Click / Shift+Arrow), with every selected cell {key, field} in row-major order."
      },
      {
        "prop": "enableClipboard",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Enable spreadsheet clipboard in cell mode: Ctrl/Cmd+C/X/V copy/cut/paste as TSV. Paste is format-restricted by each column's copyType (incompatible cells skipped) and commits via one batched onRowsChange. Copy/cut/paste also show a visible in-grid toast + cell flash."
      },
      {
        "prop": "onCellsCopy",
        "type": "(cells,meta)=>void",
        "required": false,
        "default": "-",
        "description": "Fires on a clipboard copy/cut with the copied cells ({key, field}[]) and { cut }, so you can surface your own toast or notification."
      },
      {
        "prop": "onCellsPaste",
        "type": "(result)=>void",
        "required": false,
        "default": "-",
        "description": "Fires after a clipboard paste with { written, skipped } — cells committed vs rejected (read-only or incompatible copyType)."
      },
      {
        "prop": "showAggregation",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Shows the toolbar Aggregation button and starts with the totals row on; hidden by default, so enable it to expose column aggregations."
      },
      {
        "prop": "ariaLabel",
        "type": "string",
        "required": false,
        "default": "Data table",
        "description": "Sets the grid's accessible aria-label for screen readers, defaulting to \"Data table\"."
      },
      {
        "prop": "rowGrouping",
        "type": "string array",
        "required": false,
        "default": "[]",
        "description": "Lists the field names to group rows by on initial render, collapsing rows into expandable groups; empty by default."
      },
      {
        "prop": "showGroupBar",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Show the \"Grouped by\" bar (chips + Clear all); set false for a layout-locked grouping so users can't remove it. Grouping still applies."
      },
      {
        "prop": "renderGroupLabel",
        "type": "(group: { field, value, count, rows }) => React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Custom content for a group header row (in place of \"field: value  count\"); the chevron and collapse/expand toggle are kept."
      },
      {
        "prop": "rowPinning",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Allows users to pin rows to the top or bottom so they stay visible while scrolling; off by default."
      },
      {
        "prop": "rowReorder",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Enables drag-and-drop reordering of rows so users can change their sequence; off by default."
      },
      {
        "prop": "rowDropInto",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Adds a third drop zone to rowReorder: the row's middle band reports position \"into\", for tree-shaped data."
      },
      {
        "prop": "rowResize",
        "type": "boolean | \"row\" | \"all\"",
        "required": false,
        "default": "false",
        "description": "Drag or Tab to a row's bottom edge to resize. true resizes EVERY row and persists as DatatableState.rowHeight; \"row\" resizes one."
      },
      {
        "prop": "persistRowHeights",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Persist the per-row height map when rowResize=\"row\". Off by default: keyed by row key, it is unbounded where columnWidths is not."
      },
      {
        "prop": "onRowResize",
        "type": "(height,key)=>void",
        "required": false,
        "default": "-",
        "description": "Fires once per completed drag with the new height in px; key is the row key in \"row\" mode, null for a shared height."
      },
      {
        "prop": "renderRowDetail",
        "type": "(row: T) => React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Expandable rows: return a detail panel to show under an expanded row (null ⇒ that row isn't expandable). Adds a leading chevron column + a full-width detail row. Not yet supported with virtualized."
      },
      {
        "prop": "expandedRowIds",
        "type": "Array<string | number>",
        "required": false,
        "default": "—",
        "description": "Controlled set of expanded row keys (from rowKey). Omit for uncontrolled expansion; pair with onExpandedRowsChange to control it."
      },
      {
        "prop": "onExpandedRowsChange",
        "type": "(ids: Array<string | number>) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the next full array of expanded row keys whenever a row is expanded or collapsed (shared by renderRowDetail and the row-tree)."
      },
      {
        "prop": "getRowCanExpand",
        "type": "(row: T) => boolean",
        "required": false,
        "default": "—",
        "description": "Server-mode lazy row-tree: draws the leading chevron on a parent DATA row (independent of renderRowDetail); expanding reveals child rows in the SAME columns. Server mode folds the expanded set into onServerChange (`expanded`); client mode uses getSubRows."
      },
      {
        "prop": "getRowDepth",
        "type": "(row: T) => number",
        "required": false,
        "default": "0",
        "description": "0-based nesting depth for the tree indent on the first data cell (server mode supplies it; client mode derives it from the getSubRows splice)."
      },
      {
        "prop": "getSubRows",
        "type": "(row: T) => T[]",
        "required": false,
        "default": "—",
        "description": "Client-mode child rows for an expanded parent, spliced in as first-class rows (same columns) after it. Ignored in serverMode (host returns children inline). Rendered after pagination, so not independently sorted/filtered."
      },
      {
        "prop": "onRowOrderChange",
        "type": "(keys, ctx?: RowOrderContext)=>void",
        "required": false,
        "default": "-",
        "description": "Fires with the new row-key order plus a context saying which row moved, over what, and into which band."
      },
      {
        "prop": "pivot",
        "type": "object|null",
        "required": false,
        "default": "null",
        "description": "Supplies the initial pivot model defining row, column, and value fields for cross-tabulated analysis; null by default."
      },
      {
        "prop": "pivotMode",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders the grid in pivot view from the start instead of the flat table layout; off by default."
      },
      {
        "prop": "align",
        "type": "\"left\" | \"right\"",
        "required": false,
        "default": "\"right\" for number/actions columns, else \"left\"",
        "description": "Cell alignment; currently affects the actions column's button justification. Already supported at runtime — newly exposed in the .d.ts."
      },
      {
        "prop": "virtualized",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Opt into row virtualization (windowing). Independent of pagination - a paginated grid windows within its current page - but still ignored while row grouping is active. Pair with a fixed height. Selection/inline-edit keep working because they key off the row id, not the rendered index."
      },
      {
        "prop": "overscan",
        "type": "number",
        "required": false,
        "default": "8",
        "description": "Extra rows rendered above and below the visible window for smoother fast scrolling when virtualized."
      },
      {
        "prop": "rowHeight",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Estimated/fixed row height in px used to compute the virtualization window. Set if rows have a custom height so the scrollbar stays accurate."
      },
      {
        "prop": "rowNumbers",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Render a leading auto-numbered row column (1, 2, 3…). The number reflects each row's position in the current sorted/filtered order and continues across pages (page 2 starts where page 1 ended; in server mode it uses the current page × pageSize). The cells are aria-hidden because aria-rowindex carries the position for assistive technology; since #621 the two agree (index === number + 1). Sits after the checkbox column, sticky-left. This prop is the initial state — when enabled, users can hide/show the column from the toolbar's **Columns** panel (\"Row number\")."
      },
      {
        "prop": "getRowStyle",
        "type": "(row: T, index: number) => React.CSSProperties | undefined",
        "required": false,
        "default": "—",
        "description": "Inline style for a WHOLE row from its own state — the row-level counterpart to a column's cellStyle, so marking a row no longer means repeating cellStyle on every column. A background (or backgroundColor) reaches the row's cells through the --twc-dt-row-bg custom property, since each cell paints its own opaque surface; every other declaration lands on the <tr>. Sticky positioning and measured row height are applied after yours, so it cannot break row pinning or row resizing. Layering is one rule: the tint is the bottom layer above the cell's plain surface and every built-in state covers it — hover, selection, activeRowId, a pinned or grabbed row, the diff washes, cell selection/editing, and an inline cellStyle over all of them — because a data-derived wash should never hide an interaction state. (So a row pinned from the ⋮ menu loses its background tint while pinned, like a selected one; use getRowClassName with a rule outranking (0,3,0) if you need a tint that beats hover — and note .twc-dt__row.my-row .twc-dt__td is itself (0,3,0), a tie, so add an element: tr.twc-dt__row.my-row .twc-dt__td.) Applies to every data row, pinned ones included — not to group-header or pivot aggregate rows, which have no row to pass. No stripe in that stack: Datatable does not zebra-stripe data rows at all, only the pivot grid does."
      },
      {
        "prop": "verticalAlign",
        "type": "\"top\" | \"middle\" | \"bottom\"",
        "required": false,
        "default": "—",
        "description": "Default vertical alignment for every body cell. The transpose of a column's align: align decides where content sits across the column's width, this decides where it sits down the row's height. Only visible once rows vary in height — a wrapText column, a multi-line renderCell, or a drag-resized row. Precedence, lowest first: this → getRowVerticalAlign → the column's verticalAlign. Resolved in one place and emitted as a single data-valign on the cell rather than as three competing CSS rules, so the order cannot be changed by an unrelated stylesheet edit."
      },
      {
        "prop": "getRowVerticalAlign",
        "type": "(row: T, index: number) => \"top\" | \"middle\" | \"bottom\" | undefined",
        "required": false,
        "default": "—",
        "description": "Vertical alignment for one row's cells, called (row, index) like getRowStyle; return undefined to leave a row on the table default. Overrides verticalAlign but NOT a column's own verticalAlign — an explicit column value is a property of that column's content type and is almost always a deliberate exemption (the actions column stays centred while the rest of the row moves). To move every cell in a row, leave the columns' values unset. index is page-relative, like getRowStyle."
      },
      {
        "prop": "getRowClassName",
        "type": "(row: T, index: number) => string | undefined",
        "required": false,
        "default": "—",
        "description": "Class appended to the row's twc-dt__row (never replacing it), called (row, index) like getRowStyle. Which to reach for: getRowStyle is the default, because its background is routed through --twc-dt-row-bg and read by the (0,1,0) base rule, making it the LOWEST layer that every built-in state covers — the reverse of what \"inline wins\" would suggest. Use getRowClassName when you deliberately want the tint to outrank hover/selection, since your own rule picks its specificity (beat (0,3,0), e.g. tr.twc-dt__row.my-row .twc-dt__td). Same scope: every data row, pinned ones included; not group headers or pivot aggregates."
      },
      {
        "prop": "searchFields",
        "type": "string[]",
        "required": false,
        "default": "—",
        "description": "Restrict the toolbar quick-search to these column `field`s (client mode); defaults to every visible column. Mirrors `runDatatableQuery`'s `options.searchFields`."
      },
      {
        "prop": "searchable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Render the built-in toolbar quick-search box; set false to externalize search with your own input wired to quickFilter (CardGrid parity)."
      },
      {
        "prop": "quickFilter",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Controlled quick-search string; pair with onQuickFilterChange to drive search from outside (the value flows into client filtering and the onServerChange query)."
      },
      {
        "prop": "onQuickFilterChange",
        "type": "(value: string) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the new quick-search string as the user types in the built-in box (and when a host sets it)."
      },
      {
        "prop": "filterLogic",
        "type": "\"and\" | \"or\"",
        "required": false,
        "default": "—",
        "description": "Controlled And/Or connective between filter conditions — the DEFAULT connective, which each clause may override with its own logic (see DatatableFilter). Omit for uncontrolled (see defaultFilterLogic)."
      },
      {
        "prop": "defaultFilterLogic",
        "type": "\"and\" | \"or\"",
        "required": false,
        "default": "\"and\"",
        "description": "Initial And/Or connective for the filter conditions when filterLogic is left uncontrolled."
      },
      {
        "prop": "onFilterLogicChange",
        "type": "(logic: \"and\" | \"or\") => void",
        "required": false,
        "default": "—",
        "description": "Deprecated and inert since 1.59: the panel's connectors write the clause's own logic, so nothing fires this."
      },
      {
        "prop": "toolbarActions",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Custom node rendered in the toolbar after the built-in cluster (Columns, Filters, Density, Aggregation, Pivot, Export) and before the search box — for host controls like an \"Add row\" button or bulk actions. Host buttons therefore read as an extension of the built-in ones rather than displacing them, and the search keeps the right-hand edge. Mirrors CardGrid's toolbar prop, so no internal-class or absolute-position hacks are needed."
      },
      {
        "prop": "resizableFilters",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Let the user drag-resize the Filters popover and its column/operator/value fields, layered over the auto-fit (a dragged width overrides the measured one; reset returns to it). Widths + panel size persist via stateKey and are keyboard-accessible. Set false to hide the handles/grip (fields still auto-fit)."
      },
      {
        "prop": "filterFieldMaxWidth",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Raise the drag cap for the filter panel's column/operator fields, in px (defaults: column 360, operator 260). Only applies when resizableFilters is on."
      },
      {
        "prop": "resizablePopovers",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Extend the resize grip + keyboard resize to the Columns, Aggregation, Pivot, and Batch-edit panels (not just Filters), so a wide grid's Columns list can be enlarged. Sizes persist per popover via stateKey. Independent of resizableFilters; defaults true — set false to opt a grid out."
      },
      {
        "prop": "columnCombining",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Let users build their own combined columns at runtime: each column's ⋮ menu gains \"Combine columns…\" to fold other columns' data into that one (they hide), with inline/stacked layout + labels, and Uncombine to restore. Persists via stateKey."
      },
      {
        "prop": "showBatchEdit",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Render the built-in \"Edit\" button in the selection toolbar; set false to suppress it and ship your own batch-edit action via batchActions (avoids two Edit buttons)."
      },
      {
        "prop": "batchEditFields",
        "type": "string[]",
        "required": false,
        "default": "—",
        "description": "Allow-list the column fields the built-in batch editor offers; defaults to every editable column. Trims a wide grid's editor without touching editable (which would also disable inline editing)."
      },
      {
        "prop": "stateKey",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Persist the full view state (filters, sort, quick-search, page, page size, column order/widths/visibility/pinning, density) to localStorage under this key and restore it on mount. SSR-safe: storage is read in a mount effect, not during render, and unknown columns in a saved snapshot are dropped."
      },
      {
        "prop": "initialState",
        "type": "Partial<DatatableState>",
        "required": false,
        "default": "—",
        "description": "Seed the view state on first mount (used only when stateKey has nothing stored yet). Omitted keys keep their defaults."
      },
      {
        "prop": "onStateChange",
        "type": "(state: DatatableState) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the complete DatatableState whenever the view changes, so you can persist it yourself (URL, server, …). Not fired on the initial mount for the default state; fires once after a stateKey/initialState restore."
      },
      {
        "prop": "diff",
        "type": "DatatableDiff<T>",
        "required": false,
        "default": "—",
        "description": "Turn the grid into a two-dataset diff: pairs diff.from↔diff.to on a key, classifies each row added/removed/modified/moved, and renders modified cells as before→after — through this same engine, so density/resize/pin/sort/filter/group/export/virtualization apply. Adds a leading op-badge column + a toolbar summary and only-changed toggle; rows/serverMode/editMode are ignored."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { useState } from \"react\";\nimport { Datatable, Avatar, Badge } from \"twico-ui\";\n\n// Sample data — swap for your own array or API rows. Each row needs a stable `id`.\nconst seed = [\n  { id: 1, name: \"Ava Stone\", email: \"ava.stone@twico.io\", role: \"Admin\", department: \"Engineering\", status: \"active\", country: \"US\", seats: 12, mrr: 480, salary: 128000, startDate: \"2023-01-14\" },\n  { id: 2, name: \"Liam Reed\", email: \"liam.reed@twico.io\", role: \"Editor\", department: \"Design\", status: \"invited\", country: \"GB\", seats: 4, mrr: 120, salary: 92000, startDate: \"2023-05-02\" },\n  { id: 3, name: \"Noah Park\", email: \"noah.park@twico.io\", role: \"Viewer\", department: \"Sales\", status: \"active\", country: \"DE\", seats: 2, mrr: 60, salary: 74000, startDate: \"2024-02-20\" },\n  { id: 4, name: \"Mia Cruz\", email: \"mia.cruz@twico.io\", role: \"Editor\", department: \"Support\", status: \"suspended\", country: \"ID\", seats: 7, mrr: 240, salary: 105000, startDate: \"2022-11-09\" },\n];\n\nconst ROLES = [\"Admin\", \"Editor\", \"Viewer\"];\nconst DEPARTMENTS = [\"Engineering\", \"Design\", \"Sales\", \"Marketing\", \"Support\", \"Finance\"];\nconst STATUSES = [\"active\", \"invited\", \"suspended\"];\nconst STATUS_TONE = { active: \"success\", invited: \"info\", suspended: \"danger\" };\nconst usd = (n) => \"$\" + Number(n).toLocaleString(\"en-US\");\n\n// Inline SVG icons (no CDN) for the actions column + batch toolbar.\nconst Eye = () => (<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\"><path d=\"M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z\" /><circle cx=\"12\" cy=\"12\" r=\"3\" /></svg>);\nconst Pencil = () => (<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\"><path d=\"M12 20h9\" /><path d=\"M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z\" /></svg>);\nconst Trash = () => (<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\"><path d=\"M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6\" /></svg>);\nconst Download = () => (<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\"><path d=\"M12 3v12M7 10l5 5 5-5M5 21h14\" /></svg>);\nconst Mail = () => (<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\"><path d=\"M3 6h18v12H3z\" /><path d=\"M3 7l9 6 9-6\" /></svg>);\n\nexport default function Example() {\n  const [rows, setRows] = useState(seed);\n\n  const columns = [\n    {\n      field: \"name\", headerName: \"Name\", width: 220, pinned: \"left\",\n      renderCell: (v) => (\n        <span style={{ display: \"flex\", alignItems: \"center\", gap: 10 }}>\n          <Avatar name={v} size=\"sm\" /> <strong>{v}</strong>\n        </span>\n      ),\n    },\n    { field: \"email\", headerName: \"Email\", width: 220 },\n\n    // Editable columns: double-click a cell to edit it, AND when rows are ticked an\n    // \"Edit\" button appears in the selection toolbar to set one value across every\n    // selected row at once (fires onBatchUpdate).\n    {\n      field: \"role\", headerName: \"Role\", width: 130,\n      editable: true, editType: \"select\", valueOptions: ROLES,\n      renderCell: (v) => <Badge variant=\"soft\" size=\"sm\" tone=\"neutral\">{v}</Badge>,\n    },\n    { field: \"department\", headerName: \"Department\", width: 150, editable: true, editType: \"select\", valueOptions: DEPARTMENTS },\n    {\n      field: \"status\", headerName: \"Status\", width: 130,\n      editable: true, editType: \"select\", valueOptions: STATUSES,\n      renderCell: (v) => <Badge variant=\"soft\" size=\"sm\" tone={STATUS_TONE[v]}>{v}</Badge>,\n    },\n    { field: \"country\", headerName: \"Country\", width: 120, valueOptions: [\"US\", \"GB\", \"DE\", \"ID\", \"JP\", \"BR\", \"CA\", \"AU\"] },\n    { field: \"seats\", headerName: \"Seats\", type: \"number\", width: 110, editable: true, aggregation: \"sum\" },\n    { field: \"mrr\", headerName: \"MRR\", type: \"number\", width: 120, aggregation: \"sum\", valueFormatter: usd, aggregationFormatter: usd },\n    { field: \"salary\", headerName: \"Salary\", type: \"number\", width: 130, editable: true, aggregation: \"avg\", valueFormatter: usd },\n    { field: \"startDate\", headerName: \"Start date\", width: 130 },\n\n    // Per-row actions: inline icon buttons + an overflow (⋮) menu (showInMenu).\n    {\n      field: \"actions\", headerName: \"Actions\", type: \"actions\", width: 110,\n      getActions: (row) => [\n        { icon: <Eye />, label: \"View\", onClick: () => console.log(\"view\", row.id) },\n        { icon: <Pencil />, label: \"Edit\", showInMenu: true, onClick: () => console.log(\"edit\", row.id) },\n        { icon: <Trash />, label: \"Delete\", showInMenu: true, danger: true, onClick: () => setRows((d) => d.filter((r) => r.id !== row.id)) },\n      ],\n    },\n  ];\n\n  // Actions for the toolbar that replaces the header when one or more rows are ticked.\n  // (A built-in \"Edit\" button is added automatically because some columns are editable.)\n  const batchActions = [\n    { label: \"Export\", icon: <Download />, onClick: (keys, selected, clear) => clear() },\n    { label: \"Email\", icon: <Mail />, onClick: (keys, selected, clear) => { console.log(selected); clear(); } },\n    { label: \"Delete\", icon: <Trash />, danger: true, onClick: (keys, selected, clear) => { setRows((d) => d.filter((r) => !keys.includes(r.id))); clear(); } },\n  ];\n\n  return (\n    <Datatable\n      columns={columns}\n      rows={rows}\n      checkboxSelection\n      rowNumbers\n      batchActions={batchActions}\n      onRowUpdate={(updated) => setRows((d) => d.map((r) => (r.id === updated.id ? updated : r)))}\n      onBatchUpdate={(changed) => setRows((d) => d.map((r) => changed.find((c) => c.id === r.id) || r))}\n      showAggregation\n      showDensity\n      showExport\n      rowPinning\n      pageSize={10}\n    />\n  );\n}",
    "tagline": "Advanced data grid with sorting, filtering, and export"
  },
  {
    "name": "CardGrid",
    "slug": "cardgrid",
    "group": "Data display",
    "summary": "CardGrid is the card analogue of Datatable's serverMode: it turns page, sort, filter, and search into a query and renders one card per row via a render prop, with built-in pagination, loading, and empty states. Client mode filters locally with Datatable's exact semantics; serverMode emits the query and consumes { rows, rowCount }.",
    "importName": "CardGrid",
    "propsRows": [
      {
        "prop": "rows",
        "type": "Row[]",
        "required": false,
        "default": "[]",
        "description": "The rows: the full set in client mode, or the current page's rows in serverMode."
      },
      {
        "prop": "renderCard",
        "type": "(row: Row, index: number) => React.ReactNode",
        "required": true,
        "default": "—",
        "description": "Render prop returning one card element per row; this is the only required prop."
      },
      {
        "prop": "rowKey",
        "type": "string | ((row: Row) => React.Key)",
        "required": false,
        "default": "\"id\"",
        "description": "Stable React key per row: a field name or an accessor function, defaulting to id."
      },
      {
        "prop": "minChildWidth",
        "type": "string | number",
        "required": false,
        "default": "\"18rem\"",
        "description": "Minimum card width for the responsive auto-fill grid (forwarded to Grid's minChildWidth)."
      },
      {
        "prop": "maxChildWidth",
        "type": "string | number",
        "required": false,
        "default": "—",
        "description": "Max card width, forwarded to Grid — collapses the tracks a short page does not fill instead of reserving them."
      },
      {
        "prop": "justifyContent",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Places the grid's columns in leftover space, e.g. \"center\"; needs maxChildWidth, since 1fr tracks leave none."
      },
      {
        "prop": "columns",
        "type": "number | Record<string, number>",
        "required": false,
        "default": "—",
        "description": "Fixed column count (a responsive object is allowed); inert unless paired with minChildWidth={null}, which Grid ranks higher."
      },
      {
        "prop": "gap",
        "type": "number | string",
        "required": false,
        "default": "4",
        "description": "Gap between cards on the spacing token scale, forwarded to the underlying Grid."
      },
      {
        "prop": "pageSize",
        "type": "number",
        "required": false,
        "default": "12",
        "description": "Cards shown per page; 0 disables pagination — every row renders and no footer is drawn, and serverMode then emits pageSize: 0, meaning \"no limit\"."
      },
      {
        "prop": "pageSizeOptions",
        "type": "number[]",
        "required": false,
        "default": "[12, 24, 48, 96]",
        "description": "Choices offered by the footer's per-page selector."
      },
      {
        "prop": "page",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Controlled 0-based page index; omit to let the grid manage its own page."
      },
      {
        "prop": "defaultPage",
        "type": "number",
        "required": false,
        "default": "0",
        "description": "Initial 0-based page when uncontrolled (no page prop)."
      },
      {
        "prop": "onPageChange",
        "type": "(page: number) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the new 0-based page when the user navigates the pagination."
      },
      {
        "prop": "onPageSizeChange",
        "type": "(pageSize: number) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the new page size when the per-page selector changes (makes pageSize controlled)."
      },
      {
        "prop": "showPageSize",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Render the per-page selector in the footer next to the pagination."
      },
      {
        "prop": "showFooter",
        "type": "boolean | \"auto\"",
        "required": false,
        "default": "true",
        "description": "Controls the pagination footer: \"auto\" hides it once the footer has nothing left to offer, false always hides it, true always shows it."
      },
      {
        "prop": "serverMode",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Emit a query and consume rows/rowCount/loading instead of filtering, sorting, and paging locally."
      },
      {
        "prop": "rowCount",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Total number of rows, used to compute the page count in serverMode."
      },
      {
        "prop": "loading",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Show the loading overlay and dim the grid, typically while a serverMode fetch is in flight."
      },
      {
        "prop": "onServerChange",
        "type": "(query: CardGridQuery) => void",
        "required": false,
        "default": "—",
        "description": "Called (debounced) with { page, pageSize, sort, filters, quickFilter } whenever the query changes."
      },
      {
        "prop": "filters",
        "type": "CardGridFilter[]",
        "required": false,
        "default": "[]",
        "description": "External filter clauses (e.g. from a FilterBar) applied in client mode or passed through in serverMode."
      },
      {
        "prop": "quickFilter",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Controlled quick-search string; pair with onQuickFilterChange to own it in state."
      },
      {
        "prop": "defaultQuickFilter",
        "type": "string",
        "required": false,
        "default": "\"\"",
        "description": "Initial quick-search string when uncontrolled."
      },
      {
        "prop": "onQuickFilterChange",
        "type": "(value: string) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the search text as the user types in the built-in search box."
      },
      {
        "prop": "searchable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Render a built-in quick-search box in the toolbar row above the grid."
      },
      {
        "prop": "searchFields",
        "type": "string[]",
        "required": false,
        "default": "—",
        "description": "Fields scanned by quick search in client mode; defaults to the first row's keys."
      },
      {
        "prop": "searchPlaceholder",
        "type": "string",
        "required": false,
        "default": "\"Search…\"",
        "description": "Placeholder text for the built-in search box."
      },
      {
        "prop": "sort",
        "type": "CardGridSort | null",
        "required": false,
        "default": "—",
        "description": "Controlled sort clause { field, dir }; omit to let the grid manage its own sort."
      },
      {
        "prop": "defaultSort",
        "type": "CardGridSort | null",
        "required": false,
        "default": "null",
        "description": "Initial sort clause when uncontrolled."
      },
      {
        "prop": "onSortChange",
        "type": "(sort: CardGridSort | null) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the sort field or direction changes via the built-in sort control."
      },
      {
        "prop": "sortOptions",
        "type": "CardGridSortOption[]",
        "required": false,
        "default": "—",
        "description": "Fields offered by the built-in sort control; providing it renders the control (declare type:\"number\" to sort numerically)."
      },
      {
        "prop": "sortMinWidth",
        "type": "string | number",
        "required": false,
        "default": "—",
        "description": "Min width for the built-in sort control's trigger so long option labels aren't clipped; defaults to an estimate from the longest label."
      },
      {
        "prop": "toolbar",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Extra node rendered in the toolbar row, before the sort control."
      },
      {
        "prop": "emptyState",
        "type": "React.ReactNode",
        "required": false,
        "default": "\"No results.\"",
        "description": "Content shown when there are no rows and the grid is not loading."
      },
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Optional heading rendered above the grid and associated with it for accessibility."
      },
      {
        "prop": "checkboxSelection",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Shows a selection checkbox on each card and a batch toolbar once anything is picked — the same prop as Datatable."
      },
      {
        "prop": "isRowSelectable",
        "type": "(row, index)=>boolean",
        "required": false,
        "default": "-",
        "description": "Decide per row whether it may be selected; guards the card's checkbox, select-all and the reported selection."
      },
      {
        "prop": "rowSelectionDisabledReason",
        "type": "(row, index)=>React.ReactNode",
        "required": false,
        "default": "-",
        "description": "Why a refused row cannot be selected, shown as a tooltip on its disabled but still focusable checkbox."
      },
      {
        "prop": "batchActions",
        "type": "CardGridBatchAction<Row>[]",
        "required": false,
        "default": "[]",
        "description": "Actions for the selection toolbar; disabled, hidden and disabledReason may each be predicates over the current selection."
      },
      {
        "prop": "selectionSummary",
        "type": "React.ReactNode | ((keys: Array<string | number>, rows: Row[]) => React.ReactNode)",
        "required": false,
        "default": "—",
        "description": "Extra node in the SELECTION toolbar, beside the \"N selected\" count and before the batch actions — for the number the count does not carry. A batch capped by total size refuses on gigabytes, not on items, so \"12 selected\" is not the number the user needs and \"12 selected · 2.4 GB\" is. Prefer the function form: it receives the same (keys, rows) the batch actions get, so you supply one pure function and keep no selection state of your own. Complements disabledReason, which explains the refusal once a cap is exceeded — this is the running total before that point."
      },
      {
        "prop": "onRowSelectionChange",
        "type": "(keys: Array<string | number>, rows: Row[]) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the selection changes, receiving the complete keys and the row objects that could be resolved. An OUTPUT; see selectedKeys to change it."
      },
      {
        "prop": "selectedKeys",
        "type": "Array<string | number>",
        "required": false,
        "default": "—",
        "description": "The selected row keys. Uncontrolled when omitted, controlled when passed — lets a host prune keys whose cards a refresh removed."
      },
      {
        "prop": "onSelectionChange",
        "type": "(keys: Array<string | number>) => void",
        "required": false,
        "default": "—",
        "description": "Fires from the gesture that changes the selection with the complete next key list; pair with selectedKeys to control it."
      },
      {
        "prop": "selectionPlacement",
        "type": "\"top-start\" | \"top-end\" | \"bottom-start\" | \"bottom-end\" | \"none\"",
        "required": false,
        "default": "\"top-start\"",
        "description": "Which corner the grid draws its checkbox in; none suppresses the overlay so you can place it yourself."
      },
      {
        "prop": "selectionLabel",
        "type": "(row: Row, index: number) => string",
        "required": false,
        "default": "—",
        "description": "Per-card aria-label for the checkbox — worth setting, since a card's content is not announced with the control."
      },
      {
        "prop": "showSelectAll",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Shows the page-scoped select-all control, which goes indeterminate when only some cards on the page are picked."
      },
      {
        "prop": "retainSelectedRows",
        "type": "boolean | number",
        "required": false,
        "default": "false",
        "description": "Keeps off-page row objects so a multi-page selection resolves rows, not just keys; bounded at 1000 or your number."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { CardGrid, Card, Heading, Text } from \"twico-ui\";\n\nconst products = [\n  { id: 1, name: \"Aurora Lamp\", price: 89, category: \"Lighting\" },\n  { id: 2, name: \"Nimbus Chair\", price: 240, category: \"Seating\" },\n  { id: 3, name: \"Vega Desk\", price: 420, category: \"Desks\" },\n];\n\n<CardGrid\n  rows={products}\n  rowKey=\"id\"\n  minChildWidth=\"16rem\"\n  pageSize={12}\n  searchable\n  sortOptions={[\n    { field: \"name\", label: \"Name\" },\n    { field: \"price\", label: \"Price\", type: \"number\" },\n  ]}\n  renderCard={(p) => (\n    <Card>\n      <Heading level={4}>{p.name}</Heading>\n      <Text tone=\"muted\">{p.category} · ${p.price}</Text>\n    </Card>\n  )}\n/>",
    "tagline": "Server-mode paginated card grid"
  },
  {
    "name": "DiffTable",
    "slug": "difftable",
    "group": "Data display",
    "summary": "DiffTable compares two versions of a dataset: it pairs rows on a business key, classifies each added / removed / modified / moved, and renders modified rows as per-cell before → after (strikethrough old, accented new). It shows an op badge per row, a +N ~M -K summary, and an 'only changed' toggle.",
    "importName": "DiffTable",
    "propsRows": [
      {
        "prop": "from",
        "type": "Row[]",
        "required": false,
        "default": "[]",
        "description": "The 'before' rows (version A) that the comparison pairs against `to`."
      },
      {
        "prop": "to",
        "type": "Row[]",
        "required": false,
        "default": "[]",
        "description": "The 'after' rows (version B) compared against `from`."
      },
      {
        "prop": "rowKey",
        "type": "(row: Row) => React.Key",
        "required": false,
        "default": "row.id",
        "description": "Stable business key used to pair a row in A with its counterpart in B; defaults to row.id."
      },
      {
        "prop": "columns",
        "type": "DiffTableColumn[]",
        "required": false,
        "default": "[]",
        "description": "Columns to compare and render: { field, headerName?, valueGetter?, valueFormatter?, compare? }."
      },
      {
        "prop": "onlyChanged",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Hide unchanged rows; this is the initial state of the 'only changed' toggle."
      },
      {
        "prop": "showToggle",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Render the 'only changed' checkbox that shows or hides unchanged rows."
      },
      {
        "prop": "showSummary",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Render the +added ~modified -removed summary badges above the table."
      },
      {
        "prop": "moveDetection",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Classify same-value rows whose position changed as 'moved', using a minimal LIS so only genuinely-reordered rows are flagged."
      },
      {
        "prop": "compare",
        "type": "(a, b, field: string) => boolean",
        "required": false,
        "default": "—",
        "description": "Global equality override for all fields; falls back to === then a JSON comparison."
      },
      {
        "prop": "emptyState",
        "type": "React.ReactNode",
        "required": false,
        "default": "\"No differences.\"",
        "description": "Content shown when there are no rows to display (e.g. identical inputs with onlyChanged)."
      },
      {
        "prop": "toggleLabel",
        "type": "React.ReactNode",
        "required": false,
        "default": "\"Only changed\"",
        "description": "Label for the 'only changed' toggle."
      },
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Optional heading rendered above the table."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { DiffTable } from \"twico-ui\";\n\nconst before = [\n  { sku: \"A1\", name: \"Alpha\", color: \"red\", price: 10 },\n  { sku: \"B2\", name: \"Beta\", color: \"blue\", price: 20 },\n];\nconst after = [\n  { sku: \"A1\", name: \"Alpha\", color: \"crimson\", price: 12 },\n  { sku: \"C3\", name: \"Gamma\", color: \"green\", price: 30 },\n];\n\n<DiffTable\n  from={before}\n  to={after}\n  rowKey={(r) => r.sku}\n  columns={[\n    { field: \"name\", headerName: \"Name\" },\n    { field: \"color\", headerName: \"Color\" },\n    { field: \"price\", headerName: \"Price\", valueFormatter: (v) => `$${v}` },\n  ]}\n  onlyChanged\n/>",
    "tagline": "Compare two datasets, field by field"
  },
  {
    "name": "DatePicker",
    "slug": "datepicker",
    "group": "Inputs",
    "summary": "DatePicker is a calendar-popover date input with month/year navigation, a month grid, today highlight, min/max bounds, and a clearable value. Use it when you need users to select a single date with optional range limits and custom formatting.",
    "importName": "DatePicker",
    "propsRows": [
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Optional field label rendered above the input to name the control and associate it for accessibility."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Recolors the focus/open accent (border + ring) using one of six semantic intents; defaults to primary."
      },
      {
        "prop": "value",
        "type": "Date | null",
        "required": false,
        "default": "—",
        "description": "Controlled selected date, or null when empty; pair it with onChange to own the value in state."
      },
      {
        "prop": "defaultValue",
        "type": "Date | null",
        "required": false,
        "default": "null",
        "description": "Initial date for uncontrolled usage when value is omitted, defaulting to null so the field starts empty."
      },
      {
        "prop": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"Select date\"",
        "description": "Text shown in the trigger when no date is selected, defaulting to \"Select date\" to prompt the user."
      },
      {
        "prop": "min",
        "type": "Date",
        "required": false,
        "default": "—",
        "description": "Earliest selectable date; dates before it are disabled in the calendar grid to enforce a lower bound."
      },
      {
        "prop": "max",
        "type": "Date",
        "required": false,
        "default": "—",
        "description": "Latest selectable date; dates after it are disabled in the calendar grid to enforce an upper bound."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disables the control and prevents the calendar popover from opening, useful for read-only or gated form states."
      },
      {
        "prop": "clearable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Shows a clear (×) button when a date is set so users can reset the field, enabled by default."
      },
      {
        "prop": "format",
        "type": "(date: Date) => string",
        "required": false,
        "default": "—",
        "description": "Custom formatter that turns the selected Date into display text, defaulting to a localized medium date string."
      },
      {
        "prop": "editable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders the trigger as a typeable text input with a calendar toggle; typed text commits via parse on Enter/blur."
      },
      {
        "prop": "parse",
        "type": "(text: string) => Date | null",
        "required": false,
        "default": "—",
        "description": "Parses typed text into a Date when editable; return null or an invalid Date to reject, defaults to a lenient Date.parse."
      },
      {
        "prop": "weekStartsOn",
        "type": "0 | 1 | 2 | 3 | 4 | 5 | 6",
        "required": false,
        "default": "0",
        "description": "Widened from 0|1 to any weekday; controls which day the calendar grid + weekday header start on (0 = Sunday)."
      },
      {
        "prop": "onChange",
        "type": "(date: Date | null) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the newly selected Date, or null when the value is cleared, so you can update state."
      },
      {
        "prop": "hint",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Helper text shown below when there is no error."
      },
      {
        "prop": "reserveFooter",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Always render the footer lane, empty when there is nothing to say, so this field is the same height as one that has a hint, an error or a counter. A row of fields aligned with align=\"flex-end\" splits onto two lines the moment ONE of them has a hint — that field grows a footer and the others do not, so the caption ends up moving a different control. align cannot fix it: flex-start lines up the labels instead, so the controls part company as soon as one label wraps. Set it per field, or once on any ancestor (data-reserve-footer) for everything inside — the safer habit in a row, since with a per-field prop alone, adding a field later and forgetting it brings the misalignment straight back."
      },
      {
        "prop": "error",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Error message — turns the field red and replaces the hint."
      },
      {
        "prop": "required",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Marks the field required (adds an asterisk to the label)."
      },
      {
        "prop": "locale",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "BCP-47 locale for Intl-derived month/weekday names and date formatting; omit for the runtime default."
      },
      {
        "prop": "disabledDate",
        "type": "(date: Date) => boolean",
        "required": false,
        "default": "—",
        "description": "Predicate to disable arbitrary dates (return true to disable). Composes with `min`/`max`."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Control size."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { DatePicker } from \"twico-ui\";\n\nconst [date, setDate] = useState(null);\n\n<DatePicker\n  label=\"Start date\"\n  value={date}\n  onChange={setDate}\n  min={new Date()}\n  weekStartsOn={1}\n/>",
    "tagline": "Calendar-popover input for a single date"
  },
  {
    "name": "DateRangePicker",
    "slug": "daterangepicker",
    "group": "Inputs",
    "summary": "DateRangePicker is a calendar input for selecting a start and end date with click-start/click-end selection, in-range highlighting, hover preview, and quick presets (Last 7/14/30/90 days). Use it when a form needs a reporting period or any bounded date span.",
    "importName": "DateRangePicker",
    "propsRows": [
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Optional field label rendered above the control to name the date range input and aid accessibility."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Recolors the focus/open accent (border + ring) using one of six semantic intents; defaults to primary."
      },
      {
        "prop": "value",
        "type": "DateRange",
        "required": false,
        "default": "—",
        "description": "Controlled range as a { start, end } object; pair it with onChange to own the selection in state."
      },
      {
        "prop": "defaultValue",
        "type": "DateRange",
        "required": false,
        "default": "{ start: null, end: null }",
        "description": "Initial range for uncontrolled usage, defaulting to { start: null, end: null } so the field starts empty."
      },
      {
        "prop": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"Select date range\"",
        "description": "Text shown in the trigger when no range is selected, defaulting to \"Select date range\" to prompt the user."
      },
      {
        "prop": "presets",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Shows the quick-preset column (Last 7/14/30/90 days) for fast range selection, enabled by default."
      },
      {
        "prop": "weekStartsOn",
        "type": "0 | 1 | 2 | 3 | 4 | 5 | 6",
        "required": false,
        "default": "0",
        "description": "Widened from 0|1 to any weekday; controls which day the calendar grid + weekday header start on (0 = Sunday)."
      },
      {
        "prop": "editable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders the trigger as a typeable input accepting \"start – end\"; each side commits via parse on Enter/blur."
      },
      {
        "prop": "parse",
        "type": "(text: string) => Date | null",
        "required": false,
        "default": "—",
        "description": "Parses one side of the typed range into a Date when editable; return null or invalid to reject, defaults to Date.parse."
      },
      {
        "prop": "onChange",
        "type": "(range: DateRange) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the updated { start, end } range whenever the selection changes so you can update state."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disable all interaction (the popover cannot be opened)."
      },
      {
        "prop": "hint",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Helper text shown below when there is no error."
      },
      {
        "prop": "reserveFooter",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Always render the footer lane, empty when there is nothing to say, so this field is the same height as one that has a hint, an error or a counter. A row of fields aligned with align=\"flex-end\" splits onto two lines the moment ONE of them has a hint — that field grows a footer and the others do not, so the caption ends up moving a different control. align cannot fix it: flex-start lines up the labels instead, so the controls part company as soon as one label wraps. Set it per field, or once on any ancestor (data-reserve-footer) for everything inside — the safer habit in a row, since with a per-field prop alone, adding a field later and forgetting it brings the misalignment straight back."
      },
      {
        "prop": "error",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Error message — turns the field red and replaces the hint."
      },
      {
        "prop": "required",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Marks the field required (adds an asterisk to the label)."
      },
      {
        "prop": "locale",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "BCP-47 locale for Intl-derived month/weekday names and date formatting; omit for the runtime default."
      },
      {
        "prop": "min",
        "type": "Date",
        "required": false,
        "default": "—",
        "description": "Earliest selectable date (inclusive); earlier days are disabled."
      },
      {
        "prop": "max",
        "type": "Date",
        "required": false,
        "default": "—",
        "description": "Latest selectable date (inclusive); later days are disabled."
      },
      {
        "prop": "disabledDate",
        "type": "(date: Date) => boolean",
        "required": false,
        "default": "—",
        "description": "Predicate to disable arbitrary dates (return true to disable)."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Control size."
      },
      {
        "prop": "clearable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Show a clear (×) button when a range is set; clicking it resets both endpoints."
      },
      {
        "prop": "format",
        "type": "(range: DateRange) => string",
        "required": false,
        "default": "—",
        "description": "Custom display formatter for the range (defaults to a localized \"start – end\"). With `editable`, keep it compatible with `parse` so the text round-trips."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { DateRangePicker } from \"twico-ui\";\n\nconst [range, setRange] = useState({ start: null, end: null });\n\n<DateRangePicker\n  label=\"Reporting period\"\n  value={range}\n  onChange={setRange}\n  weekStartsOn={1}\n/>",
    "tagline": "Calendar input for a start and end date"
  },
  {
    "name": "TimePicker",
    "slug": "timepicker",
    "group": "Inputs",
    "summary": "TimePicker is a time-of-day input with a column-spinner popover: scrollable hour, minute, and optional second columns, plus an AM/PM column in 12-hour mode. It emits a Date (so it composes with DatePicker) and bounds the selectable time via min/max.",
    "importName": "TimePicker",
    "propsRows": [
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Optional field label rendered above the control to name it and associate it for accessibility."
      },
      {
        "prop": "hint",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Helper text shown below the control when there is no error message set."
      },
      {
        "prop": "reserveFooter",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Always render the footer lane, empty when there is nothing to say, so this field is the same height as one that has a hint, an error or a counter. A row of fields aligned with align=\"flex-end\" splits onto two lines the moment ONE of them has a hint — that field grows a footer and the others do not, so the caption ends up moving a different control. align cannot fix it: flex-start lines up the labels instead, so the controls part company as soon as one label wraps. Set it per field, or once on any ancestor (data-reserve-footer) for everything inside — the safer habit in a row, since with a per-field prop alone, adding a field later and forgetting it brings the misalignment straight back."
      },
      {
        "prop": "error",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Error message that turns the control red and replaces the hint text below it."
      },
      {
        "prop": "required",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Marks the field required, adding an asterisk to the label as a validation cue."
      },
      {
        "prop": "value",
        "type": "Date | null",
        "required": false,
        "default": "—",
        "description": "Controlled selected time as a Date; pair with onChange to own the value in state."
      },
      {
        "prop": "defaultValue",
        "type": "Date | null",
        "required": false,
        "default": "null",
        "description": "Initial time for uncontrolled usage when value is omitted, defaulting to null so it starts empty."
      },
      {
        "prop": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"Select time\"",
        "description": "Text shown in the trigger when no time has been selected yet."
      },
      {
        "prop": "min",
        "type": "Date",
        "required": false,
        "default": "—",
        "description": "Earliest selectable time-of-day; only the hours, minutes, and seconds are compared."
      },
      {
        "prop": "max",
        "type": "Date",
        "required": false,
        "default": "—",
        "description": "Latest selectable time-of-day; options past it are disabled in the columns."
      },
      {
        "prop": "minuteStep",
        "type": "number",
        "required": false,
        "default": "5",
        "description": "Increment in minutes for the minute column, so 15 yields :00/:15/:30/:45 options."
      },
      {
        "prop": "secondStep",
        "type": "number",
        "required": false,
        "default": "5",
        "description": "Increment in seconds for the second column, used only when granularity is \"second\"."
      },
      {
        "prop": "granularity",
        "type": "\"hour\" | \"minute\" | \"second\"",
        "required": false,
        "default": "\"minute\"",
        "description": "Which columns render: hour only, hour and minute, or down to seconds."
      },
      {
        "prop": "hourCycle",
        "type": "12 | 24",
        "required": false,
        "default": "24",
        "description": "Show 24-hour columns, or 12-hour columns with a dedicated AM/PM column."
      },
      {
        "prop": "referenceDate",
        "type": "Date",
        "required": false,
        "default": "today",
        "description": "Date whose year/month/day is used for the emitted Date when no value is set yet."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disables the control and prevents the time popover from opening."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Recolors the focus/open accent (border and ring) using one of six semantic intents."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Control height preset for aligning with other form fields in the same row."
      },
      {
        "prop": "clearable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Shows a clear (×) button when a time is set, resetting the value to null."
      },
      {
        "prop": "editable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders the trigger as a typeable text input with a trailing toggle for direct entry."
      },
      {
        "prop": "parse",
        "type": "(text: string) => Date | null",
        "required": false,
        "default": "—",
        "description": "Parses typed text into a Date when editable; defaults to an HH:MM[:SS] am/pm matcher."
      },
      {
        "prop": "format",
        "type": "(date: Date) => string",
        "required": false,
        "default": "—",
        "description": "Custom display formatter; defaults to a localized time honoring hourCycle and granularity."
      },
      {
        "prop": "locale",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "BCP-47 locale for time formatting via Intl; omit for the runtime default."
      },
      {
        "prop": "onChange",
        "type": "(date: Date | null) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the newly selected Date (or null when cleared) after each column pick."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { TimePicker } from \"twico-ui\";\n\nconst [time, setTime] = useState(null);\n\n<TimePicker\n  label=\"Start time\"\n  value={time}\n  onChange={setTime}\n  minuteStep={15}\n/>",
    "tagline": "Column-spinner time-of-day picker"
  },
  {
    "name": "DateTimePicker",
    "slug": "datetimepicker",
    "group": "Inputs",
    "summary": "DateTimePicker combines a calendar and a time-column popover over a single Date value: picking a day keeps the current time and vice-versa. It composes DatePicker and TimePicker side by side, so it inherits both — min/max bound the date while the time stays free.",
    "importName": "DateTimePicker",
    "propsRows": [
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Optional field label rendered above the date/time pair to name and associate it."
      },
      {
        "prop": "hint",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Helper text shown below the controls when there is no error message set."
      },
      {
        "prop": "reserveFooter",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Always render the footer lane, empty when there is nothing to say, so this field is the same height as one that has a hint, an error or a counter. A row of fields aligned with align=\"flex-end\" splits onto two lines the moment ONE of them has a hint — that field grows a footer and the others do not, so the caption ends up moving a different control. align cannot fix it: flex-start lines up the labels instead, so the controls part company as soon as one label wraps. Set it per field, or once on any ancestor (data-reserve-footer) for everything inside — the safer habit in a row, since with a per-field prop alone, adding a field later and forgetting it brings the misalignment straight back."
      },
      {
        "prop": "error",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Error message that recolors both controls red and replaces the hint, shown once on the wrapper."
      },
      {
        "prop": "required",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Marks the field required, adding an asterisk to the label as a validation cue."
      },
      {
        "prop": "value",
        "type": "Date | null",
        "required": false,
        "default": "—",
        "description": "Controlled selected date-time as a Date; pair with onChange to own the value in state."
      },
      {
        "prop": "defaultValue",
        "type": "Date | null",
        "required": false,
        "default": "null",
        "description": "Initial date-time for uncontrolled usage when value is omitted, defaulting to null."
      },
      {
        "prop": "min",
        "type": "Date",
        "required": false,
        "default": "—",
        "description": "Earliest selectable date; dates before it are disabled in the calendar grid."
      },
      {
        "prop": "max",
        "type": "Date",
        "required": false,
        "default": "—",
        "description": "Latest selectable date; dates after it are disabled in the calendar grid."
      },
      {
        "prop": "disabledDate",
        "type": "(date: Date) => boolean",
        "required": false,
        "default": "—",
        "description": "Predicate to disable arbitrary dates (return true to disable), composing with min/max."
      },
      {
        "prop": "minuteStep",
        "type": "number",
        "required": false,
        "default": "5",
        "description": "Increment in minutes for the time control's minute column."
      },
      {
        "prop": "secondStep",
        "type": "number",
        "required": false,
        "default": "5",
        "description": "Increment in seconds for the second column when granularity is \"second\"."
      },
      {
        "prop": "granularity",
        "type": "\"hour\" | \"minute\" | \"second\"",
        "required": false,
        "default": "\"minute\"",
        "description": "Time granularity: hour only, hour and minute, or down to seconds."
      },
      {
        "prop": "hourCycle",
        "type": "12 | 24",
        "required": false,
        "default": "24",
        "description": "24-hour time columns, or 12-hour columns with an AM/PM column."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disables both controls and prevents either popover from opening."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Recolors the focus/open accent on both controls using one of six semantic intents."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Control height preset applied to both the date and time controls."
      },
      {
        "prop": "clearable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Shows a clear (×) on the date control that resets the entire value to null."
      },
      {
        "prop": "weekStartsOn",
        "type": "0 | 1 | 2 | 3 | 4 | 5 | 6",
        "required": false,
        "default": "0",
        "description": "First day of the calendar week: 0 = Sunday through 6 = Saturday."
      },
      {
        "prop": "locale",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "BCP-47 locale for names and formatting via Intl; omit for the runtime default."
      },
      {
        "prop": "dateFormat",
        "type": "(date: Date) => string",
        "required": false,
        "default": "—",
        "description": "Custom formatter for the date control's display text."
      },
      {
        "prop": "timeFormat",
        "type": "(date: Date) => string",
        "required": false,
        "default": "—",
        "description": "Custom formatter for the time control's display text."
      },
      {
        "prop": "datePlaceholder",
        "type": "string",
        "required": false,
        "default": "\"Select date\"",
        "description": "Placeholder for the date control."
      },
      {
        "prop": "timePlaceholder",
        "type": "string",
        "required": false,
        "default": "\"Time\"",
        "description": "Placeholder for the time control."
      },
      {
        "prop": "onChange",
        "type": "(date: Date | null) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the merged Date (or null when cleared) after a date or time change."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { DateTimePicker } from \"twico-ui\";\n\nconst [when, setWhen] = useState(null);\n\n<DateTimePicker\n  label=\"Shift start\"\n  value={when}\n  onChange={setWhen}\n  hourCycle={12}\n  minuteStep={15}\n/>",
    "tagline": "Combined date and time picker"
  },
  {
    "name": "FilterBar",
    "slug": "filterbar",
    "group": "Inputs",
    "summary": "FilterBar is a schema-driven faceted filter bar: it renders a row of controls from a fields schema (multi-select, date-range, search/text, number, boolean, select) and emits a normalized clause list [{ field, op, value }] (isAnyOf, >=/<, contains, =). It adds per-field clear ✕ and a Clear all (N) action, and options can cascade on the current values.",
    "importName": "FilterBar",
    "propsRows": [
      {
        "prop": "fields",
        "type": "FilterField[]",
        "required": true,
        "default": "—",
        "description": "The filter schema: one entry per facet ({ field, label?, type, options?, placeholder?, op? })."
      },
      {
        "prop": "value",
        "type": "FilterClause[]",
        "required": false,
        "default": "—",
        "description": "Controlled clause list — the same normalized shape emitted by onChange, so it round-trips."
      },
      {
        "prop": "defaultValue",
        "type": "FilterClause[]",
        "required": false,
        "default": "[]",
        "description": "Initial clause list for uncontrolled usage when value is omitted."
      },
      {
        "prop": "onChange",
        "type": "(clauses: FilterClause[]) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the normalized clause list [{ field, op, value }] whenever any field changes."
      },
      {
        "prop": "onValuesChange",
        "type": "(values: FilterValues) => void",
        "required": false,
        "default": "—",
        "description": "Also fires with the raw per-field value map, a convenience for rehydrating controls."
      },
      {
        "prop": "showClearAll",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Render a 'Clear all (N)' button that resets every field; N is the active-field count."
      },
      {
        "prop": "clearAllLabel",
        "type": "React.ReactNode",
        "required": false,
        "default": "\"Clear all\"",
        "description": "Label text for the clear-all button."
      },
      {
        "prop": "showFieldClear",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Show a per-field clear ✕ beside each active field's label."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Control size applied to every field in the bar."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Accent tone forwarded to the date-range control."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disable the entire bar and hide the per-field/clear-all actions."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { FilterBar } from \"twico-ui\";\n\nconst [filters, setFilters] = useState([]);\n\n<FilterBar\n  fields={[\n    { field: \"model\", label: \"Model\", type: \"multiselect\", options: MODELS },\n    { field: \"createdAt\", label: \"Created\", type: \"daterange\" },\n    { field: \"status\", label: \"Status\", type: \"boolean\" },\n    { field: \"q\", label: \"Search\", type: \"search\" },\n  ]}\n  value={filters}\n  onChange={setFilters}\n  showClearAll\n/>",
    "tagline": "Schema-driven faceted filter bar"
  },
  {
    "name": "Dialog",
    "slug": "dialog",
    "group": "Overlay",
    "summary": "Dialog is a modal overlay with a scrim, pop-in animation, focus trapping, Esc-to-close, and backdrop-close. Use it to interrupt the user for confirmations, forms, or detail views that require attention before continuing.",
    "importName": "Dialog",
    "propsRows": [
      {
        "prop": "open",
        "type": "boolean",
        "required": true,
        "default": "—",
        "description": "Controls whether the modal is visible; the dialog renders null when false, so drive it from state."
      },
      {
        "prop": "onClose",
        "type": "() => void",
        "required": false,
        "default": "—",
        "description": "Called when the dialog requests to close via Esc, a backdrop click, or the close button."
      },
      {
        "prop": "title",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Heading content rendered in the dialog header to announce the modal's purpose to the user."
      },
      {
        "prop": "description",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Secondary supporting text shown beneath the title to give context for the dialog's content or task."
      },
      {
        "prop": "footer",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Footer region for pinned actions, typically right-aligned confirm and cancel buttons below the body."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\" | \"full\"",
        "required": false,
        "default": "\"md\"",
        "description": "Adds a new \"full\" option: a near-fullscreen panel that fills the viewport minus a small margin (existing sm/md/lg unchanged)."
      },
      {
        "prop": "closeOnBackdrop",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Closes the dialog when the surrounding scrim is clicked, enabled by default; disable for required interactions."
      },
      {
        "prop": "children",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Main body content of the dialog, such as forms, messages, or detail views requiring the user's attention."
      },
      {
        "prop": "scrollBody",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Pin the header and footer and scroll only the body, so the action buttons never scroll off-screen; set false to scroll the whole panel as one block."
      },
      {
        "prop": "dividers",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Draw a rule between header/body and body/footer (auto-suppressed for an empty region); set false to read as one continuous surface."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Dialog, Button } from \"twico-ui\";\n\nconst [open, setOpen] = useState(false);\n\n<Button tone=\"danger\" onClick={() => setOpen(true)}>Delete project</Button>\n\n<Dialog\n  open={open}\n  onClose={() => setOpen(false)}\n  title=\"Delete project?\"\n  description=\"This action cannot be undone.\"\n  footer={\n    <>\n      <Button variant=\"ghost\" onClick={() => setOpen(false)}>Cancel</Button>\n      <Button tone=\"danger\" onClick={() => setOpen(false)}>Delete</Button>\n    </>\n  }\n>\n  The project and all its data will be permanently removed.\n</Dialog>",
    "tagline": "Modal overlay with focus trap and scrim"
  },
  {
    "name": "Divider",
    "slug": "divider",
    "group": "Layout",
    "summary": "Divider is a thin separator rule that visually splits content, either horizontally or vertically. Use it to break up sections, lists, or inline items, optionally with a centered or aligned label (e.g. \"OR\").",
    "importName": "Divider",
    "propsRows": [
      {
        "prop": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": "\"horizontal\"",
        "description": "Direction of the separator rule, either horizontal (default) to split stacked content or vertical for inline items."
      },
      {
        "prop": "inset",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Indents the start of a horizontal rule to align it with inset content like list item text."
      },
      {
        "prop": "align",
        "type": "\"left\" | \"center\" | \"right\" | \"start\" | \"end\"",
        "required": false,
        "default": "\"center\"",
        "description": "Label alignment when children are provided; prefer the logical \"start\"/\"end\" so the label mirrors under dir=\"rtl\" (\"left\"/\"right\" still accepted)."
      },
      {
        "prop": "children",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Optional label text rendered within the rule, such as \"OR\", to break content with a caption."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Divider } from \"twico-ui\";\n\n<Divider />\n\n<Divider>OR</Divider>\n\n<span>A</span>\n<Divider orientation=\"vertical\" />\n<span>B</span>",
    "tagline": "Separator rule with an optional label"
  },
  {
    "name": "Drawer",
    "slug": "drawer",
    "group": "Overlay",
    "summary": "Drawer is a slide-in overlay panel that anchors to any screen edge with a scrim, Esc-to-close, focus trapping, and a header/body/footer layout. Use it for nav menus, filters, detail views, or carts that should appear over the current page; drive it with the open and onClose props.",
    "importName": "Drawer",
    "propsRows": [
      {
        "prop": "open",
        "type": "boolean",
        "required": true,
        "default": "—",
        "description": "Controls whether the panel is visible; the drawer renders nothing when false, so drive it from state."
      },
      {
        "prop": "onClose",
        "type": "() => void",
        "required": false,
        "default": "—",
        "description": "Called when the drawer requests to close via Esc, a backdrop click, or the close button."
      },
      {
        "prop": "side",
        "type": "\"left\" | \"right\" | \"top\" | \"bottom\"",
        "required": false,
        "default": "\"right\"",
        "description": "Screen edge the panel anchors to and slides in from, defaulting to right (left, right, top, or bottom)."
      },
      {
        "prop": "title",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Heading content rendered in the drawer header to announce the panel's purpose to the user."
      },
      {
        "prop": "description",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Secondary supporting text shown under the title to give context for the drawer's content or task."
      },
      {
        "prop": "footer",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Footer region for pinned actions, typically right-aligned buttons displayed below the drawer body."
      },
      {
        "prop": "closeOnBackdrop",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Closes the drawer when the backdrop scrim is clicked, enabled by default; disable for required interactions."
      },
      {
        "prop": "dividers",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Draw a rule between header/body and body/footer (matches Dialog; auto-suppressed for an empty region); set false for one continuous surface."
      },
      {
        "prop": "children",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Body content of the drawer, such as nav menus, filters, detail views, or a cart over the page."
      },
      {
        "prop": "width",
        "type": "\"sm\" | \"md\" | \"lg\" | number | string",
        "required": false,
        "default": "\"md\"",
        "description": "Panel width for side left/right — preset sm/md/lg, a number (px), or a CSS length."
      },
      {
        "prop": "height",
        "type": "\"sm\" | \"md\" | \"lg\" | number | string",
        "required": false,
        "default": "\"md\"",
        "description": "Panel height for side top/bottom — preset sm/md/lg, a number (px), or a CSS length."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Drawer } from \"twico-ui\";\n\nconst [open, setOpen] = useState(false);\n\n<Drawer\n  open={open}\n  onClose={() => setOpen(false)}\n  side=\"right\"\n  title=\"Filters\"\n  description=\"Narrow down the results\"\n  footer={<button onClick={() => setOpen(false)}>Apply</button>}\n>\n  ...filter controls...\n</Drawer>",
    "tagline": "Slide-in panel anchored to any edge"
  },
  {
    "name": "EmptyState",
    "slug": "emptystate",
    "group": "Feedback",
    "summary": "EmptyState is a zero-data placeholder that centers an optional icon tile, title, description, and an actions row for a call-to-action. Use it when a list, table, inbox, or panel has no content yet, or as a dashed drop-target placeholder.",
    "importName": "EmptyState",
    "propsRows": [
      {
        "prop": "icon",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders an illustrative icon inside a tinted tile above the title, signalling visually why the area has no content yet."
      },
      {
        "prop": "title",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Sets the centered headline summarising the empty condition, such as \"No results\" or \"Your inbox is empty\"."
      },
      {
        "prop": "description",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Provides supporting copy beneath the title that explains the empty state and hints at how to fill it."
      },
      {
        "prop": "actions",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders a row of call-to-action buttons below the text so users can immediately add content or take the next step."
      },
      {
        "prop": "bordered",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Adds a dashed border around the placeholder when true, ideal for drop targets or visually distinct empty regions."
      },
      {
        "prop": "border",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Add a dashed border (good for drop targets / placeholders); preferred alias for bordered."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { EmptyState, Button } from \"twico-ui\";\n\n<EmptyState\n  icon={<span style={{ fontSize: 28 }}>📭</span>}\n  title=\"No messages yet\"\n  description=\"When someone sends you a message, it'll show up here.\"\n  actions={<Button>Compose</Button>}\n/>",
    "tagline": "Zero-data placeholder with icon and actions"
  },
  {
    "name": "FileUpload",
    "slug": "fileupload",
    "group": "Inputs",
    "summary": "FileUpload is a drag-and-drop dropzone with a click-to-browse fallback and a removable list of selected files. Use it when you need users to attach one or more files, either controlled via value/onChange or uncontrolled.",
    "importName": "FileUpload",
    "propsRows": [
      {
        "prop": "accept",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Restricts selectable files using a native input accept string such as \"image/*,.pdf\", filtering the browse dialog and drops."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Recolors the dropzone focus ring and drag-active border using one of six semantic intents; defaults to primary."
      },
      {
        "prop": "multiple",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Allows selecting and attaching more than one file at a time when true; defaults to single-file selection."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disables the dropzone and underlying input when true, blocking clicks, drops, and any further file changes."
      },
      {
        "prop": "hint",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders a hint line under the prompt, defaulting to the accepted types or \"Any file\" when not provided."
      },
      {
        "prop": "value",
        "type": "File[]",
        "required": false,
        "default": "—",
        "description": "Controlled array of selected Files; hold the real list here, since maxFiles and the duplicate check count it."
      },
      {
        "prop": "onChange",
        "type": "(files: File[]) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the full accumulated File array after every add or remove — replace your state, never append."
      },
      {
        "prop": "showList",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Draws the built-in file list; set false to render the files yourself while the component keeps counting maxFiles."
      },
      {
        "prop": "defaultValue",
        "type": "File[]",
        "required": false,
        "default": "[]",
        "description": "Uncontrolled initial file list."
      },
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Field label rendered above the dropzone."
      },
      {
        "prop": "error",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Error message shown below the dropzone; turns the border red (sets aria-invalid)."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Control size — scales the dropzone padding."
      },
      {
        "prop": "fullHeight",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Stretches the dropzone to fill the height its parent gives the component, instead of leaving dead space below."
      },
      {
        "prop": "maxSize",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Max size per file in bytes; larger files are rejected (drag + browse)."
      },
      {
        "prop": "maxFiles",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Max number of files retained (multiple mode); extra files are rejected."
      },
      {
        "prop": "onReject",
        "type": "(rejections: Array<{ file: File; reason: \"type\" | \"size\" | \"count\" }>) => void",
        "required": false,
        "default": "—",
        "description": "Called with the files that failed validation: `{ file, reason }` where reason is \"type\" | \"size\" | \"count\"."
      },
      {
        "prop": "trigger",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Headless mode — renders this element instead of the dropzone and list; clicking it opens the validated picker."
      },
      {
        "prop": "dropOnTrigger",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Also accepts files dropped onto the custom trigger element; only meaningful alongside the trigger prop."
      },
      {
        "prop": "required",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Marks the field required (adds an asterisk to the label)."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the dropzone element rather than the root, so a label or aria attribute can target it."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { FileUpload } from \"twico-ui\";\n\nconst [files, setFiles] = React.useState([]);\n\n<FileUpload\n  multiple\n  accept=\"image/*,.pdf\"\n  value={files}\n  onChange={setFiles}\n  hint=\"PNG, JPG or PDF up to 10MB\"\n/>",
    "tagline": "Drag-and-drop dropzone with a file list"
  },
  {
    "name": "Grid",
    "slug": "grid",
    "group": "Layout",
    "importName": "Grid",
    "summary": "CSS grid primitive — a responsive auto-fill grid (minChildWidth) or a fixed column count (columns).",
    "propsRows": [
      {
        "prop": "minChildWidth",
        "type": "number | string",
        "required": false,
        "default": "—",
        "description": "Enables a responsive auto-fill grid where columns wrap once children fall below this minimum width (number is treated as px)."
      },
      {
        "prop": "maxChildWidth",
        "type": "number | string",
        "required": false,
        "default": "—",
        "description": "Caps each track and switches to auto-fit, so empty tracks collapse and justifyContent can place the leftover space."
      },
      {
        "prop": "columns",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Sets a fixed number of equal columns, used when minChildWidth is unset for predictable non-responsive layouts."
      },
      {
        "prop": "gap",
        "type": "number | string",
        "required": false,
        "default": "4",
        "description": "Controls spacing between grid cells as a spacing-step number or any CSS length, defaulting to step 4."
      },
      {
        "prop": "align",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Maps to the CSS align-items value, controlling how children are aligned along the block (vertical) axis."
      },
      {
        "prop": "justify",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Maps to the CSS justify-items value, controlling how children are aligned along the inline (horizontal) axis."
      },
      {
        "prop": "as",
        "type": "ElementType",
        "required": false,
        "default": "\"div\"",
        "description": "Renders the grid as a different element or tag instead of the default div, for semantic markup."
      },
      {
        "prop": "sx",
        "type": "Sx",
        "required": false,
        "default": "—",
        "description": "Style escape hatch: flat CSS goes inline (wins over base); nested selectors/at-rules like \"&:hover\" or \"@media …\" compile to a scoped stylesheet."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Grid, Card } from \"twico-ui\";\n\n<Grid minChildWidth={220} gap={4}>\n  <Card>One</Card>\n  <Card>Two</Card>\n  <Card>Three</Card>\n</Grid>",
    "tagline": "Responsive CSS grid primitive"
  },
  {
    "name": "Heading",
    "slug": "heading",
    "group": "Typography",
    "importName": "Heading",
    "summary": "Heading (h1–h6) with consistent token typography. Use it instead of bare heading tags.",
    "propsRows": [
      {
        "prop": "level",
        "type": "1 | 2 | 3 | 4 | 5 | 6",
        "required": false,
        "default": "2",
        "description": "Chooses which h1-h6 tag renders and its default token size, keeping document hierarchy and typography consistent."
      },
      {
        "prop": "size",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Overrides the font-size token suffix (e.g. \"3xl\") to decouple visual scale from the semantic heading level."
      },
      {
        "prop": "align",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Sets the CSS text-align value; prefer the logical \"start\"/\"end\" over \"left\"/\"right\" so the heading mirrors under dir=\"rtl\"."
      },
      {
        "prop": "as",
        "type": "ElementType",
        "required": false,
        "default": "—",
        "description": "Renders a different tag while preserving the level's size, useful when semantics and visual weight should differ."
      },
      {
        "prop": "sx",
        "type": "Sx",
        "required": false,
        "default": "—",
        "description": "Style escape hatch: flat CSS goes inline (wins over base); nested selectors/at-rules like \"&:hover\" or \"@media …\" compile to a scoped stylesheet."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Heading } from \"twico-ui\";\n\n<Heading level={1}>Dashboard</Heading>\n<Heading level={3}>Recent activity</Heading>",
    "tagline": "Headings with consistent token typography"
  },
  {
    "name": "IconButton",
    "slug": "iconbutton",
    "group": "Buttons & actions",
    "summary": "IconButton is a square or circular button that renders a single icon and always requires an aria-label for accessibility. Use it in toolbars, cards, and dense UI where an icon-only control is clearer than a labeled button.",
    "importName": "IconButton",
    "propsRows": [
      {
        "prop": "icon",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Supplies the single icon node to render, such as a Lucide SVG, falling back to children when omitted."
      },
      {
        "prop": "variant",
        "type": "\"solid\" | \"soft\" | \"outline\" | \"ghost\"",
        "required": false,
        "default": "\"ghost\"",
        "description": "Fill style (same axes as Button): solid, soft, outline, or ghost; ghost by default. Cross with `tone` for color."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Color/intent, orthogonal to variant. Widened in #504 from ActionTone (primary | danger) to the full Tone scale, so a standalone affirmative action can be green — a row-level confirm beside a danger sibling reads as \"yes / no\", and before this the yes came out the same blue as every neutral action. ActionTone is still exported as a convenience alias for the two intents most actions want. neutral follows Badge's mapping rather than an accent ramp of its own (--color-text on --color-surface for solid); variant=\"ghost\" and variant=\"outline\" already express a quiet action, so reach for those first."
      },
      {
        "prop": "size",
        "type": "\"xs\" | \"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Adds a new \"xs\" size (~26px square, smaller than \"sm\") to the existing union; sm/md/lg are unchanged."
      },
      {
        "prop": "round",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders a fully rounded circular button when true instead of the default squared shape with rounded corners."
      },
      {
        "prop": "as",
        "type": "\"button\" | \"a\"",
        "required": false,
        "default": "\"button\"",
        "description": "Render as an \"a\" anchor for an icon link (a GitHub/repo icon, external nav) so navigation is a real link, not a button."
      },
      {
        "prop": "href",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Link destination — only used with as=\"a\"; scheme-sanitized (javascript:/data:/vbscript: render without href)."
      },
      {
        "prop": "target",
        "type": "React.HTMLAttributeAnchorTarget",
        "required": false,
        "default": "—",
        "description": "Anchor target — only used with as=\"a\" (e.g. \"_blank\")."
      },
      {
        "prop": "rel",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Anchor rel — only used with as=\"a\"; pair \"noopener noreferrer\" with target=\"_blank\"."
      },
      {
        "prop": "aria-label",
        "type": "string",
        "required": true,
        "default": "—",
        "description": "Provides the required accessible name for this icon-only button so screen readers announce its purpose."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires on click/tap and on Enter or Space."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "type",
        "type": "\"button\" | \"submit\" | \"reset\"",
        "required": false,
        "default": "\"button\"",
        "description": "Native button type — use \"submit\" to submit a surrounding form."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disables the control — no interaction and a dimmed appearance."
      },
      {
        "prop": "autoFocus",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Focus the element automatically when it mounts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to <button>, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto <button> after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.ButtonHTMLAttributes<HTMLButtonElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for <button> — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { IconButton } from \"twico-ui\";\n\nconst SettingsIcon = () => (<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\" strokeLinecap=\"round\"><path d=\"M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6\" /></svg>);\nconst HeartIcon = () => (<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\"><path d=\"M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 1 0-7.8 7.8L12 21l8.9-8.6a5.5 5.5 0 0 0 0-7.8z\" /></svg>);\nconst TrashIcon = () => (<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\" strokeLinecap=\"round\"><path d=\"M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6\" /></svg>);\n\n<IconButton aria-label=\"Settings\" icon={<SettingsIcon />} />\n<IconButton aria-label=\"Like\" variant=\"soft\" round icon={<HeartIcon />} />\n<IconButton aria-label=\"Delete\" variant=\"outline\" icon={<TrashIcon />} />",
    "tagline": "Icon-only button with a required aria-label"
  },
  {
    "name": "ToggleGroup",
    "slug": "togglegroup",
    "group": "Buttons & actions",
    "summary": "A set of toggle buttons (aria-pressed) for a tool/mode switch, formatting bar, or segmented control. It composes Button (reusing its variant/tone styles) and is a group of toggle buttons, not a radiogroup: with roving, arrows move focus and Space/Enter/click toggle. For a single pressed button, use Button/IconButton with the `pressed` prop.",
    "importName": "ToggleGroup",
    "propsRows": [
      {
        "prop": "items",
        "type": "ToggleGroupItem[]",
        "required": true,
        "default": "—",
        "description": "The toggles to render — each { value, label?, icon?, disabled?, \"aria-label\"? }. Use aria-label for an icon-only toggle."
      },
      {
        "prop": "type",
        "type": "\"single\" | \"multiple\"",
        "required": false,
        "default": "\"single\"",
        "description": "single holds one value (string | null; clicking the active one deselects); multiple holds a string[]."
      },
      {
        "prop": "value",
        "type": "string | string[] | null",
        "required": false,
        "default": "—",
        "description": "Controlled value — a string | null for single, a string[] for multiple. Pair with onValueChange."
      },
      {
        "prop": "defaultValue",
        "type": "string | string[] | null",
        "required": false,
        "default": "—",
        "description": "Initial value for the uncontrolled case."
      },
      {
        "prop": "onValueChange",
        "type": "(value: string | string[] | null) => void",
        "required": false,
        "default": "—",
        "description": "Fired with the next value (a string | null, or a fresh string[]) when a toggle changes."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"danger\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Tone applied to the pressed (\"on\") fill of each toggle."
      },
      {
        "prop": "variant",
        "type": "\"solid\" | \"soft\" | \"outline\" | \"ghost\"",
        "required": false,
        "default": "\"outline\"",
        "description": "The Button variant used for the OFF (unpressed) look, giving a segmented feel by default."
      },
      {
        "prop": "size",
        "type": "\"xs\" | \"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Button size for every toggle."
      },
      {
        "prop": "roving",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Opt into WAI-ARIA roving arrow-key focus — the group becomes one Tab stop and arrows move focus (Space/Enter/click still toggle)."
      },
      {
        "prop": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": "\"horizontal\"",
        "description": "Layout direction and the roving arrow-key axis."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disable the whole group (individual items can also set disabled)."
      },
      {
        "prop": "aria-label",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Accessible label for the role=\"group\" container."
      }
    ],
    "snippet": "import { ToggleGroup } from \"twico-ui\";\n\nconst [align, setAlign] = React.useState(\"left\");\n<ToggleGroup\n  aria-label=\"Text alignment\"\n  value={align}\n  onValueChange={setAlign}\n  items={[\n    { value: \"left\", label: \"Left\" },\n    { value: \"center\", label: \"Center\" },\n    { value: \"right\", label: \"Right\" },\n  ]}\n/>",
    "tagline": "A group of toggle buttons (single or multiple)"
  },
  {
    "name": "ImageViewer",
    "slug": "imageviewer",
    "group": "Data display",
    "summary": "A zoomable, pannable image on a fixed stage — for inspecting a product photo, a scanned document, or a technical drawing. Pointer-anchored wheel + pinch zoom (via a non-passive listener so the page behind never scrolls), drag-to-pan when zoomed, +/-/0 keys, and double-click to toggle. For a plain, non-interactive image use Image.",
    "importName": "ImageViewer",
    "propsRows": [
      {
        "prop": "src",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Image source URL."
      },
      {
        "prop": "alt",
        "type": "string",
        "required": true,
        "default": "—",
        "description": "Accessible description of the image (required)."
      },
      {
        "prop": "minZoom",
        "type": "number",
        "required": false,
        "default": "1",
        "description": "Minimum zoom level, also the reset level."
      },
      {
        "prop": "maxZoom",
        "type": "number",
        "required": false,
        "default": "8",
        "description": "Maximum zoom level."
      },
      {
        "prop": "step",
        "type": "number",
        "required": false,
        "default": "0.25",
        "description": "Zoom increment applied by the wheel, the +/- keys, and the buttons."
      },
      {
        "prop": "zoom",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Controlled zoom level; pair with onZoomChange."
      },
      {
        "prop": "defaultZoom",
        "type": "number",
        "required": false,
        "default": "1",
        "description": "Initial zoom for the uncontrolled case."
      },
      {
        "prop": "onZoomChange",
        "type": "(zoom: number) => void",
        "required": false,
        "default": "—",
        "description": "Fired with the new zoom level whenever it changes."
      },
      {
        "prop": "doubleClickZoom",
        "type": "number",
        "required": false,
        "default": "2",
        "description": "Zoom level a double-click toggles to from minZoom."
      },
      {
        "prop": "controls",
        "type": "React.ReactNode | ((api) => React.ReactNode) | false",
        "required": false,
        "default": "built-in controls",
        "description": "The built-in zoom in/out/reset controls, your own node, a render function receiving the zoom API, or false to hide them."
      },
      {
        "prop": "fit",
        "type": "\"contain\" | \"cover\"",
        "required": false,
        "default": "\"contain\"",
        "description": "How the image fills the stage at 1x."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { ImageViewer } from \"twico-ui\";\n\n<ImageViewer src=\"/plans/drawing.png\" alt=\"Assembly drawing\" style={{ height: 420 }} />",
    "tagline": "Zoomable, pannable image viewer on a fixed stage"
  },
  {
    "name": "Input",
    "slug": "input",
    "group": "Inputs",
    "summary": "A text input with optional label, hint text, error/validation state, and inline leading/trailing icons. Use it for any single-line form field; with type=\"password\" it gets a built-in reveal/hide eye toggle.",
    "importName": "Input",
    "propsRows": [
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders a label node above the control so the field has an accessible, visible name for the user."
      },
      {
        "prop": "hint",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Shows helper text below the input to guide entry; it is hidden once an error message is present."
      },
      {
        "prop": "reserveFooter",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Always render the footer lane, empty when there is nothing to say, so this field is the same height as one that has a hint, an error or a counter. A row of fields aligned with align=\"flex-end\" splits onto two lines the moment ONE of them has a hint — that field grows a footer and the others do not, so the caption ends up moving a different control. align cannot fix it: flex-start lines up the labels instead, so the controls part company as soon as one label wraps. Set it per field, or once on any ancestor (data-reserve-footer) for everything inside — the safer habit in a row, since with a per-field prop alone, adding a field later and forgetting it brings the misalignment straight back."
      },
      {
        "prop": "error",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Displays a validation error below the field, switches the control to its red invalid state, and replaces the hint."
      },
      {
        "prop": "required",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Marks the field as required and appends an asterisk to the label to signal mandatory input; defaults to false."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Sets the control height and padding (sm, md, or lg) to match the density of the surrounding form."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Recolors the focus/open accent (border + ring) using one of six semantic intents; defaults to primary."
      },
      {
        "prop": "leftIcon",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders an icon node inside the field on the leading edge, useful as a prefix like a search or mail glyph."
      },
      {
        "prop": "rightIcon",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders a trailing icon node inside the field, overriding the built-in password reveal toggle when supplied."
      },
      {
        "prop": "leftAddon",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Bordered text addon flush against the leading edge (e.g. https://, @), distinct from the inline leftIcon."
      },
      {
        "prop": "rightAddon",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Bordered text addon flush against the trailing edge (e.g. .00, kg, %)."
      },
      {
        "prop": "showCount",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "With maxLength, renders a live current / max character counter on the hint/error line, danger-toned near the limit."
      },
      {
        "prop": "clearable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Shows a trailing clear ✕ when non-empty; clicking it empties the field and fires onChange with an empty value."
      },
      {
        "prop": "onChange",
        "type": "(e: React.ChangeEvent) => void",
        "required": false,
        "default": "—",
        "description": "Native change handler on the underlying form control."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "name",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Form field name submitted with the value."
      },
      {
        "prop": "placeholder",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Placeholder text shown while the field is empty."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disables the control — no interaction and a dimmed appearance."
      },
      {
        "prop": "readOnly",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Makes the field non-editable while still focusable/selectable."
      },
      {
        "prop": "autoComplete",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Browser autocomplete hint (e.g. \"email\", \"off\")."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to <input>, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto <input> after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.InputHTMLAttributes<HTMLInputElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for <input> — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Input } from \"twico-ui\";\n\nconst SearchIcon = () => (<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\" strokeLinecap=\"round\"><circle cx=\"11\" cy=\"11\" r=\"8\" /><path d=\"m21 21-4.3-4.3\" /></svg>);\n\n<Input label=\"Email\" type=\"email\" placeholder=\"you@twico.dev\" required />\n<Input label=\"Search\" leftIcon={<SearchIcon />} placeholder=\"Search…\" />\n<Input label=\"Amount\" rightIcon={<span>USD</span>} placeholder=\"0.00\" />\n<Input label=\"Password\" type=\"password\" placeholder=\"••••••••\" />\n<Input label=\"Username\" hint=\"Choose a unique handle\" placeholder=\"twico\" />\n<Input label=\"Email\" type=\"email\" error=\"Invalid email address\" defaultValue=\"nope\" />",
    "tagline": "Text field with label, icons, and validation"
  },
  {
    "name": "Kanban",
    "slug": "kanban",
    "group": "Data display",
    "summary": "Kanban is a drag-and-drop board that arranges cards into columns you can drag between. Use it for visualizing and reorganizing work items (tasks, tickets, stages) by status, either controlled via cards + onCardMove or uncontrolled.",
    "importName": "Kanban",
    "propsRows": [
      {
        "prop": "columns",
        "type": "KanbanColumn[] ({ id: string; title: React.ReactNode; color?: string })",
        "required": true,
        "default": "—",
        "description": "Defines the board columns, each with an id matching cards' column field, a title, and an optional heading dot color."
      },
      {
        "prop": "cards",
        "type": "KanbanCard[] ({ id; column; title?; description?; tags?; footer?; ... })",
        "required": true,
        "default": "—",
        "description": "Supplies the cards to render, each assigned to a column via its column field and carrying title, description, and tags."
      },
      {
        "prop": "onCardMove",
        "type": "(cardId: string, toColumn: string, nextCards: KanbanCard[]) => void",
        "required": false,
        "default": "—",
        "description": "Fires when a card is dropped into a different column, passing the card id, target column, and updated card list."
      },
      {
        "prop": "renderCard",
        "type": "(card: KanbanCard) => React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Overrides the default card contents with a custom renderer, falling back to title, description, tags, and footer."
      },
      {
        "prop": "defaultCards",
        "type": "KanbanCard[]",
        "required": false,
        "default": "[]",
        "description": "Initial cards when uncontrolled (the board applies moves internally)."
      },
      {
        "prop": "getCardLabel",
        "type": "(card: KanbanCard) => string",
        "required": false,
        "default": "—",
        "description": "Accessible name for each card — supply this when `renderCard` produces graphical/icon-only content; falls back to a string title or \"Card\"."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Kanban } from \"twico-ui\";\n\n<Kanban\n  columns={[\n    { id: \"todo\", title: \"To do\", color: \"var(--slate-400)\" },\n    { id: \"doing\", title: \"In progress\", color: \"var(--amber-500)\" },\n    { id: \"done\", title: \"Done\", color: \"var(--emerald-500)\" },\n  ]}\n  cards={[\n    { id: \"1\", column: \"todo\", title: \"Design tokens\", tags: [\"Design\"] },\n    { id: \"2\", column: \"doing\", title: \"Datatable filters\" },\n    { id: \"3\", column: \"done\", title: \"Ship release\" },\n  ]}\n  onCardMove={(id, to) => {}}\n/>",
    "tagline": "Drag-and-drop board of columns and cards"
  },
  {
    "name": "List",
    "slug": "list",
    "group": "Data display",
    "summary": "List renders a vertical stack of rows with optional leading/trailing slots, a title, and a description. Use it for compact data displays like people, files, or settings, where rows can be static, links, or buttons.",
    "importName": "List",
    "propsRows": [
      {
        "prop": "items",
        "type": "ListItemData[]",
        "required": true,
        "default": "—",
        "description": "Provides the rows to render, each with a title plus optional description, leading, trailing, onClick, href, and active fields."
      },
      {
        "prop": "plain",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Drops the card chrome to render borderless, transparent rows when set to true; defaults to false for the boxed style."
      },
      {
        "prop": "emptyMessage",
        "type": "React.ReactNode",
        "required": false,
        "default": "\"Nothing here yet\"",
        "description": "Shown as a centered zero-state row when items is empty, so an empty list reads as intentional rather than broken."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { List } from \"twico-ui\";\n\n<List\n  items={[\n    { title: \"Ada Park\", description: \"ada@twico.dev\", trailing: \"Active\", onClick: () => {} },\n    { title: \"report.pdf\", description: \"2.4 MB\", trailing: \"Today\" },\n  ]}\n/>",
    "tagline": "Vertical rows with leading and trailing slots"
  },
  {
    "name": "Menu",
    "slug": "menu",
    "group": "Overlay",
    "summary": "Menu is a portaled dropdown menu that takes a clickable trigger and an array of items supporting icons, shortcuts, separators, section headings, and danger styling. Use it for contextual action lists (e.g. an account or \"more options\" menu) that need to stay keyboard-navigable and never get clipped by overflow.",
    "importName": "Menu",
    "propsRows": [
      {
        "prop": "trigger",
        "type": "React.ReactNode",
        "required": true,
        "default": "—",
        "description": "Defines the clickable element that opens the menu, typically a Button or IconButton the dropdown anchors to. Pass a single focusable control (a Button/IconButton): the element is cloned to carry tabIndex/aria-expanded, which are only valid on a control, and wrapping the real button to overlay a badge gives two tab stops - put the decoration outside. A wrapping Tooltip goes outside this component."
      },
      {
        "prop": "items",
        "type": "MenuItemDef[]",
        "required": true,
        "default": "—",
        "description": "Lists the menu entries, where each can be an action item, a separator, or a section heading."
      },
      {
        "prop": "align",
        "type": "\"start\" | \"end\"",
        "required": false,
        "default": "\"start\"",
        "description": "Aligns the menu horizontally to the trigger's start or end edge so it sits flush in tight layouts; defaults to start."
      },
      {
        "prop": "header",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders an optional rich node above the items, handy for surfacing user info or context at the top of the menu."
      },
      {
        "prop": "width",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Pins the menu to a fixed pixel width, otherwise it sizes to the larger of 200px and the trigger's width."
      },
      {
        "prop": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Open on first render in uncontrolled mode; the Menu then tracks its own open state."
      },
      {
        "prop": "open",
        "type": "boolean",
        "required": false,
        "default": "—",
        "description": "Controlled open state - pair with onOpenChange. Omit for internal (uncontrolled) state."
      },
      {
        "prop": "onOpenChange",
        "type": "(open: boolean) => void",
        "required": false,
        "default": "—",
        "description": "Called with the requested open state on trigger click, item select, Esc, or outside click."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Menu, Button } from \"twico-ui\";\n\n<Menu\n  align=\"end\"\n  trigger={<Button>Options</Button>}\n  items={[\n    { label: \"Account\", heading: true },\n    { label: \"Profile\", onClick: () => {}, shortcut: \"⌘P\" },\n    { label: \"Settings\", onClick: () => {} },\n    { separator: true },\n    { label: \"Sign out\", danger: true, onClick: () => {} },\n  ]}\n/>",
    "tagline": "Portaled dropdown menu with icons and shortcuts"
  },
  {
    "name": "MultiSelect",
    "slug": "multiselect",
    "group": "Inputs",
    "summary": "MultiSelect is a MUI-Autocomplete-style multi-select where chosen values appear as removable chips and you type inline to filter a checkable options overlay. Use it when users need to pick several values from a list that benefits from search, grouped headings, or two-line (label + description) options.",
    "importName": "MultiSelect",
    "propsRows": [
      {
        "prop": "options",
        "type": "Array<string | MultiSelectOption | MultiSelectGroup>",
        "required": true,
        "default": "—",
        "description": "Supplies the selectable option pool and the label lookup for the chips: plain strings, {value,label,description} objects, or {group,options} grouped sections."
      },
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders a label node above the control so the multi-select has an accessible, visible name for the user."
      },
      {
        "prop": "hint",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Shows helper text below the control to guide selection; it is hidden once an error message is present."
      },
      {
        "prop": "reserveFooter",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Always render the footer lane, empty when there is nothing to say, so this field is the same height as one that has a hint, an error or a counter. A row of fields aligned with align=\"flex-end\" splits onto two lines the moment ONE of them has a hint — that field grows a footer and the others do not, so the caption ends up moving a different control. align cannot fix it: flex-start lines up the labels instead, so the controls part company as soon as one label wraps. Set it per field, or once on any ancestor (data-reserve-footer) for everything inside — the safer habit in a row, since with a per-field prop alone, adding a field later and forgetting it brings the misalignment straight back."
      },
      {
        "prop": "error",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Displays a validation error below the control and styles it as invalid to flag a selection problem."
      },
      {
        "prop": "virtualized",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Virtualize the option list — render only the visible slice (plus overscan) so long lists open fast."
      },
      {
        "prop": "overscan",
        "type": "number",
        "required": false,
        "default": "8",
        "description": "Extra option rows rendered above/below the viewport when virtualized, smoothing fast scrolling."
      },
      {
        "prop": "renderOption",
        "type": "(option, state) => React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Render a custom body per option; twico keeps the checkbox, keyboard nav, and ARIA. Disables virtualized."
      },
      {
        "prop": "required",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Marks the field as required and adds an asterisk to the label to signal a mandatory selection; defaults to false."
      },
      {
        "prop": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"Select…\"",
        "description": "Sets the prompt text shown when no chips are selected, defaulting to \"Select…\" to invite a choice."
      },
      {
        "prop": "value",
        "type": "string[]",
        "required": false,
        "default": "—",
        "description": "Controls the selected values, rendered as chips in value order; a value with no matching option still shows, labelled with the raw value."
      },
      {
        "prop": "defaultValue",
        "type": "string[]",
        "required": false,
        "default": "[]",
        "description": "Seeds the initially selected values for uncontrolled usage, defaulting to an empty array of no selections."
      },
      {
        "prop": "onChange",
        "type": "(values: string[]) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the new array of selected values whenever a chip is added or removed from the selection."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disables the control and blocks all interaction when set to true, greying out the field; defaults to false."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Control height preset, matching Select/Combobox."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Recolors the focus/open accent (border + ring) using one of six semantic intents; defaults to primary."
      },
      {
        "prop": "clearable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Show a clear-all (×) affix when at least one value is selected."
      },
      {
        "prop": "placement",
        "type": "\"bottom\" | \"top\"",
        "required": false,
        "default": "\"bottom\"",
        "description": "Open the menu upward instead of down (e.g. near a viewport bottom)."
      },
      {
        "prop": "portal",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Render the dropdown in a portal (position:fixed on document.body) so it is never clipped by a scrolling/overflow-hidden ancestor; auto-flips up near the viewport bottom."
      },
      {
        "prop": "minWidth",
        "type": "number",
        "required": false,
        "default": "0",
        "description": "Minimum popover width in px when portaled (useful when the control is narrow)."
      },
      {
        "prop": "loading",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Show a loading row instead of the option list / empty state."
      },
      {
        "prop": "emptyText",
        "type": "string",
        "required": false,
        "default": "\"No results found\"",
        "description": "Text shown when no options match."
      },
      {
        "prop": "onInputChange",
        "type": "(query: string) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the raw typed query only — drive a debounced remote fetch (pair with `loading` and `filter={false}`); onQueryChange also reports internal clears."
      },
      {
        "prop": "onQueryChange",
        "type": "(query: string, reason: MultiSelectQueryReason) => void",
        "required": false,
        "default": "—",
        "description": "Fires on every query change with why it changed — \"input\", \"select\", \"clear\" or \"close\" — including the clears the component makes itself."
      },
      {
        "prop": "onOpenChange",
        "type": "(open: boolean) => void",
        "required": false,
        "default": "—",
        "description": "Fires with true when the overlay opens and false when it closes, so a host staging the typed query can withdraw it."
      },
      {
        "prop": "filter",
        "type": "boolean | ((option: MultiSelectOption, query: string) => boolean)",
        "required": false,
        "default": "—",
        "description": "`false` shows `options` as-is (server-ranked passthrough); a function replaces the default label/description matcher. Omit for the built-in local filter."
      },
      {
        "prop": "max",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Cap the number of selectable values; once reached, unselected options become disabled."
      },
      {
        "prop": "maxTagCount",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Collapse chips after N into a \"+K more\" pill — click, tap or press F2 to expand the list in place, and the hidden labels are also in the field's description."
      },
      {
        "prop": "focusableWhenDisabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Keeps a disabled field focusable via aria-disabled + readonly, so F2 still reaches the \"+N more\" pill; pair with maxTagCount."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "name",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Name for one hidden field per selected value; a disabled MultiSelect submits none, focusableWhenDisabled included."
      },
      {
        "prop": "readOnly",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Makes the field non-editable while still focusable/selectable."
      },
      {
        "prop": "autoComplete",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Browser autocomplete hint (e.g. \"email\", \"off\")."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to <input>, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto <input> after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.InputHTMLAttributes<HTMLInputElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for <input> — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { MultiSelect } from \"twico-ui\";\n\nconst [tags, setTags] = useState([\"react\", \"tailwind\"]);\n\n<MultiSelect\n  label=\"Tech stack\"\n  placeholder=\"Add technologies\"\n  value={tags}\n  onChange={setTags}\n  options={[\n    { group: \"Frameworks\", options: [\n      { value: \"react\", label: \"React\", description: \"UI library\" },\n      { value: \"vue\", label: \"Vue\", description: \"Progressive framework\" },\n    ]},\n    { group: \"Tooling\", options: [\"tailwind\", \"typescript\"] },\n  ]}\n/>",
    "tagline": "Multi-select with removable chips and search"
  },
  {
    "name": "Navbar",
    "slug": "navbar",
    "group": "Navigation",
    "summary": "Navbar is a top application bar with a left brand/logo slot, center inline navigation links (hidden on small screens), and a right-aligned actions slot. Use it as the primary site or app header; it is sticky and translucent by default.",
    "importName": "Navbar",
    "propsRows": [
      {
        "prop": "brand",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders the brand or logo node in the navbar's left slot, typically a wordmark or icon linking home."
      },
      {
        "prop": "links",
        "type": "NavbarLink[]",
        "required": false,
        "default": "[]",
        "description": "Inline navigation items shown centered, each with a label and optional href, icon, active state, or onClick."
      },
      {
        "prop": "actions",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Right-aligned content such as buttons, a search field, or an avatar for account and primary actions."
      },
      {
        "prop": "sticky",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Pins the navbar to the top of the viewport with a translucent blur as the page scrolls; on by default."
      },
      {
        "prop": "onMenuClick",
        "type": "() => void",
        "required": false,
        "default": "—",
        "description": "Fires when the hamburger button (shown only on small screens) is clicked, typically to open a mobile drawer."
      },
      {
        "prop": "brandHref",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "If set, the brand becomes a link to this URL (sanitized). Otherwise the brand is a plain, non-navigating element unless `onBrandClick` is given."
      },
      {
        "prop": "onBrandClick",
        "type": "(e: React.MouseEvent<HTMLButtonElement>) => void",
        "required": false,
        "default": "—",
        "description": "Click handler for the brand; renders it as a button when `brandHref` is not set."
      },
      {
        "prop": "menuOpen",
        "type": "boolean",
        "required": false,
        "default": "—",
        "description": "Drives the hamburger's `aria-expanded` and its \"Open menu\"/\"Close menu\" accessible name."
      },
      {
        "prop": "menuControls",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id of the menu/drawer the hamburger controls (`aria-controls`)."
      },
      {
        "prop": "navLabel",
        "type": "string",
        "required": false,
        "default": "\"Primary\"",
        "description": "Accessible name for the links `<nav>` landmark."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Navbar } from \"twico-ui\";\n\n<Navbar\n  brand={<>Twico <span style={{ color: \"var(--color-primary-subtle-fg)\" }}>UI</span></>}\n  links={[\n    { label: \"Dashboard\", active: true },\n    { label: \"Projects\" },\n    { label: \"Team\" },\n  ]}\n  actions={<button>Sign in</button>}\n/>",
    "tagline": "Sticky top app bar with brand and actions"
  },
  {
    "name": "Pagination",
    "slug": "pagination",
    "group": "Data display",
    "summary": "Pagination renders page navigation with prev/next buttons and smart ellipsis truncation, keeping boundary and sibling pages visible. Use it to let users move through paged data (tables, lists, search results), optionally with a \"Go to\" page jumper.",
    "importName": "Pagination",
    "propsRows": [
      {
        "prop": "page",
        "type": "number",
        "required": false,
        "default": "1",
        "description": "The currently active 1-based page number, used to highlight the active button and compute which pages to show."
      },
      {
        "prop": "total",
        "type": "number",
        "required": true,
        "default": "—",
        "description": "Total number of pages available, determining the range of page buttons and when ellipsis truncation appears."
      },
      {
        "prop": "onChange",
        "type": "(page: number) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the destination page number whenever the user clicks a page, prev, next, or jumper control."
      },
      {
        "prop": "siblings",
        "type": "number",
        "required": false,
        "default": "1",
        "description": "Number of adjacent page buttons rendered on each side of the current page before ellipsis truncation kicks in."
      },
      {
        "prop": "boundaries",
        "type": "number",
        "required": false,
        "default": "1",
        "description": "Number of page buttons always kept visible at each end so the first and last pages stay reachable."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\"",
        "required": false,
        "default": "\"md\"",
        "description": "Sets the control density, sm or md, scaling button height and spacing to match the surrounding layout."
      },
      {
        "prop": "showJumper",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Adds a \"Go to\" number input so users can jump directly to a specific page instead of clicking through."
      },
      {
        "prop": "jumperLabel",
        "type": "React.ReactNode",
        "required": false,
        "default": "\"Go to\"",
        "description": "Text or node rendered before the jumper input, defaulting to \"Go to\", to clarify what the field does."
      },
      {
        "prop": "getPageLabel",
        "type": "(page: number) => string",
        "required": false,
        "default": "(n) => `Page ${n}`",
        "description": "Accessible label for each numbered page button, so screen readers announce \"Page 3\" rather than a bare number; override for i18n."
      },
      {
        "prop": "defaultPage",
        "type": "number",
        "required": false,
        "default": "1",
        "description": "Initial 1-based page when uncontrolled (no `page` prop)."
      },
      {
        "prop": "showPageJumper",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Show a \"Go to\" page input for jumping directly to a page; preferred alias for showJumper."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Pagination } from \"twico-ui\";\n\nconst [page, setPage] = useState(1);\n\n<Pagination\n  page={page}\n  total={12}\n  onChange={setPage}\n  showJumper\n/>",
    "tagline": "Page navigation with smart ellipsis truncation"
  },
  {
    "name": "Popover",
    "slug": "popover",
    "group": "Overlay",
    "summary": "Popover is a click-triggered floating panel anchored to a trigger element, rendered in a portal so it is never clipped, auto-flipping near viewport edges and closing on outside-click or Esc. Use it for rich interactive content (inputs, buttons, links); for plain text hints use Tooltip instead.",
    "importName": "Popover",
    "propsRows": [
      {
        "prop": "trigger",
        "type": "React.ReactNode",
        "required": true,
        "default": "—",
        "description": "The clickable element the panel anchors to; clicking it toggles the popover open and closed. Pass a single focusable control (a Button/IconButton): the element is cloned to carry tabIndex/aria-expanded, which are only valid on a control, and wrapping the real button to overlay a badge gives two tab stops - put the decoration outside. A wrapping Tooltip goes outside this component."
      },
      {
        "prop": "title",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Optional bold heading rendered at the top of the panel to introduce its interactive content."
      },
      {
        "prop": "placement",
        "type": "\"top\" | \"bottom\" | \"left\" | \"right\"",
        "required": false,
        "default": "\"bottom\"",
        "description": "Which side of the trigger the panel opens toward (top, bottom, left, or right), auto-flipping near viewport edges."
      },
      {
        "prop": "align",
        "type": "\"start\" | \"center\" | \"end\"",
        "required": false,
        "default": "\"center\"",
        "description": "Cross-axis alignment (start, center, or end) of the panel relative to the trigger for top and bottom placements."
      },
      {
        "prop": "width",
        "type": "number",
        "required": false,
        "default": "240",
        "description": "Fixed width of the floating panel in pixels, controlling how much interactive content fits on each line."
      },
      {
        "prop": "children",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "The rich interactive content rendered inside the panel, such as inputs, buttons, or links."
      },
      {
        "prop": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Open on first render in uncontrolled mode; the Popover then tracks its own open state."
      },
      {
        "prop": "open",
        "type": "boolean",
        "required": false,
        "default": "—",
        "description": "Controlled open state - pair with onOpenChange. Omit for internal (uncontrolled) state."
      },
      {
        "prop": "onOpenChange",
        "type": "(open: boolean) => void",
        "required": false,
        "default": "—",
        "description": "Called with the requested open state on trigger click, Esc, or outside click."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Popover, Button, Input } from \"twico-ui\";\n\n<Popover\n  trigger={<Button variant=\"outline\">Share</Button>}\n  title=\"Share link\"\n  placement=\"bottom\"\n>\n  <Input defaultValue=\"https://twico.dev/x\" />\n  <Button fullWidth>Copy link</Button>\n</Popover>",
    "tagline": "Click-triggered floating panel, portaled and flipping"
  },
  {
    "name": "Progress",
    "slug": "progress",
    "group": "Feedback",
    "summary": "Progress is a linear progress bar that can be determinate (driven by a value) or indeterminate, with semantic tones. Use it to show task completion, upload/download progress, or ongoing background work.",
    "importName": "Progress",
    "propsRows": [
      {
        "prop": "value",
        "type": "number",
        "required": false,
        "default": "0",
        "description": "Current progress amount that drives how much of the bar is filled, interpreted relative to max."
      },
      {
        "prop": "max",
        "type": "number",
        "required": false,
        "default": "100",
        "description": "Upper bound the bar represents, so value divided by max determines the filled percentage."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"info\" | \"success\" | \"warning\" | \"danger\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Added `info` value to the existing tone union; maps the bar fill to var(--color-info)."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Thickness of the bar, sm, md, or lg, to match the visual weight of the surrounding content."
      },
      {
        "prop": "indeterminate",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Switches to a continuously animated bar that ignores value, signaling work of unknown duration."
      },
      {
        "prop": "showLabel",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Displays a percentage label above the bar so users can read the exact completion at a glance."
      },
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "\"Progress\"",
        "description": "Visible label in the meta row that also names the progressbar (via `aria-labelledby`)."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Progress } from \"twico-ui\";\n\n<Progress value={64} showLabel />\n<Progress value={90} tone=\"success\" />\n<Progress value={45} tone=\"warning\" size=\"lg\" />\n<Progress indeterminate />",
    "tagline": "Linear progress bar, determinate or indeterminate"
  },
  {
    "name": "Radio",
    "slug": "radio",
    "group": "Inputs",
    "summary": "Radio is a single radio button rendered with an optional label and description. Use several Radio inputs sharing the same `name` to let users pick exactly one option from a group.",
    "importName": "Radio",
    "propsRows": [
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Text or node rendered beside the radio dot, naming the option the user selects when choosing it."
      },
      {
        "prop": "description",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Secondary helper text shown under the label to add context or clarify what selecting the option means."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\"",
        "required": false,
        "default": "\"md\"",
        "description": "Visual size of the radio control, sm or md, to align with the density of nearby form fields."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Sets the accent color of the checked/active state from six semantic intents like success, danger, or info."
      },
      {
        "prop": "error",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Error message shown below the control; tints the dot red and wires aria-invalid/aria-describedby."
      },
      {
        "prop": "onChange",
        "type": "(e: React.ChangeEvent) => void",
        "required": false,
        "default": "—",
        "description": "Native change handler on the underlying form control."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "name",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Form field name submitted with the value."
      },
      {
        "prop": "placeholder",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Placeholder text shown while the field is empty."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disables the control — no interaction and a dimmed appearance."
      },
      {
        "prop": "focusableWhenDisabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Keeps a disabled radio keyboard-reachable via aria-disabled for a refusal Tooltip; it keeps its name, so a checked one still submits."
      },
      {
        "prop": "readOnly",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Makes the field non-editable while still focusable/selectable."
      },
      {
        "prop": "required",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Marks the field required for native form validation."
      },
      {
        "prop": "autoComplete",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Browser autocomplete hint (e.g. \"email\", \"off\")."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to <input>, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto <input> after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.InputHTMLAttributes<HTMLInputElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for <input> — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Radio } from \"twico-ui\";\n\n<Radio name=\"plan\" value=\"free\" label=\"Free\" defaultChecked />\n<Radio\n  name=\"plan\"\n  value=\"pro\"\n  label=\"Pro\"\n  description=\"$12 / month\"\n/>",
    "tagline": "Single radio button for grouped choices"
  },
  {
    "name": "Rating",
    "slug": "rating",
    "group": "Inputs",
    "summary": "Rating is a star-rating input that works either as an interactive control (click or hover to set a score) or as a read-only display. Use it to capture user feedback like reviews or to show an existing score; clicking the current star again clears the rating to 0.",
    "importName": "Rating",
    "propsRows": [
      {
        "prop": "value",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Controlled rating from 0 to count, letting the parent own the score and re-render when it changes."
      },
      {
        "prop": "defaultValue",
        "type": "number",
        "required": false,
        "default": "0",
        "description": "Initial score for uncontrolled usage, defaulting to 0 so no stars start filled until the user interacts."
      },
      {
        "prop": "count",
        "type": "number",
        "required": false,
        "default": "5",
        "description": "Total number of stars rendered, defaulting to 5, which sets the maximum selectable score."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Sets the star size (sm, md, or lg) to match the surrounding text density, defaulting to md."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"warning\"",
        "description": "Sets the filled-star color from six semantic intents; defaults to warning (gold). The explicit color prop overrides it."
      },
      {
        "prop": "color",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Overrides the filled-star color with any CSS color, falling back to the warning/amber token when omitted."
      },
      {
        "prop": "readOnly",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders the stars as a non-interactive display only, useful for showing an existing score without accepting input."
      },
      {
        "prop": "showValue",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Displays the numeric score beside the stars (clean integer, or one decimal for fractional values)."
      },
      {
        "prop": "clearable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Allow clearing back to 0 — clicking the selected star, or pressing Delete/Backspace, resets to no rating."
      },
      {
        "prop": "format",
        "type": "(value: number) => React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Custom formatter for the showValue badge and the read-only accessible label (e.g. custom precision, i18n, a /5 suffix)."
      },
      {
        "prop": "name",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Name for a hidden field carrying the rating; a disabled Rating submits nothing, readOnly alone still submits."
      },
      {
        "prop": "onChange",
        "type": "(value: number) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the new rating when the user clicks a star, or 0 when they clear the current selection."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disable all interaction and dim the control."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Rating } from \"twico-ui\";\n\n// Interactive\nconst [r, setR] = React.useState(0);\n<Rating value={r} onChange={setR} />\n\n// Read-only display with numeric value\n<Rating value={4} readOnly showValue />\n\n// Uncontrolled, larger stars\n<Rating defaultValue={3} size=\"lg\" count={5} />",
    "tagline": "Star-rating input or read-only display"
  },
  {
    "name": "Select",
    "slug": "select",
    "group": "Inputs",
    "summary": "A custom select that replaces the native browser dropdown with a rounded, keyboard-navigable popover, supporting grouped options and two-line (title + subtitle) options. Use it when you need a styled single-select with optional in-popover search, grouping, or descriptions. Its trigger is exposed as the WAI-ARIA select-only combobox (role=\"combobox\" with aria-haspopup=\"listbox\"), as MUI's Select also is, so query it by the combobox role rather than by button — and give it a label, since that role takes its name from the label rather than from the selected value.",
    "importName": "Select",
    "propsRows": [
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders a field label above the trigger to identify what the select controls within a form."
      },
      {
        "prop": "hint",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Shows helper text below the trigger to guide selection, automatically hidden once an error message is set."
      },
      {
        "prop": "reserveFooter",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Always render the footer lane, empty when there is nothing to say, so this field is the same height as one that has a hint, an error or a counter. A row of fields aligned with align=\"flex-end\" splits onto two lines the moment ONE of them has a hint — that field grows a footer and the others do not, so the caption ends up moving a different control. align cannot fix it: flex-start lines up the labels instead, so the controls part company as soon as one label wraps. Set it per field, or once on any ancestor (data-reserve-footer) for everything inside — the safer habit in a row, since with a per-field prop alone, adding a field later and forgetting it brings the misalignment straight back."
      },
      {
        "prop": "error",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Displays an error message and marks the field invalid, replacing the hint to flag failed validation."
      },
      {
        "prop": "virtualized",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Virtualize the option list — render only the visible slice (plus overscan) so long lists open fast."
      },
      {
        "prop": "overscan",
        "type": "number",
        "required": false,
        "default": "8",
        "description": "Extra option rows rendered above/below the viewport when virtualized, smoothing fast scrolling."
      },
      {
        "prop": "renderOption",
        "type": "(option, state) => React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Render a custom body per option; twico keeps the row chrome, checkmark, and ARIA. Disables virtualized."
      },
      {
        "prop": "required",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Appends a required asterisk to the label, signaling that a selection must be made before submitting."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Controls the trigger height (sm, md, or lg) to match the density of nearby form controls, defaulting to md."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Recolors the focus/open accent (border + ring) using one of six semantic intents; defaults to primary."
      },
      {
        "prop": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"Select…\"",
        "description": "Text shown in the trigger when no value is selected, defaulting to \"Select…\" as a prompt to choose."
      },
      {
        "prop": "searchPlaceholder",
        "type": "string",
        "required": false,
        "default": "\"Search…\"",
        "description": "Placeholder text for the in-popover search box, defaulting to \"Search…\" to invite filtering of options."
      },
      {
        "prop": "searchable",
        "type": "boolean",
        "required": false,
        "default": "—",
        "description": "Shows the filter search box inside the popover, auto-enabling when more than five options exist if left unset."
      },
      {
        "prop": "options",
        "type": "Array<string | SelectOption | SelectGroup>",
        "required": true,
        "default": "—",
        "description": "The selectable items as plain strings, {value,label,description} objects, or {group,options} groups for two-line or grouped lists."
      },
      {
        "prop": "value",
        "type": "string | null",
        "required": false,
        "default": "—",
        "description": "Controlled selected value, or null for none; a value with no matching option displays the raw value rather than the placeholder."
      },
      {
        "prop": "defaultValue",
        "type": "string | null",
        "required": false,
        "default": "null",
        "description": "Initial selected value for uncontrolled usage, defaulting to null so nothing is selected at first."
      },
      {
        "prop": "onChange",
        "type": "(value: string) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the chosen value string when the user selects an option from the popover."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disables the trigger so the popover cannot open and no selection can be made; see focusableWhenDisabled."
      },
      {
        "prop": "focusableWhenDisabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Keeps a disabled trigger in the tab order via aria-disabled, so a Tooltip giving the reason stays keyboard-reachable."
      },
      {
        "prop": "placement",
        "type": "\"bottom\" | \"top\"",
        "required": false,
        "default": "\"bottom\"",
        "description": "Opens the menu downward or upward from the trigger, defaulting to \"bottom\" for the typical dropdown direction."
      },
      {
        "prop": "portal",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders the dropdown in a body portal so it is never clipped, auto-flipping when near the viewport bottom."
      },
      {
        "prop": "minWidth",
        "type": "number",
        "required": false,
        "default": "0",
        "description": "Sets the minimum popover width in pixels when portaled, ensuring the menu stays at least this wide."
      },
      {
        "prop": "clearable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Show a clear (×) affix when a value is selected; Delete/Backspace on the closed trigger also clears. Emits onChange(null)."
      },
      {
        "prop": "matchTriggerWidth",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Popover is at least the trigger's width and grows to the widest option; false sizes it to content alone, which may be narrower."
      },
      {
        "prop": "loading",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Show a loading row instead of the option list / empty state (e.g. while fetching options)."
      },
      {
        "prop": "emptyText",
        "type": "string",
        "required": false,
        "default": "\"No results found\"",
        "description": "Text shown when no options match."
      },
      {
        "prop": "name",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Name for a hidden form field so the value is submitted natively; a disabled Select submits nothing, focusableWhenDisabled included."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Select } from \"twico-ui\";\n\nconst [v, setV] = useState(null);\n\n<Select\n  label=\"Assignee\"\n  placeholder=\"Pick a teammate\"\n  value={v}\n  onChange={setV}\n  options={[\n    { group: \"Design\", options: [\n      { value: \"ada\", label: \"Ada Park\", description: \"Product designer\" },\n      { value: \"sam\", label: \"Sam Lee\", description: \"Brand designer\" },\n    ]},\n    { group: \"Engineering\", options: [\n      { value: \"jo\", label: \"Jo Kim\", description: \"Frontend\" },\n    ]},\n  ]}\n/>",
    "tagline": "Styled single-select with search and grouping"
  },
  {
    "name": "Sidebar",
    "slug": "sidebar",
    "group": "Navigation",
    "summary": "Sidebar is a collapsible side-navigation panel with a brand header, grouped nav items (icons, labels, badges, or uppercase section headings), an optional footer, and a collapse toggle that switches to an icon-only rail. Use it as the primary app navigation in a fixed-height layout.",
    "importName": "Sidebar",
    "propsRows": [
      {
        "prop": "items",
        "type": "SidebarItem[]",
        "required": true,
        "default": "—",
        "description": "The navigation entries, each a link with label, icon, href, active, onClick, and badge, or a { section } heading."
      },
      {
        "prop": "brand",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Brand or logo content shown in the header, with its text hidden when the sidebar collapses to the icon rail."
      },
      {
        "prop": "footer",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Content pinned above the collapse toggle, such as a user row, anchored to the bottom of the panel."
      },
      {
        "prop": "collapsed",
        "type": "boolean",
        "required": false,
        "default": "—",
        "description": "Controlled collapsed state, letting the parent toggle the sidebar between full width and the icon-only rail."
      },
      {
        "prop": "defaultCollapsed",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Initial collapsed state for uncontrolled usage, defaulting to false so the sidebar starts fully expanded."
      },
      {
        "prop": "collapsible",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Shows the collapse toggle button when true (the default), allowing users to switch to the icon-only rail."
      },
      {
        "prop": "onCollapsedChange",
        "type": "(collapsed: boolean) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the new boolean state whenever the collapse toggle is activated, useful for persisting the preference."
      },
      {
        "prop": "overlay",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders the sidebar as an off-canvas drawer instead of an in-flow rail: a fixed slide-over panel behind a dismissable backdrop, portaled to the body, with a focus trap, Escape-to-close, and scroll lock."
      },
      {
        "prop": "open",
        "type": "boolean",
        "required": false,
        "default": "—",
        "description": "Controlled open state of the overlay drawer (only meaningful when overlay is set); the parent owns visibility."
      },
      {
        "prop": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Initial open state of the overlay drawer for uncontrolled usage, defaulting to closed."
      },
      {
        "prop": "onOpenChange",
        "type": "(open: boolean) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the overlay drawer requests open or close (backdrop click or Escape); wire it to your open state."
      },
      {
        "prop": "navLabel",
        "type": "string",
        "required": false,
        "default": "\"Main\"",
        "description": "Accessible name for the inner nav landmark and the overlay dialog, so assistive tech can distinguish multiple navigations."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Sidebar } from \"twico-ui\";\n\nconst HomeIcon = () => (<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\" strokeLinecap=\"round\"><path d=\"M3 11l9-8 9 8M5 10v10h14V10\" /></svg>);\nconst MailIcon = () => (<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\" strokeLinecap=\"round\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\" /><path d=\"m3 7 9 6 9-6\" /></svg>);\nconst CogIcon = () => (<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\" strokeLinecap=\"round\"><circle cx=\"12\" cy=\"12\" r=\"3\" /><path d=\"M12 3v3M12 18v3M3 12h3M18 12h3\" /></svg>);\n\n<Sidebar\n  brand={<>Twico <span style={{ color: \"var(--color-primary-subtle-fg)\" }}>UI</span></>}\n  items={[\n    { section: \"Main\" },\n    { label: \"Dashboard\", icon: <HomeIcon />, active: true },\n    { label: \"Inbox\", icon: <MailIcon />, badge: 4 },\n    { section: \"Account\" },\n    { label: \"Settings\", icon: <CogIcon /> },\n  ]}\n  footer={<span style={{ fontSize: \"var(--text-xs)\", color: \"var(--color-text-muted)\" }}>v1.0.0</span>}\n  defaultCollapsed={false}\n/>",
    "tagline": "Collapsible side navigation with grouped items"
  },
  {
    "name": "Skeleton",
    "slug": "skeleton",
    "group": "Feedback",
    "summary": "Skeleton is a shimmering placeholder shown while content loads. Use it to reserve layout space and signal loading for text, avatars, or image/card blocks before real data arrives.",
    "importName": "Skeleton",
    "propsRows": [
      {
        "prop": "variant",
        "type": "\"text\" | \"circle\" | \"rect\"",
        "required": false,
        "default": "\"text\"",
        "description": "Chooses the placeholder shape: text for lines, circle for avatars, or rect for image and card blocks, defaulting to text."
      },
      {
        "prop": "width",
        "type": "string | number",
        "required": false,
        "default": "—",
        "description": "Sets the placeholder width as a CSS string or number, such as \"120px\" or 60, to match expected content."
      },
      {
        "prop": "height",
        "type": "string | number",
        "required": false,
        "default": "—",
        "description": "Sets the placeholder height as a CSS string or number to reserve the vertical space the real content will occupy."
      },
      {
        "prop": "lines",
        "type": "number",
        "required": false,
        "default": "1",
        "description": "For the text variant, the number of lines to render, defaulting to 1, with the last line shortened for realism."
      },
      {
        "prop": "label",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "When set, announces loading via `role=\"status\"` + `aria-live=\"polite\"` + `aria-busy=\"true\"` plus visually-hidden text (e.g. \"Loading…\"); otherwise the placeholder is `aria-hidden=\"true\"`."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Skeleton } from \"twico-ui\";\n\n<Skeleton variant=\"circle\" width={40} height={40} />\n<Skeleton variant=\"text\" lines={3} />\n<Skeleton variant=\"rect\" height={120} />",
    "tagline": "Shimmering placeholder shown while content loads"
  },
  {
    "name": "Slider",
    "slug": "slider",
    "group": "Inputs",
    "summary": "Slider is a range input with a filled track, draggable thumb, a value bubble that appears while dragging, optional step ticks, and full keyboard support (arrows, Home, End). Use it when users need to pick a number within a range, such as volume, price, or other continuous settings.",
    "importName": "Slider",
    "propsRows": [
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders a label above the track to describe what the slider adjusts, such as volume or price."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Sets the filled-track and thumb accent color from six semantic intents; defaults to primary."
      },
      {
        "prop": "value",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Controlled current value, letting the parent own the slider position and re-render as the number changes."
      },
      {
        "prop": "defaultValue",
        "type": "number",
        "required": false,
        "default": "0",
        "description": "Initial value for uncontrolled usage, defaulting to 0 so the thumb starts at the low end."
      },
      {
        "prop": "min",
        "type": "number",
        "required": false,
        "default": "0",
        "description": "Lowest value the slider can reach, defaulting to 0, defining the start of the selectable range."
      },
      {
        "prop": "max",
        "type": "number",
        "required": false,
        "default": "100",
        "description": "Highest value the slider can reach, defaulting to 100, defining the end of the selectable range."
      },
      {
        "prop": "step",
        "type": "number",
        "required": false,
        "default": "1",
        "description": "Increment between selectable values, defaulting to 1, which controls how finely the thumb can be positioned."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disables dragging and keyboard input while dimming the slider to show it is currently inactive."
      },
      {
        "prop": "showValue",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Displays the current value at the top-right above the track when true (the default), for an always-visible readout."
      },
      {
        "prop": "showTicks",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders step ticks along the rail when enabled, helping users see and snap to discrete increments."
      },
      {
        "prop": "editable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Show numeric input(s) in the header so users can type an exact value (two in range mode), synced with the thumbs; typed entry commits on blur/Enter (ArrowUp/Down step) and is clamped, snapped, and cross-clamped."
      },
      {
        "prop": "formatValue",
        "type": "(value: number) => React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Formats the displayed value in the label and drag bubble, useful for adding units, currency, or custom text."
      },
      {
        "prop": "range",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Enable dual-thumb range mode (also auto-enabled by a [number, number] value/defaultValue); onChange then emits a [min, max] tuple."
      },
      {
        "prop": "pageStep",
        "type": "number",
        "required": false,
        "default": "Math.max(step, (max-min)/10)",
        "description": "Large-step increment for PageUp/PageDown keys; defaults to ~10% of the range."
      },
      {
        "prop": "precision",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Decimal places for the default display and aria value; derived from step when unset (so a 0.1 step shows one decimal)."
      },
      {
        "prop": "getAriaValueText",
        "type": "(value: number) => string",
        "required": false,
        "default": "—",
        "description": "Human-readable value for aria-valuetext; use when formatValue returns a node so assistive tech still announces a meaningful value."
      },
      {
        "prop": "name",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Name for the hidden field(s) carrying the value, two in range mode; a disabled Slider submits neither."
      },
      {
        "prop": "onChange",
        "type": "(value: number) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the new number whenever the value changes via drag or keyboard, keeping state in sync."
      },
      {
        "prop": "hint",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Helper text shown below the track when there is no error."
      },
      {
        "prop": "error",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Error message shown below the track; turns it red (sets aria-invalid) and replaces the hint."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Control size — scales the track, rail, and thumb."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Slider } from \"twico-ui\";\n\nconst [vol, setVol] = React.useState(40);\n\n<Slider label=\"Volume\" value={vol} onChange={setVol} />\n\n<Slider\n  label=\"Price\"\n  min={0}\n  max={1000}\n  step={50}\n  showTicks\n  defaultValue={250}\n  formatValue={(v) => `$${v}`}\n/>",
    "tagline": "Range input with a value bubble and ticks"
  },
  {
    "name": "Spinner",
    "slug": "spinner",
    "group": "Feedback",
    "summary": "An indeterminate loading spinner that signals an ongoing background operation. Use it when content or an action is loading and there's no measurable progress to show, such as inside buttons or over panels.",
    "importName": "Spinner",
    "propsRows": [
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\" | \"xl\"",
        "required": false,
        "default": "\"md\"",
        "description": "Sets the spinner diameter (sm, md, lg, or xl) so it fits its context, from inside a button to over a panel."
      },
      {
        "prop": "tone",
        "type": "\"current\" | \"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\" | \"white\"",
        "required": false,
        "default": "\"current\"",
        "description": "Colour intent; defaults to currentColor so it adapts inside buttons and themed contexts. Wins over the deprecated color."
      },
      {
        "prop": "label",
        "type": "string",
        "required": false,
        "default": "\"Loading\"",
        "description": "Accessible name exposed via aria-label so screen readers announce the loading state, defaulting to \"Loading\"."
      },
      {
        "prop": "color",
        "type": "\"current\" | \"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\" | \"white\"",
        "required": false,
        "default": "\"current\"",
        "description": "Deprecated alias for tone (removed in 2.0) — use tone, which matches every other tone-driven component."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Spinner } from \"twico-ui\";\n\n<Spinner />\n<Spinner size=\"lg\" />\n<Spinner tone=\"white\" /> {/* on a colored button/background */}",
    "tagline": "Indeterminate loading spinner"
  },
  {
    "name": "Stack",
    "slug": "stack",
    "group": "Layout",
    "importName": "Stack",
    "summary": "Flexbox layout primitive — arranges children in a row or column with token-based gaps. Reach for it instead of hand-written flex divs.",
    "propsRows": [
      {
        "prop": "direction",
        "type": "\"row\" | \"column\"",
        "required": false,
        "default": "\"column\"",
        "description": "Sets the main-axis flow, stacking children vertically with \"column\" (default) or side by side with \"row\"."
      },
      {
        "prop": "gap",
        "type": "number | string",
        "required": false,
        "default": "4",
        "description": "Sets spacing between children, as a numeric spacing step mapped to --space-* or any raw CSS length string."
      },
      {
        "prop": "align",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Maps to the align-items value, controlling how children line up along the cross axis."
      },
      {
        "prop": "justify",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Maps to the justify-content value, controlling how children are distributed along the main axis."
      },
      {
        "prop": "wrap",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Allows children to wrap onto multiple lines instead of overflowing when they exceed the container width."
      },
      {
        "prop": "inline",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders the stack as inline-flex rather than block-level flex, so it sits inline with surrounding content."
      },
      {
        "prop": "as",
        "type": "ElementType",
        "required": false,
        "default": "\"div\"",
        "description": "Overrides the rendered element or tag (default \"div\"), useful for semantic wrappers like nav, ul, or section."
      },
      {
        "prop": "sx",
        "type": "Sx",
        "required": false,
        "default": "—",
        "description": "Style escape hatch: flat CSS goes inline (wins over base); nested selectors/at-rules like \"&:hover\" or \"@media …\" compile to a scoped stylesheet."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Stack } from \"twico-ui\";\n\n<Stack direction=\"row\" gap={3} align=\"center\" wrap>\n  <Button>Save</Button>\n  <Button variant=\"ghost\">Cancel</Button>\n</Stack>",
    "tagline": "Flex row or column with token gaps"
  },
  {
    "name": "Stat",
    "slug": "stat",
    "group": "Data display",
    "summary": "Stat is a KPI / metric card that displays a label, a large value, and optional icon, trend delta, and help text. Use it on dashboards or summary panels to surface a single key metric with its trend direction.",
    "importName": "Stat",
    "propsRows": [
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": true,
        "default": "—",
        "description": "Renders the metric's caption shown above the value, naming what the number represents such as \"Revenue\"."
      },
      {
        "prop": "value",
        "type": "React.ReactNode",
        "required": true,
        "default": "—",
        "description": "Renders the large primary metric value that anchors the card, like a count, currency amount, or percentage."
      },
      {
        "prop": "icon",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders an optional icon in a tinted tile at the top-right corner to visually reinforce the metric's meaning."
      },
      {
        "prop": "delta",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Shows the trend change beside the value, such as \"+12.5%\" or \"-3%\", to convey movement over a period."
      },
      {
        "prop": "deltaDirection",
        "type": "\"up\" | \"down\" | \"flat\"",
        "required": false,
        "default": "—",
        "description": "Forces the delta's direction and color (up, down, or flat); otherwise it is inferred from a leading minus sign."
      },
      {
        "prop": "helpText",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders muted context after the delta, such as \"vs last month\", to clarify the comparison period."
      },
      {
        "prop": "plain",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Strips the card chrome (border, background, and padding) so the stat blends into an existing surface."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Stat } from \"twico-ui\";\n\n<Stat\n  label=\"Revenue\"\n  value=\"$48,200\"\n  delta=\"+12.5%\"\n  helpText=\"vs last month\"\n/>\n<Stat\n  label=\"Churn\"\n  value=\"2.1%\"\n  delta=\"-0.4%\"\n  deltaDirection=\"up\"\n  helpText=\"improved\"\n/>",
    "tagline": "KPI card with a value and trend delta"
  },
  {
    "name": "Stepper",
    "slug": "stepper",
    "group": "Navigation",
    "summary": "Stepper is a multi-step progress indicator for wizards and checkout flows: steps before the active index show a check, the active step is ringed, and later steps are muted. Use it to show users where they are in a sequential, multi-step process, either horizontally or vertically.",
    "importName": "Stepper",
    "propsRows": [
      {
        "prop": "steps",
        "type": "Step[]  ({ title, description?, icon?, error? })",
        "required": true,
        "default": "—",
        "description": "The ordered array of step objects to render, each with a title and optional description, icon, and error flag."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Sets the active/completed step marker and connector accent color from six semantic intents; defaults to primary."
      },
      {
        "prop": "active",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Controlled zero-based index of the current step (pair with onStepClick); earlier steps render complete, later steps upcoming."
      },
      {
        "prop": "defaultActive",
        "type": "number",
        "required": false,
        "default": "0",
        "description": "Uncontrolled initial step index; the Stepper then advances itself when a clickable step is clicked."
      },
      {
        "prop": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": "\"horizontal\"",
        "description": "Lays the stepper out horizontally (default) or vertically to fit wide toolbars or narrow sidebars."
      },
      {
        "prop": "clickable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Lets users click completed or active steps to navigate back, enabling jump-around movement through the flow."
      },
      {
        "prop": "onStepClick",
        "type": "(index: number) => void",
        "required": false,
        "default": "—",
        "description": "Callback fired with the clicked step's index when steps are clickable, letting you drive navigation."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Stepper } from \"twico-ui\";\n\nconst [active, setActive] = useState(2);\n\n<Stepper\n  active={1}\n  steps={[\n    { title: \"Account\", description: \"Your details\" },\n    { title: \"Payment\", description: \"Billing info\" },\n    { title: \"Confirm\" },\n  ]}\n/>\n\n<Stepper\n  orientation=\"vertical\"\n  active={active}\n  clickable\n  onStepClick={setActive}\n  steps={[\n    { title: \"Account\", description: \"Your details\" },\n    { title: \"Payment\", description: \"Billing info\" },\n    { title: \"Confirm\" },\n  ]}\n/>",
    "tagline": "Multi-step progress indicator for wizards"
  },
  {
    "name": "Switch",
    "slug": "switch",
    "group": "Inputs",
    "summary": "Switch is a toggle control with a springy thumb for instant on/off settings, optionally labeled with a title and supporting description. Use it for binary settings that apply immediately, like enabling dark mode or notifications.",
    "importName": "Switch",
    "propsRows": [
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders the title text shown beside the switch, naming the setting it toggles like \"Enable notifications\"."
      },
      {
        "prop": "description",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders secondary helper text below the label to explain what the setting does or its consequences."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\"",
        "required": false,
        "default": "\"md\"",
        "description": "Sets the visual size of the track and thumb (sm or md) to match the density of the surrounding form."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Sets the ON-track accent color from six semantic intents; defaults to primary."
      },
      {
        "prop": "error",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Error message shown below the control; tints the track red and wires aria-invalid/aria-describedby."
      },
      {
        "prop": "onChange",
        "type": "(e: React.ChangeEvent) => void",
        "required": false,
        "default": "—",
        "description": "Native change handler on the underlying form control."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "name",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Form field name submitted with the value."
      },
      {
        "prop": "placeholder",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Placeholder text shown while the field is empty."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disables the control — no interaction and a dimmed appearance."
      },
      {
        "prop": "focusableWhenDisabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Keeps a disabled switch keyboard-reachable via aria-disabled for a refusal Tooltip; like Checkbox it withholds its name and submits nothing."
      },
      {
        "prop": "readOnly",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Makes the field non-editable while still focusable/selectable."
      },
      {
        "prop": "required",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Marks the field required for native form validation."
      },
      {
        "prop": "autoComplete",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Browser autocomplete hint (e.g. \"email\", \"off\")."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to <input>, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto <input> after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.InputHTMLAttributes<HTMLInputElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for <input> — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Switch } from \"twico-ui\";\n\n<Switch label=\"Dark mode\" defaultChecked />\n\n<Switch\n  label=\"Email notifications\"\n  description=\"Send me product updates\"\n/>\n\n<Switch label=\"Compact view\" size=\"sm\" />",
    "tagline": "Toggle control for instant on/off settings"
  },
  {
    "name": "Table",
    "slug": "table",
    "group": "Data display",
    "summary": "A data table with a styled header, hover and zebra-striped rows, client-side click-to-sort headers, custom cell renderers, and selected-row highlighting. Use it to display structured rows of data when you need lightweight sorting and per-column rendering or alignment.",
    "importName": "Table",
    "propsRows": [
      {
        "prop": "columns",
        "type": "TableColumn<T>[]",
        "required": true,
        "default": "—",
        "description": "Defines each column with key, header, optional align, width, sortable flag, and a custom render function for cell content."
      },
      {
        "prop": "hover",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Highlights the row under the cursor on mouse-over, on by default to aid scanning and pointing at dense rows."
      },
      {
        "prop": "striped",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Applies zebra striping to alternating rows when enabled, improving readability across wide tables of similar-looking data."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\"",
        "required": false,
        "default": "\"md\"",
        "description": "Controls cell padding density, choosing sm for compact rows or md for the default roomier spacing."
      },
      {
        "prop": "sortable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Enables client-side click-to-sort headers when true, letting users reorder rows by any column marked sortable."
      },
      {
        "prop": "rowKey",
        "type": "(row: T, index: number) => string | number",
        "required": false,
        "default": "—",
        "description": "Returns a stable unique key for each row from its data and index, defaulting to the row index."
      },
      {
        "prop": "selectedKeys",
        "type": "Array<string | number>",
        "required": false,
        "default": "—",
        "description": "Lists the keys of rows to render with selected-row highlighting, useful for marking chosen or active records."
      },
      {
        "prop": "sort",
        "type": "TableSort | null",
        "required": false,
        "default": "—",
        "description": "Controlled sort state — pair with onSortChange (null = unsorted)."
      },
      {
        "prop": "defaultSort",
        "type": "TableSort",
        "required": false,
        "default": "{ key: null, dir: \"asc\" }",
        "description": "Initial sort when uncontrolled."
      },
      {
        "prop": "onSortChange",
        "type": "(sort: TableSort) => void",
        "required": false,
        "default": "—",
        "description": "Fired when a sortable header is clicked with the next sort state."
      },
      {
        "prop": "stickyHeader",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Pin the header to the top while the body scrolls (use with maxHeight or an enclosing scroll container)."
      },
      {
        "prop": "maxHeight",
        "type": "number | string",
        "required": false,
        "default": "—",
        "description": "Cap the table height and give it its own vertical scroll area (CSS length or number of px); enables stickyHeader to shine."
      },
      {
        "prop": "loading",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders shimmering skeleton rows instead of data and sets aria-busy, avoiding a flash-of-empty during fetches."
      },
      {
        "prop": "loadingRows",
        "type": "number",
        "required": false,
        "default": "8",
        "description": "Number of skeleton rows to show while loading is true."
      },
      {
        "prop": "emptyMessage",
        "type": "React.ReactNode",
        "required": false,
        "default": "\"No data\"",
        "description": "Rendered as a single full-width row when rows is empty instead of a bare header over a blank body."
      },
      {
        "prop": "ariaLabel",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Accessible name applied to the <table> itself (not the wrapper div); a raw aria-label prop takes precedence over it."
      },
      {
        "prop": "caption",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders a visually-hidden <caption> naming the table for assistive technology."
      },
      {
        "prop": "rows",
        "type": "T[]",
        "required": false,
        "default": "—",
        "description": "Row objects."
      },
      {
        "prop": "field (column)",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Alias for key (Datatable vocabulary); key wins when both are set."
      },
      {
        "prop": "headerName (column)",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Alias for header (Datatable vocabulary); header wins when both are set."
      },
      {
        "prop": "renderCell (column)",
        "type": "(value: any, row: T, index: number) => React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Alias for render (Datatable vocabulary); render wins when both are set."
      },
      {
        "prop": "cellClassName (column)",
        "type": "(value: any, row: T) => string | undefined",
        "required": false,
        "default": "—",
        "description": "Class applied to the whole cell (.twc-dt__td, pinned included) — value/row-based tinting via your own stylesheet; a plain class may lose to the hover/selection background (specificity)."
      },
      {
        "prop": "cellStyle (column)",
        "type": "(value: any, row: T) => React.CSSProperties | undefined",
        "required": false,
        "default": "—",
        "description": "Inline style applied to the whole cell (.twc-dt__td, pinned included) — the simplest full-cell tint from value/row; wins over hover/selection/diff backgrounds (use cellClassName if those cues must stay visible), pin positioning preserved. On a pinned column keep the background opaque (composite over var(--color-surface))."
      },
      {
        "prop": "verticalAlign (column)",
        "type": "\"top\" | \"middle\" | \"bottom\"",
        "required": false,
        "default": "—",
        "description": "Vertical alignment of this column's body cells. Wins over the row and table values: a per-column setting is a statement about the column's content type — an actions column or a status badge that should stay centred however tall the row gets — so it survives a row-level or table-wide sweep. To move a whole row including this column, leave this unset. Defaults to top for wrapText columns, otherwise to the table's verticalAlign."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Table } from \"twico-ui\";\n\nconst users = [\n  { id: 1, name: \"Ava Stone\", role: \"Admin\", status: \"Active\", mrr: 480 },\n  { id: 2, name: \"Liam Reed\", role: \"Editor\", status: \"Invited\", mrr: 120 },\n  { id: 3, name: \"Noah Park\", role: \"Viewer\", status: \"Active\", mrr: 60 },\n];\n\n<Table\n  sortable\n  striped\n  rowKey={(r) => r.id}\n  columns={[\n    { field: \"name\", headerName: \"Name\" },\n    { field: \"role\", headerName: \"Role\" },\n    { field: \"status\", headerName: \"Status\" },\n    { field: \"mrr\", headerName: \"MRR\", align: \"right\" },\n  ]}\n  rows={users}\n/>",
    "tagline": "Sortable data table with custom cell renderers"
  },
  {
    "name": "Tabs",
    "slug": "tabs",
    "group": "Navigation",
    "summary": "Tabbed navigation with a sliding active indicator, available as a line or pill variant. Use it to switch between related views or sections, either controlled (value + onChange) or uncontrolled (defaultValue).",
    "importName": "Tabs",
    "propsRows": [
      {
        "prop": "items",
        "type": "TabItem[]",
        "required": true,
        "default": "—",
        "description": "Defines the tabs to render, each carrying a value, label, and optional icon, count badge, and content."
      },
      {
        "prop": "value",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Sets the active tab value for controlled usage, kept in sync by handling onChange yourself."
      },
      {
        "prop": "defaultValue",
        "type": "string",
        "required": false,
        "default": "items[0]?.value",
        "description": "Sets the initially active tab for uncontrolled usage, defaulting to the first item's value when omitted."
      },
      {
        "prop": "onChange",
        "type": "(value: string) => void",
        "required": false,
        "default": "—",
        "description": "Fires with the newly selected tab value whenever the user switches tabs, used to drive controlled state."
      },
      {
        "prop": "variant",
        "type": "\"line\" | \"pill\"",
        "required": false,
        "default": "\"line\"",
        "description": "Selects the visual style, rendering either a line underline indicator or a pill-shaped background behind the active tab."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Sets the active-indicator and active-label accent color from six semantic intents; defaults to primary."
      },
      {
        "prop": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": "\"horizontal\"",
        "description": "Layout axis. Vertical stacks the tablist with the active indicator on its trailing edge and the panel beside it; ArrowUp/ArrowDown navigate between tabs (Home/End still jump to ends)."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Tabs } from \"twico-ui\";\n\n<Tabs\n  variant=\"line\"\n  defaultValue=\"overview\"\n  items={[\n    { value: \"overview\", label: \"Overview\", content: <p>Overview panel</p> },\n    { value: \"activity\", label: \"Activity\", count: 12, content: <p>Activity panel</p> },\n    { value: \"settings\", label: \"Settings\", content: <p>Settings panel</p> },\n  ]}\n/>",
    "tagline": "Tabbed navigation with a sliding indicator"
  },
  {
    "name": "Tag",
    "slug": "tag",
    "group": "Data display",
    "summary": "Tag is a removable chip for displaying filters, selected items, or keywords. Use it when you need compact, dismissible labels with an optional leading icon and an optional remove (×) button.",
    "importName": "Tag",
    "propsRows": [
      {
        "prop": "onRemove",
        "type": "(e: React.MouseEvent<HTMLButtonElement>) => void",
        "required": false,
        "default": "—",
        "description": "Renders the remove (×) button and handles its click, letting users dismiss the tag as a filter or selection."
      },
      {
        "prop": "variant",
        "type": "\"soft\" | \"solid\" | \"outline\"",
        "required": false,
        "default": "\"soft\"",
        "description": "Chooses the fill style between soft, solid, and outline to control how prominently the tag reads."
      },
      {
        "prop": "tone",
        "type": "\"neutral\" | \"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\"",
        "required": false,
        "default": "\"neutral\"",
        "description": "Sets the semantic color from six options like success or danger; defaults to neutral (the classic chip)."
      },
      {
        "prop": "leftIcon",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders an optional leading icon before the label, useful for signaling the tag's category or status."
      },
      {
        "prop": "as",
        "type": "React.ElementType",
        "required": false,
        "default": "\"span\"",
        "description": "Render a different element or component; avoid a focusable as together with onRemove, which nests buttons."
      },
      {
        "prop": "children",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Provides the tag's label content, typically the filter name, selected item, or keyword being displayed."
      },
      {
        "prop": "removeLabel",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Accessible label for the remove (×) button. Defaults to `Remove {children}` when children is a string, else \"Remove\"."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Tag } from \"twico-ui\";\n\n<Tag onRemove={() => {}}>React</Tag>\n<Tag leftIcon={<span>#</span>}>design-system</Tag>\n<Tag>read-only</Tag>",
    "tagline": "Removable chip for filters and keywords"
  },
  {
    "name": "Text",
    "slug": "text",
    "group": "Typography",
    "importName": "Text",
    "summary": "Body text with token sizes and semantic color tones. Use it instead of bare paragraph/span tags.",
    "propsRows": [
      {
        "prop": "size",
        "type": "\"xs\" | \"sm\" | \"base\" | \"lg\" | \"xl\"",
        "required": false,
        "default": "\"base\"",
        "description": "Picks the font-size token from xs to xl, scaling the body text to fit its context, base by default."
      },
      {
        "prop": "tone",
        "type": "\"default\" | \"muted\" | \"subtle\" | \"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"default\"",
        "description": "Sets the text color — neutral roles (default, muted, subtle) plus the six semantic color intents."
      },
      {
        "prop": "weight",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Sets the font-weight token suffix like semibold to adjust how heavy the text appears."
      },
      {
        "prop": "align",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Sets the text-align value: \"start\", \"center\", \"end\" or \"justify\" — prefer the logical start/end so the text mirrors under dir=\"rtl\"."
      },
      {
        "prop": "as",
        "type": "ElementType",
        "required": false,
        "default": "\"p\"",
        "description": "Chooses the element or tag rendered, defaulting to p so you can swap in span or other tags."
      },
      {
        "prop": "sx",
        "type": "Sx",
        "required": false,
        "default": "—",
        "description": "Style escape hatch: flat CSS goes inline (wins over base); nested selectors/at-rules like \"&:hover\" or \"@media …\" compile to a scoped stylesheet."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Text } from \"twico-ui\";\n\n<Text>Default paragraph text.</Text>\n<Text size=\"sm\" tone=\"muted\">A muted caption.</Text>",
    "tagline": "Body text with token sizes and tones"
  },
  {
    "name": "Textarea",
    "slug": "textarea",
    "group": "Inputs",
    "summary": "Textarea is a multi-line text input with an optional label, hint text, and error state for longer-form content. Use it when collecting paragraph-length input like bios, descriptions, or comments.",
    "importName": "Textarea",
    "propsRows": [
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Renders a field label above the textarea, identifying what longer-form input the control collects."
      },
      {
        "prop": "hint",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Shows helper text below the textarea to guide input, hidden whenever an error message is present."
      },
      {
        "prop": "reserveFooter",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Always render the footer lane, empty when there is nothing to say, so this field is the same height as one that has a hint, an error or a counter. A row of fields aligned with align=\"flex-end\" splits onto two lines the moment ONE of them has a hint — that field grows a footer and the others do not, so the caption ends up moving a different control. align cannot fix it: flex-start lines up the labels instead, so the controls part company as soon as one label wraps. Set it per field, or once on any ancestor (data-reserve-footer) for everything inside — the safer habit in a row, since with a per-field prop alone, adding a field later and forgetting it brings the misalignment straight back."
      },
      {
        "prop": "error",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Displays an error message and marks the field invalid when set, replacing the hint text below."
      },
      {
        "prop": "required",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Adds a required asterisk beside the label when true, signaling that the field must be filled in."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Control size — same padding steps as Input."
      },
      {
        "prop": "tone",
        "type": "\"primary\" | \"success\" | \"warning\" | \"danger\" | \"info\" | \"neutral\"",
        "required": false,
        "default": "\"primary\"",
        "description": "Recolors the focus/open accent (border + ring) using one of six semantic intents; defaults to primary."
      },
      {
        "prop": "autosize",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Grows the textarea to fit its content between minRows and maxRows, hiding the manual resize handle."
      },
      {
        "prop": "minRows",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Minimum rows when autosize is on (falls back to rows)."
      },
      {
        "prop": "maxRows",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Maximum rows when autosize is on; taller content scrolls internally."
      },
      {
        "prop": "showCount",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "With maxLength, renders a live current / max character counter, danger-toned near the limit."
      },
      {
        "prop": "clearable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Shows a top-inline-end clear ✕ when non-empty; clicking it empties the field and fires onChange with an empty value."
      },
      {
        "prop": "onChange",
        "type": "(e: React.ChangeEvent) => void",
        "required": false,
        "default": "—",
        "description": "Native change handler on the underlying form control."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "name",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Form field name submitted with the value."
      },
      {
        "prop": "placeholder",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Placeholder text shown while the field is empty."
      },
      {
        "prop": "rows",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Visible number of text rows."
      },
      {
        "prop": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disables the control — no interaction and a dimmed appearance."
      },
      {
        "prop": "readOnly",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Makes the field non-editable while still focusable/selectable."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to <textarea>, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto <textarea> after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.TextareaHTMLAttributes<HTMLTextAreaElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for <textarea> — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Textarea } from \"twico-ui\";\n\n<Textarea\n  label=\"Bio\"\n  rows={4}\n  placeholder=\"Tell us about yourself\"\n  hint=\"Max 280 characters\"\n/>",
    "tagline": "Multi-line text field with validation"
  },
  {
    "name": "Timeline",
    "slug": "timeline",
    "group": "Data display",
    "summary": "Timeline renders a vertical list of events as node dots connected by a rail, each showing a title, optional timestamp, and description. Use it for activity feeds, order tracking, or history views.",
    "importName": "Timeline",
    "propsRows": [
      {
        "prop": "items",
        "type": "TimelineItem[] — { title, time?, description?, icon?, tone? }",
        "required": true,
        "default": "—",
        "description": "Array of events to render as connected node dots, each with a title, optional time, description, icon, and primary/success/warning/danger tone."
      },
      {
        "prop": "className",
        "type": "string",
        "required": false,
        "default": "\"\"",
        "description": "Extra CSS class appended to the root <ul> so you can layer custom spacing or styling onto the timeline."
      },
      {
        "prop": "tone (TimelineItem)",
        "type": "\"primary\" | \"info\" | \"success\" | \"warning\" | \"danger\"",
        "required": false,
        "default": "—",
        "description": "Added `info` value to the per-item node tone union; maps the dot to var(--color-info) with var(--color-info-fg) icon color."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Timeline } from \"twico-ui\";\n\n<Timeline\n  items={[\n    { title: \"Order placed\", time: \"9:41 AM\", description: \"We received your order.\", tone: \"primary\" },\n    { title: \"Shipped\", time: \"2:10 PM\", description: \"Left the warehouse.\", tone: \"success\" },\n    { title: \"Out for delivery\", time: \"Tomorrow\" },\n  ]}\n/>",
    "tagline": "Vertical event feed of connected nodes"
  },
  {
    "name": "Toast",
    "slug": "toast",
    "group": "Feedback",
    "summary": "Toast is a transient notification card with a tone accent, optional title/icon, and a dismiss button. Use it to surface brief feedback (success, warning, error, info) by managing a list of toasts in state and rendering them inside a fixed-position ToastViewport.",
    "importName": "Toast, ToastViewport",
    "propsRows": [
      {
        "prop": "tone",
        "type": "\"default\" | \"neutral\" | \"success\" | \"warning\" | \"danger\" | \"info\"",
        "required": false,
        "default": "\"default\"",
        "description": "\"neutral\" is now accepted as an alias for \"default\" (aligns with Badge's tone vocabulary). No new standalone props were added."
      },
      {
        "prop": "title",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Bold heading text shown above the body content to summarize what the toast is reporting at a glance."
      },
      {
        "prop": "icon",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Custom leading icon that overrides the default tone icon when you want a more specific visual marker."
      },
      {
        "prop": "onClose",
        "type": "() => void",
        "required": false,
        "default": "—",
        "description": "Callback invoked on dismissal; providing it also reveals the close button so users can manually remove the toast."
      },
      {
        "prop": "duration",
        "type": "number",
        "required": false,
        "default": "4500",
        "description": "Milliseconds before the toast auto-dismisses and calls onClose (default 4500); the countdown pauses on hover or focus, and 0 or Infinity keeps it open."
      },
      {
        "prop": "children",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Body or description content rendered beneath the title to give users the detailed message of the notification."
      },
      {
        "prop": "limit (ToastViewport)",
        "type": "number",
        "required": false,
        "default": "—",
        "description": "Caps how many toasts the viewport shows at once, keeping the most recent and dropping older ones so bursts never flood the screen."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Toast, ToastViewport } from \"twico-ui\";\n\nconst [toasts, setToasts] = useState([]);\nconst push = (t) => setToasts((s) => [...s, { id: Date.now(), ...t }]);\nconst remove = (id) => setToasts((s) => s.filter((t) => t.id !== id));\n\n{/* limit caps what's shown; each toast auto-dismisses after ~4.5s */}\n<ToastViewport limit={4}>\n  {toasts.map((t) => (\n    <Toast\n      key={t.id}\n      tone={t.tone}\n      title={t.title}\n      onClose={() => remove(t.id)}\n    >\n      {t.body}\n    </Toast>\n  ))}\n</ToastViewport>",
    "tagline": "Transient notification card in a fixed viewport"
  },
  {
    "name": "Tooltip",
    "slug": "tooltip",
    "group": "Overlay",
    "summary": "Tooltip is a small hover/focus overlay that wraps a single trigger element and shows a label on interaction. Use it to surface short, supplementary hints (like icon-button descriptions) without cluttering the UI.",
    "importName": "Tooltip",
    "propsRows": [
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": true,
        "default": "—",
        "description": "The short hint text or content revealed on hover or focus, ideal for describing icon buttons without cluttering the layout."
      },
      {
        "prop": "placement",
        "type": "\"top\" | \"bottom\" | \"left\" | \"right\"",
        "required": false,
        "default": "\"top\"",
        "description": "Chooses which side of the trigger the tooltip appears on, one of top, bottom, left, or right (default top)."
      },
      {
        "prop": "delay",
        "type": "number",
        "required": false,
        "default": "120",
        "description": "Open delay in milliseconds before the tooltip appears (default 120), preventing flicker as the pointer passes over triggers."
      },
      {
        "prop": "children",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "The single trigger element the tooltip wraps and attaches its hover and focus listeners to. Omitted in anchored mode."
      },
      {
        "prop": "anchor",
        "type": "Element | null",
        "required": false,
        "default": "—",
        "description": "Anchored mode: position one tooltip against this element instead of wrapping a trigger (renders only the portaled bubble). Lets a data grid drive a single tooltip for whichever cell is hovered."
      },
      {
        "prop": "open",
        "type": "boolean",
        "required": false,
        "default": "—",
        "description": "Anchored mode only: controlled visibility. Pair with anchor; the parent owns show/hide (and Escape)."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Tooltip } from \"twico-ui\";\n\n<Tooltip label=\"Copy to clipboard\" placement=\"top\">\n  <button aria-label=\"Copy\">Copy</button>\n</Tooltip>",
    "tagline": "Hover or focus hint on a trigger"
  },
  {
    "name": "TreeView",
    "slug": "treeview",
    "group": "Navigation",
    "summary": "TreeView renders a hierarchical, expand/collapse tree with indentation, icons, badges, and a selectable row. Use it for file explorers and nested navigation where items have parent/child relationships.",
    "importName": "TreeView",
    "propsRows": [
      {
        "prop": "defaultExpanded",
        "type": "string[]",
        "required": false,
        "default": "[]",
        "description": "Node ids that start expanded on first render, letting you reveal specific branches of the tree by default."
      },
      {
        "prop": "defaultSelectedId",
        "type": "string | null",
        "required": false,
        "default": "null",
        "description": "Selected node id on first render in uncontrolled mode; the tree then manages selection itself."
      },
      {
        "prop": "selectedId",
        "type": "string | null",
        "required": false,
        "default": "—",
        "description": "Controlled id of the currently selected node; omit it to let the component manage selection internally on its own."
      },
      {
        "prop": "onSelect",
        "type": "(id: string, node: TreeNode) => void",
        "required": false,
        "default": "—",
        "description": "Fired when a row is clicked, id first (the full node is the second argument)."
      },
      {
        "prop": "expanded",
        "type": "string[]",
        "required": false,
        "default": "—",
        "description": "Controlled expanded node ids (pair with `onExpandedChange`)."
      },
      {
        "prop": "onExpandedChange",
        "type": "(ids: string[]) => void",
        "required": false,
        "default": "—",
        "description": "Fired with the next expanded ids whenever a row expands or collapses."
      },
      {
        "prop": "items",
        "type": "TreeNode[]",
        "required": false,
        "default": "[]",
        "description": "Tree nodes."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { TreeView } from \"twico-ui\";\n\n<TreeView\n  defaultExpanded={[\"src\"]}\n  onSelect={(id) => open(id)}\n  items={[\n    { id: \"src\", label: \"src\", children: [\n      { id: \"app\", label: \"App.tsx\" },\n      { id: \"comp\", label: \"components\", children: [\n        { id: \"btn\", label: \"Button.tsx\", badge: 3 },\n      ]},\n    ]},\n  ]}\n/>",
    "tagline": "Hierarchical expand and collapse tree"
  },
  {
    "name": "Field",
    "slug": "field",
    "group": "Inputs",
    "importName": "Field",
    "tagline": "Shared label / hint / error / required field chrome",
    "summary": "Field is the reusable form-field wrapper that supplies the label, required asterisk, helper hint, and error message (with the matching ARIA ids) that Input and Select already use internally. Wrap any control with it to get consistent field spacing, the danger-colored error treatment, and the aria-describedby target without re-implementing the markup.",
    "propsRows": [
      {
        "prop": "label",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Field label rendered above the control."
      },
      {
        "prop": "hint",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Helper text shown below when there is no error."
      },
      {
        "prop": "reserveFooter",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Always render the footer lane, empty when there is nothing to say, so this field is the same height as one that has a hint, an error or a counter. A row of fields aligned with align=\"flex-end\" splits onto two lines the moment ONE of them has a hint — that field grows a footer and the others do not, so the caption ends up moving a different control. align cannot fix it: flex-start lines up the labels instead, so the controls part company as soon as one label wraps. Set it per field, or once on any ancestor (data-reserve-footer) for everything inside — the safer habit in a row, since with a per-field prop alone, adding a field later and forgetting it brings the misalignment straight back."
      },
      {
        "prop": "error",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Error message — replaces the hint and renders in the danger color."
      },
      {
        "prop": "required",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Marks the field required, adding an asterisk after the label."
      },
      {
        "prop": "htmlFor",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id of the control the <label> binds to (sets the label's htmlFor)."
      },
      {
        "prop": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": "Spacing scale for parity with Input/Select; exposed via data-size on the root."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "auto",
        "description": "Base id; the hint/error element gets `${id}-desc` for your control's aria-describedby."
      },
      {
        "prop": "children",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "The control(s) the field wraps."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Inline styles merged onto the root element after the component's own."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { Field } from \"twico-ui\";\n\n// Wrap any control for the shared label/hint/error chrome. Give Field an id and set\n// the control's aria-describedby to that id followed by -desc to announce hint/error.\n<Field label=\"Email\" id=\"email\" hint=\"We'll never share it.\" required htmlFor=\"email\">\n  <input id=\"email\" type=\"email\" aria-describedby=\"email-desc\" />\n</Field>\n\n<Field label=\"Token\" id=\"tok\" error=\"That token is invalid.\" htmlFor=\"tok\">\n  <input id=\"tok\" aria-invalid aria-describedby=\"tok-desc\" />\n</Field>"
  },
  {
    "name": "FieldRow",
    "slug": "fieldrow",
    "group": "Inputs",
    "importName": "FieldRow",
    "tagline": "A row of fields and controls aligned by their control box",
    "summary": "FieldRow lays out a row of form controls so they line up by their CONTROL box rather than their outer box, with one shared footer lane beneath. A hint or error on one field makes that field taller, so a plain flex row with align=\"flex-end\" lifts its control above its neighbours — reserveFooter (#494) fixed that between fields, but a non-field control in the same row (a Menu trigger, a Button, an IconButton) has no footer to reserve and still rode up. An \"insert at the cursor\" button beside the box it writes into, or a remove button at the end of a condition row, make that shape at least as common as a row of fields alone. FieldRow owns the row instead of asking every child to opt in, so \"field vs button\" stops being something you have to know: children need no props. There is exactly one lane and one place it comes from — the cell — and the test is \"does anything in here already end in a footer?\", asked at any depth, so a field behind a Tooltip or your own wrapper div is seen (#519 fixed an earlier version that asked a direct-child question and gave such a field two lanes). Width works the same way round: every cell stretches by default and only an inline-level control keeps its natural size, which means an unknown child — your wrapper, a third-party control, a component added later — lands on the right answer with no list to maintain, and a Checkbox growing a field root when it gains an error can no longer re-flow the row. The lane is generated content at --text-xs after the same --space-1-5 gap, so it matches a real footer by construction rather than by a length that drifts when a token changes.",
    "propsRows": [
      {
        "prop": "children",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "The row's controls. Each is wrapped in a cell that supplies the shared footer lane; null and false children are dropped rather than left as an empty cell that would still draw a lane and take part in the gap."
      },
      {
        "prop": "gap",
        "type": "number | string",
        "required": false,
        "default": "3",
        "description": "Gap between children — a spacing step (3 becomes var(--space-3)) or any CSS length, matching Stack's gap semantics."
      },
      {
        "prop": "wrap",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Allow children to wrap onto more lines when the row runs out of width."
      },
      {
        "prop": "minChildWidth",
        "type": "number | string",
        "required": false,
        "default": "\"10rem\"",
        "description": "Minimum width a stretching cell may shrink to before wrap breaks the line — a number is px, a string passes through, same as Grid's prop of this name. Only meaningful with wrap; in a wrapping row it also floors the FIELDS inside a fragment cell, which then wraps within itself (#530, #536) — not a plain child like a range row's \"to\"."
      },
      {
        "prop": "footerLines",
        "type": "number",
        "required": false,
        "default": "1",
        "description": "How many lines of footer the shared band holds open — its FLOOR, not a per-cell reserve. A non-wrapping row is a three-track grid (label / control / footer) whose footer track sizes to the tallest footer in the row, so a hint that wraps makes the row taller instead of lifting its own control. Reaches every lane, a shared fragment's included (#537)."
      },
      {
        "prop": "className",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Appended to the row's own class, never replacing it."
      },
      {
        "prop": "style",
        "type": "React.CSSProperties",
        "required": false,
        "default": "—",
        "description": "Merged onto the row after its own gap, so an inline gap wins over the prop."
      },
      {
        "prop": "onClick",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Click handler — fires when the element is clicked or tapped."
      },
      {
        "prop": "onMouseEnter",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer enters the element (e.g. to open a hovercard)."
      },
      {
        "prop": "onMouseLeave",
        "type": "(e: React.MouseEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the pointer leaves the element."
      },
      {
        "prop": "onFocus",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element receives keyboard or pointer focus."
      },
      {
        "prop": "onBlur",
        "type": "(e: React.FocusEvent) => void",
        "required": false,
        "default": "—",
        "description": "Fires when the element loses focus."
      },
      {
        "prop": "onKeyDown",
        "type": "(e: React.KeyboardEvent) => void",
        "required": false,
        "default": "—",
        "description": "Key-down handler on the element, for custom keyboard shortcuts."
      },
      {
        "prop": "id",
        "type": "string",
        "required": false,
        "default": "—",
        "description": "Id applied to the root element, handy for labels and aria wiring."
      },
      {
        "prop": "...rest",
        "type": "React.HTMLAttributes<HTMLElement>",
        "required": false,
        "default": "—",
        "description": "Every other standard prop for the root element — remaining event handlers, plus `data-*` and `aria-*` attributes — is forwarded to it."
      }
    ],
    "snippet": "import { FieldRow, Input, Button, Menu } from \"twico-ui\";\n\n// Children need no props: the row gives every field a footer lane and every non-field\n// control a matching one, so the Input and the Button line up by their control box even\n// when only one of them has an error to show.\n<FieldRow>\n  <Input label=\"…to this value\" error={tooLong ? \"28 characters; the limit is 24.\" : undefined} />\n  <Menu items={items} trigger={<Button size=\"sm\" variant=\"outline\">Insert</Button>} />\n</FieldRow>\n\n// For a row you already lay out yourself, reserveFooter on each field still works.\n<Stack direction=\"row\" align=\"flex-end\" data-reserve-footer>…</Stack>"
  },
  {
    "name": "ToastProvider",
    "slug": "toast-provider",
    "group": "Feedback",
    "importName": "ToastProvider, useToast",
    "tagline": "Imperative toast manager (useToast)",
    "summary": "ToastProvider drops a ready-made toast manager into your tree: it owns the toast list and renders a single ToastViewport, so you no longer hand-manage an array in state. Anywhere beneath it, call const { toast } = useToast() and fire toast.success(\"Saved\") or toast.error({ title, description }); each toast auto-dismisses on the shared timer.",
    "propsRows": [
      {
        "prop": "children",
        "type": "React.ReactNode",
        "required": false,
        "default": "—",
        "description": "Your app — anything under the provider can call useToast()."
      },
      {
        "prop": "limit",
        "type": "number",
        "required": false,
        "default": "4",
        "description": "Maximum toasts shown at once (the most recent are kept)."
      },
      {
        "prop": "duration",
        "type": "number",
        "required": false,
        "default": "4500",
        "description": "Default auto-dismiss duration (ms) for toasts that don't set their own."
      },
      {
        "prop": "toast() (useToast)",
        "type": "(opts) => number",
        "required": false,
        "default": "—",
        "description": "Push a toast; has tone helpers toast.success/warning/danger/error/info(title, options?)."
      },
      {
        "prop": "dismiss / clear (useToast)",
        "type": "(id) => void / () => void",
        "required": false,
        "default": "—",
        "description": "Remove one toast by id, or clear them all."
      }
    ],
    "snippet": "import { ToastProvider, useToast, Button } from \"twico-ui\";\n\nfunction App() {\n  return (\n    <ToastProvider limit={4}>\n      <Page />\n    </ToastProvider>\n  );\n}\n\nfunction Page() {\n  const { toast } = useToast();\n  return (\n    <Button onClick={() => toast.success(\"Saved\")}>Save</Button>\n  );\n}"
  }
];
