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

