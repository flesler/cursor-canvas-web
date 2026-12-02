/**
 * Shared chart data shaping and axis helpers (no @mantine/charts component imports).
 */
import type { ChartReferenceLineProps } from '@mantine/charts'
import type { LegendProps, XAxisProps, YAxisProps } from 'recharts'
import { Label } from 'recharts'
import type { BarChartProps } from '../superset/index'
import { toneHex } from './theme'
import { useHostTheme } from './use-tokens'

export type {
  BarChartProps,
  LineChartProps,
  PieChartProps,
} from '../superset/shim-props.js'
export type {
  ChartDataPoint,
  ChartReferenceLine,
  ChartSeries,
  ChartTone,
} from '../vendor/canvas-sdk/chart-primitives.js'

import type { ChartReferenceLine, ChartSeries, ChartTone } from '../vendor/canvas-sdk/chart-primitives.js'

/** Recharts 3 defaults to sorting legend rows; keep SDK `series[]` order. */
export const CHART_LEGEND_PROPS = {
  verticalAlign: 'bottom' as const,
  align: 'center' as const,
  itemSorter: null,
} satisfies Pick<LegendProps, 'verticalAlign' | 'align' | 'itemSorter'>

/** Same for tooltip series rows (default `itemSorter: 'name'`). `null` disables sort at runtime. */
export const CHART_TOOLTIP_PROPS = {
  itemSorter: null as never,
}

export const CHART_LEGEND_STYLES = {
  legend: { justifyContent: 'center' },
} as const

export function useSeriesColor(): (
  tone: ChartTone | undefined,
  index: number,
) => string {
  const theme = useHostTheme()
  const sequence = theme.chart.sequence
  return (tone, index) =>
    tone ? toneHex[tone] : sequence[index % sequence.length]
}

export function useChartColorProps(): { textColor: string; barLabelColor: string; surfaceColor: string } {
  const theme = useHostTheme()
  const text = theme.text.primary
  return { textColor: text, barLabelColor: text, surfaceColor: theme.bg.editor }
}

/**
 * Mantine's legend and tooltip keep only the text after the last `.` of a series key
 * ("Rspack 1.3.9" shows as "9"), so rows are keyed without dots and the name goes in `label`.
 */
export function seriesKey(name: string): string {
  return name.replaceAll('.', '\u2024')
}

export function reshapeLineChartData(
  categories: string[],
  series: ChartSeries[],
): Record<string, string | number>[] {
  return categories.map((category, index) => {
    const row: Record<string, string | number> = { category }
    for (const s of series) {
      row[seriesKey(s.name)] = s.data[index] ?? 0
    }
    return row
  })
}

export function toMantineSeries(
  series: ChartSeries[],
  seriesColor: (tone: ChartTone | undefined, index: number) => string,
) {
  return series.map((s, index) => ({
    name: seriesKey(s.name),
    label: s.name,
    color: seriesColor(s.tone, index),
  }))
}

export function valueFormatter(valueSuffix?: string, valuePrefix?: string) {
  return (value: number) => `${valuePrefix ?? ''}${formatValue(value)}${valueSuffix ?? ''}`
}

const trimZeros = (s: string) => s.replace(/\.0+$/, '').replace(/(\.\d*[1-9])0+$/, '$1')

/** The IDE's chart numbers: 12.5K, 3M, 3.72, 10.7. */
export function formatValue(value: number): string {
  const abs = Math.abs(value)
  if (abs >= 1e6) {
    return `${trimZeros((value / 1e6).toFixed(abs >= 1e7 ? 0 : 1))}M`
  }
  if (abs >= 1e3) {
    return `${trimZeros((value / 1e3).toFixed(abs >= 1e4 ? 0 : 1))}K`
  }
  return Number.isInteger(value) ? `${value}` : trimZeros(value.toFixed(abs >= 10 ? 1 : 2))
}

export function mantineReferenceLines(
  lines: ChartReferenceLine[] | undefined,
  horizontal: boolean,
): ChartReferenceLineProps[] | undefined {
  if (!lines?.length) {
    return undefined
  }
  return lines.map(line => ({
    ...(horizontal ? { x: line.value } : { y: line.value }),
    label: line.label,
    color: line.tone ? toneHex[line.tone] : toneHex.neutral,
  }))
}

/**
 * The IDE draws each reference label as a chip on the editor background at the line's end,
 * so it stays readable over the data; Mantine draws bare text at the line's start.
 */
function withLabelChips(lines: ChartReferenceLineProps[] | undefined, surface: string): ChartReferenceLineProps[] | undefined {
  return lines?.map(({ label, ...line }) => (label
    ? {
      ...line,
      children: <Label content={({ viewBox }) => <ReferenceLabelChip viewBox={viewBox} text={label} color={String(line.color)} surface={surface} vertical={line.x !== undefined} />} />,
    }
    : line))
}

function ReferenceLabelChip({ viewBox, text, color, surface, vertical }: {
  viewBox?: unknown;
  text: string;
  color: string;
  surface: string;
  vertical: boolean
}) {
  const box = viewBox as { x?: number; y?: number; width?: number } | undefined
  if (box?.x === undefined || box.y === undefined) {
    return null
  }
  const x = vertical ? box.x : box.x + (box.width ?? 0)
  // A line near the top of the plot has no room for the chip above it; draw it below instead.
  const y = vertical ? Math.max(box.y - 2, 12) : box.y >= 14 ? box.y - 3 : box.y + 13
  const width = 6.5 * text.length + 8
  return (
    <g>
      <rect x={vertical ? x - width / 2 : x - width} y={y - 11} width={width} height={14} rx={2} fill={surface} />
      <text x={x} y={y} textAnchor={vertical ? 'middle' : 'end'} fill={color} fontSize={12} fontWeight={500}>{text}</text>
    </g>
  )
}

type ValueAxisProps = Pick<
  BarChartProps,
  'beginAtZero' | 'yMin' | 'yMax' | 'referenceLines'
>

type AxisChartProps = {
  yAxisProps?: Omit<YAxisProps, 'ref'>;
  xAxisProps?: Omit<XAxisProps, 'ref'>;
  referenceLines?: ChartReferenceLineProps[]
}

/** The IDE's value axis: a fixed 48px gutter, ticks on one line ending 8px left of the plot. Longer labels clip at the chart edge, as in the IDE. */
export const VALUE_AXIS_WIDTH = 48

type ValueTickProps = { x: number; y: number; index: number; payload: { value: unknown }; tickFormatter?: (value: unknown, index: number) => string }

function ValueAxisTick({ x, y, index, payload, tickFormatter }: ValueTickProps) {
  return (
    <text x={x} y={y + 4} textAnchor="end" fontSize={12} fill="currentColor" className="recharts-cartesian-axis-tick-value">
      {tickFormatter ? tickFormatter(payload.value, index) : String(payload.value)}
    </text>
  )
}

const VALUE_Y_AXIS = { width: VALUE_AXIS_WIDTH, tick: ValueAxisTick, tickLine: false } as unknown as Omit<YAxisProps, 'ref'>

export function valueAxisChartProps(
  opts: ValueAxisProps & {
    horizontal?: boolean;
    stacked?: boolean;
    normalized?: boolean;
    /** Background for the IDE's reference label chips; omit for Mantine's bare labels. */
    labelSurface?: string
  },
): AxisChartProps {
  const lines = mantineReferenceLines(opts.referenceLines, !!opts.horizontal)
  const ref = opts.labelSurface ? withLabelChips(lines, opts.labelSurface) : lines
  if (opts.stacked || opts.normalized) {
    return opts.horizontal ? { referenceLines: ref } : { yAxisProps: VALUE_Y_AXIS, referenceLines: ref }
  }
  const beginAtZero = opts.beginAtZero !== false
  const domain: [number | string, number | string] = [
    opts.yMin ?? (beginAtZero ? 0 : 'auto'),
    opts.yMax ?? 'auto',
  ]
  return opts.horizontal
    ? { xAxisProps: { domain }, referenceLines: ref }
    : { yAxisProps: { ...VALUE_Y_AXIS, domain }, referenceLines: ref }
}

export function defaultShowBarValues(
  showValues: boolean | undefined,
  series: ChartSeries[],
  categories: string[],
): boolean {
  if (showValues !== undefined) {
    return showValues
  }
  return series.length === 1 && categories.length <= 8
}

export function withPerCategoryBarColors(
  data: Record<string, string | number>[],
  series: ChartSeries[],
  seriesColor: (tone: ChartTone | undefined, index: number) => string,
): Record<string, string | number>[] {
  if (series.length !== 1 || series[0].tone) {
    return data
  }
  return data.map((row, index) => ({
    ...row,
    color: seriesColor(undefined, index),
  }))
}

const HORIZONTAL_CATEGORY_AXIS_WIDTH = 96
const CATEGORY_LABEL_CHAR_WIDTH = 6.5

function truncateCategoryAxisLabel(text: string, max: number): string {
  if (text.length <= max) {
    return text
  }
  return `${text.slice(0, Math.max(0, max - 1))}…`
}

function horizontalCategoryAxisTick(
  labelMax: number,
  props: {
    x?: string | number;
    y?: string | number;
    payload?: { value?: string | number }
  },
) {
  const x = typeof props.x === 'number' ? props.x : Number(props.x) || 0
  const y = typeof props.y === 'number' ? props.y : Number(props.y) || 0
  const full = String(props.payload?.value ?? '')
  const display = truncateCategoryAxisLabel(full, labelMax)
  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={-10}
        y={0}
        dy={4}
        textAnchor="end"
        fill="currentColor"
        fontSize={12}
      >
        <title>{full}</title>
        {display}
      </text>
    </g>
  )
}

function barValueLabelProps(barLabelColor: string) {
  return {
    fontWeight: 700,
    fill: barLabelColor,
  }
}

function horizontalBarValueLabelProps(barLabelColor: string) {
  return {
    ...barValueLabelProps(barLabelColor),
    position: 'right' as const,
  }
}

/** `labelWidth` (px) widens the category axis so long labels stop truncating. */
export function horizontalBarProps(
  withValueLabel = false,
  { labelWidth = HORIZONTAL_CATEGORY_AXIS_WIDTH }: { labelWidth?: number } = {},
) {
  const width = labelWidth
  const labelMax = Math.floor(width / CATEGORY_LABEL_CHAR_WIDTH)
  return {
    yAxisProps: {
      tick: (props: Parameters<typeof horizontalCategoryAxisTick>[1]) =>
        horizontalCategoryAxisTick(labelMax, props),
      width,
    },
    barChartProps: {
      margin: { right: withValueLabel ? 48 : 32 },
    },
    gridAxis: 'y' as const,
  }
}

type ReferenceLabelPosition = NonNullable<ChartReferenceLineProps['labelPosition']>

// Horizontal lines (y) that sit close together stack their labels, so spread
// them across the line ends first; vertical lines (x) spread top/bottom first.
const Y_LINE_LABEL_CYCLE: ReferenceLabelPosition[] = ['insideBottomLeft', 'insideBottomRight', 'insideTopLeft', 'insideTopRight']
const X_LINE_LABEL_CYCLE: ReferenceLabelPosition[] = ['insideBottomLeft', 'insideTopLeft', 'insideBottomRight', 'insideTopRight']

/**
 * Gives reference lines whose values are within `minGap` of the previous one
 * a different `labelPosition`, cycling through four corners, so their labels
 * stop overlapping. `minGap` is in data units (default: 5% of the largest
 * absolute line value). Lines with an explicit `labelPosition`, or far from
 * their neighbors, keep Mantine's default. Order of `lines` is preserved.
 */
export function staggerReferenceLines(
  lines: ChartReferenceLineProps[] | undefined,
  minGap?: number,
): ChartReferenceLineProps[] | undefined {
  if (!lines?.length) {
    return lines
  }
  const valueOf = (line: ChartReferenceLineProps) => Number(line.y ?? line.x)
  const gap = minGap ?? 0.05 * Math.max(...lines.map(l => Math.abs(valueOf(l)) || 0))
  const order = lines
    .map((line, index) => ({ line, index, value: valueOf(line) }))
    .filter(e => Number.isFinite(e.value) && !e.line.labelPosition)
    .sort((a, b) => a.value - b.value)
  const out = [...lines]
  let slot = 0
  for (let i = 1; i < order.length; i++) {
    slot = order[i].value - order[i - 1].value <= gap ? slot + 1 : 0
    if (slot > 0) {
      const { line, index } = order[i]
      const cycle = line.x !== undefined ? X_LINE_LABEL_CYCLE : Y_LINE_LABEL_CYCLE
      out[index] = { ...line, labelPosition: cycle[slot % cycle.length] }
    }
  }
  return out
}

function verticalBarLabelProps() {
  return {
    barChartProps: {
      margin: { top: 22 },
    },
  }
}

export { barValueLabelProps, horizontalBarValueLabelProps, verticalBarLabelProps }
