/**
 * DTO générique pour les réponses paginées
 */
export interface PaginatedResponse<T> {
    data: T[];
    totalCount: number;
    hasNext: boolean;
    currentPage: number;
    totalPages: number;
}
