// Lighting / grading presets for maps (client only reads these).
export const MOODS = {
  day: {
    sky: { top: '#4f86d1', mid: '#a6c6ea', bottom: '#dcd6c8', sun: [0.4, 0.8, 0.3], sunCol: '#fff3dd', sunK: 3 },
    fog: { color: '#bcd0e2', near: 40, far: 160 }, sun: { dir: [-0.5, 1, -0.35], color: '#fff1d6', intensity: 2.8 },
    hemi: { sky: '#d6e4ff', ground: '#7a6a58', intensity: 1.15 }, exposure: 1.0, grade: { sat: 1.12, contrast: 1.06 },
  },
  office: {
    sky: { top: '#5b8ccc', mid: '#b4cfe8', bottom: '#e2ddd2', sun: [0.4, 0.7, 0.4], sunCol: '#fff6e8', sunK: 2.2, panel: '#ffffff', panelK: 1.2 },
    fog: { color: '#c9d6e2', near: 40, far: 140 }, sun: { dir: [-0.45, 0.85, -0.6], color: '#fff3e0', intensity: 2.2 },
    hemi: { sky: '#e6eefc', ground: '#8a8478', intensity: 1.2 }, exposure: 0.98, grade: { sat: 1.05, contrast: 1.05, shadowTint: [0.95, 0.98, 1.06] },
  },
  warm: {
    sky: { top: '#6d8fc9', mid: '#f0c9a0', bottom: '#e9cfa8', sun: [0.5, 0.45, 0.3], sunCol: '#ffd9a8', sunK: 3, panel: '#ffe2bc', panelK: 0.8 },
    fog: { color: '#e6cfb0', near: 30, far: 120 }, sun: { dir: [-0.7, 0.75, -0.3], color: '#ffd6a0', intensity: 2.4 },
    hemi: { sky: '#ffe6c9', ground: '#7a5a40', intensity: 1.1 }, exposure: 1.0, grade: { sat: 1.15, contrast: 1.07, shadowTint: [0.98, 0.94, 1.05], hiTint: [1.04, 1.0, 0.94] },
  },
  sunset: {
    sky: { top: '#3e4f8f', mid: '#e98a5a', bottom: '#f4c48a', sun: [0.8, 0.18, 0.2], sunCol: '#ffb070', sunK: 5 },
    fog: { color: '#d99a78', near: 35, far: 140 }, sun: { dir: [-0.85, 0.42, -0.2], color: '#ffb47a', intensity: 3.0 },
    hemi: { sky: '#ffc3a0', ground: '#5a4a5a', intensity: 1.0 }, exposure: 1.0, grade: { sat: 1.18, contrast: 1.08, shadowTint: [0.9, 0.92, 1.12], hiTint: [1.06, 0.98, 0.9] },
  },
  dusk: {
    sky: { top: '#2a3466', mid: '#b07a92', bottom: '#f2a878', sun: [0.7, 0.08, 0.3], sunCol: '#ffb08a', sunK: 3 },
    fog: { color: '#8a7488', near: 28, far: 120 }, sun: { dir: [-0.6, 0.5, 0.4], color: '#ffc0a0', intensity: 1.7 },
    hemi: { sky: '#a99ccf', ground: '#5a4648', intensity: 1.1 }, exposure: 1.08, grade: { sat: 1.1, contrast: 1.06, shadowTint: [0.94, 0.92, 1.08], hiTint: [1.05, 0.99, 0.95] },
  },

  night: {
    sky: { top: '#0b1030', mid: '#24305a', bottom: '#4a4a6a', sun: [0.3, 0.6, -0.5], sunCol: '#b8c8ff', sunK: 1.5 },
    fog: { color: '#252c48', near: 18, far: 80 }, sun: { dir: [0.35, 0.8, -0.5], color: '#9fb4ff', intensity: 1.0 },
    hemi: { sky: '#6a7ab8', ground: '#2a2530', intensity: 0.95 }, exposure: 1.2, grade: { sat: 1.05, contrast: 1.1, shadowTint: [0.85, 0.9, 1.2], hiTint: [1.05, 1.0, 0.92] },
  },
  space: {
    sky: { top: '#03040c', mid: '#0a0f24', bottom: '#141a36', sun: [0.6, 0.3, 0.4], sunCol: '#dfe8ff', sunK: 2, panel: '#9fd0ff', panelK: 0.6 },
    fog: { color: '#0c1224', near: 40, far: 140 }, sun: { dir: [-0.5, 0.8, 0.4], color: '#cfe0ff', intensity: 1.2 },
    hemi: { sky: '#9ab8e8', ground: '#2a3040', intensity: 1.25 }, exposure: 1.1, grade: { sat: 1.1, contrast: 1.1, shadowTint: [0.88, 0.95, 1.15], hiTint: [1.0, 1.0, 1.02] }, stars: true,
  },
  tropical: {
    sky: { top: '#2f7fd6', mid: '#8fd0f0', bottom: '#e6f2f0', sun: [0.3, 0.9, 0.2], sunCol: '#fff8e0', sunK: 3.5 },
    fog: { color: '#a8daf0', near: 50, far: 180 }, sun: { dir: [-0.35, 1, 0.25], color: '#fff4d8', intensity: 3.0 },
    hemi: { sky: '#cfeaff', ground: '#c8b08a', intensity: 1.15 }, exposure: 1.0, grade: { sat: 1.2, contrast: 1.06 },
  },
};
export function mood(name, extra = {}) { return { ...JSON.parse(JSON.stringify(MOODS[name])), ...extra }; }
