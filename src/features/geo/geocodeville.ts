import { http } from "../../shared/lib/http";

export type CityLocation = {
  latitude: number;
  longitude: number;
  displayName: string;
};

/**
 * Géocode une ville en utilisant notre microservice interne.
 * - Utilise le client http centralisé (retry, logs, baseUrl)
 * - Appelle /geo/geocode (routé par Nginx vers le service Python)
 */
export async function geocodeCityByName(
  cityName: string
): Promise<CityLocation | null> {
  
  const trimmed = cityName.trim();
  // On évite les appels inutiles pour 1 seule lettre
  if (!trimmed || trimmed.length < 2) {
    return null;
  }

  try {
    // 1. Appel via ton instance Axios configurée
    // Pas besoin de mettre l'URL complète, juste le chemin relatif
    // axios encode automatiquement les paramètres params
    const response = await http.get('/geo/geocode', {
      params: { name: trimmed },
      // On peut définir un timeout spécifique si on veut que ce soit très rapide
      timeout: 5000 
    });

    const data = response.data;

    // 2. Vérification si trouvé
    if (!data || !data.found) {
      // console.log("[geocodeCityByName] Ville non trouvée");
      return null;
    }

    // 3. Mapping vers ton format frontend
    return {
      latitude: data.lat,
      longitude: data.lon,
      displayName: data.display_name, // "Paris (FR)"
    };

  } catch (error) {
    // Ton intercepteur gère déjà les logs d'erreur, 
    // on peut juste retourner null ici pour ne pas casser l'UI
    // console.warn("[geocodeCityByName] Erreur silencieuse:", error);
    return null;
  }
}

/**
 * Géocode une ville avec filtre strict sur le code pays (ISO 3166-1 alpha-2).
 * - Utilise /geo/geocode-by-country (équivalent de Nominatim countrycodes)
 * - Retourne null si la ville n'existe pas dans ce pays
 * 
 * @param cityName - Nom de la ville (ex: "Paris", "Fez")
 * @param countryCode - Code pays ISO à 2 lettres (ex: "FR", "MA", "ES")
 * 
 * @example
 * const paris = await geocodeCityByCountry("Paris", "FR"); // Trouvé
 * const fez = await geocodeCityByCountry("Fez", "FR"); // null (Fez est au Maroc)
 */
export async function geocodeCityByCountry(
  cityName: string,
  countryCode: string
): Promise<CityLocation | null> {
  
  const trimmed = cityName.trim();
  const country = countryCode.trim().toUpperCase();

  if (!trimmed || trimmed.length < 2 || !country) {
    return null;
  }

  try {
    const response = await http.get('/geo/geocode-by-country', {
      params: { 
        name: trimmed,
        country: country 
      },
      timeout: 5000
    });

    const data = response.data;

    if (!data || !data.found) {
      return null;
    }

    return {
      latitude: data.lat,
      longitude: data.lon,
      displayName: data.display_name,
    };

  } catch (error) {
    return null;
  }
}

/**
 * Trouve la ville la plus proche d'une position GPS.
 * - Utilise le microservice interne /geo/reverse
 * - Idéal pour le bouton "Me géolocaliser"
 */
export async function reverseGeocodeCity(
  latitude: number,
  longitude: number
): Promise<CityLocation | null> {
  
  // Vérification basique des coordonnées (évite d'envoyer 0,0 si bug GPS)
  if (!latitude && !longitude) return null;

  try {
    const response = await http.get('/geo/reverse', {
      params: { 
        lat: latitude, 
        lon: longitude 
      },
      timeout: 5000 // Timeout court pour ne pas bloquer l'UI
    });

    const data = response.data;

    if (!data || !data.found) {
      return null;
    }

    return {
      latitude: data.lat,
      longitude: data.lon,
      displayName: data.display_name,
    };

  } catch (error) {
    // Les erreurs sont loggées par l'intercepteur http
    return null;
  }
}
