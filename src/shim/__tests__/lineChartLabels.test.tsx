import { LineChart } from 'cursor/canvas'
import { describe, expect, it } from 'vitest'
import { renderWithProvider } from '../../test/render'

const categories = ['a', 'b', 'c']
const series = [{ name: 'S', data: [11, 22, 33] }]

/** Recharts portals labels into z-index layers, so match the label's attributes (Mantine's own label is font-size 8). */
function pointLabels(container: HTMLElement): SVGTextElement[] {
  return [...container.querySelectorAll<SVGTextElement>('text[font-weight="500"], text[font-size="8"]')]
}

describe('LineChart point labels', () => {
  it('are off by default, like the IDE', () => {
    const { container } = renderWithProvider(<LineChart categories={categories} series={series} />)
    expect(container.querySelector('.recharts-line')).not.toBeNull()
    expect(pointLabels(container)).toEqual([])
  })

  it('draw at the IDE size with showValues', () => {
    const { container } = renderWithProvider(<LineChart categories={categories} series={series} showValues valueSuffix="ms" />)
    const labels = pointLabels(container)
    expect(labels.map(t => t.textContent)).toEqual(['11ms', '22ms', '33ms'])
    expect(labels.every(t => t.getAttribute('font-size') === '12' && t.getAttribute('text-anchor') === 'middle')).toBe(true)
  })

  it('draw once per point on a filled chart', () => {
    const { container } = renderWithProvider(<LineChart categories={categories} series={series} showValues fill />)
    expect(pointLabels(container).map(t => t.textContent)).toEqual(['11', '22', '33'])
  })

  it('show dotted series names in full in the legend', () => {
    const { getByText } = renderWithProvider(
      <LineChart categories={categories} series={[{ name: 'Rspack 1.3.9', data: [1, 2, 3] }, { name: 'Rspack 2.2.6', data: [2, 3, 4] }]} />,
    )
    expect(getByText('Rspack 1.3.9')).toBeInTheDocument()
    expect(getByText('Rspack 2.2.6')).toBeInTheDocument()
  })

  it('stay off past 20 categories even with showValues', () => {
    const many = Array.from({ length: 21 }, (_, i) => `c${i}`)
    const { container } = renderWithProvider(<LineChart categories={many} series={[{ name: 'S', data: many.map((_, i) => i) }]} showValues />)
    expect(container.querySelector('.recharts-line')).not.toBeNull()
    expect(pointLabels(container)).toEqual([])
  })
})

describe('reference labels', () => {
  it('does not paint opaque rects over the plot on multi-series charts', () => {
    const weeks = Array.from({ length: 12 }, (_, i) => `W${i + 1}`)
    const { container } = renderWithProvider(
      <LineChart
        categories={weeks}
        series={[
          { name: 'A', data: weeks.map((_, i) => 10 + i) },
          { name: 'B', data: weeks.map((_, i) => 4 + i) },
        ]}
        referenceLines={[
          { value: 14, label: 'Avg A', tone: 'neutral' },
          { value: 10, label: 'Avg B', tone: 'warning' },
          { value: 18, label: 'Target', tone: 'success' },
        ]}
      />,
    )
    for (const group of container.querySelectorAll('.recharts-reference-line')) {
      expect(group.querySelector('rect')).toBeNull()
    }
  })

  it('draw as a halo on the editor background at the line end, like the IDE', () => {
    const { container } = renderWithProvider(<LineChart categories={categories} series={series} referenceLines={[{ value: 20, label: 'Goal' }]} />)
    const text = [...container.querySelectorAll('text')].find(t => t.textContent === 'Goal')
    expect(text?.getAttribute('text-anchor')).toBe('end')
    expect(text?.getAttribute('font-size')).toBe('12')
    expect(text?.getAttribute('paint-order')).toBe('stroke')
    expect(Number(text?.getAttribute('stroke-width'))).toBeGreaterThanOrEqual(3)
    expect(text?.previousElementSibling?.tagName.toLowerCase()).not.toBe('rect')
  })
})

describe('LineChart dots', () => {
  const dots = (container: HTMLElement) => container.querySelectorAll('.recharts-line-dot, .recharts-area-dot').length

  it('draw up to 20 categories, like the IDE', () => {
    const { container } = renderWithProvider(<LineChart categories={categories} series={series} />)
    expect(dots(container)).toBe(3)
  })

  it('honors library withDots over the shim default', () => {
    const { container } = renderWithProvider(
      <LineChart categories={categories} series={series} library={{ withDots: false }} />,
    )
    expect(container.querySelector('.recharts-curve')).not.toBeNull()
    expect(dots(container)).toBe(0)
  })

  it('are hidden past 20 categories', () => {
    const many = Array.from({ length: 21 }, (_, i) => `c${i}`)
    for (const fill of [false, true]) {
      const { container } = renderWithProvider(<LineChart categories={many} series={[{ name: 'S', data: many.map((_, i) => i) }]} fill={fill} />)
      expect(container.querySelector('.recharts-curve')).not.toBeNull()
      expect(dots(container)).toBe(0)
    }
  })
})
