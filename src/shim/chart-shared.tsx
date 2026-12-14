/**
 * Shared chart data shaping and axis helpers (no @mantine/charts component imports).
 */
import type { ChartReferenceLineProps } from '@mantine/charts'
import type { RefObject, SVGProps } from 'react'
import { useEffect, useRef, useState } from 'react'
import type { LegendProps, TextProps, XAxisProps, YAxisProps } from 'recharts'
import { Label, Text } from 'recharts'
import type { BarChartProps } from '../superset/index'
import { resolveToneHex, toneHex } from './theme'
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

export function useToneHex(): Record<string, string> {
  const theme = useHostTheme()
  return resolveToneHex(theme.brand, theme.chart.palette)
}

export function useSeriesColor(): (
  tone: ChartTone | undefined,
  index: number,
) => string {
  const theme = useHostTheme()
  const sequence = theme.chart.sequence
  const tones = resolveToneHex(theme.brand, theme.chart.palette)
  return (tone, index) =>
    tone ? tones[tone] : sequence[index % sequence.length]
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
  tones: Record<string, string> = toneHex,
): ChartReferenceLineProps[] | undefined {
  if (!lines?.length) {
    return undefined
  }
  return lines.map(line => ({
    ...(horizontal ? { x: line.value } : { y: line.value }),
    label: line.label,
    color: line.tone ? tones[line.tone] : tones.neutral,
  }))
}

/**
 * The IDE draws each reference label as a chip on the editor background at the line's end,
 * so it stays readable over the data; Mantine draws bare text at the line's start.
 */
/** Lines that draw their label as a chip, so `staggerReferenceLines` can rebuild the chip at its new position. */
const chipLabels = new WeakMap<ChartReferenceLineProps, { label: string; surface: string }>()

function chipLine(line: ChartReferenceLineProps, label: string, surface: string): ChartReferenceLineProps {
  const out = {
    ...line,
    children: <Label content={({ viewBox }) => <ReferenceLabelChip viewBox={viewBox} text={label} color={String(line.color)} surface={surface} vertical={line.x !== undefined} position={typeof line.labelPosition === 'string' ? line.labelPosition : undefined} />} />,
  }
  chipLabels.set(out, { label, surface })
  return out
}

function withLabelChips(lines: ChartReferenceLineProps[] | undefined, surface: string): ChartReferenceLineProps[] | undefined {
  return lines?.map(({ label, ...line }) => (label ? chipLine(line, String(label), surface) : line))
}

/**
 * Without `position`, the chip sits where the IDE draws it: right end above a horizontal line, top of a vertical one.
 * A `labelPosition` (set by `staggerReferenceLines`) moves it like a recharts label: `insideBottom*` above a
 * horizontal line, `insideTop*` below it, `*Left`/`*Right` to that end (or that side of a vertical line).
 */
function ReferenceLabelChip({ viewBox, text, color, surface, vertical, position = '' }: {
  viewBox?: unknown;
  text: string;
  color: string;
  surface: string;
  vertical: boolean;
  position?: string
}) {
  const box = viewBox as { x?: number; y?: number; width?: number; height?: number } | undefined
  if (box?.x === undefined || box.y === undefined) {
    return null
  }
  let x: number
  let y: number
  let anchor: 'start' | 'middle' | 'end'
  if (vertical) {
    anchor = position.endsWith('Left') ? 'end' : position.endsWith('Right') ? 'start' : 'middle'
    x = box.x + (anchor === 'end' ? -4 : anchor === 'start' ? 4 : 0)
    y = position.startsWith('insideBottom') ? box.y + (box.height ?? 0) - 4 : Math.max(box.y - 2, 12)
  } else {
    const left = position.endsWith('Left')
    anchor = left ? 'start' : 'end'
    x = left ? box.x : box.x + (box.width ?? 0)
    // A line near the top of the plot has no room for the chip above it; draw it below instead.
    y = !position.startsWith('insideTop') && box.y >= 14 ? box.y - 3 : box.y + 13
  }
  // IDE labels read via a halo on the editor surface, not a filled box over the plot (opaque chips broke lines at the right edge).
  return (
    <g>
      <text
        x={x}
        y={y}
        textAnchor={anchor}
        fill={color}
        fontSize={12}
        fontWeight={500}
        stroke={surface}
        strokeWidth={4}
        paintOrder="stroke"
        strokeLinejoin="round"
      >
        {text}
      </text>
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
    labelSurface?: string;
    tones?: Record<string, string>
  },
): AxisChartProps {
  const lines = mantineReferenceLines(opts.referenceLines, !!opts.horizontal, opts.tones)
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

/** The IDE's label cut: `max` characters at most, ending in `…`. */
export function truncateLabel(text: string, max = 12): string {
  return text.length <= max ? text : `${text.slice(0, Math.max(1, max - 3))}…`
}

/** The IDE's label thinning: every `n`-th category label, so `count` labels of `per` px fit in `length` px. */
export function fitStride(count: number, length: number, per: number): number {
  const fit = Math.max(1, Math.floor(length / Math.max(per, 1)))
  return count <= fit ? 1 : Math.ceil(count / fit)
}

/** Whether the IDE draws category `index`'s label: every `stride`-th, counted back from the last. */
function labelShown(count: number, stride: number, index: number): boolean {
  return (count - 1 - index) % stride === 0
}

/** The IDE sizes x-axis labels at 7px per character (up to 12) plus 14px of padding. */
function estLabelWidthPx(labels: string[]): number {
  return 7 * Math.max(1, ...labels.map(l => Math.min(l.length, 12))) + 14
}

/** The IDE's plot margin right of line and vertical bar charts, where the last x label overhangs. */
export const VERTICAL_RIGHT_MARGIN = 12

/** Width the IDE assumes before it measures a chart. */
const FALLBACK_CHART_WIDTH = 480
/** Plot width lost to the IDE's 48px value axis and 12px right margin. */
const VERTICAL_SIDE_MARGINS = 60
/** Plot height lost to the IDE's horizontal-bar margins (12px top, 24px bottom), and each label row's height. */
const HORIZONTAL_END_MARGINS = 36
const HORIZONTAL_ROW_PX = 18

/** The chart's rendered width, as the IDE measures it to thin x-axis labels. */
export function useMeasuredWidth<T extends HTMLElement>(): { ref: RefObject<T>; width: number } {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(FALLBACK_CHART_WIDTH)
  useEffect(() => {
    const el = ref.current
    if (!el) {
      return undefined
    }
    const update = (w?: number) => {
      const next = Math.round(w ?? el.getBoundingClientRect().width)
      if (next > 0) {
        setWidth(next)
      }
    }
    update()
    const observer = new ResizeObserver(entries => update(entries[0]?.contentRect.width))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return { ref, width }
}

/** The IDE's x-axis labels for line and vertical bar charts: thinned to fit `width`, cut at 12 characters. */
export function categoryAxisProps(categories: string[], width: number): { xAxisProps: Omit<XAxisProps, 'ref'> } {
  const stride = fitStride(categories.length, Math.max(width - VERTICAL_SIDE_MARGINS, 1), estLabelWidthPx(categories))
  const format = (value: unknown, index: number) => (labelShown(categories.length, stride, index) ? truncateLabel(String(value)) : '')
  return {
    xAxisProps: {
      interval: 0,
      tickFormatter: format,
      tick: (props: CategoryTickProps) => categoryAxisTick(props, categories.length, format),
    },
  }
}

type CategoryTickProps = SVGProps<SVGTextElement> & { index?: number; payload?: { value?: unknown } }

/**
 * Chosen divergence from the Cursor SDK: the IDE centers the last x label on the last point, so a label
 * wider than twice the 12px right margin is clipped at the chart edge ("Dec 7" reads "Dec :"). Here that
 * label ends at its point instead; every other label keeps the IDE's centered placement.
 */
function categoryAxisTick({ index = 0, payload, ...props }: CategoryTickProps, count: number, format: (value: unknown, index: number) => string) {
  const label = format(payload?.value, index)
  const overhangs = index === count - 1 && (label.length * CATEGORY_LABEL_CHAR_WIDTH) / 2 > VERTICAL_RIGHT_MARGIN
  return (
    <Text {...(props as TextProps)} className="recharts-cartesian-axis-tick-value" transform="translate(0, 10)" fontSize={12} fill="currentColor" textAnchor={overhangs ? 'end' : props.textAnchor}>
      {label}
    </Text>
  )
}

function horizontalCategoryAxisTick(
  labelMax: number,
  props: {
    x?: string | number;
    y?: string | number;
    index?: number;
    payload?: { value?: string | number }
  },
  shown: (index: number) => boolean = () => true,
) {
  if (!shown(props.index ?? 0)) {
    return <g />
  }
  const x = typeof props.x === 'number' ? props.x : Number(props.x) || 0
  const y = typeof props.y === 'number' ? props.y : Number(props.y) || 0
  const full = String(props.payload?.value ?? '')
  const display = truncateLabel(full, labelMax)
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

/**
 * `labelWidth` (px) widens the category axis so long labels stop truncating. With `categories` and `height`,
 * labels thin out like the IDE's: one per 18px row of plot, counted back from the last.
 */
export function horizontalBarProps(
  withValueLabel = false,
  { labelWidth = HORIZONTAL_CATEGORY_AXIS_WIDTH, categories, height }: { labelWidth?: number; categories?: number; height?: number } = {},
) {
  const width = labelWidth
  const labelMax = Math.floor(width / CATEGORY_LABEL_CHAR_WIDTH)
  const stride = categories && height ? fitStride(categories, Math.max(height - HORIZONTAL_END_MARGINS, 1), HORIZONTAL_ROW_PX) : 1
  const shown = (index: number) => stride === 1 || labelShown(categories ?? 0, stride, index)
  return {
    yAxisProps: {
      tick: (props: Parameters<typeof horizontalCategoryAxisTick>[1]) =>
        horizontalCategoryAxisTick(labelMax, props, shown),
      width,
      interval: 0,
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
// Each cycle starts where the IDE draws the label (right end above the line; top of a vertical line).
const Y_LINE_LABEL_CYCLE: ReferenceLabelPosition[] = ['insideBottomRight', 'insideBottomLeft', 'insideTopRight', 'insideTopLeft']
const X_LINE_LABEL_CYCLE: ReferenceLabelPosition[] = ['insideTop', 'insideBottom', 'insideTopRight', 'insideBottomRight']

/**
 * Gives each run of reference lines within `minGap` of the previous one a
 * different `labelPosition`, cycling through four corners, so their labels
 * stop overlapping. `minGap` is in data units (default: 5% of the largest
 * absolute line value). Lines with an explicit `labelPosition`, or far from
 * their neighbors, keep the default. Order of `lines` is preserved.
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
  const place = ({ line, index }: { line: ChartReferenceLineProps; index: number }, at: number) => {
    const cycle = line.x !== undefined ? X_LINE_LABEL_CYCLE : Y_LINE_LABEL_CYCLE
    const moved = { ...line, labelPosition: cycle[at % cycle.length] }
    const chip = chipLabels.get(line)
    out[index] = chip ? chipLine(moved, chip.label, chip.surface) : moved
  }
  for (let i = 1; i < order.length; i++) {
    slot = order[i].value - order[i - 1].value <= gap ? slot + 1 : 0
    if (slot === 1) {
      place(order[i - 1], 0)
    }
    if (slot > 0) {
      place(order[i], slot)
    }
  }
  return out
}

function verticalBarLabelProps() {
  return {
    barChartProps: {
      margin: { top: 22, right: VERTICAL_RIGHT_MARGIN },
    },
  }
}

export { barValueLabelProps, horizontalBarValueLabelProps, verticalBarLabelProps }
