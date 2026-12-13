import type { ComponentPropsWithoutRef, JSX } from 'react'
import type { ActionIconProps as MantineActionIconProps, AlertProps as MantineAlertProps, BadgeProps as MantineBadgeProps, ButtonProps as MantineButtonProps, CardProps as MantineCardProps, CheckboxProps as MantineCheckboxProps, DividerProps as MantineDividerProps, GroupProps, SelectProps as MantineSelectProps, StackProps as MantineStackProps, SwitchProps, TableProps as MantineTableProps, TextareaProps, TextInputProps as MantineTextInputProps, TextProps as MantineTextProps, TitleProps } from '@mantine/core'
import type { AreaChartProps, BarChartProps as MantineBarChartProps, DonutChartProps, LineChartProps as MantineLineChartProps, PieChartProps as MantinePieChartProps } from '@mantine/charts'
import type { CollapsibleSectionProps as SdkCollapsibleSectionProps } from '../vendor/canvas-sdk/collapsible-section.js'
import type { BarChartProps as SdkBarChartProps, LineChartProps as SdkLineChartProps, PieChartProps as SdkPieChartProps } from '../vendor/canvas-sdk/chart-primitives.js'
import type { DiffStatsProps as SdkDiffStatsProps, DiffViewProps as SdkDiffViewProps } from '../vendor/canvas-sdk/diff-view.js'
import type { CheckboxProps as SdkCheckboxProps, IconButtonProps as SdkIconButtonProps, SelectProps as SdkSelectProps, TextAreaProps as SdkTextAreaProps, TextInputProps as SdkTextInputProps, ToggleProps as SdkToggleProps } from '../vendor/canvas-sdk/form-primitives.js'
import type { SwatchProps as SdkSwatchProps } from '../vendor/canvas-sdk/swatch.js'
import type { TodoListCardProps as SdkTodoListCardProps, TodoListProps as SdkTodoListProps } from '../vendor/canvas-sdk/todo-list.js'
import type { ButtonProps as SdkButtonProps, CalloutProps as SdkCalloutProps, CardBodyProps as SdkCardBodyProps, CardHeaderProps as SdkCardHeaderProps, CardProps as SdkCardProps, CodeProps as SdkCodeProps, DividerProps as SdkDividerProps, GridProps as SdkGridProps, H1Props as SdkH1Props, H2Props as SdkH2Props, H3Props as SdkH3Props, LinkProps as SdkLinkProps, PillProps as SdkPillProps, RowProps as SdkRowProps, StackProps as SdkStackProps, StatProps as SdkStatProps, TableProps as SdkTableProps, TextProps as SdkTextProps } from '../vendor/canvas-sdk/ui-primitives.js'
import type { UsageBarProps as SdkUsageBarProps } from '../vendor/canvas-sdk/usage-bar.js'

/** `data-*` is not on `@types/react` 18 `HTMLAttributes`; JSX still forwards them. */
type DataAttributeProps = {
  [key: `data-${string}`]: string | number | boolean | undefined
}

/** Web shim: SDK prop bag + native attrs on the rendered host node. */
export type DomForwardProps<
  TSdk,
  TTag extends keyof JSX.IntrinsicElements = 'div',
  THostConflict extends keyof JSX.IntrinsicElements[TTag] = never,
> = TSdk &
  Omit<ComponentPropsWithoutRef<TTag>, keyof TSdk | THostConflict> &
  DataAttributeProps

type FieldHostConflict = 'size' | 'color' | 'defaultValue' | 'defaultChecked'

type Div = ComponentPropsWithoutRef<'div'>
type Span = ComponentPropsWithoutRef<'span'>

/** Patch merged last onto the props passed to the underlying component. */
export type LibraryProp<L> = Partial<L> | ((computed: L) => Partial<L>)

/** SDK (and host-attr) props `P`, plus web-only `library` for the underlying component's props `L`. */
export type WithLibrary<P, L> = P & {
  library?: LibraryProp<L>
}

type LineUnderlying = MantineLineChartProps & {
  areaProps?: AreaChartProps['areaProps'];
  areaChartProps?: AreaChartProps['areaChartProps']
}

export type StackProps = WithLibrary<DomForwardProps<SdkStackProps, 'div'>, MantineStackProps>
export type RowProps = WithLibrary<DomForwardProps<SdkRowProps, 'div'>, GroupProps>
export type GridProps = WithLibrary<DomForwardProps<SdkGridProps, 'div'>, Div>
export type DividerProps = WithLibrary<DomForwardProps<SdkDividerProps, 'div'>, MantineDividerProps>
export type H1Props = WithLibrary<DomForwardProps<SdkH1Props, 'h1'>, TitleProps>
export type H2Props = WithLibrary<DomForwardProps<SdkH2Props, 'h2'>, TitleProps>
export type H3Props = WithLibrary<DomForwardProps<SdkH3Props, 'h3'>, TitleProps>
export type TextProps = WithLibrary<DomForwardProps<SdkTextProps, 'p'>, MantineTextProps>
export type CodeProps = WithLibrary<DomForwardProps<SdkCodeProps, 'code'>, ComponentPropsWithoutRef<'code'>>
export type LinkProps = WithLibrary<DomForwardProps<SdkLinkProps, 'a'>, ComponentPropsWithoutRef<'a'>>
export type CardProps = WithLibrary<DomForwardProps<SdkCardProps, 'div'>, MantineCardProps>
export type CardHeaderProps = WithLibrary<DomForwardProps<SdkCardHeaderProps, 'div'>, Div>
export type CardBodyProps = WithLibrary<DomForwardProps<SdkCardBodyProps, 'div'>, Div>
export type ButtonProps = WithLibrary<DomForwardProps<SdkButtonProps, 'button'>, MantineButtonProps>
export type PillProps = WithLibrary<DomForwardProps<SdkPillProps, 'div'>, MantineBadgeProps>
export type StatProps = WithLibrary<DomForwardProps<SdkStatProps, 'div'>, Div>
export type CalloutProps = WithLibrary<DomForwardProps<SdkCalloutProps, 'div'>, MantineAlertProps>
export type TableProps = WithLibrary<DomForwardProps<SdkTableProps, 'table'>, MantineTableProps>
export type TextInputProps = WithLibrary<DomForwardProps<SdkTextInputProps, 'input', FieldHostConflict>, MantineTextInputProps>
export type TextAreaProps = WithLibrary<DomForwardProps<SdkTextAreaProps, 'textarea', FieldHostConflict>, TextareaProps>
export type CheckboxProps = WithLibrary<DomForwardProps<SdkCheckboxProps, 'input', FieldHostConflict>, MantineCheckboxProps>
export type ToggleProps = WithLibrary<DomForwardProps<SdkToggleProps, 'input', FieldHostConflict>, SwitchProps>
export type SelectProps = WithLibrary<DomForwardProps<SdkSelectProps, 'input', FieldHostConflict>, MantineSelectProps>
export type IconButtonProps = WithLibrary<DomForwardProps<SdkIconButtonProps, 'button', 'color'>, MantineActionIconProps>
export type BarChartProps = WithLibrary<DomForwardProps<SdkBarChartProps, 'div'>, MantineBarChartProps>
export type LineChartProps = WithLibrary<DomForwardProps<SdkLineChartProps, 'div'>, LineUnderlying>
export type PieChartProps = WithLibrary<DomForwardProps<SdkPieChartProps, 'div'>, MantinePieChartProps | DonutChartProps>
export type CollapsibleSectionProps = WithLibrary<DomForwardProps<SdkCollapsibleSectionProps, 'div'>, Div>
export type SwatchProps = WithLibrary<DomForwardProps<SdkSwatchProps, 'span'>, Span>
export type UsageBarProps = WithLibrary<DomForwardProps<SdkUsageBarProps, 'div'>, Div>
export type TodoListProps = WithLibrary<DomForwardProps<SdkTodoListProps, 'div'>, Div>
export type TodoListCardProps = WithLibrary<DomForwardProps<SdkTodoListCardProps, 'div'>, Div>
export type DiffStatsProps = WithLibrary<DomForwardProps<SdkDiffStatsProps, 'span'>, Span>
export type DiffViewProps = WithLibrary<DomForwardProps<SdkDiffViewProps, 'div'>, Div>