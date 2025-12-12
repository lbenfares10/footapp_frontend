// Fonctions utilitaires pour obtenir les labels des niveaux et positions
import { NIVEAU_IDS, POSITION_IDS } from "../constants";
import type { CommonTranslations } from "../locales/types";

// Obtenir le label traduit d'un niveau
export const getNiveauLabel = (
    niveauId: number | undefined | null,
    translations: CommonTranslations
): string => {
    return translations.niveaux[niveauId as keyof typeof translations.niveaux] || "-";
};

// Obtenir le label traduit d'une position
export const getPositionLabel = (
    positionId: number | undefined | null,
    translations: CommonTranslations
): string => {
    return translations.positions[positionId as keyof typeof translations.positions] || "-";
};

// Obtenir tous les niveaux avec leurs labels
export const getAllNiveaux = (translations: CommonTranslations) => {
    return [
        { id: NIVEAU_IDS.DEBUTANT, label: translations.niveaux[0] },
        { id: NIVEAU_IDS.INTERMEDIAIRE, label: translations.niveaux[1] },
        { id: NIVEAU_IDS.AVANCE, label: translations.niveaux[2] },
    ];
};

// Obtenir toutes les positions avec leurs labels
export const getAllPositions = (translations: CommonTranslations) => {
    return [
        { id: POSITION_IDS.GARDIEN, label: translations.positions[0] },
        { id: POSITION_IDS.DEFENSEUR, label: translations.positions[1] },
        { id: POSITION_IDS.MILIEU, label: translations.positions[2] },
        { id: POSITION_IDS.ATTAQUANT, label: translations.positions[3] },
    ];
};
