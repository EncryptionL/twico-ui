// Compile-only fixture (tsconfig `include` covers tests/types, so `npm run typecheck` checks it).
// #607: FileUploadHandle was declared in the component's .d.ts but never re-exported from the
// barrel, so a consumer could not type the ref at all - and the handle it types now carries the
// remove/clear/files write path a host-drawn list depends on.
import * as React from "react";
import { FileUpload } from "../../src/index";
import type { FileUploadHandle } from "../../src/index";

export function HostOwnedList() {
  const ref = React.useRef<FileUploadHandle>(null);
  const [rows, setRows] = React.useState<File[]>([]);

  return (
    <>
      <FileUpload
        ref={ref}
        multiple
        maxFiles={5}
        fullHeight
        showList={false}
        onChange={(files: File[]) => setRows(files)}  // the FULL list, not the delta
      />
      {rows.map((f) => (
        <button key={f.name} onClick={() => ref.current?.remove(f)}>{f.name}</button>
      ))}
      <button onClick={() => ref.current?.clear()}>Remove all</button>
      <button onClick={() => ref.current?.open()}>Browse</button>
      <span>{ref.current?.files.length ?? 0}</span>
    </>
  );
}
