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
  // Système de vote MVP (immédiat après match terminé, finalisation automatique 24h après)
  mvpAwarded?: boolean; // Si le MVP a été finalisé automatiquement
  userHasVoted?: boolean; // Si l'utilisateur actuel a voté
  mvpVotes?: { userId: number; voteCount: number }[]; // Votes par utilisateur (si disponible)
  mvpWinners?: User[]; // Les gagnants une fois déterminé (peut y en avoir plusieurs en cas d'égalité)
};
