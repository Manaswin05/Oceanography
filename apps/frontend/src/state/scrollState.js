// Shared mutable scroll & pointer state read directly inside R3F useFrame()
// to avoid triggering React re-renders at 60fps.
export const scrollState = {
  progress: 0,       // Raw Lenis progress [0..1]
  smoothProgress: 0, // Damped progress for silky camera motion
  velocity: 0,       // Scroll velocity
  depth: 0,          // Current ocean depth in meters [0..10984]
  mouseX: 0,         // Normalized pointer X [-1..1]
  mouseY: 0,         // Normalized pointer Y [-1..1]
  lenis: null,       // Active Lenis instance
}

// World Y coordinates for the vertical 3D descent column.
// Camera starts just below the surface at y = 0 and descends to y = -150.
export const WORLD_MIN_Y = -150
export const WORLD_MAX_Y = 0
export const MAX_DEPTH_METERS = 10984

export function progressToWorldY(p) {
  return WORLD_MAX_Y + (WORLD_MIN_Y - WORLD_MAX_Y) * p
}

export function depthToProgress(depthMeters) {
  // Piecewise mapping so shallow rich zones get generous scroll space
  const anchors = [
    [0, 0.0],
    [200, 0.24],
    [1000, 0.44],
    [4000, 0.66],
    [6000, 0.84],
    [10984, 1.0],
  ]
  const d = Math.max(0, Math.min(MAX_DEPTH_METERS, depthMeters))
  for (let i = 0; i < anchors.length - 1; i++) {
    const [d0, p0] = anchors[i]
    const [d1, p1] = anchors[i + 1]
    if (d >= d0 && d <= d1) {
      return p0 + ((d - d0) / (d1 - d0)) * (p1 - p0)
    }
  }
  return 1
}

export function progressToDepth(p) {
  const anchors = [
    [0.0, 0],
    [0.24, 200],
    [0.44, 1000],
    [0.66, 4000],
    [0.84, 6000],
    [1.0, 10984],
  ]
  const clamped = Math.max(0, Math.min(1, p))
  for (let i = 0; i < anchors.length - 1; i++) {
    const [p0, d0] = anchors[i]
    const [p1, d1] = anchors[i + 1]
    if (clamped >= p0 && clamped <= p1) {
      return d0 + ((clamped - p0) / (p1 - p0)) * (d1 - d0)
    }
  }
  return MAX_DEPTH_METERS
}
