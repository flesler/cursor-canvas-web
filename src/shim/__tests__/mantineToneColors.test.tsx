import { afterEach, describe, expect, it } from 'vitest'
import { LineChart } from 'cursor/canvas'
import { renderWithProvider } from '../../test/render'
import { createMantineThemeFromHost } from '../canvas-mantine-root'
import { resolveThemeForColorScheme } from '../host-tokens'
import { resolveToneHex, toneHex } from '../theme'

describe('Mantine theme tone colors', () => {
  afterEach(() => {
    delete (window as Window & { __cursorCanvas?: unknown }).__cursorCanvas
  })

  it('registers each tone as a Mantine color with the cursor tone hex', () => {
    const colors = createMantineThemeFromHost(resolveThemeForColorScheme('light')).colors ?? {}
    for (const [tone, hex] of Object.entries(toneHex)) {
      expect(colors[tone]?.[6]).toBe(hex)
    }
  })

  it('follows the Grok palette so library patches can say color: "warning"', () => {
    (window as Window & { __cursorCanvas?: { state: { theme: object } } }).__cursorCanvas = {
      state: { theme: { kind: 'dark', brand: 'grok' } },
    }
    const host = resolveThemeForColorScheme('dark')
    const colors = createMantineThemeFromHost(host).colors ?? {}
    const tones = resolveToneHex(host.brand, host.chart.palette)
    expect(colors.warning?.[6]).toBe(tones.warning)
    expect(colors.warning?.[6]).not.toBe(toneHex.warning)
  })

  it('resolves a tone name on a library reference line to that tone', () => {
    const { container } = renderWithProvider(
      <LineChart categories={['a', 'b', 'c']} series={[{ name: 'S', data: [1, 2, 3] }]} library={p => ({ referenceLines: [...(p.referenceLines ?? []), { x: 'b', color: 'warning' }] })} />,
    )
    const stroke = container.querySelector('.recharts-reference-line line')?.getAttribute('stroke') ?? ''
    expect(stroke).toBe('var(--mantine-color-warning-filled)')
    const css = [...document.querySelectorAll('style')].map(s => s.textContent).join('')
    expect(css).toContain(`--mantine-color-warning-6: ${toneHex.warning}`)
    expect(css).toMatch(/--mantine-color-warning-filled: var\(--mantine-color-warning-\d\)/)
  })
})
