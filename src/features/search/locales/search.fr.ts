// search.fr.ts - Traductions en français pour la feature search
import type { SearchTranslations } from "./search.types";

export const searchFr: SearchTranslations = {
    home: {
        title: "Trouver un match",
    },
    searchCard: {
        city: "Ville",
        cityPlaceholder: "Saisir une ville",
        date: "Date",
        format: "Format",
        searchButton: "Rechercher",
    },
    results: {
        noMatches: "Aucun match trouvé",
        filterButton: "Filtres",
        allFormats: "Tout",
        formats: {
            "5v5": "5v5",
            "6v6": "6v6",
            "7v7": "7v7",
            "11v11": "11v11",
        },
        errors: {
            generic: "Erreur",
            loadFailed: "Chargement échoué",
        },
    },
    matchCard: {
        status: {
            full: "Complet",
            oneSpotLeft: "1 place restante",
            spotsAvailable: "places dispo",
        },
        pricing: {
            free: "Gratuit",
            perPerson: "€ / pers",
        },
        ball: {
            provided: "Ballon fourni par un joueur",
            notProvided: "Aucun ballon prévu pour l'instant",
        },
        actions: {
            details: "Détails",
            cancel: "Annuler",
            cancelRequest: "Annuler demande",
            participate: "Participer",
        },
    },
    details: {
        loading: "Chargement du match…",
        notFound: {
            title: "Match introuvable",
            message: "Ce match n'existe plus ou a été supprimé.",
        },
        sections: {
            matchDetails: "Détails du match",
            participants: "Participants",
            players: "joueurs",
            terrain: "Terrain",
            address: "Adresse",
            city: "Ville",
            organizer: "Organisateur",
            information: "Informations",
            description: "Description",
            pricing: "Tarif",
            free: "Gratuit",
            perPerson: "€ par personne",
            ball: "Ballon",
            ballProvided: "Ballon fourni par l'organisateur",
            bringBall: "Ballon à apporter",
            pendingRequests: "joueur(s) en attente",
            pending: "Demandes",
            navigation: "Navigation",
            openGoogleMaps: "Ouvrir dans Google Maps",
            openWaze: "Ouvrir dans Waze",
        },
        mvp: {
            title: "Élire le MVP",
            subtitle: "Le match est terminé. Qui a été le meilleur joueur ?",
            voteButton: "Voter pour le MVP",
            voteModalTitle: "Voter pour le MVP",
            cancel: "Annuler",
            success: "Vote enregistré !",
            error: "Vote échoué",
            // Système de vote MVP (immédiat après match terminé)
            voted: {
                title: "Vote enregistré",
                subtitle: "Vous avez voté. Les résultats seront annoncés automatiquement 24h après le match.",
            },
            closed: {
                title: "MVP déterminé",
                winner: "🎉 {name} est le MVP avec {votes} vote(s) !",
                noWinner: "Aucun vote n'a été enregistré.",
            },
        },
        pendingRequests: {
            title: "Demandes en attente",
            noRequests: "Aucune demande.",
        },
        errors: {
            sessionRequired: "Session requise",
            actionFailed: "Action échouée",
            mapsError: "Impossible d'ouvrir la carte.",
            wazeError: "Impossible d'ouvrir Waze.",
        },
    },
    filters: {
        title: "Filtres avancés",
        radius: "Rayon de recherche",
        km: "km",
        maxPrice: "Prix max par personne",
        allPrices: "Tous",
        free: "Gratuit",
        euro: "€",
        minSpots: "Places minimum disponibles",
        anySpots: "Peu importe",
        atLeast: "≥",
        apply: "Appliquer",
    },
    editMatch: {
        buttonText: "Modifier ce match",
    },
    pendingRequests: {
        unknownUser: "Inconnu",
        offeredBall: "A proposé un ballon",
        accept: "Accepter",
        reject: "Refuser",
    },
    userMatchAction: {
        cancelParticipation: "Annuler participation",
        cancelRequest: "Annuler demande",
        full: "Complet",
        participate: "Participer",
    },
    navigation: {
        searchHome: "Rechercher",
        searchResults: "Résultats",
        matchDetails: "Détails du match",
    },
};
