/**
 * Type-only checks on `src/superset/index.d.ts`.
 */
import type * as Superset from '../superset/index'
import type { BarChartProps, RowProps, StackProps } from '../superset/index'

/** SDK exports pass through the `export *`. */
export type SdkPassthrough = [typeof Superset.Stack, Superset.ChartSeries]

export const rowDomPassthrough: RowProps = {
  children: null,
  className: 'hide-for-pdf',
  title: 'Metrics row',
  id: 'metrics',
  role: 'group',
  hidden: false,
  'data-testid': 'row',
}

export const stackDomPassthrough: StackProps = {
  children: null,
  className: 'stack',
  'aria-label': 'Metrics',
}

export const barChartHost: BarChartProps = {
  categories: [],
  series: [],
  className: 'chart',
  title: 'Latency',
}
