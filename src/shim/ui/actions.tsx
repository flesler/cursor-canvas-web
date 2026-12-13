import { ActionIcon, Button as MantineButton } from '@mantine/core'
import type { IconButtonProps } from '../../superset/shim-props.js'
import type { ButtonProps } from '../../superset/shim-props.js'
import { applyLibrary } from '../applyLibrary'

const BUTTON_VARIANT = {
  primary: 'filled',
  secondary: 'default',
  ghost: 'subtle',
} as const

export function Button({
  children,
  variant = 'secondary',
  style,
  library,
  ...rest
}: ButtonProps) {
  return (
    <MantineButton
      {...applyLibrary({
        ...rest,
        variant: BUTTON_VARIANT[variant],
        color: variant === 'primary' ? 'accent' : undefined,
        size: 'xs',
        style,
      }, library)}
    >
      {children}
    </MantineButton>
  )
}

export function IconButton({
  children,
  variant = 'default',
  size = 'md',
  title,
  style,
  library,
  ...rest
}: IconButtonProps) {
  return (
    <ActionIcon
      {...applyLibrary({
        ...rest,
        variant: variant === 'circle' ? 'light' : 'subtle',
        radius: variant === 'circle' ? 'xl' : 'sm',
        size: size === 'sm' ? 'sm' : 'md',
        color: 'gray',
        title,
        'aria-label': rest['aria-label'] ?? title,
        style,
      }, library)}
    >
      {children}
    </ActionIcon>
  )
}