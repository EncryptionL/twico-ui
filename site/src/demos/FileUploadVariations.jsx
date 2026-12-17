import React from "react";
import { FileUpload, Stack, Text, Button } from "twico-ui";

function FileUploadOwnList() {
  const ref = React.useRef(null);
  const [rows, setRows] = React.useState([]);
  return (
    <Stack gap={2}>
      <FileUpload
        ref={ref}
        multiple
        maxFiles={3}
        showList={false}        // keep the dropzone, drop the built-in list
        hint="Up to 3 files"
        onChange={setRows}      // the FULL list every time, not the delta
      />
      {rows.map((f) => (
        <Stack key={f.name} direction="row" align="center" justify="space-between" gap={2}>
          <Text size="sm">{f.name}</Text>
          <Button size="sm" variant="ghost" tone="danger" onClick={() => ref.current.remove(f)}>
            Remove
          </Button>
        </Stack>
      ))}
      {rows.length > 1 ? (
        <Button size="sm" variant="outline" onClick={() => ref.current.clear()}>Remove all</Button>
      ) : null}
    </Stack>
  );
}

function FileUploadAllProps() {
  const [files, setFiles] = React.useState([]); // or defaultValue for uncontrolled
  return (
    <FileUpload
      label="Project assets"
      required
      tone="info"            // primary | success | warning | danger | info | neutral
      multiple
      accept="image/*,.pdf"
      hint="PNG, JPG or PDF up to 10MB"
      // error="File too large"  // when set, replaces the hint and turns the border red
      disabled={false}
      maxSize={10 * 1024 * 1024}
      maxFiles={5}
      onReject={(rejections) => console.log(rejections)} // { file, reason: "type" | "size" | "count" }
      fullHeight={false}     // stretch the zone to fill the height the parent gives the root
      showList              // false to draw the file list yourself (prune it via the ref handle)
      value={files}          // controlled — or defaultValue={[]} for uncontrolled
      onChange={setFiles}    // the FULL accumulated list, not the files just picked
    />
  );
}

const variations = [
  {
    title: "Default",
    description: "Uncontrolled dropzone. Click to browse or drag files in; the hint defaults to accepted types.",
    code: `<FileUpload />`,
    render: () => (
      <div style={{ width: 340, maxWidth: "100%" }}>
        <FileUpload />
      </div>
    ),
  },
  {
    title: "Multiple with accept + hint",
    description: "Allow several files, restrict to images and PDFs, and show a custom hint line.",
    code: `<FileUpload
  multiple
  accept="image/*,.pdf"
  hint="PNG, JPG or PDF up to 10MB"
/>`,
    render: () => (
      <div style={{ width: 340, maxWidth: "100%" }}>
        <FileUpload multiple accept="image/*,.pdf" hint="PNG, JPG or PDF up to 10MB" />
      </div>
    ),
  },
  {
    title: "Single file",
    description: "Without multiple, selecting a new file replaces the previous one.",
    code: `<FileUpload accept=".csv" hint="One CSV file" />`,
    render: () => (
      <div style={{ width: 340, maxWidth: "100%" }}>
        <FileUpload accept=".csv" hint="One CSV file" />
      </div>
    ),
  },
  {
    title: "Disabled",
    description: "Non-interactive state, dimmed and not focusable.",
    code: `<FileUpload disabled hint="Uploads are paused" />`,
    render: () => (
      <div style={{ width: 340, maxWidth: "100%" }}>
        <FileUpload disabled hint="Uploads are paused" />
      </div>
    ),
  },
  {
    title: "Full-bleed dropzone",
    description:
      "fullHeight stretches the dashed zone to fill the height its parent gives the component, instead of leaving dead space beneath it — for a dialog or panel whose whole job is \"drop files here\". No wrapper CSS needed.",
    code: `<div style={{ height: 260 }}>
  <FileUpload fullHeight multiple hint="Drop anywhere in the panel" />
</div>`,
    render: () => (
      <div style={{ width: 340, maxWidth: "100%", height: 260 }}>
        <FileUpload fullHeight multiple hint="Drop anywhere in the panel" />
      </div>
    ),
  },
  {
    title: "Your own file list",
    description:
      "showList={false} keeps the drop target but stops the built-in list, so you can draw the rows yourself. The component stays uncontrolled, so maxFiles and the duplicate check keep counting across gestures — prune the selection through the ref.",
    code: `const ref = React.useRef(null);
const [rows, setRows] = React.useState([]);

<FileUpload
  ref={ref}
  multiple
  maxFiles={3}
  showList={false}        // keep the dropzone, drop the built-in list
  hint="Up to 3 files"
  onChange={setRows}      // the FULL list every time, not the delta
/>
{rows.map((f) => (
  <Stack key={f.name} direction="row" align="center" justify="space-between" gap={2}>
    <Text size="sm">{f.name}</Text>
    <Button size="sm" variant="ghost" tone="danger" onClick={() => ref.current.remove(f)}>
      Remove
    </Button>
  </Stack>
))}`,
    render: () => (
      <div style={{ width: 340, maxWidth: "100%" }}>
        <FileUploadOwnList />
      </div>
    ),
  },
  {
    title: "All props",
    description:
      "Every FileUpload prop in one place — label/required, tone accent, multiple + accept, the hint line (error replaces it and reddens the border), the disabled flag, the maxSize/maxFiles/onReject validation trio, fullHeight and showList, and the controlled value + onChange pair (use defaultValue instead for uncontrolled).",
    code: `const [files, setFiles] = React.useState([]); // or defaultValue for uncontrolled

<FileUpload
  label="Project assets"
  required
  tone="info"            // primary | success | warning | danger | info | neutral
  multiple
  accept="image/*,.pdf"
  hint="PNG, JPG or PDF up to 10MB"
  // error="File too large"  // when set, replaces the hint and turns the border red
  disabled={false}
  maxSize={10 * 1024 * 1024}
  maxFiles={5}
  onReject={(rejections) => console.log(rejections)} // { file, reason: "type" | "size" | "count" }
  fullHeight={false}     // stretch the zone to fill the height the parent gives the root
  showList               // false to draw the file list yourself (prune it via the ref handle)
  value={files}          // controlled — or defaultValue={[]} for uncontrolled
  onChange={setFiles}    // the FULL accumulated list, not the files just picked
/>`,
    render: () => (
      <div style={{ width: 340, maxWidth: "100%" }}>
        <FileUploadAllProps />
      </div>
    ),
  },
];

export default variations;
