const USER_AGENT = "matchna-mobile/1.0";

/**
 * Crée une bounding box (zone rectangulaire GPS) autour d'un point donné.
 * 
 * @param coords - Coordonnées GPS du centre (latitude, longitude)
 * @param radius - Rayon approximatif en degrés (défaut: 0.018 ≈ 2km)
 * @returns Un objet { south, north, west, east } définissant les limites de la zone
 * 
 * @example
 * const box = createBoundingBox({ latitude: 48.85, longitude: 2.35 }, 0.05);
 * // Retourne une zone de ~5km autour de Paris
 */
export function createBoundingBox(
  coords: { latitude: number; longitude: number },
  radius = 0.1
) {
  const { latitude, longitude } = coords;
  return {
    south: latitude - radius,
    north: latitude + radius,
    west: longitude - radius,
    east: longitude + radius,
  };
}

/**
 * Effectue un reverse geocoding (GPS → Adresse lisible) via Nominatim (OpenStreetMap).
 * 
 * @param latitude - Latitude du point à géocoder
 * @param longitude - Longitude du point à géocoder
 * @returns Une chaîne avec l'adresse formatée (ex: "12 Rue de Rivoli, Paris, France"), ou "" en cas d'erreur
 * 
 * @remarks
 * - Utilise l'API publique Nominatim (gratuite mais limitée en taux d'appel)
 * - Préfère le français ("Accept-Language: fr")
 * - Silencieux : retourne "" si l'API échoue ou ne trouve rien
 * 
 * @example
 * const address = await reverseGeocode({ latitude: 48.8566, longitude: 2.3522 });
 * // "Paris, Île-de-France, France"
 */
export async function reverseGeocode({ latitude, longitude }: { latitude: number; longitude: number }) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`;
  try {
    const resp = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, "Accept-Language": "fr" },
    });
    const text = await resp.text();
    let data = {};
    try { data = JSON.parse(text); } catch { return ""; }
    if ((data as any).error) return "";
    return (data as any).display_name || "";
  } catch {
    return "";
  }
}

/**
 * Recherche tous les terrains de football dans une zone géographique donnée via Overpass API (OpenStreetMap).
 * 
 * @param bbox - Bounding box définissant la zone de recherche { south, north, west, east }
 * @returns Un tableau d'éléments OSM (nodes/ways) représentant les terrains trouvés, ou [] si erreur
 * 
 * @remarks
 * - Filtre les POI avec les tags `leisure=pitch` ET `sport=soccer`
 * - Utilise l'API Overpass publique (gratuite mais peut être lente ou surchargée)
 * - Chaque élément contient : id, lat, lon, tags (name, surface, etc.)
 * 
 * @example
 * const bbox = createBoundingBox({ latitude: 48.85, longitude: 2.35 });
 * const pitches = await searchSoccerPitches(bbox);
 * console.log(`${pitches.length} terrains trouvés autour de Paris`);
 */
export async function searchSoccerPitches(bbox: { south: number; north: number; west: number; east: number }) {
  const { south, north, west, east } = bbox;
  const overpassQuery = `
    [out:json];
    (
      node["leisure"="pitch"]["sport"="soccer"](${south},${west},${north},${east});
      way["leisure"="pitch"]["sport"="soccer"](${south},${west},${north},${east});
    );
    out center;
  `;
  try {
    const resp = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", body: overpassQuery });
    const data = await resp.text();
    try {
      const json = JSON.parse(data);
      return Array.isArray(json.elements) ? json.elements : [];
    } catch {
      return [];
    }
  } catch {
    return [];
  }
}
