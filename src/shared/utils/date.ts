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

/**
 * Parse une date du backend en s'assurant qu'elle est traitée comme UTC.
 * Les dates du backend peuvent être envoyées sans 'Z' mais doivent être interprétées comme UTC.
 *
 * @param dateString - Chaîne de date du backend
 * @returns Objet Date correctement parsé
 */
export function parseBackendDate(dateString: string): Date {
  if (!dateString) return new Date();

  // Si la date se termine par 'Z', c'est déjà UTC
  if (dateString.endsWith('Z')) {
    return new Date(dateString);
  }

  // Sinon, on ajoute 'Z' pour forcer l'interprétation comme UTC
  return new Date(dateString + 'Z');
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

  // On crée un objet Date à partir de la chaîne ISO, en s'assurant qu'elle est traitée comme UTC
  const d = parseBackendDate(iso);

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
 * @param dateString - Chaîne de date au format ISO (ex: "2025-10-19T12:30:00Z").
 * @param dateTranslations - Objet contenant les traductions pour les dates.
 * @returns Une chaîne formatée représentant l’heure ou la date.
 */
export const formatDate = (dateString: string, dateTranslations?: {
  now: string;
  justNow: string;
  minutesAgo: string;
  hoursAgo: string;
  today: string;
  yesterday: string;
  daysAgo: string;
  weeksAgo: string;
  monthsAgo: string;
  yearsAgo: string;
  invalidDate: string;
}) => {
  try {
    const date = parseBackendDate(dateString);

    // Vérifier si la date est valide
    if (isNaN(date.getTime())) {
      return dateTranslations?.invalidDate || 'Date invalide';
    }

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diffMs / (1000 * 60));

    // Si la date est dans le futur ou très récente (moins d'une minute)
    if (diffMs < 0) {
      return dateTranslations?.justNow || "À l'instant";
    }
    if (diffMinutes < 1) return dateTranslations?.justNow || "À l'instant";
    if (diffMinutes < 60) return (dateTranslations?.minutesAgo || "Il y a {count} min").replace('{count}', diffMinutes.toString());
    if (diffHours < 24) return (dateTranslations?.hoursAgo || "Il y a {count}h").replace('{count}', diffHours.toString());
    if (diffDays === 0) return dateTranslations?.today || "Aujourd'hui";
    if (diffDays === 1) return dateTranslations?.yesterday || 'Hier';
    if (diffDays < 7) return (dateTranslations?.daysAgo || "Il y a {count} jours").replace('{count}', diffDays.toString());
    if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7);
      return (dateTranslations?.weeksAgo || "Il y a {count} semaine{s}").replace('{count}', weeks.toString()).replace('{s}', weeks > 1 ? 's' : '');
    }
    if (diffDays < 365) {
      const months = Math.floor(diffDays / 30);
      return (dateTranslations?.monthsAgo || "Il y a {count} mois").replace('{count}', months.toString());
    }
    const years = Math.floor(diffDays / 365);
    return (dateTranslations?.yearsAgo || "Il y a {count} an{s}").replace('{count}', years.toString()).replace('{s}', years > 1 ? 's' : '');
  } catch (error) {
    console.error('Error formatting date:', error);
    return dateTranslations?.invalidDate || 'Date invalide';
  }
};

/**
 * Formate une date pour l'affichage dans les messages (lastMessageText).
 * Utilise les traductions spécifiques aux messages pour Today/Yesterday.
 *
 * @param dateString - Chaîne de date au format ISO
 * @param dateTranslations - Objet contenant les traductions pour today, yesterday et format
 * @returns Chaîne formatée avec la date et l'heure localisées
 */
export const formatMessageDate = (dateString: string, dateTranslations: {
  today: string;
  yesterday: string;
  format: string;
}): string => {
  try {
    const date = parseBackendDate(dateString);

    if (dateString === '') return '';

    // Vérifier si la date est valide
    if (isNaN(date.getTime())) {
      return 'Date invalide';
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const messageDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    // Formater l'heure en format 24h
    const timePart = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

    // Pour aujourd'hui et hier, retourner directement sans "Le"
    if (messageDate.getTime() === today.getTime()) {
      return `${dateTranslations.today} à ${timePart}`;
    } else if (messageDate.getTime() === yesterday.getTime()) {
      return `${dateTranslations.yesterday} à ${timePart}`;
    } else {
      // Pour les autres dates, utiliser le format avec "Le"
      const datePart = date.toLocaleDateString();
      return dateTranslations.format.replace('%s', datePart).replace('%s', timePart);
    }
  } catch (error) {
    console.error('Error formatting message date:', error);
    return 'Date invalide';
  }
};

/**
 * Formate une date et une heure pour l'affichage : 14/12/2025 22:58
 *
 * @param date - Date à formater
 * @returns Chaîne formatée avec la date et l'heure localisées
 */
export function formatDateTimeForDisplay(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${day}/${month}/${year} - ${hours}:${minutes}`;
}
