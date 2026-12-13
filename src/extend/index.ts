/**
 * Web-only extension surface: the internals the `cursor/canvas` chart wrappers
 * use, so a copied wrapper (open-canvas `source <Component>`) keeps compiling
 * and keeps the SDK look after its `./chart-shared` / `./use-tokens` / `./theme`
 * imports are pointed here. Not part of the IDE SDK; a canvas importing this
 * cannot be exported to the Cursor IDE format.
 */

export {
  /** Semantic tone → hex; the exact color charts, reference lines and diffs render for `tone`. */
  toneHex,
  /** Brand-aware tone hex (cursor uses `toneHex`; Grok uses `chart.palette`). */
  resolveToneHex,
  /** Semantic tone → Mantine color name, for Mantine components that take `color`. */
  toneColor,
  /** Default (cursor brand) chart series color sequence, used when a series has no `tone`. */
  chartColorSequence,
  /** Grok brand chart series color sequence. */
  chartColorSequenceGrok,
  /** Named chart colors (cursor brand); also on `useHostTheme().chart.palette`. */
  chartPalette,
  /** Named chart colors (Grok brand). */
  chartPaletteGrok,
} from '../shim/theme'

export type {
  /** Shape returned by `useHostTheme()`: SDK host theme plus chart/radius/typography/spacing tokens. */
  ShimHostTheme,
  /** Type of `chartPalette`. */
  ChartPalette,
} from '../shim/theme'

export {
  /** Host theme tokens for the active color scheme (text, fill, stroke, chart sequence, …). */
  useHostTheme,
} from '../shim/use-tokens'

export {
  /** Recharts legend props (bottom, centered, SDK `series[]` order). */
  CHART_LEGEND_PROPS,
  /** Mantine chart `styles` fragment that centers the legend. */
  CHART_LEGEND_STYLES,
  /** Recharts tooltip props (keeps SDK `series[]` order). */
  CHART_TOOLTIP_PROPS,
  /** Hook returning the active brand's tone → hex map. */
  useToneHex,
  /** Hook returning `(tone, index) => color`: tone hex, else the brand series sequence. */
  useSeriesColor,
  /** Hook returning legend text and bar value label colors for the active theme. */
  useChartColorProps,
  /** `categories` + `series` → Recharts rows keyed by `seriesKey(name)` under `category`. */
  reshapeLineChartData,
  /** SDK `series` → Mantine chart `series` (`name: seriesKey(name)`, `label: name`) with resolved colors. */
  toMantineSeries,
  /** Row key for a series name: dots replaced, since Mantine's legend and tooltip cut names at `.`. */
  seriesKey,
  /** The IDE's chart number format (`12.5K`, `3.72`). */
  formatValue,
  /** Value formatter applying `valuePrefix` / `valueSuffix`. */
  valueFormatter,
  /** SDK `referenceLines` → Mantine reference lines (x for horizontal bars, else y) in tone hex. */
  mantineReferenceLines,
  /** Value axis domain (`beginAtZero` / `yMin` / `yMax`) and reference lines as Mantine chart props. */
  valueAxisChartProps,
  /** Whether bars show value labels when `showValues` is unset. */
  defaultShowBarValues,
  /** Per-category bar fills for a single untoned series, as the SDK renders them. */
  withPerCategoryBarColors,
  /** Horizontal bar layout: truncated category axis ticks, margins, grid axis; `{ labelWidth }` widens the label column. */
  horizontalBarProps,
  /** Cycles `labelPosition` on reference lines within `minGap` of each other so labels don't overlap. */
  staggerReferenceLines,
  /** Bar value label style (bold, theme text color). */
  barValueLabelProps,
  /** Horizontal bar value label style (right of the bar). */
  horizontalBarValueLabelProps,
  /** Vertical bar top margin that leaves room for value labels. */
  verticalBarLabelProps,
  /** The IDE's x-axis labels for line and vertical bar charts: thinned to fit the measured width, cut at 12 characters. */
  categoryAxisProps,
  /** `{ ref, width }`: the chart's rendered width (480 until measured), for `categoryAxisProps`. */
  useMeasuredWidth,
  /** The IDE's 12px plot margin right of line and vertical bar charts. */
  VERTICAL_RIGHT_MARGIN,
  /** The IDE's label cut: `truncateLabel('September 2026', 12)` → `'September…'`. */
  truncateLabel,
  /** The IDE's label thinning step: every `n`-th label so `count` labels of `per` px fit in `length` px. */
  fitStride,
} from '../shim/chart-shared'

export type {
  BarChartProps,
  ChartDataPoint,
  ChartReferenceLine,
  ChartSeries,
  ChartTone,
  LineChartProps,
  PieChartProps,
} from '../shim/chart-shared'

export {
  /** Pie legend: one row per slice with its percent of the total, hover highlights a slice. */
  PieChartLegend,
} from '../shim/pie-chart'

export {
  /** Ratio → percent: `pct(0.123)` → `'12.3%'`. */
  pct,
  /** Ratio difference → signed percentage points: `pctDelta(0.023)` → `'+2.3 pp'`. */
  pctDelta,
  /** Short magnitude: `1234` → `'1.2k'`, `3_400_000` → `'3.4M'`. */
  compactNumber,
  /** Human duration from ms (or `unit`): `'39 min'`, `'1.1 h'`, `'2.3 d'`. */
  duration,
  /** `'2026-11-30'` → `'Nov 30, 2026'` in every time zone (no UTC off-by-one). */
  formatIsoDate,
  /** `YYYY-MM-DD` of a timestamp's local day in an IANA time zone, for grouping by day. */
  dayKey,
} from './format'

export type { DurationUnit } from './format'

export type { LibraryProp } from '../superset/shim-props.js'

export {
  /** Merge a `library` patch onto the props a wrapper is about to render. */
  applyLibrary,
} from '../shim/applyLibrary'
