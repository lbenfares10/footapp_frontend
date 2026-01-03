import { Terrain } from "../dto/Terrain";

export type EditMatchParams = {
    id: number;
    dateHeure: string;
    format: "5v5" | "6v6" | "7v7" | "11v11";
    nbJoueursMax: number;
    prixParPersonne?: number;
    currency?: string; // ex: "EUR"
    hasBallon: boolean;
    autoAccept: boolean;
    participeCreateur: boolean;  // ← champ de MatchForm
    description?: string;
    terrain: Terrain;
  };