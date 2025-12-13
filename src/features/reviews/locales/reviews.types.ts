// reviews.types.ts - Types pour les traductions de la feature reviews

export interface ReviewsTranslations {
    addReview: {
        title: string;
        subtitle: string;
        ratingLabel: string;
        commentLabel: string;
        commentPlaceholder: string;
        cancelButton: string;
        submitButton: string;
        charCount: string;
        errors: {
            selectRating: string;
            commentTooLong: string;
        };
        success: {
            title: string;
            message: string;
        };
        alerts: {
            error: string;
            genericError: string;
        };
    };
    reviewCard: {
        delete: {
            title: string;
            message: string;
            cancel: string;
            confirm: string;
        };
    };
    reviewsList: {
        reviews: string;
        noReviews: string;
    };
}
