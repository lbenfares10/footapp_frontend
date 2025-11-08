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
    border: "#e5e7eb",

    // Texte
    text: {
        primary: "#111827",
        secondary: "#374151",
        tertiary: "#6b7280",
        muted: "#6b7280"
    },

    // Couleurs principales
    primary: "#16a34a",
    secondary: "#86efac",
    success: "#22c55e",
    info: "#3b82f6",
    warning: "#f59e0b",
    danger: "#ef4444"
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