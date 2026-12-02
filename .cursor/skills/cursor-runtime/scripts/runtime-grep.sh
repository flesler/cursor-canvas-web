#!/usr/bin/env bash
# Print the IDE canvas runtime's code around a symbol: runtime-grep.sh <regex> [context chars, default 300].
# No args: print the bundle path. CURSOR_CANVAS_RUNTIME overrides the lookup.
set -euo pipefail

find_runtime() {
  local candidates=(
    "${CURSOR_CANVAS_RUNTIME:-}"
    "/Applications/Cursor.app/Contents/Resources/app/extensions/cursor-agent-exec/dist/canvas-runtime/canvas-runtime.esm.js"
    "/usr/share/cursor/resources/app/extensions/cursor-agent-exec/dist/canvas-runtime/canvas-runtime.esm.js"
    "/opt/Cursor/resources/app/extensions/cursor-agent-exec/dist/canvas-runtime/canvas-runtime.esm.js"
    "${LOCALAPPDATA:-}/Programs/cursor/resources/app/extensions/cursor-agent-exec/dist/canvas-runtime/canvas-runtime.esm.js"
  )
  for f in "${candidates[@]}"; do
    if [[ -n "$f" && -f "$f" ]]; then
      echo "$f"
      return
    fi
  done
  echo "runtime-grep: canvas-runtime.esm.js not found; set CURSOR_CANVAS_RUNTIME" >&2
  exit 1
}

runtime="$(find_runtime)"
if [[ $# -eq 0 ]]; then
  echo "$runtime"
  exit 0
fi
ctx="${2:-300}"
rg -o ".{0,${ctx}}$1.{0,${ctx}}" "$runtime"
