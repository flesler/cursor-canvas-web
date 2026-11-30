import { describe, expect, it } from 'vitest'
import { valueAxisChartProps } from '../chart-shared'

describe('valueAxisChartProps', () => {
  it('keeps the SDK zero-based domain', () => {
    expect(valueAxisChartProps({})).toEqual({
      yAxisProps: { domain: [0, 'auto'] },
      referenceLines: undefined,
    })
  })

  it('honors yMin and yMax', () => {
    expect(valueAxisChartProps({ yMin: 5, yMax: 50 }).yAxisProps).toEqual({
      domain: [5, 50],
    })
  })

  it('targets the X axis on horizontal bars', () => {
    const axis = valueAxisChartProps({ horizontal: true })
    expect(axis.xAxisProps).toEqual({ domain: [0, 'auto'] })
    expect(axis.yAxisProps).toBeUndefined()
  })

  it('omits a domain on stacked charts', () => {
    expect(valueAxisChartProps({ stacked: true })).toEqual({ referenceLines: undefined })
  })
})
