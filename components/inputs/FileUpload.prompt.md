Drag-and-drop file upload with click-to-browse and a removable file list.

```jsx
import { FileUpload } from "./FileUpload";

const [files, setFiles] = React.useState([]);
<FileUpload multiple accept="image/*,.pdf" value={files} onChange={setFiles}
  hint="PNG, JPG or PDF up to 10MB" />
```

Props: `accept`, `multiple`, `disabled`, `hint`, `value` (File[]), `onChange`, `maxSize`, `maxFiles`, `onReject`.
Supports drag-drop onto the zone or click to open the file dialog. Drag-dropped files are filtered by
`accept` (like the browse dialog); `maxSize`/`maxFiles` reject oversize/over-count files and re-adding an
identical file is a no-op — rejects surface via `onReject((rejections) => …)` where each is `{ file, reason }`
with reason `"type" | "size" | "count"`.
Set `tone` (`primary` | `success` | `warning` | `danger` | `info` | `neutral`) to recolor the focus/open accent.

`onChange` hands back the **whole accumulated selection**, not just the files picked in that gesture —
replace your state with it, never append. `fullHeight` stretches the dashed zone to fill the height its
parent gives the component (for a full-size "drop files here" panel). `showList={false}` keeps the
dropzone but stops the built-in file list, so you can draw the rows yourself while the component stays
uncontrolled and `maxFiles`/dedupe keep counting across gestures; prune the selection through the ref:

```jsx
const ref = React.useRef(null);
<FileUpload ref={ref} multiple maxFiles={5} showList={false} onChange={setRows} />
// ref.current.remove(file) | ref.current.clear() | ref.current.files | ref.current.open()
```
