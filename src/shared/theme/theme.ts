import { Theme } from "./types";

/**
 * 🎨 Thème clair
 * - Fond très lumineux (#F9FAF9)
 * - Couleur principale : #16A34A
 * - Texte foncé pour contraste
 */
export const lightTheme: Theme = {
  name: "light",
  isDark: false,
  colors: {
    // Couleurs de fond
    bg: {
      surface: "#F9FAF9",           // fond principal global (écran)
      elevated: "#FFFFFF",          // surfaces surélevées (cards, modals)
      inverse: "#0B0F0C",           // fond inverse (pour composants inversés)
      overlayScrim: "rgba(0,0,0,0.4)", // voile semi-transparent sur fond clair
    },

    // Couleurs du texte
    text: {
      primary: "#0B0F0C",  // texte principal
      secondary: "#333933", // sous-titres / texte secondaire
      muted: "#6B6F6C",     // texte désactivé ou faible contraste
      inverse: "#FFFFFF",   // texte sur fond foncé
    },

    // Accent principal (brand)
    accent: {
      default: "#16A34A",   // ta couleur principale
      onAccent: "#FFFFFF",  // texte lisible sur fond accentué
    },

    // Bordures
    border: {
      default: "#D1D5DB",   // gris standard
      muted: "#E5E7EB",     // gris plus clair
    },

    // Séparateur (ex: lignes de liste)
    separator: "#E5E7EB",

    // États interactifs
    state: {
      pressed: "rgba(0,0,0,0.08)",     // feedback lors d'un appui
      focused: "rgba(22,163,74,0.25)", // halo vert autour de l'élément focus
      disabled: "#9CA3AF",             // texte / bordure désactivée
    },

    // États de statut (succès, info, etc.)
    status: {
      success: "#16A34A", onSuccess: "#FFFFFF", // vert succès
      info: "#2563EB",    onInfo: "#FFFFFF",   // bleu informatif
      warning: "#D97706", onWarning: "#FFFFFF",// orange avertissement
      danger: "#DC2626",  onDanger: "#FFFFFF", // rouge erreur
    },
  },
};

/**
 * 🌙 Thème sombre
 * - Fond sombre (#0D0F0D)
 * - Texte clair
 * - Accent conservé (#16A34A)
 */
export const darkTheme: Theme = {
  name: "dark",
  isDark: true,
  colors: {
    // Fond
    bg: {
      surface: "#0D0F0D",            // fond principal
      elevated: "#1A1F1A",           // cartes / zones surélevées
      inverse: "#FFFFFF",            // fond inversé clair
      overlayScrim: "rgba(0,0,0,0.6)", // voile sombre (modals)
    },

    // Texte
    text: {
      primary: "#F5F7F5", // texte principal clair
      secondary: "#D1D5D1", // sous-titre / texte secondaire
      muted: "#9CA39C", // texte atténué
      inverse: "#0B0F0C", // texte sur fond clair
    },

    // Accent
    accent: {
      default: "#16A34A", // vert principal (même couleur, bonne lisibilité)
      onAccent: "#FFFFFF", // texte lisible sur accent
    },

    // Bordures
    border: {
      default: "#2D332D", // gris foncé visible
      muted: "#1C201C",   // gris plus subtil
    },

    // Séparateur
    separator: "#252A25",

    // États interactifs
    state: {
      pressed: "rgba(255,255,255,0.12)", // léger blanc pour effet press
      focused: "rgba(22,163,74,0.3)",    // halo vert focus
      disabled: "#555B55",               // gris désactivé
    },

    // États de statut
    status: {
      success: "#22C55E", onSuccess: "#FFFFFF", // vert vif
      info: "#3B82F6",    onInfo: "#FFFFFF",   // bleu
      warning: "#F59E0B", onWarning: "#FFFFFF",// orange
      danger: "#EF4444",  onDanger: "#FFFFFF", // rouge
    },
  },
};
