import React from "react";
import { useScopedStyles } from "../_styles.js";
import { useSx } from "../_sx.js";
import { warnOnce } from "../_warn.js";

function space(v) {
  if (v == null) return undefined;
  if (typeof v === "number") return `var(--space-${String(v).replace(".", "-")})`;
  return v;
}
function len(v) {
  return typeof v === "number" ? `${v}px` : v;
}

// Breakpoints match Container's SIZES.
const BP = { sm: 640, md: 768, lg: 1024, xl: 1280 };

// Block javascript:/data:/vbscript: URLs (incl. whitespace/control-char obfuscation
// that browsers strip) from reaching a DOM href. Consumer hrefs are a trust boundary.
function safeHref(url) {
  if (url == null) return undefined;
  const s = String(url).replace(/[\x00-\x20]+/g, "").toLowerCase();
  return s.startsWith("javascript:") || s.startsWith("data:") || s.startsWith("vbscript:") ? undefined : url;
}

/**
 * CSS grid primitive. Pass `minChildWidth` for a responsive auto-fill grid — add
 * `maxChildWidth` to bound the tracks, which switches to `auto-fit` and makes
 * `justifyContent` effective — or `columns` for a fixed column count.
 */
export const Grid = /*#__PURE__*/ React.forwardRef(function Grid({
  as: Tag = "div",
  columns,
  minChildWidth,
  maxChildWidth,
  gap = 4,
  rowGap,
  columnGap,
  align,
  justify,
  justifyItems,
  alignContent,
  justifyContent,
  sx,
  className = "",
  style,
  children,
  ...rest
}, ref) {
  const { flatStyle, styleNode, sxAttr } = useSx(sx);
  const responsive = columns != null && typeof columns === "object";
  const uid = React.useId();
  const gridId = responsive ? `g${uid.replace(/[^a-zA-Z0-9]/g, "")}` : null;

  // Responsive columns: CSS-only (no useMediaQuery — SSR-safe, no hydration mismatch).
  // Emit scoped rules that set --twc-grid-cols at each breakpoint.
  let css = "";
  if (responsive) {
    const base = columns.base ?? 1;
    const sel = `[data-twc-grid-id="${gridId}"]`;
    css = `${sel} { --twc-grid-cols: ${base}; }`;
    for (const bp of ["sm", "md", "lg", "xl"]) {
      if (columns[bp] != null) css += `\n@media (min-width: ${BP[bp]}px) { ${sel} { --twc-grid-cols: ${columns[bp]}; } }`;
    }
  }
  const __twcStyles = useScopedStyles(gridId ? `twc-grid-${gridId}` : "twc-grid", css);

  // #637: every way of setting `maxChildWidth` to no effect is silent in CSS, so each says so once.
  // The predicates test TRUTHINESS, not `!= null`, because that is what the template below tests: a
  // falsy `minChildWidth` (0, "") skips the whole min/max branch for the fixed-column one, and a falsy
  // `maxChildWidth` takes the "1fr" arm and stays on auto-fill. Both discard the prop exactly as a
  // missing one does, and the first version of this guard used `== null` and so said nothing about
  // either - which made the only diagnostic the feature added absent precisely where a state-driven
  // `maxChildWidth={cfg.max}` goes wrong. Chained with `else if` so exactly one fires: a 0 max never
  // reaches the below-min branch, whose message ("the tracks stay at the minimum") is true of a max
  // the spec floors and false of a falsy one, which lands on 1fr instead.
  //   The below-min check stays deliberately narrow: two plain numbers are the only pair comparable
  // without a unit resolver, so a mismatch written as "22rem"/"200px" is left to the docs.
  if (maxChildWidth != null && !minChildWidth)
    warnOnce("grid-max-without-min", "twico-ui Grid: `maxChildWidth` needs a truthy `minChildWidth` — it bounds that template's tracks, and without one Grid renders the fixed-column template and ignores it.");
  else if (maxChildWidth != null && !maxChildWidth)
    warnOnce("grid-max-falsy", `twico-ui Grid: \`maxChildWidth\` is ${JSON.stringify(maxChildWidth)}, which is not a bound — the tracks stay at \`1fr\` and keep every empty one, exactly as if the prop were absent.`);
  else if (typeof maxChildWidth === "number" && typeof minChildWidth === "number" && maxChildWidth < minChildWidth)
    warnOnce("grid-max-below-min", `twico-ui Grid: \`maxChildWidth\` (${maxChildWidth}) is below \`minChildWidth\` (${minChildWidth}) — CSS floors the max by the min, so the tracks stay at the minimum.`);
  // #637: `maxChildWidth` bounds the track's MAX, and that is what makes `justifyContent` reachable
  // on a responsive grid at all. `auto-fill` + `1fr` builds tracks that total exactly the container,
  // so there is no free space for `justifyContent` to distribute and the prop is inert: measured in
  // Chromium at 1536px with minChildWidth="22rem", ONE child and justifyContent="center" still sat at
  // x=0 with 1170px of empty tracks beside it - the "reserved whitespace" the issue reported. Bounding
  // the max turns those tracks into real free space, so the existing prop starts working.
  //   The auto-fill -> auto-fit switch rides along with the max rather than being a prop of its own,
  // and it is load-bearing, not cosmetic: with a max but still `auto-fill` the empty tracks survive
  // and one child measured x=120 (the left edge of a centred three-track block) where `auto-fit` put
  // it at x=560 (centred itself). `auto-fit` is NOT offered without a max, because `auto-fit` + `1fr`
  // lets the survivors absorb everything - one child measured 1536px wide, worse than the complaint.
  //   `min(…, 100%)` stays on the floor either way: at a 300px container it still clamps a 22rem
  // minimum to a single 300px track instead of overflowing. Full track table in docs/responsive-grids.md.
  const repeatMode = minChildWidth && maxChildWidth ? "auto-fit" : "auto-fill";
  const templateColumns = minChildWidth
    ? `repeat(${repeatMode}, minmax(min(${len(minChildWidth)}, 100%), ${maxChildWidth ? len(maxChildWidth) : "1fr"}))`
    : responsive
      ? `repeat(var(--twc-grid-cols, ${columns.base ?? 1}), minmax(0, 1fr))`
      : `repeat(${columns || 1}, minmax(0, 1fr))`;
  if (Tag === "a" && rest.href != null) rest.href = safeHref(rest.href);
  return (
    <Tag
      ref={ref}
      className={`twc-grid ${className}`.trim()}
      data-twc-grid-id={gridId || undefined}
      data-twc-sx={sxAttr}
      style={{
        display: "grid",
        gridTemplateColumns: templateColumns,
        rowGap: space(rowGap ?? gap),
        columnGap: space(columnGap ?? gap),
        alignItems: align,
        // #216: `justifyItems` is the explicit, correctly-named prop; `justify` remains a
        // backward-compatible alias for it (note: on Grid `justify` = justify-**items**, unlike
        // Stack.justify = justify-**content**). The explicit prop wins when both are set.
        justifyItems: justifyItems ?? justify,
        alignContent,
        justifyContent,
        ...style,
        ...flatStyle,
      }}
      {...rest}
    >
      {responsive ? __twcStyles : null}
      {styleNode}
      {children}
    </Tag>
  );
});
