// myMatches.types.ts - Types pour les traductions de la feature myMatches

export interface MyMatchesTranslations {
    title: string;
    filters: {
        created: string;
        participating: string;
        requested: string;
    };
    emptyState: {
        noMatches: string;
    };
    errors: {
        loadingFailed: string;
    };
    matchCard: {
        terrain: string;
        unknownTerrain: string;
        unknownCity: string;
        price: string;
        free: string;
        ball: string;
        provided: string;
        required: string;
        organizer: string;
        registeredPlayers: string;
        full: string;
        remainingPlaces_one: string;
        remainingPlaces_other: string;
        availablePlaces: string;
        past: string;
        moreDetails: string;
        winners: string;
        noWinner: string;
        voteDone: string;
        voteInProgress: string;
    };
}
