/**
 * Chaque clé correspond à un rôle fonctionnel (et non à une couleur brute).
 * Cela permet de changer les couleurs sans toucher les composants.
 */
export type ColorRole = {
  // Fond et surfaces (écran, cartes, overlays)
  bg: {
    surface: string;       // fond principal de l'app
    elevated: string;      // surface légèrement surélevée (carte)
    inverse: string;       // couleur inverse (texte clair sur fond sombre, etc.)
    overlayScrim: string;  // voile semi-transparent pour modals, dialogs, toasts, etc.
  };

  // Couleurs de texte principales
  text: {
    primary: string;       // texte standard
    secondary: string;     // texte secondaire (légèrement atténué)
    muted: string;         // texte désactivé / commentaire
    inverse: string;       // texte sur fond inversé
  };

  // Couleurs d’action ou d’accent
  accent: {
    default: string;       // couleur principale de l’app (brand)
    onAccent: string;      // texte ou icône sur couleur d’accent
    secondary: string;     // couleur secondaire
    onSecondary: string;   // texte sur couleur secondaire
  };

  // Bordures et séparateurs
  border: {
    default: string;       // bordures standards
    muted: string;         // bordures plus discrètes
  };

  separator: string;        // séparateurs entre listes / éléments

  shadow: {
    default: string;        // couleur d'ombre par défaut
  };

  // Couleurs de statut (succès, erreur, info…)
  status: {
    success: string;       // vert : succès
    onSuccess: string;     // texte sur fond succès
    info: string;          // bleu : info
    onInfo: string;        // texte sur fond info
    warning: string;       // jaune : avertissement
    onWarning: string;     // texte sur fond warning
    danger: string;        // rouge : erreur
    onDanger: string;      // texte sur fond danger
  };

  // États UI (pressé, focus, désactivé)
  state: {
    pressed: string;       // overlay quand l'élément est pressé
    focused: string;       // anneau de focus (accessibilité)
    disabled: string;      // couleur des éléments désactivés
    disabledOverlay: string; // overlay pour éléments désactivés
  };
};

/**
 * Thème complet : couleurs + métadonnées
 */
export type Theme = {
  name: "light" | "dark";   // nom du thème
  isDark: boolean;          // pratique pour tester rapidement le mode
  colors: ColorRole;        // couleurs sémantiques
};
