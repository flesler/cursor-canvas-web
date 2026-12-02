import type { ComponentType } from 'react'
import * as Shim from 'cursor/canvas'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProvider } from '../../test/render'
import type * as SdkModule from '../../vendor/canvas-sdk/index'

type Sdk = typeof SdkModule

type ComponentName = {
  [K in keyof Sdk]: K extends Capitalize<K>
    ? Sdk[K] extends (props: never) => unknown ? K : never
    : never
}[keyof Sdk]

type PropsOf<C> = C extends (props: infer P) => unknown ? P : never

type RequiredKeys<T> = {
  [K in keyof T]-?: object extends Pick<T, K> ? never : K
}[keyof T]

/**
 * Exactly the SDK's required props. Typed against the vendored SDK, so a new
 * component needs an entry and a prop the SDK makes optional becomes an
 * excess property, which keeps each component rendered with nothing else.
 */
const MINIMAL = {
  BarChart: {},
  Button: {},
  Callout: {},
  Card: {},
  CardBody: {},
  CardHeader: {},
  Checkbox: {},
  Code: {},
  CollapsibleSection: { title: 'Section' },
  DiffStats: {},
  DiffView: {},
  Divider: {},
  Grid: { columns: 2 },
  H1: {},
  H2: {},
  H3: {},
  IconButton: { children: 'x' },
  LineChart: {},
  Link: { href: '#' },
  PieChart: {},
  Pill: {},
  Row: {},
  Select: {},
  Spacer: {},
  Stack: {},
  Stat: { value: 1, label: 'Stat' },
  Swatch: { color: 'blue' },
  Table: {},
  Text: {},
  TextArea: {},
  TextInput: {},
  TodoList: {},
  TodoListCard: {},
  Toggle: {},
  UsageBar: { total: 1, segments: [] },
} satisfies { [K in ComponentName]: Pick<PropsOf<Sdk[K]>, RequiredKeys<PropsOf<Sdk[K]>>> }

let consoleErrors: unknown[][] = []

beforeEach(() => {
  consoleErrors = []
  vi.spyOn(console, 'error').mockImplementation((...args) => {
    consoleErrors.push(args)
  })
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('every SDK component renders with only its required props', () => {
  for (const [name, props] of Object.entries(MINIMAL) as [ComponentName, object][]) {
    it(name, () => {
      const Component = Shim[name] as ComponentType<object>
      renderWithProvider(<Component {...props} />)
      expect(consoleErrors).toEqual([])
    })
  }
})

describe('SDK functions accept their optional inputs omitted', () => {
  it('computeDAGLayout({})', () => {
    expect(Shim.computeDAGLayout({}).nodes).toEqual([])
  })
})
