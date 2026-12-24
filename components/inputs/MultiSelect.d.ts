import * as React from "react";
import type { Tone } from "../_types";
import type { Option, OptionGroup } from "./options";

/**
 * Multi-select (MUI-Autocomplete style) — type directly among the chips to
 * filter; the overlay shows checkable options only. Supports grouped options
 * and two-line (title + subtitle) options. Backspace on empty input removes
 * the last chip.
 *
 * @startingPoint section="Selects" subtitle="Multi-select with chips & inline search" viewport="700x180"
 */
/** Who changed the search text, passed to `onQueryChange` (#611). */
export type MultiSelectQueryReason = "input" | "select" | "clear" | "close";

export interface MultiSelectProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "value" | "defaultValue" | "onChange"> {
  label?: React.ReactNode;
  hint?: React.ReactNode;
  /**
   * #494: always render the footer lane, empty when there is nothing to say, so this field is the
   * same height as one that has a `hint`, an `error` or a counter.
   *
   * A row of fields aligned with `align="flex-end"` splits onto two lines the moment ONE of them
   * has a hint: that field grows a footer, the others do not, and the caption ends up moving a
   * *different* control. `align` cannot fix it - `flex-start` lines up the labels instead, so the
   * controls part company as soon as one label wraps at a narrow width.
   *
   * Set it per field, or once on any ancestor for everything inside, which is the safer habit in a
   * row - with a per-field prop alone, adding a field later and forgetting it brings the
   * misalignment straight back:
   *
   * ```jsx
   * <Stack direction="row" align="flex-end" data-reserve-footer>
   *   <Select label="Filter" … />
   *   <Select label="Comparison" hint="Matches the whole value." … />
   *   <Input  label="Value" … />
   * </Stack>
   * ```
   *
   * The lane is held open by generated content, so it matches the real footer by construction -
   * same font metrics, same flex gap - rather than by a height that drifts when a token changes.
   * It adds no text to the accessibility tree.
   *
   * @default false
   */
  reserveFooter?: boolean;
  error?: React.ReactNode;
  required?: boolean;
  /** Control height preset, matching Select/Combobox. @default "md" */
  size?: "sm" | "md" | "lg";
  /** Color intent for the focus/open accent. @default "primary" */
  tone?: Tone;
  placeholder?: string;
  /** Options — strings, {value,label,description}, or {group,options} groups. */
  options: Array<string | MultiSelectOption | MultiSelectGroup>;
  /** Controlled selected values. */
  value?: string[];
  /** Uncontrolled initial values. */
  defaultValue?: string[];
  /** Called with the full array of selected values (empty array when none/cleared). */
  onChange?: (values: string[]) => void;
  /** Show a clear-all (×) affix when at least one value is selected. @default false */
  clearable?: boolean;
  disabled?: boolean;
  /** Keep a `disabled` field in the tab order: it renders `aria-disabled` + `readonly` instead of the
   *  native `disabled`, so it still takes focus (and still shows the focus ring) while every path that
   *  could change the value or open the listbox stays shut. The reason to want it is `maxTagCount`: a
   *  natively disabled input takes no focus, so it receives no keydown, so `F2` — the only route a
   *  sighted keyboard user has to the `+N more` pill's hidden labels — is dead exactly where the pill is
   *  most useful, since "show the selection, don't let it be changed" is the usual reason to disable a
   *  multi-select. With this on, `F2` works there and nothing else does.
   *
   *  Pair it with `maxTagCount` — without one there is no pill for `F2` to open, so the prop only buys a
   *  tab stop that leads nowhere, and it warns in development. (With `maxTagCount` set but nothing
   *  currently hidden, `F2` is a harmless no-op and does not consume the key.)
   *
   *  It does not put the value back in the form payload: a `disabled` field submits nothing either way
   *  (#639). One `#585` toggle differs, and only one: `Radio`'s shared `name` is what the browser keys
   *  group exclusivity and Arrow-key membership on, so it cannot withhold the attribute that would gate
   *  submission, and a *checked* soft-disabled radio is still submitted (#641). `Checkbox` and `Switch`
   *  withhold `name` and submit nothing. Here the hidden fields are separate elements that were never
   *  focusable, so the gate costs nothing either way.
   *
   *  The rendered `aria-disabled` is a MERGE written after `{...rest}` (#646): this state forces `"true"`,
   *  and a consumer value passes through only where the control is not soft-disabled. Before that fix a
   *  consumer could pass `aria-disabled={false}` and have a control that refuses every interaction — and
   *  carries no native attribute either — announce itself ENABLED to assistive tech. `readOnly` follows the same rule. @default false */
  focusableWhenDisabled?: boolean;
  /** Open the menu upward instead of down (e.g. near a viewport bottom). @default "bottom" */
  placement?: "bottom" | "top";
  /** Render the dropdown in a portal (position:fixed on document.body) so it is never clipped by a
   *  scrolling/overflow-hidden ancestor; auto-flips up near the viewport bottom. Set false to render
   *  inline. @default true */
  portal?: boolean;
  /** Minimum popover width in px when portaled (useful when the control is narrow). @default 0 */
  minWidth?: number;
  /** Show a loading row instead of the option list / empty state. @default false */
  loading?: boolean;
  /** Text shown when no options match. @default "No results found" */
  emptyText?: string;
  /** Fires with the raw typed query — drive a debounced remote fetch (pair with `loading` and
   *  `filter={false}` so server-ranked results aren't re-filtered locally).
   *
   *  **Typing only.** The component also clears the query itself — after a pick or un-pick, on
   *  Escape, on click-away, and on the Clear-all button — and none of those fire this (#611). If you
   *  keep your own copy of the query, use `onQueryChange`, which reports all of them with a reason. */
  onInputChange?: (query: string) => void;
  /** Fires on EVERY change to the search text, the component's own included: `"input"` the user typed,
   *  `"select"` a pick or un-pick cleared it, `"clear"` the Clear-all button, `"close"` Escape or
   *  click-away (#611). A superset of `onInputChange` — use one or the other, not both, or a handler
   *  that fetches will fire twice per keystroke. Never fires when the text did not actually change,
   *  so Escape on an already-empty box is silent. */
  onQueryChange?: (query: string, reason: MultiSelectQueryReason) => void;
  /** Called with `true` when the menu opens and `false` when it closes. Note the chevron toggles the
   *  menu **without** clearing the query, so a close here does not imply an empty search box — use
   *  `onQueryChange` for that. */
  onOpenChange?: (open: boolean) => void;
  /** `false` shows `options` as-is (server-ranked passthrough); a function replaces the default
   *  label/description matcher. Omit for the built-in local filter. */
  filter?: boolean | ((option: MultiSelectOption, query: string) => boolean);
  /** Name for hidden form fields (one per selected value) for native form submission. A `disabled`
   *  MultiSelect submits none of them, `focusableWhenDisabled` included — that prop buys keyboard
   *  reach to the `+N more` pill, not a live field. Before #639 a disabled field submitted every
   *  selected value. */
  name?: string;
  /** Cap the number of selectable values; once reached, unselected options become disabled. */
  max?: number;
  /** Collapse chips after N into a "+K more" pill. Four routes reach the hidden labels, one per input
   *  modality: the pill is a button that expands the full chip list in place on tap or click (#624) and
   *  relabels itself "Show less"; it keeps the native `title` for hover; a visually-hidden summary of the
   *  whole selection is joined into the field's `aria-describedby` for screen readers (#610); and **`F2`
   *  on the focused field toggles the expansion** for a sighted keyboard user, who sees neither of the
   *  other two (#632). The pill is deliberately not a tab stop — the text input is this control's only
   *  one, and #99 requires that a fix here add no more — so `F2` is handled on the input, which is also
   *  why it is one of the few keys left: printables go to the filter, Home/End/Delete edit its text, the
   *  arrows and Enter/Escape are the listbox, and PageUp/PageDown mean "step coarsely" library-wide.
   *  Expansion is sticky until toggled again. The pill stays *readable* while `disabled`, since reading a
   *  read-only selection is not a mutation — but three of the four routes reach it there and `F2` does
   *  not, because a natively disabled input takes no focus and so receives no keydown. That is the one
   *  reader the principle was for, so `focusableWhenDisabled` opts the field back into the tab order and
   *  restores `F2` without restoring anything else (#636). */
  maxTagCount?: number;
  /** Virtualize the option list — render only the visible slice (plus `overscan`) for long lists. @default false */
  virtualized?: boolean;
  /** Extra option rows rendered above/below the viewport when `virtualized`, to smooth fast scrolling. @default 8 */
  overscan?: number;
  /** #326: render a custom option row body (twico keeps the checkbox, keyboard nav, and ARIA wiring). For
   *  lightweight cases prefer the additive `icon`/`hint` fields on an option instead. Disables `virtualized`
   *  (custom rows aren't a fixed height). */
  renderOption?: (option: MultiSelectOption, state: { selected: boolean; active: boolean }) => React.ReactNode;
  /** Composed with the field's open-on-focus behavior — your handler runs first. */
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  /** Composed with the field's keyboard navigation (Arrows/Enter/Escape/Backspace, and `F2` to expand the
   *  `maxTagCount` pill) — your handler runs first; call `event.preventDefault()` to suppress it. */
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
}

/** Alias of the shared {@link Option} type (kept for backward-compatible imports). */
export type MultiSelectOption = Option;

/** Alias of the shared {@link OptionGroup} type (kept for backward-compatible imports). */
export type MultiSelectGroup = OptionGroup;

/**
 * #490: forwards `ref` to the text `<input>`, merged with the internal ref used for focus and the token-removal keys.
 *
 * Declared rather than left to React 19's implicit pass-through: on React 19 `ref` is an ordinary
 * prop, so `{...rest}` would land one on the element anyway, but React 18 strips it and the type
 * denied it on both. `forwardRef` works on both majors — see #488.
 */
export declare const MultiSelect: React.ForwardRefExoticComponent<
  MultiSelectProps & React.RefAttributes<HTMLInputElement>
>;
