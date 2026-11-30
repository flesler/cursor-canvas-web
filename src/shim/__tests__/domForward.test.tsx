import { screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { BarChart, Button, Callout, Card, CardBody, CardHeader, Checkbox, Code, CollapsibleSection, DiffStats, DiffView, Divider, Grid, H1, H2, H3, IconButton, LineChart, Link, PieChart, Pill, Row, Select, Stack, Stat, Swatch, Table, Text, TextArea, TextInput, TodoList, TodoListCard, Toggle, UsageBar } from 'cursor/canvas'
import { renderWithProvider } from '../../test/render'

describe('DOM attribute forwarding', () => {
  it('forwards data-* and aria-* on layout primitives', () => {
    renderWithProvider(
      <Stack
        data-testid="canvas-stack"
        aria-label="Metrics column"
        className="hide-for-pdf"
        title="Metrics"
        id="metrics"
        role="group"
        gap={8}
      >
        <span>child</span>
      </Stack>,
    )
    const stack = screen.getByTestId('canvas-stack')
    expect(stack).toHaveAttribute('aria-label', 'Metrics column')
    expect(stack).toHaveClass('hide-for-pdf')
    expect(stack).toHaveAttribute('title', 'Metrics')
    expect(stack).toHaveAttribute('id', 'metrics')
    expect(stack).toHaveAttribute('role', 'group')
  })

  it('forwards button accessibility props through Mantine', () => {
    renderWithProvider(
      <Button aria-label="Deploy" variant="primary">
        Deploy
      </Button>,
    )
    expect(screen.getByRole('button', { name: 'Deploy' })).toBeInTheDocument()
  })

  it('puts host attrs on the text field root and control attrs on the input', () => {
    const { container } = renderWithProvider(
      <TextInput
        value=""
        className="host-class"
        data-testid="service-input"
        title="Service"
        aria-label="Service name"
        placeholder="service name…"
      />,
    )
    const root = rootElement(container)
    expect(root).toHaveAttribute('data-testid', 'service-input')
    expect(root).toHaveClass('host-class')
    expect(root).toHaveAttribute('title', 'Service')
    const input = root.querySelector('input')
    expect(input).toHaveAttribute('aria-label', 'Service name')
    expect(input).toHaveAttribute('placeholder', 'service name…')
  })

  it('wraps BarChart rest on the outer host div', () => {
    const { container } = renderWithProvider(
      <BarChart
        categories={['A']}
        series={[{ name: 'S', data: [1] }]}
        aria-label="Latency"
        data-testid="bar-host"
      />,
    )
    const host = container.querySelector('[data-testid="bar-host"]')
    expect(host).not.toBeNull()
    expect(host).toHaveAttribute('aria-label', 'Latency')
    expect(host?.tagName).toBe('DIV')
  })

  it('wraps PieChart rest on the outer host div', () => {
    const { container } = renderWithProvider(
      <PieChart
        data={[{ label: 'Pass', value: 1 }]}
        data-testid="pie-host"
        aria-label="Outcomes"
      />,
    )
    const host = container.querySelector('[data-testid="pie-host"]')
    expect(host).not.toBeNull()
    expect(host).toHaveAttribute('aria-label', 'Outcomes')
    expect(host?.tagName).toBe('DIV')
  })

  it('forwards region semantics on DiffView', () => {
    renderWithProvider(
      <DiffView
        lines={[{ type: 'unchanged', content: 'line', lineNumber: 1 }]}
        role="region"
        aria-label="Patch preview"
        data-testid="diff-body"
      />,
    )
    const diff = screen.getByTestId('diff-body')
    expect(diff).toHaveAttribute('role', 'region')
    expect(diff).toHaveAttribute('aria-label', 'Patch preview')
  })

  const host = {
    className: 'host-class',
    'data-testid': 'host',
    title: 'Host title',
    'aria-label': 'Host',
  } as const

  const cases: [string, ReactElement][] = [
    ['Stack', <Stack {...host} />],
    ['Row', <Row {...host} />],
    ['Grid', <Grid {...host} columns={2} />],
    ['Divider', <Divider {...host} />],
    ['H1', <H1 {...host} />],
    ['H2', <H2 {...host} />],
    ['H3', <H3 {...host} />],
    ['Text', <Text {...host} />],
    ['Code', <Code {...host} />],
    ['Link', <Link {...host} href="https://example.com" />],
    ['Card', <Card {...host} />],
    ['CardHeader', <CardHeader {...host} />],
    ['CardBody', <CardBody {...host} />],
    ['Button', <Button {...host}>Go</Button>],
    ['IconButton', <IconButton {...host}>+</IconButton>],
    ['Pill', <Pill {...host}>ok</Pill>],
    ['Stat', <Stat {...host} value="1" label="n" />],
    ['Callout', <Callout className="host-class" data-testid="host" aria-label="Host">note</Callout>],
    ['Table', <Table {...host} headers={['A']} rows={[['a']]} />],
    ['Swatch', <Swatch {...host} color="blue" />],
    ['UsageBar', <UsageBar {...host} total={1} segments={[{ id: 'a', value: 1 }]} />],
    ['CollapsibleSection', <CollapsibleSection className="host-class" data-testid="host" aria-label="Host" title="Section" />],
    ['BarChart', <BarChart {...host} categories={['A']} series={[{ name: 'S', data: [1] }]} />],
    ['LineChart', <LineChart {...host} categories={['A']} series={[{ name: 'S', data: [1] }]} />],
    ['PieChart', <PieChart {...host} data={[{ label: 'A', value: 1 }]} />],
    ['DiffStats', <DiffStats {...host} additions={1} />],
    ['DiffView', <DiffView {...host} lines={[{ type: 'unchanged', content: 'x', lineNumber: 1 }]} />],
    ['TodoList', <TodoList {...host} todos={[{ id: '1', content: 'a', status: 'pending' }]} />],
    ['TodoListCard', <TodoListCard {...host} todos={[{ id: '1', content: 'a', status: 'pending' }]} />],
  ]

  it.each(cases)('%s forwards host attrs to its root', (name, node) => {
    const { container } = renderWithProvider(node)
    const root = rootElement(container)
    expect(root).toHaveAttribute('data-testid', 'host')
    expect(root).toHaveClass('host-class')
    expect(root).toHaveAttribute('aria-label', 'Host')
    // SDK `title` is the heading, not the HTML attribute.
    if (name !== 'Callout' && name !== 'CollapsibleSection') {
      expect(root).toHaveAttribute('title', 'Host title')
    }
  })

  const fields: [string, ReactElement][] = [
    ['TextInput', <TextInput {...host} value="" />],
    ['TextArea', <TextArea {...host} value="" />],
    ['Select', <Select {...host} options={[{ value: 'a', label: 'A' }]} />],
    ['Checkbox', <Checkbox {...host} />],
    ['Toggle', <Toggle {...host} />],
  ]

  it.each(fields)('%s forwards host attrs to its root and aria to the control', (_name, node) => {
    const { container } = renderWithProvider(node)
    const root = rootElement(container)
    expect(root).toHaveAttribute('data-testid', 'host')
    expect(root).toHaveClass('host-class')
    expect(root).toHaveAttribute('title', 'Host title')
    expect(root.querySelector('input, textarea')).toHaveAttribute('aria-label', 'Host')
  })
})

function rootElement(container: HTMLElement): HTMLElement {
  const mount = container.querySelector('[data-cursor-canvas-host]')
  const root = [...(mount?.children ?? [])].find(el => el.tagName !== 'STYLE')
  if (!(root instanceof HTMLElement)) {
    throw new Error('missing component root')
  }
  return root
}