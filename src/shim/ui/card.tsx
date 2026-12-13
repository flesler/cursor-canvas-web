import { Card as MantineCard } from '@mantine/core'
import { useCallback, useContext, useState } from 'react'
import type { CardBodyProps, CardHeaderProps, CardProps } from '../../superset/shim-props.js'
import { useHostTheme } from '../use-tokens'
import { applyLibrary } from '../applyLibrary'
import { CardContext } from './card-context'
import { Chevron } from './chevron'

export function Card({
  children,
  variant = 'default',
  collapsible = false,
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  style,
  library,
  ...rest
}: CardProps) {
  const host = useHostTheme()
  const [internalOpen, setInternalOpen] = useState(defaultOpen)
  const open = openProp ?? internalOpen
  const toggle = useCallback(() => {
    const next = !open
    if (openProp === undefined) setInternalOpen(next)
    onOpenChange?.(next)
  }, [open, openProp, onOpenChange])

  return (
    <MantineCard
      {...applyLibrary({
        ...rest,
        withBorder: variant !== 'borderless',
        radius: host.radius.md,
        padding: 0,
        style: {
          background: host.bg.elevated,
          borderColor: host.stroke.secondary,
          ...style,
        },
      }, library)}
    >
      <CardContext.Provider value={{ collapsible, open, toggle }}>
        {children}
      </CardContext.Provider>
    </MantineCard>
  )
}

export function CardHeader({ children, trailing, style, library, ...rest }: CardHeaderProps) {
  const host = useHostTheme()
  const { collapsible, open, toggle } = useContext(CardContext)
  return (
    <div
      {...applyLibrary({
        ...rest,
        onClick: collapsible ? toggle : rest.onClick,
        style: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          padding: '8px 14px',
          borderBottom: `1px solid ${host.stroke.secondary}`,
          fontSize: host.typography.small.fontSize,
          fontWeight: host.typography.h3.fontWeight,
          color: host.text.primary,
          fontFamily: host.typography.fontFamily,
          cursor: collapsible ? 'pointer' : undefined,
          userSelect: collapsible ? 'none' : undefined,
          ...style,
        },
      }, library)}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        {collapsible && <Chevron expanded={open} />}
        {children}
      </span>
      {trailing != null && <span>{trailing}</span>}
    </div>
  )
}

export function CardBody({ children, style, library, ...rest }: CardBodyProps) {
  const { collapsible, open } = useContext(CardContext)
  if (collapsible && !open) return null
  return (
    <div {...applyLibrary({ ...rest, style: { padding: 14, ...style } }, library)}>
      {children}
    </div>
  )
}