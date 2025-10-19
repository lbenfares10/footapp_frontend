// Validation de ville contre Nominatim (OpenStreetMap).

export async function villeExisteDansPays(
  ville: string,
  countryCode: string,
  signal?: AbortSignal
): Promise<boolean> {
  const url =
    `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=1&q=${encodeURIComponent(ville)}&countrycodes=${encodeURIComponent(countryCode.toLowerCase())}`;

  const resp = await fetch(url, {
    headers: { "User-Agent": "FootApp/1.0 (contact@example.com)" },
    signal,
  });

  const data = (await resp.json()) as any[];
  if (!Array.isArray(data) || data.length === 0) return false;

  const a = data[0]?.address;
  const codePays = (a?.country_code || "").toUpperCase();
  const isVille = !!(a?.city || a?.town || a?.village || a?.municipality || a?.state_district);
  return codePays === countryCode.toUpperCase() && !!isVille;
}
