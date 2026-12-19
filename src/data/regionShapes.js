// type: box | sphere | capsule
// size: box = [w, h, d], sphere = [radius], capsule = [radius, length]
// pos: [x, y, z]. x = left/right, y = up, z = front (+) / back (-)
export const REGION_SHAPES = [
  { id: 'chest_upper', type: 'box', size: [0.8, 0.3, 0.3], pos: [0.42, 2.5, 0.2], mirror: true },
  { id: 'chest_lower', type: 'box', size: [0.8, 0.35, 0.3], pos: [0.42, 2.17, 0.2], mirror: true },
  { id: 'abs', type: 'box', size: [0.9, 0.95, 0.3], pos: [0, 1.45, 0.2], mirror: false },
  { id: 'delt_front', type: 'sphere', size: [0.17], pos: [1.15, 2.5, 0.12], mirror: true },
  { id: 'delt_side', type: 'sphere', size: [0.17], pos: [1.3, 2.5, 0], mirror: true },
  { id: 'delt_rear', type: 'sphere', size: [0.17], pos: [1.15, 2.5, -0.12], mirror: true },
  { id: 'biceps_short', type: 'capsule', size: [0.1, 0.6], pos: [1.25, 1.95, 0.1], mirror: true },
  { id: 'biceps_long', type: 'capsule', size: [0.1, 0.6], pos: [1.42, 1.95, 0.1], mirror: true },
  { id: 'triceps_lateral', type: 'capsule', size: [0.11, 0.6], pos: [1.33, 1.95, -0.12], mirror: true },
  { id: 'lats', type: 'box', size: [0.5, 0.9, 0.25], pos: [0.62, 1.9, -0.2], mirror: true },
  { id: 'traps_upper', type: 'box', size: [0.5, 0.3, 0.25], pos: [0.27, 2.85, -0.1], mirror: true },
  { id: 'glutes_max', type: 'sphere', size: [0.28], pos: [0.3, 0.7, -0.2], mirror: true },
  { id: 'quads_vasti', type: 'capsule', size: [0.22, 1.0], pos: [0.5, -0.3, 0.08], mirror: true },
  { id: 'quads_rf', type: 'capsule', size: [0.14, 1.0], pos: [0.35, -0.3, 0.16], mirror: true },
  { id: 'hams_lateral', type: 'capsule', size: [0.2, 1.0], pos: [0.42, -0.3, -0.12], mirror: true },
  { id: 'calves_gastroc', type: 'capsule', size: [0.15, 0.9], pos: [0.42, -1.9, -0.05], mirror: true },
]