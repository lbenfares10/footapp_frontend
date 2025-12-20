const USER_AGENT = "footapp/1.0 (contact@example.com)";

export type CityLocation = {
  latitude: number;
  longitude: number;
  displayName: string;
};

/**
 * Géocode une ville en utilisant le dataset Geonames d'Opendatasoft.
 * - Recherche textuelle (name, alternate_names, etc.)
 * - Essaie de choisir la ville qui matche le mieux le nom saisi
 * - Retourne lat/lon + un displayName propre
 */
export async function geocodeCityByName(
  cityName: string
): Promise<CityLocation | null> {
  console.log("[geocodeCityByName] input cityName =", cityName);

  // 1. Normalisation de l'entrée
  const trimmed = cityName.trim();
  if (!trimmed) {
    console.log("[geocodeCityByName] empty after trim → return null");
    return null;
  }
  const normalized = trimmed.toLowerCase();

  // 2. Construction de l’URL Opendatasoft
  const baseUrl =
    "https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets/geonames-all-cities-with-a-population-1000/records";

  // search("<term>") = recherche full-text dans plusieurs champs
  // limit = on récupère plusieurs candidats pour pouvoir choisir le meilleur
  const params = new URLSearchParams({
    where: `search("${trimmed}")`,
    limit: "20",
  });

  const url = `${baseUrl}?${params.toString()}`;
  //console.log("[geocodeCityByName] fetch URL =", url);

  // 3. Appel HTTP

  let resp: Response | null = null;

  try {
    resp = await fetch(url, {
      headers: {
        "User-Agent": USER_AGENT,
        "Accept-Language": "fr",
      },
    });
  } catch (error) {
    console.log("[geocodeCityByName] fetch error =", error);
    throw new Error("Erreur de géocodage Opendatasoft");
  }

  if (!resp) return null;
  //console.log( "[geocodeCityByName] response status =",resp.status,resp.statusText);

  if (!resp.ok) {
    const text = await resp.text().catch(() => "");
    console.log("[geocodeCityByName] body on error =", text);
    throw new Error("Erreur de géocodage Opendatasoft");
  }
   
  // 4. Parsing de la réponse JSON
  const data = await resp.json();
  //console.log("[geocodeCityByName] raw data =", data);

  const results = Array.isArray(data.results) ? data.results : [];
  if (results.length === 0) {
    console.log("[geocodeCityByName] no results → return null");
    return null;
  }

  // 5. Sélection du "meilleur" résultat
  //    1) match exact sur name
  //    2) sinon match exact sur ascii_name
  //    3) sinon premier résultat retourné par l’API
  let best =
    results.find(
      (r: any) =>
        typeof r.name === "string" &&
        r.name.toLowerCase() === normalized
    ) ||
    results.find(
      (r: any) =>
        typeof r.ascii_name === "string" &&
        r.ascii_name.toLowerCase() === normalized
    ) ||
    results[0];

  if (!best || !best.coordinates) {
    console.log("[geocodeCityByName] no coordinates on best match → return null");
    return null;
  }

  // 6. Construction de l’objet de sortie
  const loc: CityLocation = {
    latitude: best.coordinates.lat,
    longitude: best.coordinates.lon,
    displayName: `${best.name} (${best.cou_name_en})`,
  };

  //console.log("[geocodeCityByName] resolved location =", loc);
  return loc;
}
