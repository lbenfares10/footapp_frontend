// Extraction des infos depuis une adresse "display_name" Nominatim
export function parseAdresse(adresse: string) {
  const parts = adresse.split(",").map((s) => s.trim());
  const nom = parts[0] || "";
  const rue = parts.find((p) => /(rue|boulevard|avenue|route)/i.test(p)) || "";
  const quartier = parts.find((p) => /(quartier|jardin|beaulieu|champagne|coutures|malherbe)/i.test(p)) || "";
  const ville = parts.find((p) => /(caen|louvigny|ifs|hérouville)/i.test(p)) || "";
  const codePostal = parts.find((p) => /\d{5}/.test(p)) || "";
  return { nom, rue, quartier, ville, codePostal };
}

// Label terrain à partir des tags Overpass (inchangé)
export function getTerrainLabel(tags: Record<string, any>) {
  if (tags.name) return tags.name;
  if (tags.addr_street) return tags.addr_street;
  if (tags.street) return tags.street;
  if (tags.road) return tags.road;
  if (tags.city) return tags.city;
  if (tags.village) return tags.village;
  if (tags.town) return tags.town;
  if (tags.suburb) return tags.suburb;
  if (tags.leisure === "stadium") return "Stade";
  if (tags.surface === "artificial_turf") return "Grand terrain synthétique";
  if (tags.lit === "yes") return "Terrain éclairé";
  return "Terrain sans nom";
}
