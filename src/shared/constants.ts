// Niveaux de jeu - IDs numériques
export const NIVEAU_IDS = {
    DEBUTANT: 0,
    INTERMEDIAIRE: 1,
    AVANCE: 2,
} as const;

// Positions préférées - IDs numériques
export const POSITION_IDS = {
    GARDIEN: 0,
    DEFENSEUR: 1,
    MILIEU: 2,
    ATTAQUANT: 3,
} as const;

// Types pour les IDs
export type NiveauId = typeof NIVEAU_IDS[keyof typeof NIVEAU_IDS];
export type PositionId = typeof POSITION_IDS[keyof typeof POSITION_IDS];

// Arrays des IDs pour itérer
export const NIVEAU_ID_LIST = Object.values(NIVEAU_IDS);
export const POSITION_ID_LIST = Object.values(POSITION_IDS);

export const MATCH_FORMATS = ["5v5", "6v6", "7v7", "11v11"] as const;
export type MatchFormat = (typeof MATCH_FORMATS)[number] | "";

// Constantes de STORAGE
export const AUTH_TOKEN_KEY = "authTOKEN";
export const AUTH_USER_KEY = "authUSER";
export const AUTH_PROFILE_COMPLETE_KEY = "authPROFILE_COMPLETE";
