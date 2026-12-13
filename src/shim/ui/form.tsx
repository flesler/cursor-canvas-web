import { Checkbox as MantineCheckbox, Select as MantineSelect, Textarea as MantineTextarea, TextInput as MantineTextInput, Switch } from '@mantine/core'
import type { CheckboxProps, SelectProps, TextAreaProps, TextInputProps, ToggleProps } from '../../superset/shim-props.js'
import { applyLibrary } from '../applyLibrary'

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
  library,
  ...rest
}: SelectProps) {
  const { root, control } = splitHostAttrs(rest)
  return (
    <MantineSelect
      {...applyLibrary({
        ...control,
        className,
        wrapperProps: root,
        value,
        data: options,
        placeholder,
        disabled,
        allowDeselect: false,
        onChange: (next: string | null) => {
          if (next !== null) onChange?.(next)
        },
        style,
      }, library)}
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
  library,
  ...rest
}: CheckboxProps) {
  const { root, control } = splitHostAttrs(rest)
  return (
    <MantineCheckbox
      {...applyLibrary({
        ...control,
        className,
        wrapperProps: root,
        checked,
        disabled,
        label,
        onChange: (event: { currentTarget: { checked: boolean } }) => onChange?.(event.currentTarget.checked),
        style,
      }, library)}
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
  library,
  ...rest
}: ToggleProps) {
  const { root, control } = splitHostAttrs(rest)
  return (
    <Switch
      {...applyLibrary({
        ...control,
        className,
        wrapperProps: root,
        checked,
        disabled,
        size: size === 'sm' ? 'sm' : 'md',
        onChange: (event: { currentTarget: { checked: boolean } }) => onChange?.(event.currentTarget.checked),
        style,
      }, library)}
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
  library,
  ...rest
}: TextInputProps) {
  const { root, control } = splitHostAttrs(rest)
  return (
    <MantineTextInput
      {...applyLibrary({
        ...control,
        className,
        wrapperProps: root,
        value,
        placeholder,
        disabled,
        type,
        onChange: (event: { currentTarget: { value: string } }) => onChange?.(event.currentTarget.value),
        style,
      }, library)}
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
  library,
  ...rest
}: TextAreaProps) {
  const { root, control } = splitHostAttrs(rest)
  return (
    <MantineTextarea
      {...applyLibrary({
        ...control,
        className,
        wrapperProps: root,
        value,
        placeholder,
        disabled,
        autosize: true,
        minRows: rows,
        onChange: (event: { currentTarget: { value: string } }) => onChange?.(event.currentTarget.value),
        style,
      }, library)}
    />
  )
}
