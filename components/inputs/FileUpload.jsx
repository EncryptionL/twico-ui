import React from "react";
import { useScopedStyles } from "../_styles.js";
import { fileKey, partitionFiles } from "../_upload.js";

const UPLOAD_CSS = `
/* The two pad variables are declared HERE rather than left to the var() fallback on the zone below.
   A fallback applies only while NOBODY has set the property, and custom properties inherit, so any
   ancestor that happened to declare the same name captured this component's padding - Accordion did
   exactly that for one commit, pulling a default dropzone from 32px/24px down to 16px/16px. Setting
   a value on the root makes an inherited one unreachable. The [data-size] rules below still win on
   specificity. */
.twc-upload { display: flex; flex-direction: column; gap: var(--space-3); --_pad-y: var(--space-8); --_pad-x: var(--space-6); }
.twc-upload[data-size="sm"] { --_pad-y: var(--space-5); --_pad-x: var(--space-4); }
.twc-upload[data-size="lg"] { --_pad-y: var(--space-10); --_pad-x: var(--space-8); }
.twc-field__label { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); display: flex; gap: 4px; align-items: center; }
.twc-field__req { color: var(--color-danger); }
.twc-field__hint { font-size: var(--text-xs); color: var(--color-text-muted); }
.twc-field__error { font-size: var(--text-xs); color: var(--color-danger-subtle-fg); font-weight: var(--font-medium); }
.twc-upload__zone[data-invalid="true"] { border-color: var(--color-danger); }
.twc-upload__zone {
  display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
  gap: 6px; padding: var(--_pad-y, var(--space-8)) var(--_pad-x, var(--space-6)); cursor: pointer;
  border: var(--border-medium) dashed var(--color-border-strong); border-radius: var(--radius-xl);
  background: var(--color-surface); color: var(--color-text-muted);
  transition: border-color var(--duration-fast) var(--ease-standard), background-color var(--duration-fast) var(--ease-standard);
}
.twc-upload__zone:hover:not([data-disabled="true"]) { border-color: var(--color-primary); background: var(--color-surface-sunken); }
/* #606: the zone absorbs whatever height the root is given, instead of holding its natural height
   with dead space under the dashed border - the drop target ended up SMALLER than the empty area
   around it. Unconditional because it is a no-op wherever the root is content-sized: a column flex
   container sized by its children has no free space to distribute. Measured in Chromium across ten
   layouts - every content-sized root was byte-identical, and the four surplus-height ones (a root
   given flex:1, a row-flex item, a grid item, an explicit height) went from 117-179px of dead space
   to 0. Deliberately flex-grow alone, never paired with min-height: 0 - that removes the automatic
   minimum size and crushed a 163px zone into a 90px root, clipping the icon and the prompt. */
.twc-upload__zone { flex-grow: 1; }
/* #606: fullHeight - the root claims its parent's height, so the rule above has something to fill.
   A consumer stretching the root themselves does not need it; a consumer who just wants the zone to
   fill a dialog or panel does, because nothing else gives a content-sized root a height.
   min-height, NOT height: an explicit height cancels a flex parent's align-items: stretch and then
   resolves against an indefinite height, which measured as collapsing a stretched 300px box to its
   20px content. min-height leaves height: auto intact, so stretch still applies, and it still
   resolves against a definite height in a block or column-flex parent. Card data-full uses
   height: 100% for the same prop name; this one differs on purpose. */
.twc-upload[data-full="true"] { min-height: 100%; }
/* tone → focus/open accent (default primary; reproduces current look). */
.twc-upload__zone { --_accent: var(--color-primary); --_ring: var(--ring); }
.twc-upload__zone[data-tone="success"] { --_accent: var(--color-success); --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-success) 32%, transparent); }
.twc-upload__zone[data-tone="warning"] { --_accent: var(--color-warning); --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-warning) 32%, transparent); }
.twc-upload__zone[data-tone="danger"]  { --_accent: var(--color-danger);  --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-danger) 32%, transparent); }
.twc-upload__zone[data-tone="info"]    { --_accent: var(--color-info);    --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-info) 32%, transparent); }
.twc-upload__zone[data-tone="neutral"] { --_accent: var(--color-border-strong); --_ring: 0 0 0 var(--ring-width) color-mix(in srgb, var(--color-text) 14%, transparent); }
.twc-upload__zone[data-drag="true"] { border-color: var(--_accent); background: var(--color-primary-subtle); }
.twc-upload__zone[data-disabled="true"] { opacity: 0.6; cursor: not-allowed; }
.twc-upload__zone:focus-visible { outline: none; box-shadow: var(--_ring); }
.twc-upload__icon { display: inline-grid; place-items: center; width: 46px; height: 46px; border-radius: var(--radius-lg);
  background: var(--color-primary-subtle); color: var(--color-primary-subtle-fg); margin-bottom: 4px; }
.twc-upload__icon svg { width: 24px; height: 24px; }
.twc-upload__title { font-size: var(--text-sm); color: var(--color-text); font-weight: var(--font-semibold); }
.twc-upload__title em { color: var(--color-primary-subtle-fg); font-style: normal; }
/* #462 (review): text-MUTED. This text sits inside an element that takes a sunken or tinted fill,
   and a child's own color declaration beats the parent's, so it does not follow the row. Subtle on
   either fill is 4.26-4.34:1 in light - the pairing the token rules forbid. */
.twc-upload__hint { font-size: var(--text-xs); color: var(--color-text-muted); }
.twc-upload__input { display: none; } /* #415: out of the tab order + a11y tree; inputRef.click() still works */
.twc-upload__list { display: flex; flex-direction: column; gap: 8px; }
.twc-upload__file { display: flex; align-items: center; gap: var(--space-3); padding: 9px 12px;
  background: var(--color-surface); border: var(--border-thin) solid var(--color-border); border-radius: var(--radius-md); }
.twc-upload__file-ic { flex: none; display: inline-grid; place-items: center; width: 32px; height: 32px; border-radius: var(--radius-sm);
  background: var(--color-surface-sunken); color: var(--color-text-muted); }
.twc-upload__file-ic svg { width: 16px; height: 16px; }
/* The name and size are inline boxes, and overflow / text-overflow do nothing on an inline box - so
   the ellipsis declared just below has never engaged. Measured in Chromium: a 48-character filename
   laid out 401px wide inside a 192px slot and spilled 158px past the right edge of its own row.
   Blockifying the two children (a column flex container does it) is what makes the clamp real. */
.twc-upload__file-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.twc-upload__file-name { font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.twc-upload__file-size { font-size: var(--text-xs); color: var(--color-text-subtle); }
.twc-upload__file-x { flex: none; display: inline-grid; place-items: center; width: 26px; height: 26px; border: none; background: transparent; color: var(--color-text-subtle); cursor: pointer; border-radius: var(--radius-full); transition: background-color var(--duration-fast), color var(--duration-fast); }
.twc-upload__file-x:hover { background: var(--color-danger-subtle); color: var(--color-danger-subtle-fg); }
.twc-upload__file-x svg { width: 15px; height: 15px; }
`;

function fmtSize(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

export const FileUpload = /*#__PURE__*/ React.forwardRef(function FileUpload({
  accept,
  multiple = false,
  disabled = false,
  size = "md",
  tone = "primary",
  label,
  hint,
  error,
  required = false,
  value,
  defaultValue = [],
  maxSize,
  maxFiles,
  onReject,
  onChange,
  id,
  className = "",
  trigger,
  dropOnTrigger = false,
  fullHeight = false,
  showList = true,
  children, // #406: destructured so a consumer's children never leak onto the root div via ...rest
  /* #647: pulled OUT of `...rest` for the same reason `children` is - `rest` goes to the ROOT wrapper,
     a div with no role, while the focusable control is inside it, so a caller's aria-describedby landed
     where assistive tech never reads it. This file already showed the fixed shape next to the defect:
     the headless `trigger` branch merged descId into the trigger's own aria-describedby, the dropzone
     branch did not. Full note in ColorPicker.jsx; population in docs/selects.md §5. */
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalidProp,
  ...rest
}, ref) {
  const __twcStyles = useScopedStyles("twc-upload-styles", UPLOAD_CSS);

  const [internal, setInternal] = React.useState(defaultValue);
  const files = value !== undefined ? value : internal;
  // #607: the authoritative selection, readable between renders. Every mutation path writes it
  // eagerly, so two handle calls in one tick (a host looping "remove selected" over its own rows)
  // cannot each read the same render snapshot and have the second resurrect what the first removed.
  // Re-synced from `files` on every render, so a controlled host that ignores onChange self-corrects.
  const filesRef = React.useRef(files);
  filesRef.current = files;
  const [drag, setDrag] = React.useState(false);
  const inputRef = React.useRef(null);

  // #406: imperative handle so a custom trigger can open the picker (reusing this component's validation).
  // #607: plus the write path a host-drawn list needs. showList={false} stops this component drawing the
  // files but it still HOLDS them, and that hidden state is what maxFiles and the dedupe check count --
  // so without a way to un-pick one, a host-side remove leaves a phantom file that silently eats the
  // budget and makes re-dropping that exact file a no-op with no onChange and no onReject. remove()
  // matches on file identity, not index, because a host drawing its rows sorted or filtered has indices
  // that do not line up with ours. No dep array (the ImageViewer #414 pattern) - the methods must read
  // the live selection, and a frozen handle would remove against a first-render snapshot.
  React.useImperativeHandle(ref, () => ({
    open: () => inputRef.current?.click(),
    remove: (file) => {
      if (disabled || !file) return; // #342: disabled must not remove
      const k = fileKey(file);
      const next = filesRef.current.filter((f) => fileKey(f) !== k);
      if (next.length !== filesRef.current.length) set(next);
    },
    clear: () => { if (!disabled && filesRef.current.length) set([]); }, // #342
    get files() { return filesRef.current.slice(); },
  }));

  const autoId = React.useId();
  const fieldId = id || autoId;
  const descId = `${fieldId}-desc`;
  const labelId = `${fieldId}-label`; // #415: htmlFor can't target a div/role="button", so name via aria-labelledby
  const titleId = `${fieldId}-title`;
  const invalid = Boolean(error);
  // #647: two different merges, because the two branches render different ids. The dropzone renders a
  // hint span AND an error span, both carrying descId; the headless branch renders the error span only,
  // so referencing descId there without an `error` would point aria-describedby at an id that is not in
  // the document - the one shape axe does flag (aria-valid-attr-value), and the reason this is not one
  // expression. aria-invalid is single-valued: twico's own POSITIVE state wins, a caller's passes
  // through where it has none.
  const describedBy = [error || hint ? descId : null, ariaDescribedBy].filter(Boolean).join(" ") || undefined;
  const ariaInvalid = invalid ? true : (ariaInvalidProp ?? undefined);

  const set = (next) => { filesRef.current = next; if (value === undefined) setInternal(next); onChange?.(next); };

  // #102/#103/#104: validate each incoming file against accept / maxSize / maxFiles, dedupe
  // re-adds (multiple mode), and report rejections via onReject. Shared with useFilePicker (_upload.js).
  function addFiles(list) {
    const current = filesRef.current;
    const { accepted, rejections } = partitionFiles(list, { current, accept, multiple, maxSize, maxFiles });
    if (rejections.length) onReject?.(rejections);
    if (multiple) { if (accepted.length) set([...current.slice(), ...accepted]); }
    else if (accepted.length) set(accepted.slice(0, 1));
  }
  function removeAt(i) { if (disabled) return; set(filesRef.current.filter((_, idx) => idx !== i)); } // #342: disabled must not remove

  const hiddenInput = (
    // #415: also tabIndex=-1 + aria-hidden on the element (jsdom can't see the display:none scoped CSS) so it is
    // never a stray Tab stop / unlabeled control; both click paths (trigger/zone onClick + imperative open()) work.
    <input ref={inputRef} className="twc-upload__input" type="file" accept={accept} multiple={multiple} disabled={disabled}
      tabIndex={-1} aria-hidden="true"
      onChange={(e) => { if (e.target.files.length) addFiles(e.target.files); e.target.value = ""; }} />
  );

  // #406: headless mode — render only the label, the caller's trigger (a click opens the picker), and the
  // hidden input. No dropzone, no file list; the caller owns the list via value/onChange.
  if (trigger) {
    // #415: forward the error id to the trigger (merging, never clobbering, its own aria) — `htmlFor` can't
    // point at a custom trigger element. We deliberately do NOT add aria-labelledby: a trigger already carries
    // its own accessible name (its text/aria-label), and overriding it with the field label would drop that name.
    // #647: the clone now also runs for a caller aria-describedby / aria-invalid on FileUpload itself,
    // not just for an error, because in headless mode the caller's trigger IS the focusable control and
    // those values belong on it rather than on the wrapper. descId is still gated on `error`: this branch
    // renders no hint span, so with a hint and no error there is no such id in the document to point at.
    // aria-invalid is forwarded only when the caller supplied one - twico asserts no invalid state here
    // (this branch has no dropzone to mark), so an absent value must stay absent rather than become
    // "false". A value on the trigger itself still wins, as its own aria-describedby already did.
    const triggerEl = React.isValidElement(trigger) && (error || ariaDescribedBy || ariaInvalidProp != null)
      ? React.cloneElement(trigger, {
          "aria-describedby": [trigger.props["aria-describedby"], error ? descId : null, ariaDescribedBy]
            .filter(Boolean).join(" ") || undefined,
          "aria-invalid": trigger.props["aria-invalid"] ?? ariaInvalidProp ?? undefined,
        })
      : trigger;
    return (
      <div className={`twc-upload ${className}`} {...rest} data-size={size}>
        {__twcStyles}
        {label ? (<label className="twc-field__label" id={labelId}>{label}{required ? <span className="twc-field__req">*</span> : null}</label>) : null}
        <span
          className="twc-upload__trigger"
          onClick={() => { if (!disabled) inputRef.current?.click(); }}
          onDragOver={dropOnTrigger ? (e) => { e.preventDefault(); if (!disabled) setDrag(true); } : undefined}
          onDragLeave={dropOnTrigger ? () => setDrag(false) : undefined}
          onDrop={dropOnTrigger ? (e) => { e.preventDefault(); setDrag(false); if (!disabled && e.dataTransfer.files.length) addFiles(e.dataTransfer.files); } : undefined}
          data-drag={drag || undefined}
        >
          {triggerEl}
        </span>
        {hiddenInput}
        {error ? <span id={descId} className="twc-field__error">{error}</span> : null}
      </div>
    );
  }

  return (
    <div className={`twc-upload ${className}`} {...rest} data-full={fullHeight || undefined} data-size={size}>
      {__twcStyles}
      {label ? (
        <label className="twc-field__label" id={labelId} onClick={() => !disabled && inputRef.current?.click()}>
          {label}{required ? <span className="twc-field__req">*</span> : null}
        </label>
      ) : null}
      <div
        id={fieldId}
        className="twc-upload__zone" data-drag={drag || undefined} data-disabled={disabled || undefined}
        data-invalid={invalid || undefined} data-tone={tone}
        role="button" tabIndex={disabled ? -1 : 0}
        aria-required={required || undefined}
        aria-invalid={ariaInvalid}
        aria-labelledby={label ? `${labelId} ${titleId}` : undefined}
        aria-describedby={describedBy}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => { if ((e.key === "Enter" || e.key === " ") && !disabled) { e.preventDefault(); inputRef.current?.click(); } }}
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); if (!disabled && e.dataTransfer.files.length) addFiles(e.dataTransfer.files); }}
      >
        <span className="twc-upload__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>
        </span>
        <span className="twc-upload__title" id={titleId}><em>Click to upload</em> or drag and drop</span>
        <span className="twc-upload__hint" id={!error && hint ? descId : undefined}>{hint || (accept ? accept.replace(/\./g, "").toUpperCase() : "Any file")}</span>
        {hiddenInput}
      </div>
      {/* #607: showList={false} keeps the dropzone and hands the drawing to the host, WITHOUT making it
          hold the files -- pinning value={[]} was the only way to stop this list, and it reroutes
          partitionFiles' `current` to an empty array, so maxFiles and the dedupe check silently became
          per-gesture instead of per-session. Uncontrolled here, so both keep working; the host reads the
          list from onChange and prunes it through the ref handle's remove()/clear(). */}
      {showList && files.length ? (
        <div className="twc-upload__list">
          {files.map((f, i) => (
            <div className="twc-upload__file" key={fileKey(f)}>
              <span className="twc-upload__file-ic" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6"/></svg>
              </span>
              <span className="twc-upload__file-main">
                <span className="twc-upload__file-name">{f.name}</span>
                <span className="twc-upload__file-size">{fmtSize(f.size)}</span>
              </span>
              {/* #342: no remove ✕ on a disabled control (read-only) */}
              {!disabled ? (
                <button className="twc-upload__file-x" aria-label={`Remove ${f.name}`} onClick={() => removeAt(i)} type="button">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
                </button>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
      {error ? <span id={descId} className="twc-field__error">{error}</span> : null}
    </div>
  );
});
