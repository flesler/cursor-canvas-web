import { Checkbox as MantineCheckbox, Select as MantineSelect, Textarea as MantineTextarea, TextInput as MantineTextInput, Switch } from '@mantine/core'
import type { CheckboxProps, SelectProps, TextAreaProps, TextInputProps, ToggleProps } from '../../superset/shim-props.js'

const CONTROL_ATTRS = new Set([
  'id',
  'name',
  'tabIndex',
  'autoFocus',
  'autoComplete',
  'readOnly',
  'required',
  'inputMode',
  'enterKeyHint',
  'maxLength',
  'minLength',
  'min',
  'max',
  'step',
  'pattern',
  'spellCheck',
  'autoCapitalize',
  'form',
])

type RootAttr = string | number | boolean | undefined

/** Mantine puts unknown props on the inner control. Host attrs stay on the root. */
function splitHostAttrs(rest: object): {
  root: Record<string, RootAttr>;
  control: Record<string, unknown>
} {
  const root: Record<string, RootAttr> = {}
  const control: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(rest)) {
    const toControl =
      key.startsWith('aria-') ||
      key.startsWith('on') ||
      CONTROL_ATTRS.has(key)
    if (toControl) {
      control[key] = value
    } else {
      root[key] = value as RootAttr
    }
  }
  return { root, control }
}

export function Select({
  value,
  onChange,
  options = [],
  placeholder,
  disabled,
  style,
  className,
  ...rest
}: SelectProps) {
  const { root, control } = splitHostAttrs(rest)
  return (
    <MantineSelect
      {...control}
      className={className}
      wrapperProps={root}
      value={value}
      data={options}
      placeholder={placeholder}
      disabled={disabled}
      allowDeselect={false}
      onChange={(next) => {
        if (next !== null) onChange?.(next)
      }}
      style={style}
    />
  )
}

export function Checkbox({
  checked,
  onChange,
  disabled,
  label,
  style,
  className,
  ...rest
}: CheckboxProps) {
  const { root, control } = splitHostAttrs(rest)
  return (
    <MantineCheckbox
      {...control}
      className={className}
      wrapperProps={root}
      checked={checked}
      disabled={disabled}
      label={label}
      onChange={event => onChange?.(event.currentTarget.checked)}
      style={style}
    />
  )
}

export function Toggle({
  checked,
  onChange,
  disabled,
  size = 'sm',
  style,
  className,
  ...rest
}: ToggleProps) {
  const { root, control } = splitHostAttrs(rest)
  return (
    <Switch
      {...control}
      className={className}
      wrapperProps={root}
      checked={checked}
      disabled={disabled}
      size={size === 'sm' ? 'sm' : 'md'}
      onChange={event => onChange?.(event.currentTarget.checked)}
      style={style}
    />
  )
}

export function TextInput({
  value,
  onChange,
  placeholder,
  disabled,
  type,
  style,
  className,
  ...rest
}: TextInputProps) {
  const { root, control } = splitHostAttrs(rest)
  return (
    <MantineTextInput
      {...control}
      className={className}
      wrapperProps={root}
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      type={type}
      onChange={event => onChange?.(event.currentTarget.value)}
      style={style}
    />
  )
}

export function TextArea({
  value,
  onChange,
  placeholder,
  disabled,
  rows = 3,
  style,
  className,
  ...rest
}: TextAreaProps) {
  const { root, control } = splitHostAttrs(rest)
  return (
    <MantineTextarea
      {...control}
      className={className}
      wrapperProps={root}
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      autosize
      minRows={rows}
      onChange={event => onChange?.(event.currentTarget.value)}
      style={style}
    />
  )
}
