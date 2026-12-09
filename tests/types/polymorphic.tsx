// Compile-only fixture for #55 — the polymorphic primitives infer their props and
// ref type from `as`. `@ts-expect-error` lines assert that invalid combos are rejected.
import * as React from "react";
import { Box, Stack, Grid, Container, Text, Heading, Badge, Tag } from "../../src/index";
import type { BadgeProps, TagProps, BadgeOwnProps } from "../../src/index";

export function polymorphicFixture() {
  const anchorRef = React.useRef<HTMLAnchorElement>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const divRef = React.useRef<HTMLDivElement>(null);
  const spanRef = React.useRef<HTMLSpanElement>(null);

  return (
    <>
      {/* Default element: div props + own style props. */}
      <Box p={4} bg="surface" ref={divRef} onClick={() => {}} />

      {/* as="a" contributes anchor attributes and an HTMLAnchorElement ref. */}
      <Box as="a" href="/docs" target="_blank" rel="noreferrer" ref={anchorRef} p={2} />

      {/* as="button" contributes button-only attributes (type/disabled) and its ref. */}
      <Stack as="button" type="submit" disabled ref={buttonRef} gap={2} direction="row" />

      {/* Own props still apply through any element. */}
      <Grid as="section" columns={3} minChildWidth={200} />
      <Container as="main" size="lg" padded />
      <Text as="label" htmlFor="field" size="sm" tone="muted" />
      <Heading as="h1" level={1} size="4xl" />

      {/* as={Component} accepts that component's props. */}
      <Text as={CustomLink} to="/home" size="lg" />

      {/* Own props are enforced on the default element too: */}
      {/* @ts-expect-error — href is not valid on the default div element */}
      <Box href="/nope" />
      {/* @ts-expect-error — size is Text's token union; a number is not assignable */}
      <Text size={5} />

      {/* Element-specific attributes are enforced once `as` narrows the element: */}
      {/* @ts-expect-error — `disabled` is a button attribute, not valid on an anchor */}
      <Box as="a" disabled />
      {/* @ts-expect-error — an anchor ref cannot receive an HTMLButtonElement ref */}
      <Box as="a" ref={buttonRef} />
      {/* @ts-expect-error — `to` is required by CustomLink */}
      <Box as={CustomLink} />

      {/* #574: Badge and Tag joined the polymorphic set. The whole type surface was unchecked
          until this fixture named them — the .d.ts rewrite could have been arbitrarily wrong and
          every guard in the repo would still have been green. */}
      <Badge tone="success" dot ref={spanRef} />
      <Badge as="a" href="/record/3" target="_blank" rel="noreferrer" ref={anchorRef} size="sm" />
      <Badge as="button" type="button" disabled ref={buttonRef} variant="outline" />
      <Badge as={CustomLink} to="/record/3" tone="info" />
      <Tag tone="neutral" onRemove={() => {}} ref={spanRef} />
      <Tag as="a" href="/t" ref={anchorRef} variant="soft" />

      {/* Back-compat: `BadgeProps`/`TagProps` with no type argument still resolve to the span form,
          which is the sentence the new TSDoc promises. */}
      {((p: BadgeProps) => p)({ tone: "danger", children: "x" }) && null}
      {((p: TagProps) => p)({ tone: "info", children: "x" }) && null}
      {/* ...and naming the element form works, which is what the TSDoc recommends for wrappers. */}
      {((p: BadgeProps<"a">) => p)({ href: "/x", tone: "primary" }) && null}
      {((p: BadgeOwnProps) => p)({ tone: "primary", size: "lg" }) && null}

      {/* @ts-expect-error — href is not valid on Badge's default span element */}
      <Badge href="/nope" />
      {/* @ts-expect-error — tone is a token union; an arbitrary string is not assignable */}
      <Badge tone="chartreuse" />
      {/* @ts-expect-error — `disabled` is a button attribute, not valid on an anchor */}
      <Badge as="a" disabled />
      {/* @ts-expect-error — an anchor ref cannot receive an HTMLButtonElement ref */}
      <Badge as="a" ref={buttonRef} />
      {/* @ts-expect-error — Tag's own props are enforced through `as` too */}
      <Tag as="a" variant="chartreuse" />
    </>
  );
}

function CustomLink(props: { to: string; children?: React.ReactNode; size?: string }) {
  return <a href={props.to}>{props.children}</a>;
}
