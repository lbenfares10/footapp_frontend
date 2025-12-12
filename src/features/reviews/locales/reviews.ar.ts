// reviews.ar.ts - Traductions en arabe pour la feature reviews
import type { ReviewsTranslations } from "./reviews.types";

export const reviewsAr: ReviewsTranslations = {
    addReview: {
        title: "إعطاء تقييم",
        subtitle: "قيم {userName}",
        ratingLabel: "التقييم *",
        commentLabel: "التعليق (اختياري)",
        commentPlaceholder: "شارك تجربتك...",
        cancelButton: "إلغاء",
        submitButton: "إرسال",
        charCount: "{count}/500",
        errors: {
            selectRating: "يرجى اختيار تقييم",
            commentTooLong: "لا يمكن أن يتجاوز التعليق 500 حرف",
        },
        success: {
            title: "نجح",
            message: "تم نشر تقييمك",
        },
        alerts: {
            error: "خطأ",
            genericError: "خطأ أثناء إنشاء التقييم",
        },
    },
    reviewCard: {
        delete: {
            title: "حذف التقييم",
            message: "هل أنت متأكد من رغبتك في حذف هذا التقييم؟",
            cancel: "إلغاء",
            confirm: "حذف",
        },
    },
    reviewsList: {
        reviews: "تقييمات",
        noReviews: "لا توجد تقييمات حتى الآن",
    },
};
