import type { LineChartCurveType } from '@mantine/charts'
import { AreaChart, LineChart as MantineLineChart } from '@mantine/charts'
import '@mantine/charts/styles.css'
import type { LineChartProps } from '../superset/index'
import { CHART_LEGEND_PROPS, CHART_LEGEND_STYLES, CHART_TOOLTIP_PROPS, reshapeLineChartData, toMantineSeries, useChartColorProps, useSeriesColor, valueAxisChartProps, valueFormatter } from './chart-shared'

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
  style,
  ...rest
}: LineChartProps) {
  const seriesColor = useSeriesColor()
  const chartColors = useChartColorProps()
  const data = reshapeLineChartData(categories, series)
  const mantineSeries = toMantineSeries(series, seriesColor)
  const axis = valueAxisChartProps({
    beginAtZero,
    yMin,
    yMax,
    referenceLines,
    horizontal: false,
  })
  const common = {
    h: height,
    data,
    dataKey: 'category',
    series: mantineSeries,
    curveType: 'linear' as LineChartCurveType,
    withLegend: series.length > 1,
    legendProps: CHART_LEGEND_PROPS,
    valueFormatter: valueFormatter(valueSuffix, valuePrefix),
    withPointLabels: showValues ?? categories.length <= 20,
    tooltipProps: {
      ...CHART_TOOLTIP_PROPS,
      ...(!showHoverGuide && { cursor: false }),
    },
    styles: {
      ...CHART_LEGEND_STYLES,
      legendItemName: { color: chartColors.textColor },
    },
    ...axis,
  }
  return (
    <div {...rest} style={{ width: '100%' }}>
      {fill ? (
        <AreaChart {...common} style={style} />
      ) : (
        <MantineLineChart {...common} style={style} />
      )}
    </div>
  )
}
