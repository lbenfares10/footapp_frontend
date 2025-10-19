export type RegisterRequest = {
  email: string;
  motDePasse: string;
  nomComplet: string;
  ville?: string;
  niveauJeu?: string;
  positionPreferee?: string;
};