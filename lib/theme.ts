export const colors = {
  // Backgrounds — deep near-black matching screenshots
  bg: '#080c08',
  bgCard: '#0e130e',
  bgMuted: '#161d16',

  // ORC green — muted forest palette matching screenshots
  green: '#2d5c2d',
  greenAccent: '#3d8c3d',
  greenDim: '#1a301a',

  // Ember / amber accent
  ember: '#b85c2a',

  // Text
  text: '#dde8dd',
  textMuted: '#5a6e5a',
  textDim: '#2e3e2e',

  // Status dots
  statusActive: '#3d8c3d',
  statusWaking: '#b85c2a',
  statusIdle: '#2a382a',
  statusError: '#7a1e1e',

  // Borders
  border: '#1a231a',
  borderAccent: '#2d5c2d',
}

export const fonts = {
  size: {
    xs: 11,
    sm: 13,
    base: 15,
    lg: 17,
    xl: 20,
    xxl: 24,
    xxxl: 30,
  },
  weight: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    heavy: '800' as const,
  },
}

export const radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  full: 9999,
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
}
