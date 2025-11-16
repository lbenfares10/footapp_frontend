export async function villeExisteDansPays(
  ville: string,
  countryCode: string
): Promise<boolean> {
  const url =
    `https://nominatim.openstreetmap.org/search` +
    `?format=json` +
    `&addressdetails=1` +
    `&limit=5` +
    `&q=${encodeURIComponent(ville)}` +
    `&countrycodes=${encodeURIComponent(countryCode.toLowerCase())}`;

  try {
    const resp = await fetch(url, {
      headers: {
        // IMPORTANT : User-Agent
        "User-Agent": "FootApp/1.0 (https://ton-domaine.com; contact@ton-domaine.com)",
        "Accept": "application/json",
      },
    });

    console.log("Nominatim status:", resp);

    if (!resp.ok) {
      // Si tu vois 403 ici → IP ou usage déjà limité par Nominatim
      console.error("Nominatim HTTP error:", resp.status);
      return false;
    }

    const data = (await resp.json()) as any[];

    if (!Array.isArray(data) || data.length === 0) return false;

    const wanted = countryCode.toUpperCase();

    return data.some((r) => {
      const a = r.address;
      if (!a) return false;

      const codePays = (a.country_code || "").toUpperCase();
      if (codePays !== wanted) return false;

      // vrai type de lieu “ville”
      return !!(a.city || a.town || a.village || a.municipality);
    });
  } catch (e) {
    console.error("Erreur Nominatim:", e);
    return false;
  }
}
