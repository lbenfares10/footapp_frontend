// Thème centralisé. 
// - palette: couleurs
// - semantic: couleurs "métier UI" (header, text, success, danger...)
// - tokens: spacing, radius, etc.
//
// !! Tu changes ici => toute l’app se met à jour !!

// src/shared/styles/theme.ts
export const palette = {
  // Fond général clair
  background: "#f9fafb",

  // Surfaces (cartes, zones, headers)
  surface: "#ffffff",
  mutedBg: "#f3f4f6",
  border: "#e5e7eb",

  // Texte
  textPrimary: "#111827",
  textSecondary: "#374151",
  textTertiary: "#6b7280",

  // Couleurs principales
  primary: "#16a34a",
  primaryLight: "#86efac",
  success: "#22c55e",
  error: "#ef4444",
  info: "#3b82f6",
  warning: "#f59e0b",
  danger: "#ef4444",

  // Accent
  highlight: "#bbf7d0",
};


export const tokens = {
  radius: {
    sm: 8,
    md: 10,
    lg: 14,
    pill: 999,
  },
  spacing: {
    xs: 6,
    sm: 10,
    md: 14,
    lg: 20,
    xl: 24,
  },
};

// Export d’un objet "theme" si tu préfères un seul import
export const theme = { palette, tokens };