// publish.en.ts - English translations for the publish feature
import type { PublishTranslations } from "./publish.types";

export const publishEn: PublishTranslations = {
    modal: {
        title: "Publish a Match",
        editTitle: "Edit Match",
    },
    form: {
        sections: {
            terrain: "Field",
            dateTime: "When?",
            format: "Format",
            players: "Players",
            pricing: "Pricing",
            equipment: "Equipment",
            details: "Details",
            preferences: "Preferences",
        },
        labels: {
            city: "City",
            terrainName: "Field Name",
            address: "Address",
            free: "Free",
            haveBall: "I have balls",
            askPlayers: "Ask participants",
            autoAccept: "Auto-accept",
            participate: "I participate",
            currency: "Currency",
            selectCurrency: "Select Currency",
        },
        placeholders: {
            city: "Enter the city",
            country: "Enter the country",
            terrainName: "Enter the field name",
            address: "Enter the full address",
            pricePerPerson: "Price per person ",
            details: "Add other useful info for participants (landmarks, parking, changing rooms, etc.)",
            players: "Number of players",
        },
        buttons: {
            publish: "Publish",
            update: "Save",
            reset: "Reset",
        },
        validation: {
            cityRequired: "Please enter the city!",
            addressRequired: "Please enter the address!",
            formatRequired: "Please enter the format!",
            playersRequired: "Please enter the maximum number of players!",
            priceRequired: "Please enter the price per person.",
            ballRequired: "Please indicate if you have a ball or if you ask participants for it.",
            terrainNameRequired: "Please enter the field name.",
            currencyRequired: "Please select a currency.",
        },
        success: {
            matchCreated: "Match created successfully",
            matchUpdated: "Match updated successfully",
        },
        errors: {
            generic: "Error: ",
        },
        formats: {
            "5v5": "5v5",
            "6v6": "6v6",
            "7v7": "7v7",
            "11v11": "11v11",
        },
    },
    map: {
        instructions: {
            touchToPlace: "Touch the map to place the field",
            searching: "Searching for fields...",
        },
        buttons: {
            searchHere: "Search for fields around this area",
            searchHereHint: "Tap to search for soccer fields near the current map location",
            myLocation: "Center map on my GPS location",
            myLocationHint: "Tap to move the map to your current location",
            addTerrain: "Add custom field",
            addTerrainHint: "Tap to place a custom field on the map",
            validateTerrain: "Validate selected field",
            validateTerrainHint: "Tap to confirm field placement",
            searching: "Searching",
        },
        alerts: {
            locationDenied: {
                title: "Permission denied",
                message: "Enable location to use this feature.",
            },
            locationUnavailable: {
                title: "Info",
                message: "Location unavailable",
            },
            countryCityRequired: {
                title: "Error",
                message: "Country and city required",
            },
            cityNotFound: {
                title: "Error",
                message: "City not found",
            },
            searchFailed: {
                title: "Error",
                message: "Search failed",
            },
        },
    },
    screen: {
        permissionDenied: {
            title: "Permission denied",
            message: "Enable location to use this feature.",
        },
    },
    tutorial: {
        title: "Button Guide",
        buttonText: "Got it",
        steps: {
            searchHere: {
                title: "Search here",
                description: "Search for soccer fields around the current map location",
            },
            myLocation: {
                title: "My location",
                description: "Center the map on your current GPS location",
            },
            addTerrain: {
                title: "Add field",
                description: "Allows you to place a custom field on the map",
            },
        },
    },
};
