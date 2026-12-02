---
name: cursor-runtime
description: Read before matching the shim to how the IDE actually draws a component.
---

# The IDE's canvas runtime

The SDK `.d.ts` (`npm run sync:sdk`) says what props exist; how the IDE draws them lives only in its runtime bundle. Read it before guessing a margin, size, format or default, and port the rule rather than tuning by eye.

`scripts/runtime-grep.sh` (this skill's folder) finds the bundle (macOS app, Linux `/usr/share/cursor` or `/opt/Cursor`, Windows `%LOCALAPPDATA%`; `CURSOR_CANVAS_RUNTIME` overrides) and prints the code around a regex. The bundle is minified into a few huge lines, so read windows, not lines:

```bash
.cursor/skills/cursor-runtime/scripts/runtime-grep.sh                      # bundle path
.cursor/skills/cursor-runtime/scripts/runtime-grep.sh 'function fitStride' # code around a symbol
.cursor/skills/cursor-runtime/scripts/runtime-grep.sh 'VERTICAL_MARGINS' 600
```

Beside it, `canvas-runtime-grok.esm.js` and `canvas-runtime-cursor-pages.esm.js` are the other brands' builds.

## Reading it

- Top-level names survive minification (`VERTICAL_MARGINS`, `fitStride`, `truncateLabel`, `formatValue`, `useMeasuredWidth`, `canvasSpacing`, `canvasTypography`); locals are single letters, so follow one value from its definition to where it is drawn.
- Charts are hand-drawn SVG, not Recharts: find the component (`function LineChart`, `function BarChart`), then the `jsx("text", …)` that renders the part in question.
- The chart `<svg>` has no `overflow` style, so anything past its edge is clipped in the IDE; the shim clips too, and `open-canvas check` reports it.

## Already ported (shim `src/shim/chart-shared.tsx`)

|IDE|Rule|Shim|
|---|---|---|
|`VERTICAL_MARGINS`|`{top:16,right:12,bottom:40,left:48}` for line and vertical bars|`VALUE_AXIS_WIDTH`, `VERTICAL_RIGHT_MARGIN`|
|`HORIZONTAL_BAR_MARGINS`|`{top:12,right:28 (48 with values),bottom:24,left:96}`|`horizontalBarProps`|
|`fitStride`, `estLabelWidthPx`|labels every n-th, counted back from the last; x labels sized `7×min(len,12)+14`, horizontal rows 18px|`fitStride`, `categoryAxisProps`, `horizontalBarProps({ categories, height })`|
|`truncateLabel`|`max` chars incl. `…` (12; 14 on horizontal bars)|`truncateLabel`|
|`formatValue`|`100K`, `1.5K`, `13M`, trimmed zeros|`formatValue`|
|`useMeasuredWidth`|480px until measured|`useMeasuredWidth`|

When a port changes what the IDE would flag, mirror it in open-canvas `check` (`src/render/outlineEval.ts`, `src/outline/charts.ts`) so both agree.
