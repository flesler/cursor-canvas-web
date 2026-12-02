import { describe, expect, it } from 'vitest'
import { compactNumber, dayKey, duration, formatIsoDate, pct, pctDelta } from '../../extend/format'

describe('pct', () => {
  it('formats ratios with fixed digits', () => {
    expect(pct(0.123)).toBe('12.3%')
    expect(pct(0.5, 0)).toBe('50%')
    expect(pct(1.2345, 2)).toBe('123.45%')
    expect(pct(0)).toBe('0.0%')
  })

  it('renders non-finite ratios as a dash', () => {
    expect(pct(Number.NaN)).toBe('—')
    expect(pct(1 / 0)).toBe('—')
  })
})

describe('pctDelta', () => {
  it('signs percentage points', () => {
    expect(pctDelta(0.023)).toBe('+2.3 pp')
    expect(pctDelta(-0.01)).toBe('-1.0 pp')
    expect(pctDelta(0)).toBe('0.0 pp')
    expect(pctDelta(0.12345, 2)).toBe('+12.35 pp')
  })
})

describe('compactNumber', () => {
  it('abbreviates thousands and millions', () => {
    expect(compactNumber(950)).toBe('950')
    expect(compactNumber(1234)).toBe('1.2k')
    expect(compactNumber(3_400_000)).toBe('3.4M')
    expect(compactNumber(2_500_000_000)).toBe('2.5B')
    expect(compactNumber(-1500)).toBe('-1.5k')
    expect(compactNumber(1234, 0)).toBe('1k')
  })
})

describe('duration', () => {
  it('picks the largest fitting unit', () => {
    expect(duration(0.65, 'h')).toBe('39 min')
    expect(duration(1.1, 'h')).toBe('1.1 h')
    expect(duration(2.3 * 86_400_000)).toBe('2.3 d')
    expect(duration(450)).toBe('450 ms')
    expect(duration(42_000)).toBe('42 s')
    expect(duration(1, 'h')).toBe('1 h')
    expect(duration(90, 's')).toBe('2 min')
    expect(duration(-30, 'min')).toBe('-30 min')
  })

  it('switches unit when rounding would reach the next one', () => {
    expect(duration(59.7, 'min')).toBe('1 h')
    expect(duration(59.6, 's')).toBe('1 min')
    expect(duration(23.97, 'h')).toBe('1 d')
  })
})

describe('formatIsoDate', () => {
  it('keeps the written calendar date west of UTC', () => {
    const naive = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'America/Los_Angeles',
    }).format(new Date('2026-11-30'))
    expect(naive).toBe('Nov 29')
    expect(formatIsoDate('2026-11-30')).toBe('Nov 30, 2026')
    expect(formatIsoDate('2026-01-01T23:30:00-08:00')).toBe('Jan 1, 2026')
  })

  it('accepts Intl options and passes through non-dates', () => {
    expect(formatIsoDate('2026-11-30', { weekday: 'short', month: 'long', day: 'numeric' })).toBe('Mon, November 30')
    expect(formatIsoDate('last week')).toBe('last week')
  })
})

describe('dayKey', () => {
  it('groups by the local day in the given time zone', () => {
    const ts = '2026-12-01T02:00:00Z'
    expect(dayKey(ts, 'UTC')).toBe('2026-12-01')
    expect(dayKey(ts, 'America/New_York')).toBe('2026-11-30')
    expect(dayKey(Date.parse(ts), 'Asia/Tokyo')).toBe('2026-12-01')
    expect(dayKey(new Date('2026-03-08T07:30:00Z'), 'America/Los_Angeles')).toBe('2026-03-07')
  })

  it('defaults to the viewer time zone', () => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
    expect(dayKey(0)).toBe(dayKey(0, zone))
  })
})
