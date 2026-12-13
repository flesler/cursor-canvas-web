import { ChartLegend, PieChart as MantinePieChart } from '@mantine/charts'
import '@mantine/charts/styles.css'
import { lazy, Suspense, useState } from 'react'
import type { PieChartProps } from '../superset/shim-props.js'
import { applyLibrary } from './applyLibrary'
import { useSeriesColor } from './chart-shared'
import { useHostTheme } from './use-tokens'

const PieDonutChart = lazy(() =>
  import('./pie-donut.js').then(m => ({ default: m.PieDonutChart })),
)

const PIE_START_ANGLE = 180
const PIE_END_ANGLE = 540

function formatPieSlicePercent(value: number, total: number): string {
  if (total <= 0) {
    return '0%'
  }
  const percent = (value / total) * 100
  if (percent < 10 && Math.abs(percent - Math.round(percent)) > 0.05) {
    return `${percent.toFixed(1)}%`
  }
  return `${Math.round(percent)}%`
}

function pieLegendPayload(
  items: { name: string; color: string }[],
): Record<string, unknown>[] {
  return items.map(item => ({
    dataKey: item.name,
    value: item.name,
    color: item.color,
    type: 'circle',
  }))
}

function pieLegendSeries(
  items: { name: string; color: string; value: number }[],
  total: number,
) {
  return items.map(item => ({
    name: item.name,
    color: item.color,
    label: `${item.name} ${formatPieSlicePercent(item.value, total)}`,
  }))
}

/** Legend under a pie: one row per slice with its share of the total. */
export function PieChartLegend({ items, onHighlight }: {
  items: { name: string; color: string; value: number }[];
  onHighlight: (name: string | null) => void
}) {
  const theme = useHostTheme()
  const total = items.reduce((sum, row) => sum + row.value, 0)
  return (
    <ChartLegend
      payload={pieLegendPayload(items)}
      series={pieLegendSeries(items, total)}
      legendPosition="bottom"
      centered
      onHighlight={onHighlight}
      mt="sm"
      w="100%"
      styles={{
        legend: {
          justifyContent: 'center',
          gap: 12,
          color: theme.text.primary,
        },
        legendItemName: {
          color: theme.text.primary,
        },
      }}
    />
  )
}

export function PieChart({ data = [], size = 200, donut, style, library, ...rest }: PieChartProps) {
  const [highlighted, setHighlighted] = useState<string | null>(null)
  const seriesColor = useSeriesColor()
  const mantineData = data.map((point, index) => ({
    name: point.label,
    value: point.value,
    color: seriesColor(point.tone, index),
  }))
  const pieAngles = {
    startAngle: PIE_START_ANGLE,
    endAngle: PIE_END_ANGLE,
  }
  const pieCellProps = (name: string) => ({
    opacity:
      highlighted === null || highlighted === name ? 1 : 0.35,
  })
  const chart = donut ? (
    <Suspense fallback={null}>
      <PieDonutChart
        data={mantineData}
        size={size}
        highlighted={highlighted}
        library={library}
      />
    </Suspense>
  ) : (
    <MantinePieChart
      {...applyLibrary({
        data: mantineData,
        size,
        withTooltip: true,
        withLabelsLine: false,
        cellProps: (cell: { name: string }) => pieCellProps(cell.name),
        ...pieAngles,
      }, library)}
    />
  )
  return (
    <div
      {...rest}
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        ...style,
      }}
    >
      <div
        style={{
          width: '100%',
          height: size,
          minHeight: size,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {chart}
      </div>
      <PieChartLegend items={mantineData} onHighlight={setHighlighted} />
    </div>
  )
}
