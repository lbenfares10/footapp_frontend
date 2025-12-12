// reviews.fr.ts - Traductions en français pour la feature reviews
import type { ReviewsTranslations } from "./reviews.types";

export const reviewsFr: ReviewsTranslations = {
    addReview: {
        title: "Donner un avis",
        subtitle: "Évaluez {userName}",
        ratingLabel: "Note *",
        commentLabel: "Commentaire (optionnel)",
        commentPlaceholder: "Partagez votre expérience...",
        cancelButton: "Annuler",
        submitButton: "Envoyer",
        charCount: "{count}/500",
        errors: {
            selectRating: "Veuillez sélectionner une note",
            commentTooLong: "Le commentaire ne peut pas dépasser 500 caractères",
        },
        success: {
            title: "Succès",
            message: "Votre avis a été publié",
        },
        alerts: {
            error: "Erreur",
            genericError: "Erreur lors de la création de l'avis",
        },
    },
    reviewCard: {
        delete: {
            title: "Supprimer l'avis",
            message: "Êtes-vous sûr de vouloir supprimer cet avis ?",
            cancel: "Annuler",
            confirm: "Supprimer",
        },
    },
    reviewsList: {
        reviews: "avis",
        noReviews: "Aucun avis pour le moment",
    },
};
