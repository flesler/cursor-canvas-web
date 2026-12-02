/**
 * Number and date formatting that data-heavy report canvases keep rewriting.
 * Output is `en-US` so a canvas renders the same text on every machine;
 * non-finite numbers (a ratio over zero) render as `—`.
 */

const LOCALE = 'en-US'
const MISSING = '—'

const numberFormats = new Map<string, Intl.NumberFormat>()

function numberFormat(options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = JSON.stringify(options)
  let nf = numberFormats.get(key)
  if (!nf) {
    nf = new Intl.NumberFormat(LOCALE, options)
    numberFormats.set(key, nf)
  }
  return nf
}

/** Ratio as a percent: `pct(0.123)` → `'12.3%'`, `pct(0.5, 0)` → `'50%'`. */
export function pct(ratio: number, digits = 1): string {
  if (!Number.isFinite(ratio)) {
    return MISSING
  }
  return numberFormat({
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(ratio)
}

/**
 * Signed difference between two ratios in percentage points:
 * `pctDelta(0.023)` → `'+2.3 pp'`, `pctDelta(-0.01)` → `'-1.0 pp'`, zero → `'0.0 pp'`.
 */
export function pctDelta(ratioDelta: number, digits = 1): string {
  if (!Number.isFinite(ratioDelta)) {
    return MISSING
  }
  const points = numberFormat({
    signDisplay: 'exceptZero',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(ratioDelta * 100)
  return `${points} pp`
}

/** Short magnitude: `950` → `'950'`, `1234` → `'1.2k'`, `3_400_000` → `'3.4M'`. */
export function compactNumber(value: number, digits = 1): string {
  if (!Number.isFinite(value)) {
    return MISSING
  }
  return numberFormat({
    notation: 'compact',
    maximumFractionDigits: digits,
  }).format(value).replace('K', 'k')
}

export type DurationUnit = 'ms' | 's' | 'min' | 'h' | 'd'

const MS_PER: Record<DurationUnit, number> = {
  ms: 1,
  s: 1_000,
  min: 60_000,
  h: 3_600_000,
  d: 86_400_000,
}

/**
 * Human duration picking the largest fitting unit:
 * `duration(0.65, 'h')` → `'39 min'`, `duration(1.1, 'h')` → `'1.1 h'`,
 * `duration(2.3 * 86_400_000)` → `'2.3 d'`. Seconds and minutes are whole;
 * hours and days keep one decimal. `unit` is the unit of `value` (default ms).
 */
export function duration(value: number, unit: DurationUnit = 'ms'): string {
  if (!Number.isFinite(value)) {
    return MISSING
  }
  const ms = Math.abs(value * MS_PER[unit])
  const sign = value < 0 ? '-' : ''
  const whole = numberFormat({ maximumFractionDigits: 0 })
  const tenth = numberFormat({ maximumFractionDigits: 1 })
  // Pick the unit by the rounded amount, so 59.7 min reads `1 h`, not `60 min`.
  if (Math.round(ms) < MS_PER.s) {
    return `${sign}${whole.format(ms)} ms`
  }
  if (Math.round(ms / MS_PER.s) < 60) {
    return `${sign}${whole.format(ms / MS_PER.s)} s`
  }
  if (Math.round(ms / MS_PER.min) < 60) {
    return `${sign}${whole.format(ms / MS_PER.min)} min`
  }
  if (Math.round(ms / MS_PER.h * 10) / 10 < 24) {
    return `${sign}${tenth.format(ms / MS_PER.h)} h`
  }
  return `${sign}${tenth.format(ms / MS_PER.d)} d`
}

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/

/**
 * Calendar date of an ISO string, formatted as written: `'2026-11-30'` → `'Nov 30, 2026'`
 * in every time zone. `new Date('2026-11-30')` is UTC midnight, which local
 * formatting west of UTC shows as Nov 29. A date-time string uses its date part.
 * Returns the input unchanged when it does not start with `YYYY-MM-DD`.
 */
export function formatIsoDate(
  iso: string,
  options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' },
): string {
  const match = ISO_DATE.exec(iso)
  if (!match) {
    return iso
  }
  const [, y, m, d] = match
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)))
  return new Intl.DateTimeFormat(LOCALE, { ...options, timeZone: 'UTC' }).format(date)
}

const dayKeyFormats = new Map<string, Intl.DateTimeFormat>()

/**
 * `YYYY-MM-DD` of the local day `timestamp` falls on in the IANA `timeZone`
 * (default: the viewer's), for grouping events by day:
 * `dayKey('2026-12-01T02:00:00Z', 'America/New_York')` → `'2026-11-30'`.
 */
export function dayKey(timestamp: number | string | Date, timeZone?: string): string {
  const zone = timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone
  let dtf = dayKeyFormats.get(zone)
  if (!dtf) {
    dtf = new Intl.DateTimeFormat('en-CA', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
    dayKeyFormats.set(zone, dtf)
  }
  const parts = dtf.formatToParts(new Date(timestamp))
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find(p => p.type === type)?.value ?? ''
  return `${part('year')}-${part('month')}-${part('day')}`
}
