import { Terrain } from "./Terrain";
import { User } from "./User";

export interface Match {
  id: number;
  dateHeure: string;
  format: string;
  nbJoueursMax: number;
  
  // --- PRIX & DEVISE ---
  prixParPersonne?: number;
  currency?: string; // ex: "EUR"
  // ---------------------
  
  hasBallon: boolean;
  description?: string;
  autoAccept: boolean;
  terrain: Terrain;
  createur: User;
  participants?: User[];
  demandes?: User[];
  offresBallons?: User[];
  
  // Système de vote MVP
  mvpAwarded?: boolean;
  userHasVoted?: boolean;
  mvpVotes?: { userId: number; voteCount: number }[];
  mvpWinners?: User[];
}
