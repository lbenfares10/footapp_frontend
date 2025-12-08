// Normalise une Date -> "YYYY-MM-DD" (simple pour le backend)
export function toYYYYMMDD(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// Fonction utilitaire pour formater la date sans millisecondes ni "Z"
export function toLocalIsoString(dateString: string) {
  const date = new Date(dateString);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return (
    date.getFullYear() +
    "-" +
    pad(date.getMonth() + 1) +
    "-" +
    pad(date.getDate()) +
    "T" +
    pad(date.getHours()) +
    ":" +
    pad(date.getMinutes()) +
    ":" +
    pad(date.getSeconds())
  );
}

export function toLocalDateTimeString(dateIso: string): string {
  const d = new Date(dateIso);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const seconds = String(d.getSeconds()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
}

/** Formate une date ISO en une chaîne lisible.
 * 
 * - Si la date est celle d'aujourd'hui, renvoie seulement l'heure (ex: "14:32:10").
 * - Sinon, renvoie uniquement la date (ex: "19/10/2025").
 * - Si aucune date n’est fournie, renvoie une chaîne vide.
 * 
 * @param iso - Chaîne de date au format ISO (ex: "2025-10-19T12:30:00Z").
 * @returns Une chaîne formatée représentant l’heure ou la date.
 */
export function formatTime(iso?: string | null): string {
  // Si aucune date n'est passée (null ou undefined), on retourne une chaîne vide
  if (!iso) return "";

  // On crée un objet Date à partir de la chaîne ISO
  const d = new Date(iso);

  // On récupère la date actuelle pour comparaison
  const n = new Date();

  // On vérifie si la date donnée est le même jour que la date actuelle
  const same =
    d.getFullYear() === n.getFullYear() && // même année
    d.getMonth() === n.getMonth() &&       // même mois
    d.getDate() === n.getDate();           // même jour

  // Si c’est aujourd’hui → afficher l’heure
  // Sinon → afficher la date
  return same ? d.toLocaleTimeString() : d.toLocaleDateString();
}

/** Formate une date ISO (string) en une chaîne lisible.
 * 
 * - Si la date est celle d'aujourd'hui, renvoie seulement l'heure (ex: "14:32:10").
 * - Sinon, renvoie uniquement la date (ex: "19/10/2025").
 * - Si aucune date n’est fournie, renvoie une chaîne vide.
 * 
 * @param iso - Chaîne de date au format ISO (ex: "2025-10-19T12:30:00Z").
 * @returns Une chaîne formatée représentant l’heure ou la date.
 */
export const formatDate = (dateString: string) => {
  try {
    const date = new Date(dateString);

    // Vérifier si la date est valide
    if (isNaN(date.getTime())) {
      return 'Date invalide';
    }

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diffMs / (1000 * 60));

    // Si la date est dans le futur ou très récente (moins d'une minute)
    if (diffMs < 0) {
      return "À l'instant";
    }
    if (diffMinutes < 1) return "À l'instant";
    if (diffMinutes < 60) return `Il y a ${diffMinutes} min`;
    if (diffHours < 24) return `Il y a ${diffHours}h`;
    if (diffDays === 0) return "Aujourd'hui";
    if (diffDays === 1) return 'Hier';
    if (diffDays < 7) return `Il y a ${diffDays} jours`;
    if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7);
      return `Il y a ${weeks} semaine${weeks > 1 ? 's' : ''}`;
    }
    if (diffDays < 365) {
      const months = Math.floor(diffDays / 30);
      return `Il y a ${months} mois`;
    }
    const years = Math.floor(diffDays / 365);
    return `Il y a ${years} an${years > 1 ? 's' : ''}`;
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Date invalide';
  }
};
