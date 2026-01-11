// publish.fr.ts - Traductions en français pour la feature publish
import type { PublishTranslations } from "./publish.types";

export const publishFr: PublishTranslations = {
    modal: {
        title: "Publier un match",
        editTitle: "Modifier match",
    },
    form: {
        sections: {
            terrain: "Terrain",
            dateTime: "Quand ?",
            format: "Format",
            players: "Joueurs",
            pricing: "Tarif",
            equipment: "Équipement",
            details: "Détails",
            preferences: "Préférences",
        },
        labels: {
            city: "Ville",
            terrainName: "Nom du terrain",
            address: "Adresse",
            free: "Gratuit",
            haveBall: "J'ai un ballon",
            askPlayers: "Demander aux participants",
            autoAccept: "Accepter automatiquement",
            participate: "Je participe",
            currency: "Devise",
            selectCurrency: "Sélectionner une devise",
        },
        placeholders: {
            city: "Saisissez la ville",
            terrainName: "Saisissez le nom du terrain",
            address: "Saisissez l'adresse complète",
            pricePerPerson: "Prix par personne ",
            details: "Ajoute d'autres infos utiles pour les participants (points de repère, parking, vestiaires, etc.)",
            players: "Nombre de joueurs",
            country: "Pays",
        },
        buttons: {
            publish: "Publier",
            update: "Enregistrer",
            reset: "Réinitialiser",
        },
        validation: {
            cityRequired: "Renseignez la ville !",
            addressRequired: "Renseignez l'adresse !",
            formatRequired: "Renseignez le format !",
            playersRequired: "Renseignez le nombre de joueurs max !",
            priceRequired: "Veuillez entrer le prix par personne.",
            ballRequired: "Veuillez indiquer si vous avez un ballon ou si vous le demandez aux participants.",
            terrainNameRequired: "Renseignez le nom du terrain.",
            currencyRequired: "Veuillez sélectionner une devise.",
        },
        success: {
            matchCreated: "Match créé avec succès",
            matchUpdated: "Match mis à jour avec succès",
        },
        errors: {
            generic: "Erreur : ",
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
            touchToPlace: "Touchez la carte pour placer le terrain",
            searching: "Recherche de terrains...",
        },
        buttons: {
            searchHere: "Rechercher des terrains autour de cette zone",
            searchHereHint: "Appuyez pour chercher des terrains de football près de l'emplacement actuel de la carte",
            myLocation: "Centrer la carte sur ma position GPS",
            myLocationHint: "Appuyez pour déplacer la carte vers votre position actuelle",
            addTerrain: "Ajouter un terrain personnalisé",
            addTerrainHint: "Appuyez pour placer un terrain personnalisé sur la carte",
            validateTerrain: "Valider le terrain sélectionné",
            validateTerrainHint: "Appuyez pour confirmer le placement du terrain",
            searching: "Recherche en cours",
        },
        alerts: {
            locationDenied: {
                title: "Permission refusée",
                message: "Active la localisation pour utiliser cette fonctionnalité.",
            },
            locationUnavailable: {
                title: "Info",
                message: "Position introuvable",
            },
            countryCityRequired: {
                title: "Erreur",
                message: "Pays et ville requis",
            },
            cityNotFound: {
                title: "Erreur",
                message: "Ville introuvable",
            },
            searchFailed: {
                title: "Erreur",
                message: "Recherche échouée",
            },
        },
    },
    screen: {
        permissionDenied: {
            title: "Permission refusée",
            message: "Active la localisation pour utiliser cette fonctionnalité.",
        },
    },
    tutorial: {
        title: "Guide des boutons",
        buttonText: "J'ai compris",
        steps: {
            searchHere: {
                title: "Rechercher ici",
                description: "Cherche des terrains de football autour de l'emplacement actuel de la carte",
            },
            myLocation: {
                title: "Ma position",
                description: "Centre la carte sur votre position GPS actuelle",
            },
            addTerrain: {
                title: "Ajouter un terrain",
                description: "Permet de placer un terrain personnalisé sur la carte",
            },
        },
    },
};
