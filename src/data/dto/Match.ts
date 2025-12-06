import { Terrain } from "./Terrain";
import { User } from "./User";

export type Match = {
  id: number;
  dateHeure: string;
  format: string;
  nbJoueursMax: number;
  participants?: any[];
  demandes?: any[];
  terrain: Terrain;
  createur: User;
  prixParPersonne: number;
  hasBallon: boolean;       // ou aballon: boolean; selon ton DTO exact
  description?: string;
};