---
name: sdk-sync-compat
description: Read before syncing canvas-sdk or checking cross-snapshot render compat.
---

# Canvas SDK sync and render compatibility

## Manual sync only

`npm run sync:sdk` copies IDE `sdk/*.d.ts` into `src/vendor/canvas-sdk/` and strips `*.test.d.ts`, `*.d.ts.map`, and `//# sourceMappingURL=` footers. It records the IDE tree's `sourceHash` in `manifest.json` and regenerates `src/contract/sdk-api.txt`. Nothing in CI, hooks, or `test:contract` runs sync or reads `~/.cursor`.

`npm run check:sdk-live` tells whether a sync is due: it diffs live exports and fails when the IDE SDK's hash differs from `sourceHash`.

## Workflow (local, before commit)

1. `npm run sync:sdk` — vendor + `src/vendor/canvas/SKILL.md` are **uncommitted**.
2. Read `git diff src/contract/sdk-api.txt`: the API and doc-comment changes, free of declaration formatting noise (required → optional props, new exports, documented behavior such as an ignored prop). Doc changes may need `COMPAT.md` / README updates.
3. Wire new `index.d.ts` exports in `src/shim/` if needed. A new component needs a `MINIMAL` entry in `src/shim/__tests__/minimalProps.test.tsx`; a prop the SDK made optional becomes a type error there until removed, and the test then renders without it.
4. `npm run ci:local` — typecheck, lint, test, contract on the **new** vendor tree (`test:contract` fails when `sdk-api.txt` is stale).
5. `npm run test:render-compat` — copies vendor aside, runs gates, swaps in a **temp** copy of HEAD’s SDK (via `git archive` only — no `checkout`/`stash`), `typecheck` + `npm run test`, then **always** restores the starting vendor tree on exit (success or failure).
6. `npm run test:demo-screenshots` — full-page PNGs via open-canvas (`1280` wide; height follows demo + shim) into `.cursor/canvases/out/screenshots/`, compared to committed `docs/demo-*.png` ignoring antialiasing. A failure names the first differing row and writes `*.diff.png` beside the candidates; look at it before deciding. A `note:` that the baselines came from another OS or Playwright version means font metrics may explain the drift, so don't refresh baselines for that alone. Restoring old PNGs without updating the shim will fail (e.g. height drift after `CanvasMantineRoot` / host tokens). After review: `npm run test:demo-screenshots:update` (also records the render environment).
7. Commit vendor + `sdk-api.txt` + shim (+ updated `docs/demo-*.png` when visuals changed) together.

If you already committed the sync: **once**, `git reset --soft HEAD^` to put the release back in the index/worktree, run steps 4–5, recommit. No `HEAD^` automation in scripts.

## What `test:render-compat` is not

- Not in CI (no uncommitted vendor there).
- No checked-in baseline fixture — old SDK is whatever `git` has at `HEAD` for `src/vendor/canvas-sdk/`.

