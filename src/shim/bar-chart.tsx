import { BarChart as MantineBarChart } from '@mantine/charts'
import '@mantine/charts/styles.css'
import type { BarChartProps } from '../superset/index'
import { applyLibrary } from './applyLibrary'
import { barValueLabelProps, categoryAxisProps, CHART_LEGEND_PROPS, CHART_LEGEND_STYLES, CHART_TOOLTIP_PROPS, defaultShowBarValues, horizontalBarProps, horizontalBarValueLabelProps, reshapeLineChartData, toMantineSeries, useChartColorProps, useMeasuredWidth, VERTICAL_RIGHT_MARGIN, useSeriesColor, useToneHex, valueAxisChartProps, valueFormatter, verticalBarLabelProps, withPerCategoryBarColors } from './chart-shared'

export function BarChart({
  categories = [],
  series = [],
  height = 240,
  stacked,
  horizontal,
  normalized,
  valueSuffix,
  valuePrefix,
  showValues,
  beginAtZero,
  yMin,
  yMax,
  referenceLines,
  style,
  library,
  ...rest
}: BarChartProps) {
  const seriesColor = useSeriesColor()
  const tones = useToneHex()
  const { ref, width } = useMeasuredWidth<HTMLDivElement>()
  const chartColors = useChartColorProps()
  const data = withPerCategoryBarColors(
    reshapeLineChartData(categories, series),
    series,
    seriesColor,
  )
  const type = normalized ? 'percent' : stacked ? 'stacked' : 'default'
  const axis = valueAxisChartProps({
    beginAtZero,
    yMin,
    yMax,
    referenceLines,
    horizontal,
    stacked,
    normalized,
    labelSurface: chartColors.surfaceColor,
    tones,
  })
  const withBarValueLabel =
    !stacked &&
    !normalized &&
    defaultShowBarValues(showValues, series, categories)
  const barProps = horizontalBarProps(withBarValueLabel, { categories: categories.length, height })
  // The IDE draws a vertical line's label chip above the plot, so leave it a row.
  const chipRoom = referenceLines?.some(line => line.label)
    ? { ...barProps, barChartProps: { margin: { ...barProps.barChartProps.margin, top: 18 } } }
    : barProps
  return (
    <div {...rest} ref={ref} style={{ width: '100%' }}>
      <MantineBarChart
        {...applyLibrary({
          h: height,
          data,
          dataKey: 'category',
          series: toMantineSeries(series, seriesColor),
          type,
          orientation: horizontal ? 'vertical' : 'horizontal',
          withLegend: series.length > 1,
          legendProps: CHART_LEGEND_PROPS,
          tooltipProps: CHART_TOOLTIP_PROPS,
          valueFormatter: valueFormatter(valueSuffix, valuePrefix),
          withBarValueLabel,
          ...(withBarValueLabel
            ? {
              valueLabelProps: horizontal
                ? horizontalBarValueLabelProps(chartColors.barLabelColor)
                : barValueLabelProps(chartColors.barLabelColor),
            }
            : {}),
          ...(horizontal
            ? chipRoom
            : withBarValueLabel
              ? verticalBarLabelProps()
              : { barChartProps: { margin: { right: VERTICAL_RIGHT_MARGIN } } }),
          styles: {
            ...CHART_LEGEND_STYLES,
            legendItemName: { color: chartColors.textColor },
          },
          ...axis,
          ...(!horizontal && categoryAxisProps(categories, width)),
          style,
        }, library)}
      />
    </div>
  )
}
