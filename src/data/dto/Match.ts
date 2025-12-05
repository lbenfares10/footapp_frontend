import { Terrain } from "./Terrain";
import { User } from "./User";

export interface Match {
  id: number;
  dateHeure: string;
  format: string;
  nbJoueursMax: number;
  prixParPersonne?: number;
  hasBallon: boolean;
  description?: string;
  autoAccept: boolean;
  terrain: Terrain;
  createur: User;
  participants?: User[];
  demandes?: User[];
  offresBallons?: User[];
};