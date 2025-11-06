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

export function parseFullAddress(fullAddress: string) {
  const parts = fullAddress.split(",").map((s) => s.trim());
  const nom = "terrain " + parts[0] || "";
  const rue = parts.find((p) =>
    /(rue|boulevard|avenue|route|allée|place|impasse|chemin)/i.test(p)
  ) || "";
  const isQuartier =
    parts[2] && /(jardin|quartier|arrondissement|parc|zone|centre)/i.test(parts[2]);
  const ville = isQuartier ? parts[3] || "" : parts[2] || "";
  const codePostal = parts.find((p) => /^\d{5}$/.test(p)) || "";
  const adresseCourte = [rue, ville, codePostal].filter(Boolean).join(", ");
  return { nom, rue, ville, codePostal, adresseCourte };
}

// Label terrain à partir des tags Overpass (inchangé)
export function getTerrainLabel(tags: Record<string, any>) { 
  // ✅ Gestion si tags est undefined ou null
  if (!tags || typeof tags !== 'object') {
    //console.log("Tags invalides:", tags);
    return "Terrain sans nom";
  }
  // 1️⃣ Priorité : le nom (rare mais utile)
  if (tags.name) return tags.name;
  if (tags.addr_street) return tags.addr_street;
  if (tags.street) return tags.street;
  if (tags.road) return tags.road;
  
  // 2️⃣ Localisation (rarement présente dans tes données)
  if (tags.city || tags.village || tags.town || tags.suburb) {
    return tags.city || tags.village || tags.town || tags.suburb;
  }
  
  // 3️⃣ Pour les TERRAINS (ce que tu as mostly)
  if (tags.leisure === "pitch" && tags.sport === "soccer") {
    // Construis un nom descriptif basé sur les caractéristiques
    let label = "Terrain de foot";
    
    // Ajoute la surface si elle existe
    if (tags.surface) {
      const surfaces = {
        "artificial_turf": "synthétique",
        "grass": "en herbe",
        "concrete": "béton",
        "asphalt": "asphalte",
        "tartan": "tartan",
        "gravel": "graviers",
        "acrylic": "acrylique",
        "clay": "terre battue",
      };
      label += ` ${surfaces[tags.surface as keyof typeof surfaces] || tags.surface}`;
    }
    
    // Ajoute l'éclairage
    if (tags.lit === "yes") {
      label += " eclairé💡";
    } else if (tags.lit === "no") {
      label += " non eclairé 🌙";
    }
    
    // Ajoute les dimensions si elles existent
    if (tags.length && tags.width) {
      label += ` (${tags.length}x${tags.width}m)`;
    }
    
    // Ajoute le type d'accès si restriction
    if (tags.access === "permit" || tags.access === "private" || tags.access === "customers"  ) {
      label += " privé🔒";
    }
    if (tags.access === "yes" || tags.access === "public" ) {
      label += " ouvert au public";
    }
    
    return label;
  }
  
  // 4️⃣ Autres types de leisure
  if (tags.leisure) {
    const leisure = {
      "stadium": "Stade 🏟️",
      "pitch": "Terrain de jeu",
      "sports_centre": "Centre sportif",
    };
    if (leisure[tags.leisure as keyof typeof leisure]) {
      return leisure[tags.leisure as keyof typeof leisure];
    }
  }
  
  // 5️⃣ Fallback
  return "Terrain sans nom";
}

