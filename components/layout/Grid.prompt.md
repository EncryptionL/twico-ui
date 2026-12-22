CSS grid primitive — a responsive auto-fill grid (`minChildWidth`) or a fixed column count (`columns`).

```jsx
import { Grid } from "twico-ui";

<Grid minChildWidth={220} gap={4}>
  <Card>One</Card>
  <Card>Two</Card>
  <Card>Three</Card>
</Grid>
```

- `minChildWidth` — responsive: columns auto-fill at this minimum width.
- `maxChildWidth` — caps each track and switches the template to `auto-fit`, so a grid holding fewer
  items than it has room for collapses the empty tracks instead of reserving them. That also leaves
  real free space, which is what `justifyContent` needs: `justifyContent="center"` then centres a
  short row. Needs `minChildWidth` — it bounds that template and does nothing alone.
- `columns` — fixed count, or a responsive object `{ base, sm, md, lg, xl }` (CSS-only, SSR-safe).
- `gap` / `rowGap` / `columnGap` — spacing step or CSS length; `alignContent` / `justifyContent`;
  `as` to change the tag.
- `sx` — style escape hatch: flat CSS inline (wins over base); nested keys like `"&:hover"` / `"@media …"` compile to a scoped stylesheet.
