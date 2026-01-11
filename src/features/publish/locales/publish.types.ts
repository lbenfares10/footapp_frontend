// publish.types.ts - Types pour les traductions de la feature publish

export interface PublishTranslations {
    modal: {
        title: string;
        editTitle: string;
    };
    form: {
        sections: {
            terrain: string;
            dateTime: string;
            format: string;
            players: string;
            pricing: string;
            equipment: string;
            details: string;
            preferences: string;
        };
        labels: {
            city: string;
            terrainName: string;
            address: string;
            free: string;
            haveBall: string;
            askPlayers: string;
            autoAccept: string;
            participate: string;
            currency: string;
            selectCurrency: string;
        };
        placeholders: {
            city: string;
            terrainName: string;
            address: string;
            pricePerPerson: string;
            details: string;
            players: string;
            country: string;
        };
        buttons: {
            publish: string;
            update: string;
            reset: string;
        };
        validation: {
            cityRequired: string;
            addressRequired: string;
            formatRequired: string;
            playersRequired: string;
            priceRequired: string;
            ballRequired: string;
            terrainNameRequired: string;
            currencyRequired: string;
        };
        success: {
            matchCreated: string;
            matchUpdated: string;
        };
        errors: {
            generic: string;
        };
        formats: {
            "5v5": string;
            "6v6": string;
            "7v7": string;
            "11v11": string;
        };
    };
    map: {
        instructions: {
            touchToPlace: string;
            searching: string;
        };
        buttons: {
            searchHere: string;
            searchHereHint: string;
            myLocation: string;
            myLocationHint: string;
            addTerrain: string;
            addTerrainHint: string;
            validateTerrain: string;
            validateTerrainHint: string;
            searching: string;
        };
        alerts: {
            locationDenied: {
                title: string;
                message: string;
            };
            locationUnavailable: {
                title: string;
                message: string;
            };
            countryCityRequired: {
                title: string;
                message: string;
            };
            cityNotFound: {
                title: string;
                message: string;
            };
            searchFailed: {
                title: string;
                message: string;
            };
        };
    };
    screen: {
        permissionDenied: {
            title: string;
            message: string;
        };
    };
    tutorial: {
        title: string;
        buttonText: string;
        steps: {
            searchHere: {
                title: string;
                description: string;
            };
            myLocation: {
                title: string;
                description: string;
            };
            addTerrain: {
                title: string;
                description: string;
            };
        };
    };
}
