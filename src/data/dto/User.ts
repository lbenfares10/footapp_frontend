export type User = { 
    id: number; 
    nom: string;
    prenom: string;
    email: string; 
    pays?: string;
    ville?: string;
    niveauJeu?: string;
    positionPreferee?: string;
    photoUrl?: string;
};