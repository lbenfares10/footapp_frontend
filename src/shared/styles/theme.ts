// Thème centralisé. 
// - palette: couleurs
// - semantic: couleurs "métier UI" (header, text, success, danger...)
// - tokens: spacing, radius, etc.
//
// !! Tu changes ici => toute l’app se met à jour !!

export const palette = {
  // Base (dark)
  background: "#0f172a", // slate-900
  surface: "#1f2937",    // slate-800
  border: "#334155",     // slate-700
  textPrimary: "#e5e7eb",// gray-200
  textSecondary: "#94a3b8", // slate-400

  // Accents
  primary: "#22c55e",    // green-500
  secondary: "#94a3b8",
  primaryMuted: "#16a34a",
  info: "#60a5fa",       // blue-400
  warning: "#f59e0b",
  danger: "#ef4444",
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