import { Terrain } from "./Terrain";
import { User } from "./User";

export interface Match {
  id: number;
  dateHeure: string;
  format: string;
  nbJoueursMax: number;
  participants?: any[];
  demandes?: any[];
  terrain: Terrain;
  createur: User;
};