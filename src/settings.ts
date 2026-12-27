export interface ScrollSettings {
  smoothing: number
  wheelMultiplier: number
  wheelStep: number
  inertia: boolean
  inertiaTauMs: number
  inertiaIdleMs: number
  inertiaWindowMs: number
  touchMultiplier: number
  flingMs: number
  flingStaleMs: number
  keyStep: number
  pageRatio: number
  overscroll: boolean
  overscrollSpring: number
  overscrollResistance: number
  infinite: boolean
  native: boolean
}

export const defaultSettings: ScrollSettings = {
  smoothing: 0.146,
  wheelMultiplier: 1,
  wheelStep: 80,
  inertia: true,
  inertiaTauMs: 320,
  inertiaIdleMs: 50,
  inertiaWindowMs: 100,
  touchMultiplier: 1,
  flingMs: 260,
  flingStaleMs: 80,
  keyStep: 120,
  pageRatio: 0.8,
  overscroll: true,
  overscrollSpring: 0.1,
  overscrollResistance: 0.5,
  infinite: false,
  native: true,
}
