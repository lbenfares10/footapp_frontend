import { http, getHttpErrorMessage } from "../../shared/lib/http";
import { Terrain } from "../../data/dto/Terrain";

// ✅ Type mis à jour pour correspondre au body réel
// ✅ Type mis à jour utilisant Terrain
export type CreateMatchBody = {
  dateHeure: string;                           // ISO string "2025-11-10T18:30:00.000Z"
  format: "5v5" | "6v6" | "7v7" | "11v11";   // Typage strict
  nbJoueursMax: number;                        // Ex: 10, 12, 14, 22
  prixParPersonne: number;                 // 0 si gratuit, sinon le prix
  currency: string;                          // ex: "EUR"
  hasBallon: boolean;                             // true si créateur a ballon
  description: string;                         // Description ajoutée par l'utilisateur
  terrain: Omit<Terrain, 'id'>;               // ✅ Utilise le type Terrain
  autoAccept?: boolean;
  participe: boolean;
};

export type UpdateMatchBody = CreateMatchBody;

// ✅ Créer un match
export async function createMatch(
  body: CreateMatchBody,) {
  try {
    const { data } = await http.post(`/api/matches`, body);
    return data;
  } catch (error: any) {
    console.error("Erreur lors de la création du match:", error);
    throw new Error(getHttpErrorMessage(error, "Impossible de créer le match"));
  }
}

// ✅ Récupérer tous les terrains
export async function getAllTerrains(): Promise<Terrain[]> {
  try {
    const { data } = await http.get(`/api/terrains`);
    return data || [];
  } catch (error: any) {
    console.error("Erreur lors du chargement des terrains:", error);
    throw new Error(getHttpErrorMessage(error, "Impossible de charger les terrains"));
  }
}

// ✅ Récupérer les terrains par ville
export async function getTerrainsByVille(ville: string): Promise<Terrain[]> {
  try {
    if (!ville || !ville.trim()) {
      throw new Error("Le nom de la ville est requis");
    }
    const { data } = await http.get(
      `/api/terrains/ville/${encodeURIComponent(ville)}`
    );
    return data || [];
  } catch (error: any) {
    console.error(`Erreur lors du chargement des terrains de ${ville}:`, error);
    throw new Error(getHttpErrorMessage(error, `Impossible de charger les terrains de ${ville}`));
  }
}

// ✅ Récupérer les terrains par rayon géographique (par défaut 50km)
export async function getTerrainsInRadius(lat: number, lon: number): Promise<Terrain[]> {
  try {
    const { data } = await http.get(
      `/api/terrains/radius?lat=${lat}&lon=${lon}`
    );
    return data || [];
  } catch (error: any) {
    console.error(`Erreur chargement terrains (lat:${lat}, lon:${lon}):`, error);
    return []; 
  }
}


// ✅ Récupérer un terrain par ID
export async function getTerrainById(id: number): Promise<Terrain> {
  try {
    if (!id || id <= 0) {
      throw new Error("L'ID du terrain est invalide");
    }
    const { data } = await http.get(`/api/terrains/${id}`);
    if (!data) {
      throw new Error("Terrain non trouvé");
    }
    return data;
  } catch (error: any) {
    console.error(`Erreur lors du chargement du terrain ${id}:`, error);
    throw new Error(getHttpErrorMessage(error, "Impossible de charger ce terrain"));
  }
}

// ✅ Créer un terrain
export async function createTerrain(
  terrain: Omit<Terrain, "id">
): Promise<Terrain> {
  try {
    if (!terrain.ville || !terrain.adresse) {
      throw new Error("La ville et l'adresse sont requises");
    }
    const { data } = await http.post(`/api/terrains`, terrain);
    return data;
  } catch (error: any) {
    console.error("Erreur lors de la création du terrain:", error);
    throw new Error(getHttpErrorMessage(error, "Impossible de créer ce terrain"));
  }
}

// ✅ Supprimer un terrain
export async function deleteTerrain(id: number): Promise<void> {
  try {
    if (!id || id <= 0) {
      throw new Error("L'ID du terrain est invalide");
    }
    await http.delete(`/api/terrains/${id}`);
  } catch (error: any) {
    console.error(`Erreur lors de la suppression du terrain ${id}:`, error);
    throw new Error(getHttpErrorMessage(error, "Impossible de supprimer ce terrain"));
  }
}

export async function updateMatch(
  matchId: number,
  body: UpdateMatchBody,) {
  try {
    console.log("Mise à jour du match avec le corps:", body);
    const { data } = await http.put(`/api/matches/${matchId}`, body);
    console.log("Réponse de la mise à jour du match:", data);
    return data;
  } catch (error: any) {
    console.error("Erreur lors de la modification du match:", error);
    throw new Error(getHttpErrorMessage(error, "Impossible de modifier le match"));
  }finally{
    console.log("updateMatch terminé");

  }
}
