import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import * as extend from '../../extend'
import * as format from '../../extend/format'
import * as applyLibrary from '../applyLibrary'
import { renderWithProvider } from '../../test/render'
import { BarChart } from '../bar-chart'
import * as chartShared from '../chart-shared'
import { LineChart } from '../line-chart'
import * as pieChart from '../pie-chart'
import * as theme from '../theme'
import * as useTokens from '../use-tokens'

/** Browser-normalized CSS color, so hex and `rgb()` compare equal. */
function css(color: string): string {
  const el = document.createElement('span')
  el.style.color = color
  return el.style.color
}

function legendSwatches(container: HTMLElement): string[] {
  return [...container.querySelectorAll<HTMLElement>(
    '[class*="ChartLegend-legend"] [class*="ColorSwatch-colorOverlay"]',
  )].map(el => el.style.backgroundColor)
}

function legendNameColors(container: HTMLElement): string[] {
  return [...container.querySelectorAll<HTMLElement>(
    '[class*="ChartLegend-legendItemName"]',
  )].map(el => el.style.color)
}

type Probe = {
  theme: extend.ShimHostTheme;
  seriesColor: ReturnType<typeof extend.useSeriesColor>;
  chartColors: ReturnType<typeof extend.useChartColorProps>
}

function probeHooks(scheme: 'light' | 'dark'): Probe {
  const out = {} as Probe
  function HookProbe() {
    out.theme = extend.useHostTheme()
    out.seriesColor = extend.useSeriesColor()
    out.chartColors = extend.useChartColorProps()
    return null
  }
  renderWithProvider(<HookProbe />, scheme)
  return out
}

describe('@flesler/cursor-canvas-web/extend', () => {
  it('re-exports the same values the wrappers import', () => {
    const sources: Record<string, unknown>[] = [chartShared, theme, useTokens, pieChart, format, applyLibrary]
    const runtime = Object.entries(extend)
    expect(runtime.length).toBeGreaterThan(0)
    for (const [name, value] of runtime) {
      expect(sources.some(mod => mod[name] === value), name).toBe(true)
    }
  })

  it.each(['light', 'dark'] as const)('series colors match what a BarChart renders (%s)', (scheme) => {
    const { theme: host, seriesColor } = probeHooks(scheme)
    const tones = extend.resolveToneHex(host.brand, host.chart.palette)
    expect(host.chart.sequence).toBe(
      host.brand === 'grok' ? extend.chartColorSequenceGrok : extend.chartColorSequence,
    )
    const { container } = renderWithProvider(
      <BarChart
        categories={['a', 'b']}
        series={[
          { name: 'toned', data: [1, 2], tone: 'success' },
          { name: 'first', data: [3, 4] },
          { name: 'second', data: [5, 6] },
        ]}
      />,
      scheme,
    )
    expect(legendSwatches(container)).toEqual([
      css(tones.success),
      css(seriesColor(undefined, 1)),
      css(host.chart.sequence[2]),
    ])
  })

  it.each(['info', 'danger', 'warning', 'neutral'] as const)(
    'cursor brand LineChart tone %s matches toneHex',
    (tone) => {
      const { container } = renderWithProvider(
        <LineChart
          categories={['a', 'b']}
          series={[
            { name: 'a', data: [1, 2], tone },
            { name: 'b', data: [2, 1], tone: 'success' },
          ]}
        />,
      )
      expect(legendSwatches(container)).toEqual([
        css(extend.toneHex[tone]),
        css(extend.toneHex.success),
      ])
    },
  )

  it('grok brand resolves chart tones from chart.palette', () => {
    type Bridge = Window & { __cursorCanvas?: { state: { theme: object } } }
    const win = window as Bridge
    const prev = win.__cursorCanvas
    win.__cursorCanvas = {
      state: { theme: { kind: 'light', brand: 'grok' } },
    }
    try {
      const { container } = renderWithProvider(
        <LineChart
          categories={['a', 'b']}
          series={[
            { name: 'ok', data: [1, 2], tone: 'success' },
            { name: 'other', data: [2, 1] },
          ]}
        />,
        'light',
      )
      expect(legendSwatches(container)[0]).toBe(css(extend.chartPaletteGrok.green))
      expect(css(extend.chartPaletteGrok.green)).not.toBe(css(extend.toneHex.success))
    } finally {
      win.__cursorCanvas = prev
    }
  })

  it('legend text color matches useChartColorProps', () => {
    const { chartColors, theme: host } = probeHooks('light')
    expect(chartColors.textColor).toBe(host.text.primary)
    const { container } = renderWithProvider(
      <BarChart
        categories={['a']}
        series={[{ name: 'x', data: [1] }, { name: 'y', data: [2] }]}
      />,
      'light',
    )
    expect(legendNameColors(container)).toEqual([
      css(chartColors.textColor),
      css(chartColors.textColor),
    ])
  })

  it('reference lines use toneHex, on x for horizontal bars', () => {
    expect(extend.mantineReferenceLines([{ value: 3, label: 'Goal', tone: 'danger' }], true)).toEqual([
      { x: 3, label: 'Goal', color: extend.toneHex.danger },
    ])
    expect(extend.mantineReferenceLines([{ value: 5 }], false)).toEqual([
      { y: 5, label: undefined, color: extend.toneHex.neutral },
    ])
  })

  it('PieChartLegend renders slice colors, percents, and highlight', () => {
    const onHighlight = vi.fn()
    const items = [
      { name: 'Web', color: extend.toneHex.info, value: 3 },
      { name: 'API', color: extend.chartColorSequence[1], value: 1 },
    ]
    const { container } = renderWithProvider(
      <extend.PieChartLegend items={items} onHighlight={onHighlight} />,
    )
    expect(screen.getByText('Web 75%')).toBeInTheDocument()
    expect(screen.getByText('API 25%')).toBeInTheDocument()
    expect(legendSwatches(container)).toEqual(items.map(i => css(i.color)))
    fireEvent.mouseEnter(screen.getByText('Web 75%'))
    expect(onHighlight).toHaveBeenCalledWith('Web')
  })
})
