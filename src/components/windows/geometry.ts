export interface Size {
  width: number
  height: number
}

export interface Geometry extends Size {
  x: number
  y: number
}

export type ResizeEdge = 'e' | 'w' | 's' | 'se' | 'sw'

export const MIN_WIDTH = 320
export const MIN_HEIGHT = 200
// A new window is 800 by 520, and grows with large screens up to a readable limit
const defaultSize = (workspace: Size): Size => ({
  width: Math.round(clamp(workspace.width * 0.54, 800, 1040)),
  height: Math.round(clamp(workspace.height * 0.66, 520, 700)),
})
const CASCADE_STEP = 32
const CASCADE_LENGTH = 6

// When min exceeds max (a very small workspace), max wins and the window still fits.
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/** Keeps a window completely inside the workspace, shrinking it only if it cannot fit. */
export function fit(window: Geometry, workspace: Size): Geometry {
  const width = Math.min(window.width, workspace.width)
  const height = Math.min(window.height, workspace.height)
  return {
    width,
    height,
    x: clamp(window.x, 0, workspace.width - width),
    y: clamp(window.y, 0, workspace.height - height),
  }
}

/** Centred in the workspace, with each further window offset so titles stay visible. */
export function initialGeometry(workspace: Size, index: number): Geometry {
  const { width, height } = defaultSize(workspace)
  const offset = ((index % CASCADE_LENGTH) - 1) * CASCADE_STEP
  return fit(
    {
      width,
      height,
      x: Math.round((workspace.width - width) / 2) + offset,
      y: Math.round((workspace.height - height) / 2) + offset,
    },
    workspace,
  )
}

/** Moves the named edges; the opposite edges stay where they are. */
export function resize(
  start: Geometry,
  edge: ResizeEdge,
  dx: number,
  dy: number,
  workspace: Size,
): Geometry {
  let left = start.x
  let right = start.x + start.width
  let bottom = start.y + start.height
  if (edge.includes('e')) right = clamp(right + dx, left + MIN_WIDTH, workspace.width)
  if (edge.includes('w')) left = Math.max(0, Math.min(left + dx, right - MIN_WIDTH))
  if (edge.includes('s')) bottom = clamp(bottom + dy, start.y + MIN_HEIGHT, workspace.height)
  return { x: left, y: start.y, width: right - left, height: bottom - start.y }
}
