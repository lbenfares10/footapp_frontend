// myMatches.fr.ts - Traductions françaises pour la feature myMatches

import type { MyMatchesTranslations } from "./myMatches.types";

export const myMatchesFr: MyMatchesTranslations = {
    title: "Matches",
    filters: {
        created: "Créés",
        participating: "Partagés",
        requested: "En attente",
    },
    emptyState: {
        noMatches: "Aucun match pour ce filtre.",
    },
    errors: {
        loadingFailed: "Chargement échoué",
    },
    matchCard: {
        terrain: "Terrain",
        unknownTerrain: "Terrain inconnu",
        unknownCity: "Ville inconnue",
        price: "Prix",
        free: "Gratuit",
        ball: "Ballon",
        provided: "Fourni",
        required: "Requis",
        organizer: "Organisateur",
        registeredPlayers: "joueurs inscrits",
        full: "Complet",
        remainingPlaces_one: "place restante",
        remainingPlaces_other: "places restantes",
        availablePlaces: "places disponibles",
        past: "PASSÉ",
        moreDetails: "Plus de détails",
        winners: "gagnants",
        noWinner: "Aucun gagnant",
        voteDone: "Vote effectué : Résultat dans 24h",
        voteInProgress: "Vote en cours",
    },
};
