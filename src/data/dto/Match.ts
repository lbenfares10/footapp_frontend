import { Terrain } from "./Terrain";

export type Match = {
  id: number;
  dateHeure: string;
  format: string;
  nbJoueursMax: number;
  participants?: any[];
  demandes?: any[];
  terrain: Terrain;
  createur: { 
    id: number; 
    nomComplet?: string; 
    email: string 
  };
};