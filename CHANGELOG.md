# Changelog

## [Unreleased]

## [2.5.2]

#### 2026-12-14

##### Fixed
- Reference-line label chips no longer draw an opaque rect over the plot; labels use a surface-colored text halo so multi-series lines stay visible at the chart edge.

## [2.5.1]

#### 2026-12-14

##### Fixed
- Tone names (`success`, `danger`, `warning`, `info`, `neutral`, `added`, `deleted`, `renamed`) are Mantine theme colors, so a `library` patch can pass `color: 'warning'` and get the brand's tone. The static `toneHex` map always used Cursor colors, even on `--brand grok`.

## [2.5.0]

#### 2026-12-11

##### Added
- Web-only `library` on every `cursor/canvas` component via `WithLibrary<P, L>`: `P` is the SDK props, `L` is that component's underlying Mantine or host-element props. Shallow merge, or `(computed) => partial`, applied last. `applyLibrary` is on `/extend` so ejected wrappers keep compiling.

## [2.4.0]

#### 2026-12-11

##### Changed
- Line and vertical bar charts end the last x label at its point when centering it would clip it at the chart edge (`Dec 7` no longer reads `Dec :`). This is a chosen divergence from the IDE, which clips it.

## [2.3.1]

#### 2026-12-09

##### Changed
- `cursor/canvas` barrels lead with the component exports. Prop-type re-exports are one line at the bottom, so the top of the file is the API.

## [2.3.0]

#### 2026-12-08

##### Added
- `resolveToneHex` and `useToneHex` on `/extend`: Grok maps semantic chart tones to `chart.palette`; cursor brand keeps the fixed `toneHex` map (pixel-identical to before).

##### Changed
- Charts, `Stat`, table row tints, and reference lines use brand-aware tone colors via `resolveToneHex`.
- Demo canvas synced from open-canvas showcase; refreshed `docs/demo-*.png`.

## [2.2.1]

#### 2026-12-04

##### Fixed
- `staggerReferenceLines` now separates close reference-line labels in ejected SDK wrappers. The label chips ignored `labelPosition`, and the first stagger corner was the chip's default spot, so two close lines still stacked their labels. Chips now follow `labelPosition`, and a close run starts at the IDE's spot (right end, above the line), then the left end, then below the line. SDK charts render unchanged.

## [2.2.0]

#### 2026-12-03

##### Changed
- Category labels thin out and shorten like the IDE's, which skips labels that don't fit and cuts long ones with `…` (Recharts hid a different set and never cut). Line and vertical bar charts show every n-th x label so they fit the measured width, counted back from the last, cut at 12 characters. Horizontal bars draw one label per 18px row of plot and cut at 14 characters, so a 250px chart with 20 categories shows 10. `open-canvas check` reports bar labels that are skipped or cut.
- Line and vertical bar charts keep the IDE's 12px plot margin on the right, so the last x label overhangs the edge by as much as in the IDE (it used to sit at the very edge).
- `/extend` exports `categoryAxisProps`, `useMeasuredWidth`, `VERTICAL_RIGHT_MARGIN`, `truncateLabel` and `fitStride`, which the SDK `LineChart` and `BarChart` now use, so ejected wrappers keep working. `horizontalBarProps` takes `categories` and `height` to thin labels.

## [2.1.0]

#### 2026-12-03

##### Changed
- `LineChart` point labels match the IDE: off unless `showValues` is set, never past 20 categories, and drawn at 12px centered above each point with room at the chart's top and right edges. They used to default on and use Mantine's 8px, offset label, so a plain `LineChart` failed `open-canvas check`. A filled (`fill`) chart draws each label once instead of twice.
- `LineChart` and `BarChart` legends and tooltips show series names containing `.` in full ("Rspack 1.3.9" showed as "9"). `/extend`'s `toMantineSeries` and `reshapeLineChartData` key rows by `seriesKey(name)` (dots replaced) and put the name in `label`.
- `LineChart` draws dots only up to 20 categories, like the IDE; past that Mantine's dots merged into a smear.
- `LineChart` and `BarChart` reference labels draw as the IDE's chip: 12px text on the editor background, right-aligned at the line's end (centered above a vertical line). Mantine drew bare text at the line's start, so a label on top of a series line was unreadable. `/extend`'s `valueAxisChartProps` takes `labelSurface` for the chip and `useChartColorProps` returns `surfaceColor`; without it, labels stay Mantine's.
- `LineChart` and vertical `BarChart` value axes match the IDE: a fixed 48px gutter, ticks on one line right-aligned 8px from the plot, no tick marks, and chart SVGs clip at their edge. Mantine's ticks wrapped (`500` over `MiB`) inside a 60px gutter and spilled past the chart. A tick wider than 40px now clips like it does in the IDE (`500 MiB` reads `00 MiB`), which `open-canvas check` reports.
- Chart values (ticks, labels, tooltips) use the IDE's number format: `100K`, `1.5K`, `13M`, `3.72`, `10.7`. They printed raw (`100000`, `3.7183`), wider than in the IDE. `/extend` exports `formatValue`, and its `valueFormatter` and `valueAxisChartProps` follow both changes.

## [2.0.0]

#### 2026-12-02

##### Added
- New web-only subpath `@flesler/cursor-canvas-web/extend`: chart wrapper internals (tone colors, series sequences, `useHostTheme`, legend/tooltip/axis helpers, `PieChartLegend`) so a copied wrapper keeps the SDK look. A canvas that imports it cannot be exported to the IDE.
- `/extend` formatting helpers: `pct`, `pctDelta`, `compactNumber`, `duration`, `formatIsoDate` (no UTC off-by-one for `YYYY-MM-DD`), and `dayKey` (local day in an IANA time zone).
- `/extend` chart helpers for ejected wrappers: `horizontalBarProps(withValueLabel, { labelWidth })` widens the category axis so long labels fit, and `staggerReferenceLines(lines, minGap?)` moves labels of close reference lines to different corners. SDK charts render unchanged.
- Synced the Cursor canvas SDK snapshot (Dec 2): data props such as `categories`, `series`, `data`, `lines`, `options`, `todos`, `headers`, `rows`, and DAG `nodes`/`edges` are optional, and the shim renders them as empty when omitted. `DiffView` no longer highlights syntax in the IDE either, so plain text is no longer a web-only gap. `resolveTheme` accepts `unknown`.
- SDK sync tooling:
  - `sync:sdk` writes `src/contract/sdk-api.txt`, a readable list of the SDK's exports, resolved props (required or optional) and doc comments, so a sync's diff shows API and documented-behavior changes. `test:contract` fails when it is stale (`npm run sdk:api` regenerates it).
  - Every SDK component is rendered with only its required props, typed against the vendored SDK, so a new component or a newly optional prop must be covered.
  - `check:sdk-live` also fails when the IDE SDK changed since the last sync, using the `sourceHash` now recorded in `manifest.json`.
  - `test:demo-screenshots` compares in Node (no Pillow), ignores antialiasing, reports the first differing row, writes a `*.diff.png`, and notes when the baselines came from another OS or Playwright version.
- `sync:sdk` strips source-map footers with `perl` instead of `sed -i -e`, which left `*.d.ts-e` copies on macOS.
- Demo canvas: the DAG `<svg>` sets `height: auto` in `style` instead of `height="auto"` (not an SVG length), removing the Chrome console error with identical rendering. Smoke test checks every svg `width`/`height` is a valid length.
- `sdk-api.txt` uses `<repo>` paths so `sdk:api --check` is stable on Linux and macOS.

## [1.8.0]

#### 2026-11-30

- Host attributes (`className`, `data-*`, `title`, `aria-*`, and the rest of the host tag) are part of `cursor/canvas` component props and render on the root. Form controls keep `aria-*`, `id`, and input attributes on the control.
- Chart knobs the SDK does not declare are a direct `@mantine/charts` or `recharts` import.

## [1.7.0] — 2026-11-15

- Superset `DomForwardProps`: native host attrs on primitives (`aria-*`, `data-*`, `id`, …); shim forwards to Mantine or wrapper hosts; bar/line charts use an outer `div` for DOM attrs.
- `src/superset/shim-props.d.ts` and barrel re-exports align in-repo `cursor/canvas` types with npm `types`.
- DOM forwarding render tests; superset contract sample for `aria-label` on `Stack`.
- Refreshed `docs/demo-*.png` for current open-canvas export height.

## [1.6.0] — 2026-11-11

- Dark theme text/fill/stroke tokens use `#F0F0F0` base (cursor-core parity).
- Export host wrapper uses a transparent background so the page shell owns surface color.
- Demo canvas synced from open-canvas showcase; refreshed `docs/demo-*.png`.

## [1.5.2] — 2026-11-11

- `useCanvasState`: tolerate sandboxed `localStorage` (SecurityError) and hydrate from `globalThis.__canvasJsonState` when export inlines sidecar state.

## [1.5.1] — 2026-11-11

- Charts: disable Recharts 3 default legend/tooltip sorting so multi-series labels follow SDK `series[]` order.

## [1.5.0] — 2026-11-03

- Split `cursor-canvas` shim into tree-shakeable modules (`chart-shared`, per-chart files, `ui/*`); publish `src/shim` and `src/runtime` on npm; lazy `pie-donut` chunk.
- Drop test-only `charts.tsx` barrel; chart unit tests import `chart-shared` directly.
- ESLint formatting aligned with typescript-starter (2-space indent); contract consumer generator matches eslint output.

## [1.4.0] — 2026-11-03

- Bar charts: SDK-matched series colors, horizontal value labels and grid; single-series per-category bar fills; `extra.categoryAxis.width` in superset typings.
- Demo canvas synced with open-canvas showcase; refreshed `docs/demo-*.png` baselines.
- Contract consumer regenerated in repo style; bar chart unit tests.
- `package.json` `repository` field normalized for npm; `.prettierrc.json` with `requirePragma` so external format-on-save hooks skip sources.

## [1.3.0] — 2026-10-30

- Host tokens: category `gray` follows the active canvas palette `foregroundTertiary` (SDK rule); category tables rebuild after workbench foreground overrides so `useHostTheme().category.gray` stays aligned with `text.tertiary`.
- Tests for category hues, Swatch light/dark gray, and UsageBar segment colors; refreshed `docs/demo-*.png` baselines.
- Test harness: jsdom `ResizeObserver` layout mock, chart prop fixes (no invalid DOM attrs), nested `Text` coercion; quiet `prepublishOnly` / smoke stderr.

## [1.2.1] — 2026-10-28

- Vendor docs: rewrite `~/.cursor/skills-cursor/...` paths to `../canvas-sdk` / `../canvas/SKILL.md` for `open-canvas vendor-path` agents (`npm run patch:vendor-paths`; runs at end of `sync:sdk`).

## [1.2.0] — 2026-10-20

- **Superset typings:** ship `src/superset/` on npm (`types` and `cursor/canvas` path for open-canvas); bar/line chart `extra` props and value-axis helpers.
- **Toolchain:** npm (drop pnpm), Node `24.11.1` via `.nvmrc`, ESLint 10 + stylistic/import rules aligned with open-canvas; single-job CI on `setup-node`.
- **Demo & docs:** expanded demo canvas with inlined state; README positions the repo as a standalone project (credit to upstream).
- **Charts & host tokens:** continued IDE parity (reference lines, value axis, donut center labels, host theme wiring).

## [1.1.2] — 2026-10-14

- Donut charts: center total + “Total” label via host typography and text colors (not Mantine `chartLabel` only).

## [1.1.1] — 2026-10-14

- Charts: horizontal bar category ticks, pie/donut legend highlight, line `smooth`, reference lines, and value-axis defaults closer to IDE.
- Shim components and `CanvasMantineRoot` use host theme tokens more consistently.
- Pre-push hook skips rewriting unchanged contract consumer; release skill documents agent boundaries.

## [1.1.0] — 2026-10-14

- Vendored IDE `canvas-sdk` under `src/vendor/canvas-sdk/`; npm `types` and `./canvas-sdk` export use that tree.
- Strict export contract: shim barrel matches vendored `index.d.ts`; generated consumer in `src/contract/`.
- Host `brand` (Cursor / Grok): `host-tokens`, `CanvasMantineRoot`, chart sequence and component styling from `useHostTheme()`.
- SDK sync / render-compat skill; `test:render-compat` and `test:demo-screenshots` (open-canvas) for local vendor updates.
- Contract scripts in TypeScript (`tsx`); sync strips test maps and `sourceMappingURL` footers; `canvas-action-dispatch` stub when IDE bundle omits `internal/`.
- Dev: Vitest 4.1.11; pnpm audit overrides for transitive advisories.

## [1.0.2]

- IDE SDK snapshot + shim export contract tests.
