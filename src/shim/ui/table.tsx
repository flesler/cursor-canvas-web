import { Table as MantineTable } from '@mantine/core'
import type { TableProps } from '../../superset/shim-props.js'
import type { TableRowTone } from '../../vendor/canvas-sdk/ui-primitives.js'
import { useToneHex } from '../chart-shared'
import { applyLibrary } from '../applyLibrary'
import { parseHexColor } from '../host-tokens'

const ROW_TONE_ALPHA: Record<TableRowTone, number> = {
  success: 0.12,
  danger: 0.12,
  warning: 0.14,
  info: 0.12,
  neutral: 0.12,
}

function rowToneBackground(tone: TableRowTone, tones: Record<string, string>): string {
  const rgb = parseHexColor(tones[tone] ?? tones.neutral)
  if (!rgb) {
    return 'transparent'
  }
  return `rgba(${rgb.r},${rgb.g},${rgb.b},${ROW_TONE_ALPHA[tone]})`
}

export function Table({
  headers = [],
  rows = [],
  columnAlign,
  rowTone,
  framed = true,
  striped,
  stickyHeader,
  style,
  emptyMessage,
  library,
  ...rest
}: TableProps) {
  const tones = useToneHex()
  return (
    <MantineTable
      {...applyLibrary({
        ...rest,
        withTableBorder: framed,
        withColumnBorders: false,
        striped,
        stickyHeader,
        highlightOnHover: true,
        style,
      }, library)}
    >
      <MantineTable.Thead>
        <MantineTable.Tr>
          {headers.map((header, index) => (
            <MantineTable.Th key={index} ta={columnAlign?.[index] ?? 'left'}>
              {header}
            </MantineTable.Th>
          ))}
        </MantineTable.Tr>
      </MantineTable.Thead>
      <MantineTable.Tbody>
        {rows.length === 0 ? (
          <MantineTable.Tr>
            <MantineTable.Td colSpan={headers.length} ta="center" c="dimmed">
              {emptyMessage ?? 'No data'}
            </MantineTable.Td>
          </MantineTable.Tr>
        ) : (
          rows.map((row, rowIndex) => {
            const tone = rowTone?.[rowIndex]
            return (
              <MantineTable.Tr
                key={rowIndex}
                style={tone ? { background: rowToneBackground(tone, tones) } : undefined}
              >
                {headers.map((_, colIndex) => (
                  <MantineTable.Td
                    key={colIndex}
                    ta={columnAlign?.[colIndex] ?? 'left'}
                  >
                    {row[colIndex]}
                  </MantineTable.Td>
                ))}
              </MantineTable.Tr>
            )
          })
        )}
      </MantineTable.Tbody>
    </MantineTable>
  )
}