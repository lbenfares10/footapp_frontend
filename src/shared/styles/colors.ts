/* -------------------------------------------------------------------------- */
/*                          THÈME (CLAIR SEULEMENT)                            */
/* -------------------------------------------------------------------------- */
/**
 * 🎨 Le thème ne contient QUE les couleurs. Aucune notion d’espacement/typo/radius.
 * Palette épurée et moderne (neutres froids + accent indigo-violet).
 * Tu peux centraliser cet objet dans un fichier partagé si besoin.
 */
export const COLORS = {
  // Fond global (écran)
  bg: "#F8FAFC", // gris très clair (slate-50)

  // Surfaces (cartes/inputs)
  surface: "#FFFFFF",
  surfaceAlt: "#FFFFFF", // on supprime l'effet glass, surface pleine

  // Texte
  textPrimary: "#0B1220", // presque noir, meilleure lisibilité
  textSecondary: "#667085", // gris moyen moderne
  textMuted: "#98A2B3", // gris doux pour placeholders

  // Accent
  primary: "#4CB881",
  primaryAlt: "#65C597",
  secondary: "#E7D3A5",
  secondaryAlt: "#F0DEBB",

  // États
  info: "#2563EB",
  danger: "#EF4444",
  success: "#10B981",
  warning: "#F59E0B",
  
  // Bordures/dividers
  border: "#E5E7EB",
  divider: "#E6E6E6"
} as const;
