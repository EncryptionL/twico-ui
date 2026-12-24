import * as React from "react";
import type { Tone } from "../_types";
import type { Option, OptionGroup } from "./options";

/**
 * Custom select with a rounded popover (no native browser dropdown). Supports
 * grouped options and two-line (title + subtitle) options. Keyboard navigable.
 *
 * @startingPoint section="Selects" subtitle="Custom select with grouped options" viewport="700x160"
 */
export interface SelectProps extends Omit<React.HTMLAttributes<HTMLButtonElement>, "onChange" | "defaultValue"> {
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
  size?: "sm" | "md" | "lg";
  /** Color intent for the focus/open accent. @default "primary" */
  tone?: Tone;
  placeholder?: string;
  /** Placeholder for the in-popover search box. @default "Search…" */
  searchPlaceholder?: string;
  /** Show a search box inside the dropdown to filter options. Omit to auto-enable when there are >5 options. */
  searchable?: boolean;
  /** Options — strings, {value,label,description}, or {group,options} groups. */
  options: Array<string | SelectOption | SelectGroup>;
  /** Controlled selected value. */
  value?: string | null;
  /** Uncontrolled initial value. */
  defaultValue?: string | null;
  /** Called with the chosen option's value, or `null` when cleared via `clearable`. */
  onChange?: (value: string | null) => void;
  /** Show a clear (×) affix when a value is selected; Delete/Backspace on the closed trigger also clears. @default false */
  clearable?: boolean;
  disabled?: boolean;
  /** Keep a `disabled` Select in the tab order, rendering `aria-disabled` on the trigger instead of the
   *  native attribute, so a `Tooltip` explaining **why** it is refused is reachable by keyboard and not
   *  only by pointer (#644; the same prop as Button/IconButton #398, the toggles #585 and MultiSelect
   *  #636). Everything the control refuses it still refuses: the menu does not open on click or key, and
   *  no key can change the value — the guards test the `disabled` prop, which this does not alter. The
   *  trigger keeps its disabled appearance and gains a focus ring of its own, because every indicator on
   *  it otherwise hangs off `[data-open="true"]` and a soft-disabled trigger never opens.
   *
   *  It does **not** put the value back in the form payload: the hidden field carrying it stays
   *  `disabled` either way (#639).
   *
   *  The rendered `aria-disabled` is a MERGE written after `{...rest}` (#646): this state forces `"true"`,
   *  and a consumer value passes through only where the control is not soft-disabled. Before that fix a
   *  consumer could pass `aria-disabled={false}` and have a control that refuses every interaction — and
   *  carries no native attribute either — announce itself ENABLED to assistive tech. The disabled *appearance* no longer
   *  keys on that attribute at all; it keys on a `data-disabled` computed from the prop, which a consumer
   *  cannot reach. @default false */
  focusableWhenDisabled?: boolean;
  /** Composed with the trigger's open/close toggle — your handler runs first; call `event.preventDefault()` to keep the menu from toggling. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** Composed with the trigger's keyboard navigation (Enter/Space/Arrows/Escape) — your handler runs first; call `event.preventDefault()` to suppress it. */
  onKeyDown?: React.KeyboardEventHandler<HTMLButtonElement>;
  /** Open the menu upward instead of down (e.g. near a viewport bottom). @default "bottom" */
  placement?: "bottom" | "top";
  /** Render the dropdown in a portal (position:fixed on document.body) so it is never clipped by a
   *  scrolling/overflow-hidden ancestor; auto-flips up near the viewport bottom. Set false to render
   *  inline. @default true */
  portal?: boolean;
  /** Minimum popover width in px when portaled (useful when the trigger is narrow). @default 0 */
  minWidth?: number;
  /** Treat the trigger's width as the popover's MINIMUM width: it grows to fit the widest option and is
   *  clamped to the viewport, so a label is never ellipsised in the menu that exists to let you read it
   *  (an exactly-pinned menu has less room for a label than the trigger, because an option row adds
   *  a check column and wider padding). Set false to drop that floor and size the popover to its content
   *  alone, which may leave it NARROWER than the trigger. @default true */
  matchTriggerWidth?: boolean;
  /** Show a loading row instead of the option list / empty state (e.g. while fetching options). @default false */
  loading?: boolean;
  /** Text shown when no options match. @default "No results found" */
  emptyText?: string;
  /** Name for a hidden form field so the selected value participates in native form submission.
   *  A `disabled` Select submits nothing: the hidden field is disabled with the control, which is what
   *  `disabled` means in HTML. Before #639 it submitted a value the user could not have set. */
  name?: string;
  /** Virtualize the option list — render only the visible slice (plus `overscan`) for long lists. @default false */
  virtualized?: boolean;
  /** Extra option rows rendered above/below the viewport when `virtualized`, to smooth fast scrolling. @default 8 */
  overscan?: number;
  /** #326: render a custom option row body (twico keeps the checkmark, keyboard nav, and ARIA wiring). For
   *  lightweight cases prefer the additive `icon`/`hint` fields on an option instead. Disables `virtualized`
   *  (custom rows aren't a fixed height). */
  renderOption?: (option: SelectOption, state: { selected: boolean; active: boolean }) => React.ReactNode;
}

/** Alias of the shared {@link Option} type (kept for backward-compatible imports). */
export type SelectOption = Option;

/** Alias of the shared {@link OptionGroup} type (kept for backward-compatible imports). */
export type SelectGroup = OptionGroup;

/**
 * #490: forwards `ref` to the trigger `<button>`, merged with the internal ref used for focus return.
 *
 * Declared rather than left to React 19's implicit pass-through: on React 19 `ref` is an ordinary
 * prop, so `{...rest}` would land one on the element anyway, but React 18 strips it and the type
 * denied it on both. `forwardRef` works on both majors — see #488.
 */
export declare const Select: React.ForwardRefExoticComponent<
  SelectProps & React.RefAttributes<HTMLButtonElement>
>;
