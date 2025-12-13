// reviews.en.ts - English translations for the reviews feature
import type { ReviewsTranslations } from "./reviews.types";

export const reviewsEn: ReviewsTranslations = {
    addReview: {
        title: "Leave a review",
        subtitle: "Rate {userName}",
        ratingLabel: "Rating *",
        commentLabel: "Comment (optional)",
        commentPlaceholder: "Share your experience...",
        cancelButton: "Cancel",
        submitButton: "Send",
        charCount: "{count}/500",
        errors: {
            selectRating: "Please select a rating",
            commentTooLong: "Comment cannot exceed 500 characters",
        },
        success: {
            title: "Success",
            message: "Your review has been published",
        },
        alerts: {
            error: "Error",
            genericError: "Error creating the review",
        },
    },
    reviewCard: {
        delete: {
            title: "Delete review",
            message: "Are you sure you want to delete this review?",
            cancel: "Cancel",
            confirm: "Delete",
        },
    },
    reviewsList: {
        reviews: "reviews",
        noReviews: "No reviews yet",
    },
};
