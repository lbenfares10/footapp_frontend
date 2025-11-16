export type RegisterRequest = {
  email: string;
  password: string;
  nom: string;
  prenom: string;
  pays?: string;
  ville?: string;
  niveauJeu?: string;
  positionPreferee?: string;
};