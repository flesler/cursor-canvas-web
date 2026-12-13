import { Group, Divider as MantineDivider, Stack as MantineStack } from '@mantine/core'
import type { DividerProps, GridProps, RowProps, StackProps } from '../../superset/shim-props.js'
import { applyLibrary } from '../applyLibrary'

export function Stack({ children, gap, style, library, ...rest }: StackProps) {
  return (
    <MantineStack {...applyLibrary({ ...rest, gap, style }, library)}>
      {children}
    </MantineStack>
  )
}

const FLEX: Record<string, string> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  stretch: 'stretch',
  'space-between': 'space-between',
}

export function Row({
  children,
  gap,
  align = 'center',
  justify = 'start',
  wrap = false,
  style,
  library,
  ...rest
}: RowProps) {
  return (
    <Group
      {...applyLibrary({
        ...rest,
        gap,
        align: FLEX[align],
        justify: FLEX[justify],
        wrap: wrap ? 'wrap' : 'nowrap',
        style,
      }, library)}
    >
      {children}
    </Group>
  )
}

export function Spacer() {
  return <div style={{ flex: 1 }} />
}

export function Grid({ children, columns, gap = 16, align, style, library, ...rest }: GridProps) {
  const gridTemplateColumns =
    typeof columns === 'number'
      ? `repeat(${columns}, minmax(0, 1fr))`
      : columns
  return (
    <div
      {...applyLibrary({
        ...rest,
        style: {
          display: 'grid',
          gridTemplateColumns,
          gap,
          alignItems: align,
          ...style,
        },
      }, library)}
    >
      {children}
    </div>
  )
}

export function Divider({ style, library, ...rest }: DividerProps) {
  return <MantineDivider {...applyLibrary({ ...rest, style }, library)} />
}