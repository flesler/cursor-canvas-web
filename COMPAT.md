# IDE SDK compatibility

## Policy

We implement **one** `cursor/canvas` surface: the IDE SDK snapshot in this repo. There is no runtime `v1 → v2` adapter chain.

|Change|What to do|
|---|---|
|New SDK export / optional prop|Implement in `src/shim/`, `npm run sync:sdk`, contract green → **patch** npm|
|Breaking SDK change|Fix shim or **major** bump; document minimum Cursor / skill date here|
|Old Cursor / old skill|Not supported on `main`; use an older shim release from git/npm|

**Defensive / back-compat** (extra fields, web-only behavior) lives only at documented boundaries — see `AGENTS.md` — with a short comment or dev log at the call site, not scattered version checks.

## Snapshot

- **Vendored contract:** `src/vendor/canvas-sdk/` (`.d.ts` tree + `manifest.json`).
- **IDE reference:** `~/.cursor/skills-cursor/canvas/sdk/` (copied by `npm run sync:sdk`).
- **Recorded target:** `src/vendor/canvas-sdk/manifest.json` (`syncedAt`, `sdkSource`, `indexLines`, `contentHash`).
- **Hash:** `contentHash` in manifest (SHA-256 over vendored `.d.ts` via `scripts/hash-canvas-sdk-tree.ts`). Cursor separately writes `canvases/node_modules/canvas-sdk-version` in the IDE; do not duplicate that file in our vendor tree or skill bundle.
- **Minimum SDK snapshot:** see manifest `syncedAt` for the npm release you ship; bump intentionally via sync + contract.

Published npm **types** resolve to `src/superset/index.d.ts`: the vendored SDK plus [superset](#superset) features. The pure IDE snapshot stays at `src/vendor/canvas-sdk/index.d.ts` (subpath `@flesler/cursor-canvas-web/canvas-sdk` for consumers copying the tree).

## Contract tests

|Script|What it checks|
|---|---|
|`npm run sync:sdk`|**Manual.** Copy IDE `sdk/*.d.ts` into `src/vendor/canvas-sdk/`, refresh `manifest.json`, restore `internal/canvas-action-dispatch.d.ts` stub if the skill bundle omits `internal/`.|
|`npm run test:contract`|Strict export parity (`src/shim/cursor-canvas.tsx` vs vendored `index.d.ts`), consumer `tsc`, then `build:lib`.|
|`npm run check:sdk-live`|Diff live Cursor SDK vs the shim barrel (does not write files).|
|`npm run test:render-compat`|**Local only** when vendor differs from HEAD: contract on synced tree, then smoke with HEAD vendor + current shim. Not CI. See `.cursor/skills/sdk-sync-compat/SKILL.md`.|
|`npm run test:demo-screenshots`|**Local only** (needs sibling open-canvas): render demo light/dark, compare to `docs/demo-*.png`. `test:demo-screenshots:update` refreshes baselines after review.|

## Stack

- **Peers:** `@mantine/core` / `@mantine/charts` **^8.3** (upstream PoC targeted Mantine 7), `recharts` ^2.15 or ^3.

## Intentional shim differences

|Area|IDE SDK|This shim|
|---|---|---|
|`useCanvasState`|`.canvas.data.json` sidecar|`localStorage`|
|`useCanvasAction`|IDE dispatch|no-op (dev log)|
|Charts|Pure SVG|Mantine + Recharts. Knobs the SDK lacks are a direct library import, not a shim prop|
|Host theme SSE / workbench overrides|live host|Mantine light/dark only|
|`useHostTheme().chart`|Not in public `hooks.d.ts` today; some canvases use `theme.chart.palette.*` at runtime|`{ palette: chartPalette, sequence: chartColorSequence }`|
|`useHostTheme().radius` / `.typography` / `.spacing`|Declared in `theme.d.ts`, not on `CanvasHostTheme` in `hooks.d.ts`|Exposed for canvases that read layout tokens from the theme hook|
|`Pill` `tone`|Deprecated; IDE renders neutral only|Accepts `tone` for older canvases; ignored at render (neutral styling)|
|`reshapeLineChartData`|Not in IDE `index.d.ts`|Internal helper in `chart-shared.tsx` (not barrel-exported)|
|Host `brand: grok`|Grok palettes, chart sequence, Sand radii/typography|`resolveTheme` / `useHostTheme`; web defaults to `cursor` + Mantine scheme|

## Superset

Web-only props on `cursor/canvas` components are native host attributes (`DomForwardProps`) and, on Mantine-backed components, `library`. A canvas that uses host attrs still opens in Cursor; the IDE typechecks the SDK and does not apply them. A canvas that depends on `library` is web-first (like `/extend`). For styling that must match in both places, put `className` on a real element (`<div className="…">`).

- **Typings:** `src/superset/index.d.ts` re-exports the vendored SDK (`export *`) and overrides component props with `DomForwardProps` in `shim-props.d.ts`. npm `types` points here. In this repo, `tsconfig` paths map `cursor/canvas` to `src/shim/cursor-canvas.tsx`, which re-exports the same props.
- **Host attrs:** `className`, `id`, `title`, `role`, `hidden`, `tabIndex`, `lang`, `dir`, `aria-*`, `data-*`, and other non-conflicting attrs from `ComponentPropsWithoutRef` on the host tag. The shim forwards them to the Mantine root, or to a wrapper `div`/`span` for charts. Conflicting host keys (`Toggle` `size`, `IconButton` `color`, form `defaultValue`/`defaultChecked`, and any key the SDK already owns such as `style`) stay SDK-owned.
- Chart knobs the SDK does not declare: pass them through the web-only `library` prop (shallow merge onto `@mantine/charts` after the shim builds props), or use a copied wrapper (open-canvas `source --eject`) or a direct `@mantine/charts` / `recharts` import.

## Library (web-only)

Every `cursor/canvas` component takes `library?: LibraryProp<L>` via `WithLibrary<P, L>`: `P` is the SDK props (plus host attrs), `L` is that component's underlying props (Mantine, or the host element when the shim renders DOM directly). It is a partial or `(computed) => partial`, merged last onto the props about to be rendered. `library` is stripped before `...rest`. The IDE SDK does not declare it; canvases that depend on it are web-first.

## Extend

`@flesler/cursor-canvas-web/extend` exposes the internals the chart wrappers use: tone colors (`toneHex`, `toneColor`), series color sequences, `useHostTheme`, `useSeriesColor`, the legend/tooltip/axis/bar-label helpers from `chart-shared.tsx`, and `PieChartLegend`. Copy a wrapper (open-canvas `source BarChart`), point its `./chart-shared`, `./use-tokens`, and `./theme` imports at `/extend`, then add Recharts pieces (for example a `ReferenceLine` on the x axis) with the SDK colors and styles unchanged.

Two knobs exist only for copied wrappers; the `cursor/canvas` charts never use them: `horizontalBarProps(withValueLabel, { labelWidth })` widens the horizontal bar category column (default 96 px), and `staggerReferenceLines(lines, minGap?)` gives reference lines within `minGap` of each other different `labelPosition` corners: the first keeps the IDE's spot (right end, above the line), the next moves to the left end, then below the line. The SDK charts' label chips follow that `labelPosition` too; without one they sit where the IDE draws them.

It also has `en-US` formatting helpers for report canvases: `pct`, `pctDelta`, `compactNumber`, `duration`, `formatIsoDate` (a `YYYY-MM-DD` string keeps its calendar date in every time zone), and `dayKey` (the `YYYY-MM-DD` local day of a timestamp in an IANA time zone).

It is web-only and not part of the IDE SDK, and `cursor/canvas` does not re-export it. A canvas that imports `/extend` renders only on the web and cannot be exported to the Cursor IDE format.

## open-canvas

Point dependency at this fork, alias `cursor/canvas` to the package (no `cursor-canvas-entry` wrapper). Copy vendored types from `@flesler/cursor-canvas-web/canvas-sdk` into the skill bundle as `assets/sdk/*.d.ts`.

`open-canvas verify` maps `cursor/canvas` to `src/superset/index.d.ts`. Run `open-canvas verify` and optional `CANVAS_CONTRACT_FIXTURES` via open-canvas `test:contract`.
