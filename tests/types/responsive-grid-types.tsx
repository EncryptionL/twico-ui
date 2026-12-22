// Compile-only fixture for #637 — Grid's `maxChildWidth` and the `minChildWidth={null}` escape hatch.
//
// The null arm is here because the audit of the first #637 commit found it was documented in four
// places (CardGrid.d.ts's tooltip, which ships inside dist/index.d.ts, plus responsive-grids.md,
// components.js and the generated llms.txt) while the published type was `string | number` — so the
// ONE documented route to CardGrid's `columns` prop was a TS2322 for every consumer compiling with
// strict. tests/issue-637.test.jsx pins the runtime behaviour but is .jsx, so it is never
// type-checked; this file is, via tsconfig's "include": [... "tests/types"].
import * as React from "react";
import { Grid, CardGrid } from "../../src/index";

type Row = { id: number; name: string };
const rows: Row[] = [{ id: 1, name: "Alpha" }];
const card = (r: Row) => <div>{r.name}</div>;

export function responsiveGridTypes() {
  return (
    <>
      {/* number = px, string = any CSS length, on both ends */}
      <Grid minChildWidth={352} maxChildWidth={416} />
      <Grid minChildWidth="22rem" maxChildWidth="26rem" justifyContent="center" />
      <Grid minChildWidth="22rem" maxChildWidth="30%" />
      {/* max is optional — the pre-#637 shape still compiles unchanged */}
      <Grid minChildWidth="22rem" />
      <Grid columns={{ base: 1, md: 3 }} />

      {/* the documented route to a fixed column count: null drops the minimum */}
      <Grid columns={3} minChildWidth={null} />
      <CardGrid rows={rows} rowKey="id" renderCard={card} columns={3} minChildWidth={null} />

      {/* CardGrid forwards both */}
      <CardGrid rows={rows} rowKey="id" renderCard={card} maxChildWidth={320} justifyContent="center" />
      <CardGrid rows={rows} rowKey="id" renderCard={card} minChildWidth="12rem" maxChildWidth="20rem" />
    </>
  );
}
