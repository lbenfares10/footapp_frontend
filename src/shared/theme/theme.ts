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
      surface: "#F8FAFC",           // fond principal global (écran)
      elevated: "#FFFFFF",          // surfaces surélevées (cards, modals)
      inverse: "#0B1220",           // fond inverse (pour composants inversés)
      overlayScrim: "rgba(0,0,0,0.4)", // voile semi-transparent sur fond clair
    },

    // Couleurs du texte
    text: {
      primary: "#0B1220",  // texte principal
      secondary: "#667085", // sous-titres / texte secondaire
      muted: "#98A2B3",     // texte désactivé ou faible contraste
      inverse: "#FFFFFF",   // texte sur fond foncé
    },

    // Accent principal (brand)
    accent: {
      default: "#26a93f",   // ta couleur principale
      onAccent: "#FFFFFF",  // texte lisible sur fond accentué
      secondary: "#E7D3A5", // ta couleur secondaire
      onSecondary: "#0B1220", // texte lisible sur fond secondaire
    },

    // Bordures
    border: {
      default: "#E5E7EB",   // gris standard
      muted: "#F1F5F9",     // gris plus clair
    },

    // Séparateur (ex: lignes de liste)
    separator: "#E6E6E6",   // gris standard

    // Ombres
    shadow: {
      default: "#000000",   // noir pour les ombres
    },

    // États interactifs
    state: {
      pressed: "rgba(0,0,0,0.08)",     // feedback lors d'un appui
      focused: "rgba(76, 184, 129, 0.25)", // halo vert autour de l'élément focus
      disabled: "#9CA3AF",             // texte / bordure désactivée
      disabledOverlay: "rgba(255,255,255,0.6)", // overlay pour éléments désactivés
    },

    // États de statut (succès, info, etc.)
    status: {
      success: "#10B981", onSuccess: "#FFFFFF", // vert succès
      info: "#2563EB", onInfo: "#FFFFFF",   // bleu informatif
      warning: "#F59E0B", onWarning: "#FFFFFF",// orange avertissement
      danger: "#EF4444", onDanger: "#FFFFFF", // rouge erreur
    },
  },
};

/**
 * 🌙 Thème sombre
 * - Fond sombre (#0D0F0D)
 * - Texte clair
 * - Accent conservé (#4CB881)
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
      default: "#4CB881", // vert principal (même couleur, bonne lisibilité)
      onAccent: "#FFFFFF", // texte lisible sur accent
      secondary: "#E7D3A5", // On garde le même secondaire pour l'instant
      onSecondary: "#0B1220",
    },

    // Bordures
    border: {
      default: "#2D332D", // gris foncé visible
      muted: "#1C201C",   // gris plus subtil
    },

    // Séparateur
    separator: "#252A25",

    // Ombres
    shadow: {
      default: "#000000",   // noir pour les ombres
    },

    // États interactifs
    state: {
      pressed: "rgba(255,255,255,0.12)", // léger blanc pour effet press
      focused: "rgba(76, 184, 129, 0.3)",    // halo vert focus
      disabled: "#555B55",               // gris désactivé
      disabledOverlay: "rgba(0,0,0,0.4)", // overlay pour éléments désactivés
    },

    // États de statut
    status: {
      success: "#10B981", onSuccess: "#FFFFFF", // vert vif
      info: "#3B82F6", onInfo: "#FFFFFF",   // bleu
      warning: "#F59E0B", onWarning: "#FFFFFF",// orange
      danger: "#EF4444", onDanger: "#FFFFFF", // rouge
    },
  },
};
