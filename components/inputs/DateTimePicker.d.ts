import * as React from "react";
import type { Tone } from "../_types";

/**
 * Combined date + time picker over a single `Date` value. Composes DatePicker
 * (calendar popover) and TimePicker (column spinner) side by side; picking a date
 * keeps the current time and vice-versa. `min`/`max` bound the date; the time is free.
 *
 * @startingPoint section="Inputs" subtitle="Date + time picker" viewport="700x140"
 */
export interface DateTimePickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Field label rendered above the pair. */
  label?: React.ReactNode;
  /** Helper text shown below when there is no error. */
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
  /** Error message — recolors both controls (through their `tone`) and replaces the hint. Its id **merges**
   *  into a consumer `aria-describedby`, and reaches the `role="group"` row (#647) **and both child
   *  controls, which are the elements that take focus** (#651).
   *
   *  It also forces `aria-invalid="true"` on both of those controls. The previous version of this doc
   *  said the opposite — that the component writes no `aria-invalid` of its own and a consumer's passes
   *  straight through to the root — which was true of the DOM and wrong as a contract: with a real
   *  `error` nothing in the tree carried `aria-invalid="true"`, and a consumer's `aria-invalid={false}`
   *  published `"false"` on the role-less root beside a visible error. A consumer value now wins only
   *  where there is no `error`, as on the other 17 controls, and is written where focus lands. */
  error?: React.ReactNode;
  /** Marks the field required (adds an asterisk to the label). @default false */
  required?: boolean;
  /** Controlled selected date-time (or null). */
  value?: Date | null;
  /** Uncontrolled initial date-time. @default null */
  defaultValue?: Date | null;
  disabled?: boolean;
  /** Color intent for the focus/open accent on both controls. @default "primary" */
  tone?: Tone;
  /** Control size for both. @default "md" */
  size?: "sm" | "md" | "lg";
  /** Show a clear (×) button on the date control (clears the whole value). @default true */
  clearable?: boolean;
  /** Earliest selectable date. */
  min?: Date;
  /** Latest selectable date. */
  max?: Date;
  /** Predicate to disable arbitrary dates (return true to disable). */
  disabledDate?: (date: Date) => boolean;
  /** Increment (minutes) for the minute column. @default 5 */
  minuteStep?: number;
  /** Increment (seconds) for the second column (when `granularity="second"`). @default 5 */
  secondStep?: number;
  /** Time granularity: hour only, hour+minute, or hour+minute+second. @default "minute" */
  granularity?: "hour" | "minute" | "second";
  /** 24-hour or 12-hour (AM/PM) time columns. @default 24 */
  hourCycle?: 12 | 24;
  /** BCP-47 locale for names + formatting (Intl). @default undefined */
  locale?: string;
  /** First day of week: 0 = Sunday … 6 = Saturday. @default 0 */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Custom formatter for the date control's display. */
  dateFormat?: (date: Date) => string;
  /** Custom formatter for the time control's display. */
  timeFormat?: (date: Date) => string;
  /** Placeholder for the date control. @default "Select date" */
  datePlaceholder?: string;
  /** Placeholder for the time control. @default "Time" */
  timePlaceholder?: string;
  onChange?: (date: Date | null) => void;
}

export function DateTimePicker(props: DateTimePickerProps): React.JSX.Element;
