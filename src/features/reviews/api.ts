import { http, getHttpErrorMessage } from "../../shared/lib/http";
import { CreateReviewRequest, Review, UserRating } from "../../data/dto/Review";

/**
 * Créer un nouvel avis
 */
export async function createReview(request: CreateReviewRequest): Promise<Review> {
    try {
        const response = await http.post<Review>("/api/reviews", request);
        return response.data;
    } catch (err) {
        throw new Error(getHttpErrorMessage(err, "Impossible de créer l'avis"));
    }
}

/**
 * Récupérer tous les avis reçus par un utilisateur
 */
export async function getReviewsByUser(userId: number): Promise<Review[]> {
    try {
        const response = await http.get<Review[]>(`/api/reviews/user/${userId}`);
        return response.data;
    } catch (err) {
        throw new Error(getHttpErrorMessage(err, "Impossible de charger les avis"));
    }
}

/**
 * Récupérer les statistiques de notation d'un utilisateur
 */
export async function getUserRating(userId: number): Promise<UserRating> {
    try {
        const response = await http.get<UserRating>(`/api/reviews/user/${userId}/rating`);
        return response.data;
    } catch (err) {
        throw new Error(getHttpErrorMessage(err, "Impossible de charger les statistiques"));
    }
}

/**
 * Supprimer un avis
 */
export async function deleteReview(reviewId: number): Promise<void> {
    try {
        await http.delete(`/api/reviews/${reviewId}`);
    } catch (err) {
        throw new Error(getHttpErrorMessage(err, "Impossible de supprimer l'avis"));
    }
}

/**
 * Vérifier si l'utilisateur authentifié a déjà donné un avis à un autre utilisateur
 */
export async function checkIfReviewed(reviewedUserId: number): Promise<boolean> {
    try {
        const response = await http.get<{ hasReviewed: boolean }>(`/api/reviews/check/${reviewedUserId}`);
        return response.data.hasReviewed;
    } catch (err) {
        throw new Error(getHttpErrorMessage(err, "Impossible de vérifier si l'utilisateur a déjà donné un avis"));
    }
}
