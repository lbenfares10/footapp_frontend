// search.types.ts - Types pour les traductions de la feature search

export interface SearchTranslations {
    home: {
        title: string;
    };
    searchCard: {
        city: string;
        cityPlaceholder: string;
        date: string;
        format: string;
        searchButton: string;
    };
    results: {
        noMatches: string;
        filterButton: string;
        allFormats: string;
        formats: {
            "5v5": string;
            "6v6": string;
            "7v7": string;
            "11v11": string;
        };
        errors: {
            generic: string;
            loadFailed: string;
        };
    };
    matchCard: {
        status: {
            full: string;
            oneSpotLeft: string;
            spotsAvailable: string;
        };
        pricing: {
            free: string;
            perPerson: string;
        };
        ball: {
            provided: string;
            notProvided: string;
        };
        actions: {
            details: string;
            cancel: string;
            cancelRequest: string;
            participate: string;
        };
    };
    details: {
        loading: string;
        notFound: {
            title: string;
            message: string;
        };
        sections: {
            matchDetails: string;
            participants: string;
            players: string;
            terrain: string;
            address: string;
            city: string;
            organizer: string;
            information: string;
            description: string;
            pricing: string;
            free: string;
            perPerson: string;
            ball: string;
            ballProvided: string;
            bringBall: string;
            pendingRequests: string;
            pending: string;
            navigation: string;
            openGoogleMaps: string;
            openWaze: string;
        };
        mvp: {
            title: string;
            subtitle: string;
            voteButton: string;
            voteModalTitle: string;
            cancel: string;
            success: string;
            error: string;
            // Système de vote MVP (immédiat après match terminé)
            voted: {
                title: string;
                subtitle: string;
            };
            closed: {
                title: string;
                winner: string;
                noWinner: string;
            };
        };
        pendingRequests: {
            title: string;
            noRequests: string;
        };
        errors: {
            sessionRequired: string;
            actionFailed: string;
            mapsError: string;
            wazeError: string;
        };
    };
    filters: {
        title: string;
        radius: string;
        km: string;
        maxPrice: string;
        allPrices: string;
        free: string;
        euro: string;
        minSpots: string;
        anySpots: string;
        atLeast: string;
        apply: string;
    };
    editMatch: {
        buttonText: string;
    };
    deleteMatch: {
        buttonText: string;
        confirmTitle: string;
        confirmMessage: string;
        success: string;
        error: string;
        cancel: string;
        confirm: string;
    };
    pendingRequests: {
        unknownUser: string;
        offeredBall: string;
        accept: string;
        reject: string;
    };
    userMatchAction: {
        cancelParticipation: string;
        cancelRequest: string;
        full: string;
        participate: string;
    };
    navigation: {
        searchHome: string;
        searchResults: string;
        matchDetails: string;
    };
    actions: {
        loginRequired: string;
        participationPending: string;
        participationAdded: string;
        requestPending: string;
        participationRegistered: string;
        ballQuestion: string;
        no: string;
        yesPropose: string;
        ballProposalSuccess: string;
        actionFailed: string;
        confirmCancelParticipation: string;
        participationCancelled: string;
        unknownError: string;
        confirmCancelRequest: string;
        requestCancelled: string;
    };
}
