# QA notes — ColorPicker

- **Group:** inputs
- **Status:** clean
- **Reviewed:** 2026-06-17

## Open issues

- [x] **[#647] a caller's `aria-describedby` landed on the role-less root wrapper, where assistive tech
  never read it** - `{...rest}` goes to the root while this component writes its own `descId` on the
  element that takes focus, so the caller's id and the component's never met. Not #644's defect, which was
  the caller's value *winning*: here it arrives and is simply ignored. `aria-invalid` was the same split
  one line up and worse, because it is not additive - with a real `error` the DOM carried `"true"` on the
  control **and** the caller's `"false"` on its own ancestor, which is #72's contradiction one element over.
  Both keys are now destructured out of `rest` by name and merged onto the focusable element. Measured by
  rendering all 18 controls that compose a `descId` and reading the DOM: 8 merged correctly in 1.66.2, 11
  in 1.67.0, 18 now, with 0 stranded. `docs/selects.md` §6.3. `ColorPicker.jsx:130,185,281` - fixed 2026-12-24
- [x] **[P1] Portal not detected at runtime** — Not a real risk: `createPortal` is a guaranteed `react-dom` peer dependency and ColorPicker imports it directly (`import { createPortal } from "react-dom"`). Select's `window.ReactDOM` fallback exists only for a niche UMD/global-React scenario; the direct import is correct and standard. Not a defect.

- [x] **[P2] Hex input blur does not clamp precision** — ✓ fixed 2026-06-17 (onBlur reverts an invalid hex to the last valid committed color via lastValidRef; onChange is never called with garbage). `ColorPicker.jsx`.

## Verified OK

- Controlled/uncontrolled color value (value/defaultValue/onChange)
- HSV color space math implemented correctly (hsvToRgb, rgbToHex, hexToHsv)
- Saturation + Value 2D selector with crosshair handle
- Hue slider with visual gradient
- Hex input field editable and reflects picker changes
- Preset colors clickable and highlight when selected
- Portal mode with fixed positioning
- Tone variants apply to hex input focus ring (lines 42-48)
- Required asterisk and error message support
- Label, hint, error rendering
- Disabled state reduces opacity
- SVG icons render correctly
- SSR-safe: useInsertionEffect guards style injection
