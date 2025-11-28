export const NIVEAUX = ["Débutant", "Intermédiaire", "Avancé"] as const;
export const POSITIONS = ["Gardien", "Défenseur", "Milieu", "Attaquant"] as const;
export const MATCH_FORMATS = ["5v5", "6v6", "7v7", "11v11"] as const;

export type Niveau = (typeof NIVEAUX)[number] | "";
export type Position = (typeof POSITIONS)[number] | "";
export type MatchFormat = (typeof MATCH_FORMATS)[number] | "";

// Constantes de STORAGE
export const AUTH_TOKEN_KEY = "authTOKEN";
export const AUTH_USER_KEY = "authUSER";
export const AUTH_PROFILE_COMPLETE_KEY = "authPROFILE_COMPLETE";