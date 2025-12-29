// search.en.ts - English translations for the search feature
import type { SearchTranslations } from "./search.types";

export const searchEn: SearchTranslations = {
    home: {
        title: "Find a match",
    },
    searchCard: {
        city: "City",
        cityPlaceholder: "Enter a city",
        date: "Date",
        format: "Format",
        searchButton: "Search",
    },
    results: {
        noMatches: "No matches found",
        filterButton: "Filters",
        allFormats: "All",
        formats: {
            "5v5": "5v5",
            "6v6": "6v6",
            "7v7": "7v7",
            "11v11": "11v11",
        },
        errors: {
            generic: "Error",
            loadFailed: "Loading failed",
        },
    },
    matchCard: {
        status: {
            full: "Full",
            oneSpotLeft: "1 spot left",
            spotsAvailable: "spots available",
        },
        pricing: {
            free: "Free",
            perPerson: "€ / person",
        },
        ball: {
            provided: "Ball provided by a player",
            notProvided: "No ball planned yet",
        },
        actions: {
            details: "Details",
            cancel: "Cancel",
            cancelRequest: "Cancel request",
            participate: "Participate",
        },
    },
    details: {
        loading: "Loading match…",
        notFound: {
            title: "Match not found",
            message: "This match no longer exists or has been deleted.",
        },
        sections: {
            matchDetails: "Match details",
            participants: "Participants",
            players: "players",
            terrain: "Field",
            address: "Address",
            city: "City",
            organizer: "Organizer",
            information: "Information",
            description: "Description",
            pricing: "Price",
            free: "Free",
            perPerson: "€ per person",
            ball: "Ball",
            ballProvided: "Ball provided by organizer",
            bringBall: "Bring your own ball",
            pendingRequests: "player(s) pending",
            pending: "Requests",
            navigation: "Navigation",
            openGoogleMaps: "Open in Google Maps",
            openWaze: "Open in Waze",
        },
        mvp: {
            title: "Vote for MVP",
            subtitle: "The match is over. Who was the best player?",
            voteButton: "Vote for MVP",
            voteModalTitle: "Vote for MVP",
            cancel: "Cancel",
            success: "Vote recorded!",
            error: "Vote failed",
            // MVP voting system (immediate after match ends)
            voted: {
                title: "Vote Recorded",
                subtitle: "You have voted. Results will be announced automatically 24h after the match.",
            },
            closed: {
                title: "MVP Determined",
                winner: "🎉 {name} is the MVP with {votes} vote(s)!",
                noWinner: "No votes were recorded.",
            },
        },
        pendingRequests: {
            title: "Pending requests",
            noRequests: "No requests.",
        },
        errors: {
            sessionRequired: "Session required",
            actionFailed: "Action failed",
            mapsError: "Unable to open map.",
            wazeError: "Unable to open Waze.",
        },
    },
    filters: {
        title: "Advanced filters",
        radius: "Search radius",
        km: "km",
        maxPrice: "Max price per person",
        allPrices: "All",
        free: "Free",
        euro: "€",
        minSpots: "Minimum available spots",
        anySpots: "Any",
        atLeast: "≥",
        apply: "Apply",
    },
    editMatch: {
        buttonText: "Edit this match",
    },
    pendingRequests: {
        unknownUser: "Unknown",
        offeredBall: "Offered a ball",
        accept: "Accept",
        reject: "Reject",
    },
    userMatchAction: {
        cancelParticipation: "Cancel participation",
        cancelRequest: "Cancel request",
        full: "Full",
        participate: "Participate",
    },
    navigation: {
        searchHome: "Search",
        searchResults: "Results",
        matchDetails: "Match details",
    },
};
