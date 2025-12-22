export interface User {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    pays?: string;
    ville?: string;
    niveauJeu?: number; // ID numérique (1: Débutant, 2: Intermédiaire, 3: Avancé)
    positionPreferee?: number; // ID numérique (1: Gardien, 2: Défenseur, 3: Milieu, 4: Attaquant)
    photoUrl?: string;
    mvpCount?: number;
    expoPushToken?: string | null; // Token pour notifications push (optionnel)
}
