import type { LibraryProp } from '../superset/shim-props.js'

/**
 * Shallow-merge `library` onto the props about to reach the underlying component.
 * `C` is the object the shim built; `L` is the underlying component's props.
 */
export function applyLibrary<C extends object, L extends object>(
  computed: C,
  library?: LibraryProp<L>,
): C & Partial<L> {
  if (!library) {
    return computed
  }
  const patch = typeof library === 'function' ? library(computed as C & L) : library
  return { ...computed, ...patch }
}