// myMatches.en.ts - English translations for the myMatches feature

import type { MyMatchesTranslations } from "./myMatches.types";

export const myMatchesEn: MyMatchesTranslations = {
    title: "Matches",
    filters: {
        created: "Created",
        participating: "Shared",
        requested: "Pending",
    },
    emptyState: {
        noMatches: "No matches for this filter.",
    },
    errors: {
        loadingFailed: "Loading failed",
    },
    matchCard: {
        terrain: "Stadium",
        unknownTerrain: "Unknown field",
        unknownCity: "Unknown city",
        price: "Price",
        free: "Free",
        ball: "Ball",
        provided: "Provided",
        required: "Required",
        organizer: "Organizer",
        registeredPlayers: "registered players",
        full: "Full",
        remainingPlaces_one: "remaining spot",
        remainingPlaces_other: "remaining spots",
        availablePlaces: "spots available",
        past: "PAST",
        moreDetails: "More details",
        winners: "winners",
        noWinner: "No winner",
        voteDone: "Vote done : Result in 24h",
        voteInProgress: "Vote in progress",
    },
};
