# QA notes — FileUpload

- **Group:** inputs
- **Status:** clean
- **Reviewed:** 2026-12-18

> **`--_pad-y` / `--_pad-x` are now DECLARED on `.twc-upload`, not left to the `var()` fallback on the
> zone.** A fallback applies only while nobody has set the property, and custom properties inherit, so
> an ancestor declaring the same name captured the dropzone's padding - Accordion's new `size` scale
> did exactly that for one commit, pulling a default zone from 32px/24px to 16px/16px. Setting a value
> on the root makes an inherited one unreachable; the `[data-size]` rules still win on specificity.
> See [density-and-chrome.md](../density-and-chrome.md). - fixed 2026-12-18

## Open issues

- [x] **[#647] a caller's `aria-describedby` landed on the role-less root wrapper, where assistive tech
  never read it** - `{...rest}` goes to the root while this component writes its own `descId` on the
  element that takes focus, so the caller's id and the component's never met. Not #644's defect, which was
  the caller's value *winning*: here it arrives and is simply ignored. `aria-invalid` was the same split
  one line up and worse, because it is not additive - with a real `error` the DOM carried `"true"` on the
  control **and** the caller's `"false"` on its own ancestor, which is #72's contradiction one element over.
  Both keys are now destructured out of `rest` by name and merged onto the focusable element. Measured by
  rendering all 18 controls that compose a `descId` and reading the DOM: 8 merged correctly in 1.66.2, 11
  in 1.67.0, 18 now, with 0 stranded. `docs/selects.md` §6.3. `FileUpload.jsx:118,167,204,247` - fixed 2026-12-24
- [x] **[#415] the hidden input was an unlabeled Tab stop; `label` labelled nothing** — the input is display:none + tabIndex=-1 + aria-hidden; the label names the zone via aria-labelledby (and forwards to a custom trigger without clobbering its aria). `FileUpload.jsx` — ✓ 2026-09-23

- [x] **[#406] no way to open the picker from your own button (custom triggers lost validation)** — extracted the accept/maxSize/maxFiles/dedupe validation to `components/_upload.js`; made FileUpload `forwardRef` with an `open()` handle; added a headless `trigger` prop (+ `dropOnTrigger`) that renders only your element; and a `useFilePicker` hook (`{ open, getInputProps }`) that reuses the same validation. `tests/file-picker.test.jsx`. `FileUpload.jsx`/`.d.ts` — ✓ fixed 2026-09-22

None identified.

## Enhancements

- [x] **[#606] the dropzone could not fill its container** - the root is a column flex container and
  the zone had no height rule, so stretching the root (style, a flex/grid parent, an explicit height)
  left the dashed box at its natural ~163px with the gained height as dead space beneath it; the drop
  target ended up smaller than the empty area around it. The zone now takes an unconditional
  `flex-grow: 1` (measured as a no-op at every content-sized root, including Dialog/Drawer/AppShell/
  FieldRow/Card-body/table-cell, and worth 117-179px at the four surplus-height ones), and a new
  `fullHeight` prop reflects `data-full="true"` -> `min-height: 100%` so a content-sized root can
  claim its parent's height without the consumer writing any CSS. `min-height`, not Card's
  `height: 100%`: an explicit height cancels a flex parent's `align-items: stretch` and collapsed an
  already-stretched 300px box to 20px. `docs/fileupload.md`, `tests/issues-606-607.test.jsx`.
  `FileUpload.jsx`/`.d.ts` - fixed 2026-12-17

- [x] **[#607] no way to use the dropzone without its built-in file list** - the only way to suppress
  `.twc-upload__list` was pinning `value` to a constant empty array, which reroutes `partitionFiles`'
  `current` and silently scopes `maxFiles` and the duplicate check to a single gesture (verified
  against 1.60.0: four files accepted against `maxFiles={2}`, `onReject` never fired). New
  `showList={false}` keeps the dropzone and drops the list while the component stays **uncontrolled**,
  so both checks keep counting across gestures - shipped together with `remove(file)` / `clear()` /
  `files` on the ref handle, because suppressing the list alone leaves phantom files that eat the
  budget and make a re-drop a no-op with no `onChange` and no `onReject`. `FileUploadHandle` is now
  exported from the barrel (it never was, so the ref could not be typed). `docs/fileupload.md`,
  `tests/issues-606-607.test.jsx`, `tests/types/fileupload-handle.tsx` - fixed 2026-12-17

- [x] **the file row's ellipsis had never engaged** - `.twc-upload__file-name` declares
  `overflow: hidden; text-overflow: ellipsis`, but it and its sibling are bare spans inside a plain
  block, and both properties are no-ops on an inline box. Measured: a 48-character filename laid out
  401px wide in a 192px slot and spilled 158px past the right edge of its row. `.twc-upload__file-main`
  is now a column flex container, which blockifies them. Found while fixing #607, not filed separately.
  `FileUpload.jsx` - fixed 2026-12-17


- **[#342] `disabled` suppresses the per-file remove ✕** — the per-file remove "✕" (and its `remove()` sink)
  had no `disabled` guard, so a disabled FileUpload holding files (via `value`/`defaultValue`) still let each
  file be removed one-by-one, firing `onChange` — bypassing the read-only intent (all add/drop paths were
  already `!disabled`-guarded; only the remove path leaked). The ✕ is no longer rendered when disabled (the
  files stay listed, read-only) and `remove()` early-returns on `disabled`. Tests in
  `tests/disabled-clear-affordance.test.jsx`. — fixed 2026-08-11

- [x] **[#451] the drop-zone title's emphasis used `--color-primary` as text** - now `--color-primary-subtle-fg`. `FileUpload.jsx:36` - fixed 2026-10-07

## Verified OK

- Controlled/uncontrolled file list (value/defaultValue/onChange)
- Drop zone drag-and-drop functional with visual feedback (line 17)
- Drag active state changes background and border color (line 25)
- Click to open file picker integration
- Multiple vs single file mode (line 93)
- File size formatting (fmtSize function, lines 49-53)
- File list displays name, size, and remove button for each
- Required asterisk and error message support
- Label, hint, error rendering conditional
- Disabled state reduces opacity and prevents interaction
- Tone variants apply to drop zone border and background
- All tone variants have proper color intents
- aria-label on remove buttons (line 260 in source)
- Hidden file input element (display:none + tabIndex=-1 + aria-hidden, since #415)
- Accepts MIME type filtering via `accept` prop
- File extension icon not rendered (just generic file icon)
- SSR-safe: useInsertionEffect
