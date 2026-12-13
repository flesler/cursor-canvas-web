import { Text as MantineText, Title } from '@mantine/core'
import { createContext, useContext, type CSSProperties } from 'react'
import type { CodeProps, H1Props, H2Props, H3Props, LinkProps, TextProps } from '../../superset/shim-props.js'
import type { TextWeight } from '../../vendor/canvas-sdk/ui-primitives.js'
import { applyLibrary } from '../applyLibrary'
import { useHostTheme } from '../use-tokens'

function headingStyle(
  host: ReturnType<typeof useHostTheme>,
  level: 'h1' | 'h2' | 'h3',
  style?: CSSProperties,
): CSSProperties {
  const block = host.typography[level]
  return {
    fontFamily: host.typography.fontFamily,
    fontSize: block.fontSize,
    lineHeight: block.lineHeight,
    fontWeight: block.fontWeight,
    color: host.text.primary,
    margin: 0,
    ...style,
  }
}

export function H1({ children, style, library, ...rest }: H1Props) {
  const host = useHostTheme()
  return (
    <Title {...applyLibrary({ ...rest, order: 1, style: headingStyle(host, 'h1', style) }, library)}>
      {children}
    </Title>
  )
}

export function H2({ children, style, library, ...rest }: H2Props) {
  const host = useHostTheme()
  return (
    <Title {...applyLibrary({ ...rest, order: 2, style: headingStyle(host, 'h2', style) }, library)}>
      {children}
    </Title>
  )
}

export function H3({ children, style, library, ...rest }: H3Props) {
  const host = useHostTheme()
  return (
    <Title {...applyLibrary({ ...rest, order: 3, style: headingStyle(host, 'h3', style) }, library)}>
      {children}
    </Title>
  )
}

const TEXT_WEIGHT: Record<TextWeight, number> = {
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
}

const TextParentContext = createContext(false)

export function Text({
  children,
  tone = 'primary',
  size = 'body',
  as = 'p',
  weight = 'normal',
  italic,
  truncate,
  style,
  library,
  ...rest
}: TextProps) {
  const theme = useHostTheme()
  const nestedInText = useContext(TextParentContext)
  const component = nestedInText && as === 'p' ? 'span' : as
  const blockParagraph = as === 'p'
  return (
    <TextParentContext.Provider value={true}>
      <MantineText
        {...applyLibrary({
          ...rest,
          component,
          size: size === 'small' ? 'xs' : 'sm',
          fw: TEXT_WEIGHT[weight],
          c: tone === 'primary' ? undefined : theme.text[tone],
          truncate,
          style: {
            fontStyle: italic ? 'italic' : undefined,
            ...(tone === 'primary' ? { color: theme.text.primary } : undefined),
            ...(blockParagraph && component === 'span'
              ? { display: 'block' }
              : undefined),
            fontFamily: theme.typography.fontFamily,
            ...style,
          },
        }, library)}
      >
        {children}
      </MantineText>
    </TextParentContext.Provider>
  )
}

export function Code({ children, style, library, ...rest }: CodeProps) {
  const host = useHostTheme()
  return (
    <code
      {...applyLibrary({
        ...rest,
        style: {
          fontFamily:
            'ui-monospace, SFMono-Regular, Menlo, Monaco, "Cascadia Code", monospace',
          fontSize: '0.92em',
          color: host.text.primary,
          background: host.fill.secondary,
          borderRadius: host.radius.sm,
          padding: '1px 4px',
          ...style,
        },
      }, library)}
    >
      {children}
    </code>
  )
}

export function Link({ children, style, library, ...rest }: LinkProps) {
  const host = useHostTheme()
  return (
    <a
      {...applyLibrary({
        ...rest,
        target: '_blank',
        rel: 'noreferrer',
        style: { color: host.text.link, ...style },
      }, library)}
    >
      {children}
    </a>
  )
}