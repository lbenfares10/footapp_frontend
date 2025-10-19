export type Filter = {
  // Ajoute/retire ce dont tu as besoin : ville, date, niveau, etc.
  query?: string;       // texte libre (nom/ville/etc.)
  city?: string;
  dateFrom?: string;    // "YYYY-MM-DD"
  dateTo?: string;      // "YYYY-MM-DD"
  level?: string;       // "Débutant" | "Intermédiaire" | "Avancé"
  position?: string;    // "Gardien" | "Défenseur" | "Milieu" | "Attaquant"
};