import { Alert, Badge, Text as MantineText } from '@mantine/core'
import type { CalloutProps, PillProps, StatProps } from '../../superset/shim-props.js'
import { toneColor } from '../theme'
import { useHostTheme } from '../use-tokens'
import { applyLibrary } from '../applyLibrary'
import { useToneHex } from '../chart-shared'

export function Stat({ value, label, tone, style, library, ...rest }: StatProps) {
  const host = useHostTheme()
  const tones = useToneHex()
  return (
    <div {...applyLibrary({ ...rest, style }, library)}>
      <MantineText
        fz={22}
        fw={700}
        lh={1.2}
        data-canvas-stat-value=""
        style={{
          color: tone ? tones[tone] : host.text.primary,
          fontFamily: host.typography.fontFamily,
        }}
      >
        {value}
      </MantineText>
      <MantineText
        fz={12}
        style={{
          color: host.text.tertiary,
          fontFamily: host.typography.fontFamily,
        }}
      >
        {label}
      </MantineText>
    </div>
  )
}

export function Pill({
  children,
  active,
  tone = 'neutral',
  size = 'md',
  leadingContent,
  keyboardHint,
  style,
  library,
  ...rest
}: PillProps) {
  return (
    <Badge
      {...applyLibrary({
        ...rest,
        color: toneColor[tone],
        variant: active ? 'filled' : 'light',
        size: size === 'sm' ? 'sm' : 'md',
        leftSection: leadingContent,
        rightSection: keyboardHint,
        style: {
          cursor: rest.onClick ? 'pointer' : undefined,
          textTransform: 'none',
          ...style,
        },
      }, library)}
    >
      {children}
    </Badge>
  )
}

export function Callout({
  children,
  tone = 'neutral',
  style,
  library,
  ...rest
}: CalloutProps) {
  return (
    <Alert
      {...applyLibrary({
        ...rest,
        color: toneColor[tone],
        variant: 'light',
        style,
      }, library)}
    >
      {children}
    </Alert>
  )
}