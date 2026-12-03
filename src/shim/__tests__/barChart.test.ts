import type { ReactElement } from 'react'
import { describe, expect, it } from 'vitest'
import { horizontalBarProps, mantineReferenceLines, staggerReferenceLines, withPerCategoryBarColors } from '../chart-shared'

const seriesColor = (tone: string | undefined, index: number) =>
  tone ?? `c${index}`

describe('withPerCategoryBarColors', () => {
  const rows = [
    { category: 'a', n: 1 },
    { category: 'b', n: 2 },
  ]

  it('colors each category of a single series', () => {
    expect(
      withPerCategoryBarColors(
        rows,
        [{ name: 'n', data: [1, 2] }],
        seriesColor,
      ),
    ).toEqual([
      { category: 'a', n: 1, color: 'c0' },
      { category: 'b', n: 2, color: 'c1' },
    ])
  })

  it('keeps series colors for a toned or multi-series chart', () => {
    expect(
      withPerCategoryBarColors(
        rows,
        [{ name: 'n', data: [1, 2], tone: 'info' }],
        seriesColor,
      ),
    ).toBe(rows)
    expect(
      withPerCategoryBarColors(
        rows,
        [
          { name: 'n', data: [1, 2] },
          { name: 'm', data: [3, 4] },
        ],
        seriesColor,
      ),
    ).toBe(rows)
  })
})

describe('horizontalBarProps', () => {
  it('draws only the value-axis grid', () => {
    expect(horizontalBarProps().gridAxis).toBe('y')
  })

  it('uses a fixed category-axis width', () => {
    expect(horizontalBarProps().yAxisProps.width).toBe(96)
  })

  it('leaves room for value labels past the bar end', () => {
    expect(horizontalBarProps(false).barChartProps.margin.right).toBe(32)
    expect(horizontalBarProps(true).barChartProps.margin.right).toBe(48)
  })

  const LONG = 'Enterprise self-serve upgrades (EMEA)'

  function tickText(props: ReturnType<typeof horizontalBarProps>): string {
    const g = props.yAxisProps.tick({ x: 0, y: 0, payload: { value: LONG } }) as ReactElement<{ children: ReactElement<{ children: [unknown, string] }> }>
    return g.props.children.props.children[1]
  }

  it('truncates long category labels at the default width', () => {
    expect(tickText(horizontalBarProps())).toBe('Enterprise …')
  })

  it('thins labels like the IDE: one per 18px row, counted back from the last', () => {
    const props = horizontalBarProps(false, { categories: 20, height: 216 })
    const shown = Array.from({ length: 20 }, (_, index) => (props.yAxisProps.tick({ x: 0, y: 0, index, payload: { value: 'x' } }) as ReactElement<{ children?: unknown }>).props.children !== undefined)
    expect(shown.filter(Boolean)).toHaveLength(10)
    expect(shown[19]).toBe(true)
    expect(shown[18]).toBe(false)
    expect(shown[1]).toBe(true)
  })

  it('shows every label when they fit', () => {
    const props = horizontalBarProps(false, { categories: 10, height: 216 })
    const hidden = Array.from({ length: 10 }, (_, index) => props.yAxisProps.tick({ x: 0, y: 0, index, payload: { value: 'x' } }) as ReactElement<{ children?: unknown }>)
      .filter(g => g.props.children === undefined)
    expect(hidden).toHaveLength(0)
  })

  it('widens the category axis with labelWidth so long labels fit', () => {
    const props = horizontalBarProps(true, { labelWidth: 260 })
    expect(props.yAxisProps.width).toBe(260)
    expect(tickText(props)).toBe(LONG)
    expect(props.barChartProps.margin.right).toBe(48)
  })
})

describe('staggerReferenceLines', () => {
  it('passes through empty input', () => {
    expect(staggerReferenceLines(undefined)).toBeUndefined()
    expect(staggerReferenceLines([])).toEqual([])
  })

  it('leaves far-apart lines on the default position', () => {
    const lines = [{ y: 10, label: 'a' }, { y: 50, label: 'b' }]
    expect(staggerReferenceLines(lines)).toEqual(lines)
  })

  it('moves close horizontal lines across the line ends, keeping input order', () => {
    const lines = [
      { y: 101, label: 'target' },
      { y: 20, label: 'floor' },
      { y: 100, label: 'avg' },
      { y: 102, label: 'p90' },
    ]
    expect(staggerReferenceLines(lines)?.map(l => [l.label, l.labelPosition])).toEqual([
      ['target', 'insideBottomLeft'],
      ['floor', undefined],
      ['avg', 'insideBottomRight'],
      ['p90', 'insideTopRight'],
    ])
  })

  it('moves close vertical lines top/bottom first, honoring minGap', () => {
    const lines = [{ x: 3, label: 'a' }, { x: 4, label: 'b' }]
    expect(staggerReferenceLines(lines)?.[1].labelPosition).toBeUndefined()
    expect(staggerReferenceLines(lines, 1)?.map(l => l.labelPosition)).toEqual(['insideTop', 'insideBottom'])
  })

  it('keeps an explicit labelPosition and staggers equal values', () => {
    const lines = [
      { y: 0, label: 'a' },
      { y: 0, label: 'b' },
      { y: 0, label: 'c', labelPosition: 'top' as const },
    ]
    expect(staggerReferenceLines(lines)?.map(l => l.labelPosition)).toEqual(['insideBottomRight', 'insideBottomLeft', 'top'])
  })

  it('is not applied to SDK reference lines', () => {
    const lines = mantineReferenceLines([{ value: 100, label: 'a' }, { value: 101, label: 'b' }], false)
    expect(lines?.every(l => l.labelPosition === undefined)).toBe(true)
  })
})
