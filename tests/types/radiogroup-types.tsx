// Compile-only fixture for #77 — RadioGroup value/onChange + options typing.
//
// #642 added `focusableWhenDisabled` at both levels. The issue reports that the group-level attempt
// "typechecks". Measured, that is not true of the form a TypeScript consumer writes inline: with the
// prop undeclared, `<RadioGroup disabled focusableWhenDisabled>` is a hard TS2322 — "Property
// 'focusableWhenDisabled' does not exist on type 'IntrinsicAttributes & RadioGroupProps'". RadioGroupProps
// extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange">, React.HTMLAttributes carries no
// [key: string] index signature, and JSX applies excess-property checking, so TypeScript caught it.
//
// The two routes that genuinely were silent are a plain JS consumer, and a TS consumer spreading a
// wider object (`<RadioGroup {...wider} />`) — excess-property checks do not apply through a spread.
// Neither can be written as a FAILING case in a .tsx fixture, so this file does not pretend to cover
// them. What it does guard is the declaration itself: the positive usages below stop compiling if
// `focusableWhenDisabled` is removed from RadioGroupProps or RadioGroupOption again.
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
      {/* What the directive below does NOT prove: it is satisfied by any error on that attribute,
          "does not exist" included, so it would still be consumed with the declaration deleted. The
          positive usages above are what pin the declaration. This one guards the declared TYPE
          against being widened to `boolean | string`. */}
      {/* @ts-expect-error — the declared type is `boolean`, so a string is rejected */}
      <RadioGroup options={opts} onChange={(v: string) => void v} focusableWhenDisabled="yes" />
    </>
  );
}
