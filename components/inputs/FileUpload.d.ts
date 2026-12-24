import * as React from "react";
import type { Tone } from "../_types";

/**
 * Drag-and-drop file upload (dropzone) with a click-to-browse fallback and a
 * removable selected-file list. Controlled via `value` (File[]) + `onChange`,
 * or uncontrolled.
 *
 * @startingPoint section="Inputs" subtitle="Drag & drop file upload" viewport="700x320"
 */
export interface FileUploadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Accepted file types (input accept string, e.g. "image/*,.pdf"). */
  accept?: string;
  /** Allow selecting multiple files. @default false */
  multiple?: boolean;
  disabled?: boolean;
  /** Control size — scales the dropzone padding. @default "md" */
  size?: "sm" | "md" | "lg";
  /** Color intent for the focus/open accent. @default "primary" */
  tone?: Tone;
  /** Field label rendered above the dropzone. */
  label?: React.ReactNode;
  /** Hint line under the prompt (defaults to the accept types). */
  hint?: React.ReactNode;
  /** Error message shown below the dropzone — turns the border red (sets `aria-invalid`).
   *  A consumer `aria-invalid` wins only where there is no `error`, and a consumer `aria-describedby`
   *  **merges** with the message id. Both are written on the element that takes FOCUS, not on the root
   *  `{...rest}` lands on (#647) — before that fix the caller's value reached a `role`-less wrapper where
   *  assistive tech never read it. */
  error?: React.ReactNode;
  /** Marks the field required (adds an asterisk to the label). @default false */
  required?: boolean;
  /** Controlled list of selected files. Hold the real selection here, not a pinned empty array:
   *  `maxFiles` and the duplicate check are evaluated against whatever `value` holds, so pinning it
   *  to `[]` silently scopes both to a single pick instead of the session (#607). To keep the
   *  component uncontrolled and still draw the list yourself, use `showList={false}`. */
  value?: File[];
  /** Uncontrolled initial file list. @default [] */
  defaultValue?: File[];
  /** Max size per file in bytes; larger files are rejected (drag + browse). */
  maxSize?: number;
  /** Max number of files retained (multiple mode); extra files are rejected. */
  maxFiles?: number;
  /** Called with the files that failed validation: `{ file, reason }` where reason is "type" | "size" | "count". */
  onReject?: (rejections: Array<{ file: File; reason: "type" | "size" | "count" }>) => void;
  /** Fires with the **full, accumulated selection** after every add or remove - not just the files
   *  picked in that gesture. Replace your state with it; appending it double-counts (#607). */
  onChange?: (files: File[]) => void;
  /** #406: headless mode — render only this element (a camera badge, an "Attach" IconButton, …) instead of the
   *  dropzone + file list. A click opens the picker and the same accept/maxSize/maxFiles/onReject validation
   *  still runs; track the files yourself via `value`/`onChange`. */
  trigger?: React.ReactNode;
  /** #406: also accept dropped files onto the `trigger` (headless mode only). @default false */
  dropOnTrigger?: boolean;
  /** #606: stretch the dropzone to fill the height its parent gives the component, instead of leaving
   *  dead space under the dashed border - for a dialog or panel whose whole job is "drop files here".
   *  Needed only when nothing else gives the root a height; a root you stretch yourself (a flex or
   *  grid item, or your own `style`) already fills without it. Ignored in headless `trigger` mode,
   *  which renders no dropzone. @default false */
  fullHeight?: boolean;
  /** #607: draw the built-in selected-file list under the dropzone. Set `false` to keep the dropzone
   *  and render the files yourself, **without** having to take ownership of them: the component stays
   *  uncontrolled, so `maxFiles` and the duplicate check keep counting across gestures. Read the list
   *  from `onChange` and prune it through the ref handle's `remove`/`clear`. Ignored in headless
   *  `trigger` mode, which renders no list either way. @default true */
  showList?: boolean;
  children?: React.ReactNode;
}

/** #406: imperative handle exposed via a ref. `open()` opens the native file picker; the rest (#607)
 *  are the write path a host-drawn list needs, because `showList={false}` stops this component
 *  drawing the files but it still **holds** them, and that hidden state is what `maxFiles` and the
 *  duplicate check count. Every method fires `onChange` with the remaining files and is a no-op
 *  while `disabled` (#342). */
export interface FileUploadHandle {
  /** Open the native file picker (the same validated path as clicking the dropzone). */
  open(): void;
  /** Drop one file from the selection, matched on identity (name + size + lastModified) rather than
   *  index, so it is independent of the order you draw your own rows in. Unknown file: no-op. */
  remove(file: File): void;
  /** Drop every selected file. */
  clear(): void;
  /** The current selection, read live - a copy, and already up to date inside the same tick as a
   *  `remove` call. In controlled mode this mirrors `value`. */
  readonly files: File[];
}

export const FileUpload: React.ForwardRefExoticComponent<FileUploadProps & React.RefAttributes<FileUploadHandle>>;
