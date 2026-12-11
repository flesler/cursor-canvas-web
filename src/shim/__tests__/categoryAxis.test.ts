import { describe, expect, it } from 'vitest'
import { categoryAxisProps, fitStride, truncateLabel } from '../chart-shared'

describe('fitStride', () => {
  it('is 1 while every label fits, else the step that makes them fit', () => {
    expect(fitStride(10, 180, 18)).toBe(1)
    expect(fitStride(20, 180, 18)).toBe(2)
    expect(fitStride(21, 180, 18)).toBe(3)
    expect(fitStride(5, 0, 18)).toBe(5)
  })
})

describe('truncateLabel', () => {
  it("cuts like the IDE: max characters including the '…'", () => {
    expect(truncateLabel('Short')).toBe('Short')
    expect(truncateLabel('Exactly12chr')).toBe('Exactly12chr')
    expect(truncateLabel('September 2026 total')).toBe('September…')
    expect(truncateLabel('Enterprise self-serve', 14)).toBe('Enterprise …')
  })
})

describe('categoryAxisProps', () => {
  const labels = (categories: string[], width: number) => {
    const { xAxisProps } = categoryAxisProps(categories, width)
    const format = xAxisProps.tickFormatter as (value: unknown, index: number) => string
    return categories.map((c, i) => format(c, i))
  }

  it('shows every label when they fit and asks recharts for every tick', () => {
    expect(categoryAxisProps(['a'], 480).xAxisProps.interval).toBe(0)
    expect(labels(['Mon', 'Tue', 'Wed'], 480)).toEqual(['Mon', 'Tue', 'Wed'])
  })

  it('thins labels to fit the plot, keeping the last one', () => {
    const days = Array.from({ length: 100 }, (_, i) => `d${i + 1}`)
    const shown = labels(days, 480)
    expect(shown.filter(Boolean)).toHaveLength(10)
    expect(shown[99]).toBe('d100')
    expect(shown[98]).toBe('')
    expect(shown[89]).toBe('d90')
  })

  it('cuts long labels at 12 characters', () => {
    expect(labels(['September 2026 total'], 1280)).toEqual(['September…'])
  })

  it('ends the last label at its point when centering would clip it at the chart edge', () => {
    const anchors = (categories: string[]) => {
      const tick = categoryAxisProps(categories, 1280).xAxisProps.tick as (props: object) => { props: { textAnchor?: string; children?: string } }
      return categories.map((value, index) => tick({ index, payload: { value }, textAnchor: 'middle' }).props)
    }
    const weeks = anchors(['Nov 30', 'Dec 7'])
    expect(weeks.map(p => p.textAnchor)).toEqual(['middle', 'end'])
    expect(weeks[1].children).toBe('Dec 7')
    expect(anchors(['1', '2']).map(p => p.textAnchor)).toEqual(['middle', 'middle'])
  })
})
