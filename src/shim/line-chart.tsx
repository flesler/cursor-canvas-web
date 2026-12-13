import type { AreaChartProps, LineChartCurveType } from '@mantine/charts'
import { AreaChart, LineChart as MantineLineChart } from '@mantine/charts'
import '@mantine/charts/styles.css'
import type { LineChartProps } from '../superset/index'
import { applyLibrary } from './applyLibrary'
import { categoryAxisProps, CHART_LEGEND_PROPS, CHART_LEGEND_STYLES, CHART_TOOLTIP_PROPS, reshapeLineChartData, toMantineSeries, useChartColorProps, useMeasuredWidth, VERTICAL_RIGHT_MARGIN, useSeriesColor, useToneHex, valueAxisChartProps, valueFormatter } from './chart-shared'

export function LineChart({
  categories = [],
  series = [],
  height = 240,
  fill,
  valueSuffix,
  valuePrefix,
  showValues,
  showHoverGuide = true,
  beginAtZero,
  yMin,
  yMax,
  referenceLines,
  library,
  style,
  ...rest
}: LineChartProps) {
  const seriesColor = useSeriesColor()
  const tones = useToneHex()
  const { ref, width } = useMeasuredWidth<HTMLDivElement>()
  const chartColors = useChartColorProps()
  const data = reshapeLineChartData(categories, series)
  const mantineSeries = toMantineSeries(series, seriesColor)
  const format = valueFormatter(valueSuffix, valuePrefix)
  const pointProps = showValues === true && categories.length <= 20
    ? { label: <PointLabel format={format} color={chartColors.textColor} /> }
    : undefined
  const labelRoom = { margin: pointProps ? { top: 22, right: 16 } : { right: VERTICAL_RIGHT_MARGIN } }
  // Mantine's AreaChart spreads areaProps onto two <Area>s per series on every render (an
  // invisible one for the dots, then the filled one), so label every second call only.
  const areaCalls = new Map<string, number>()
  const areaProps = pointProps && ((item: { name: string }) => {
    const n = (areaCalls.get(item.name) ?? 0) + 1
    areaCalls.set(item.name, n)
    return n % 2 === 0 ? pointProps : {}
  })
  const axis = valueAxisChartProps({
    beginAtZero,
    yMin,
    yMax,
    referenceLines,
    horizontal: false,
    labelSurface: chartColors.surfaceColor,
    tones,
  })
  const common = {
    h: height,
    data,
    dataKey: 'category',
    series: mantineSeries,
    curveType: 'linear' as LineChartCurveType,
    // The IDE draws dots only up to 20 categories; past that they merge into a smear.
    withDots: categories.length <= 20,
    withLegend: series.length > 1,
    legendProps: CHART_LEGEND_PROPS,
    valueFormatter: format,
    tooltipProps: {
      ...CHART_TOOLTIP_PROPS,
      ...(!showHoverGuide && { cursor: false }),
    },
    styles: {
      ...CHART_LEGEND_STYLES,
      legendItemName: { color: chartColors.textColor },
    },
    ...axis,
    ...categoryAxisProps(categories, width),
  }
  return (
    <div {...rest} ref={ref} style={{ width: '100%' }}>
      {fill ? (
        <AreaChart
          {...(applyLibrary({ ...common, areaProps, areaChartProps: labelRoom, style }, library) as AreaChartProps)}
        />
      ) : (
        <MantineLineChart
          {...applyLibrary({ ...common, lineProps: pointProps, lineChartProps: labelRoom, style }, library)}
        />
      )}
    </div>
  )
}

/** The IDE's point label: 12px, centered 7px above the point (Mantine's is 8px and offset). */
function PointLabel({ x, y, value, format, color }: {
  x?: number | string;
  y?: number | string;
  value?: unknown;
  format: (value: number) => string;
  color: string
}) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return null
  }
  return (
    <text x={Number(x)} y={Number(y) - 7} textAnchor="middle" fill={color} fontSize={12} fontWeight={500}>
      {format(value)}
    </text>
  )
}
