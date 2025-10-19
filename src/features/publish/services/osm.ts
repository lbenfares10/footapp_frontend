const USER_AGENT = "footapp-mobile/1.0 (contact@tonapp.com)";

export function createBoundingBox(
  coords: { latitude: number; longitude: number },
  radius = 0.018
) {
  const { latitude, longitude } = coords;
  return {
    south: latitude - radius,
    north: latitude + radius,
    west: longitude - radius,
    east: longitude + radius,
  };
}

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
