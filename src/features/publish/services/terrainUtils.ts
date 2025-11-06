
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3;
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;
    const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
  
  export function filterCloseTerrains(terrains: any[], minDistance: number = 500): any[] {
    const filtered: any[] = [];
    for (const terrain of terrains) {
      const center = terrain?.center ?? { lat: terrain?.lat, lon: terrain?.lon };
      if (!center) continue;
      const tooClose = filtered.some((kept) => {
        const keptCenter = kept?.center ?? { lat: kept?.lat, lon: kept?.lon };
        if (!keptCenter) return false;
        const distance = calculateDistance(center.lat, center.lon, keptCenter.lat, keptCenter.lon);
        return distance < minDistance;
      });
      if (!tooClose) filtered.push(terrain);
    }
    return filtered;
  }