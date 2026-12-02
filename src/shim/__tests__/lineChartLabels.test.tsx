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
