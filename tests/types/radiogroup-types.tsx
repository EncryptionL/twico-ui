// Compile-only fixture for #77 — RadioGroup value/onChange + options typing.
//
// #642 added `focusableWhenDisabled` at both levels. Before that it was not declared anywhere on
// RadioGroup, so `<RadioGroup disabled focusableWhenDisabled>` type-CHECKED — it fell into the
// HTMLAttributes index of `...rest`, reached the wrapper div, did nothing, and earned a React
// "unrecognized prop" warning. A fixture is the only place that failure is visible: a prop that
// silently compiles cannot be caught by a .jsx runtime test.
import * as React from "react";
import { RadioGroup } from "../../components/inputs/RadioGroup";
import type { RadioGroupOption } from "../../components/inputs/RadioGroup";

export function radioGroupFixture() {
  const opts: RadioGroupOption[] = [
    { value: "a", label: "A" },
    { value: "b", description: "B option", disabled: true },
  ];
  return (
    <>
      <RadioGroup label="X" options={opts} value="a" onChange={(v: string) => void v} orientation="horizontal" required />
      {/* @ts-expect-error — onChange receives the selected string value, not an event */}
      <RadioGroup options={opts} onChange={(e: React.ChangeEvent) => void e} />

      {/* #642: the group-level default, and the per-option override, both declared */}
      <RadioGroup label="X" options={opts} value="a" onChange={(v: string) => void v} disabled focusableWhenDisabled />
      <RadioGroup
        label="X"
        value="a"
        onChange={(v: string) => void v}
        disabled
        focusableWhenDisabled
        options={[{ value: "a", label: "A", disabled: true, focusableWhenDisabled: false }]}
      />
      {/* @ts-expect-error — it is a boolean, not a string: a declared prop is a checked prop */}
      <RadioGroup options={opts} onChange={(v: string) => void v} focusableWhenDisabled="yes" />
    </>
  );
}
