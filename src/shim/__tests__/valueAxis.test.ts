import { describe, expect, it } from 'vitest'
import { formatValue, VALUE_AXIS_WIDTH, valueAxisChartProps } from '../chart-shared'

describe('valueAxisChartProps', () => {
  it('keeps the SDK zero-based domain', () => {
    expect(valueAxisChartProps({})).toMatchObject({
      yAxisProps: { domain: [0, 'auto'] },
      referenceLines: undefined,
    })
  })

  it('honors yMin and yMax', () => {
    expect(valueAxisChartProps({ yMin: 5, yMax: 50 }).yAxisProps).toMatchObject({
      domain: [5, 50],
    })
  })

  it('targets the X axis on horizontal bars', () => {
    const axis = valueAxisChartProps({ horizontal: true })
    expect(axis.xAxisProps).toEqual({ domain: [0, 'auto'] })
    expect(axis.yAxisProps).toBeUndefined()
  })

  it('omits a domain on stacked charts', () => {
    expect(valueAxisChartProps({ stacked: true }).yAxisProps).not.toHaveProperty('domain')
  })

  it('draws the IDE value axis: a fixed 48px gutter with no tick marks', () => {
    for (const opts of [{}, { stacked: true }]) {
      expect(valueAxisChartProps(opts).yAxisProps).toMatchObject({ width: VALUE_AXIS_WIDTH, tickLine: false })
    }
    expect(VALUE_AXIS_WIDTH).toBe(48)
  })
})

describe('formatValue', () => {
  it('abbreviates like the IDE', () => {
    expect([100000, 16000, 1500, 12_500_000, 2_000_000, 3.7183, 10.67, 0.5, 42, -4000].map(formatValue))
      .toEqual(['100K', '16K', '1.5K', '13M', '2M', '3.72', '10.7', '0.5', '42', '-4K'])
  })
})
