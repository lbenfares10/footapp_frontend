export interface Review {
    id: number;
    reviewer: {
        id: number;
        nom: string;
        prenom: string;
        photoUrl?: string;
    };
    reviewedUser: {
        id: number;
        nom: string;
        prenom: string;
        photoUrl?: string;
    };
    rating: number;
    comment?: string;
    createdAt: string;
}

export interface CreateReviewRequest {
    reviewedUserId: number;
    rating: number;
    comment?: string;
}

export interface UserRating {
    userId: number;
    averageRating: number | null;
    totalReviews: number;
}
