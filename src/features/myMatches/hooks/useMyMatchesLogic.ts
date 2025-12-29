import { useReducer, useCallback, useRef, useEffect } from "react";
import { Match } from "../../../data/dto/Match";
import { PaginatedResponse } from "../../../data/dto/PaginatedResponse";
import { fetchMyMatches, FilterKind } from "../api";
import { useAuth } from "../../auth/provider/AuthProvider";
import { useTranslation } from "../../../shared/locales/provider";
import { useToast } from "../../../shared/toast/ToastProvider";

// Types
type EnrichedMatch = Match & {
    computed: {
        participants: number;
        remainingPlaces: number;
        isFull: boolean;
        isPast: boolean;
        userHasVoted: boolean;
        mvpFinalized: boolean;
        formattedDate: string;
        formattedTime: string;
    };
};

type State = {
    items: EnrichedMatch[];
    loading: boolean;
    loadingMore: boolean;
    filter: FilterKind;
    error: string | null;
    hasNext: boolean;
    currentPage: number;
    counts: Record<FilterKind, number>;
};

type Action =
    | { type: "SET_LOADING"; payload: boolean }
    | { type: "SET_LOADING_MORE"; payload: boolean }
    | { type: "SET_ITEMS"; payload: EnrichedMatch[] }
    | { type: "APPEND_ITEMS"; payload: { items: EnrichedMatch[]; hasNext: boolean; page: number } }
    | { type: "SET_FILTER"; payload: FilterKind }
    | { type: "SET_ERROR"; payload: string | null }
    | { type: "SET_COUNT"; payload: { filter: FilterKind; count: number } }
    | { type: "RESET_PAGINATION" };

// Fonction d'enrichissement des données
const enrichMatches = (matches: Match[]): EnrichedMatch[] => {
    return matches.map(match => {
        const d = new Date(match.dateHeure);
        const participants = match.participants?.length ?? 0;
        const remainingPlaces = match.nbJoueursMax - participants;
        const isFull = remainingPlaces <= 0;
        const isPast = d < new Date();

        const userHasVoted = match.userHasVoted ?? false;
        const mvpFinalizedFromBackend = match.mvpAwarded ?? false;
        const hoursSinceMatch = (Date.now() - d.getTime()) / (1000 * 60 * 60);
        const isOldMatch = hoursSinceMatch > 24;
        const mvpFinalized = mvpFinalizedFromBackend || isOldMatch;

        const formattedDate = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
        const formattedTime = d.toLocaleTimeString("fr-FR", {
            hour: "2-digit",
            minute: "2-digit",
        });

        return {
            ...match,
            computed: {
                participants,
                remainingPlaces,
                isFull,
                isPast,
                userHasVoted,
                mvpFinalized,
                formattedDate,
                formattedTime,
            }
        };
    });
};

// Reducer
const initialState: State = {
    items: [],
    loading: true,
    loadingMore: false,
    filter: "created",
    error: null,
    hasNext: false,
    currentPage: 0,
    counts: {
        created: 0,
        participating: 0,
        requested: 0,
    },
};

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case "SET_LOADING":
            return { ...state, loading: action.payload };
        case "SET_LOADING_MORE":
            return { ...state, loadingMore: action.payload };
        case "SET_ITEMS":
            return { ...state, items: action.payload, error: null, hasNext: false, currentPage: 0 };
        case "APPEND_ITEMS":
            return {
                ...state,
                items: [...state.items, ...action.payload.items],
                hasNext: action.payload.hasNext,
                currentPage: action.payload.page,
                error: null
            };
        case "SET_FILTER":
            return { ...state, filter: action.payload };
        case "SET_ERROR":
            return { ...state, error: action.payload, loading: false, loadingMore: false };
        case "SET_COUNT":
            return {
                ...state,
                counts: {
                    ...state.counts,
                    [action.payload.filter]: action.payload.count
                }
            };
        case "RESET_PAGINATION":
            return { ...state, items: [], hasNext: false, currentPage: 0 };
        default:
            return state;
    }
}

// Hook personnalisé
export function useMyMatchesLogic() {
    const [state, dispatch] = useReducer(reducer, initialState);
    const { user } = useAuth();
    const userId = user!.id;
    const { t } = useTranslation();
    const toast = useToast();

    // Cache local persistant par filtre (accumule toutes les pages)
    const cacheRef = useRef<Record<FilterKind, EnrichedMatch[]>>({
        created: [],
        participating: [],
        requested: [],
    });

    // Fonction de chargement initial (page 0)
    const loadInitial = useCallback(async (forceRefresh = false) => {
        const cached = cacheRef.current[state.filter];

        // Si on a du cache et pas de refresh forcé, afficher immédiatement
        if (!forceRefresh && cached && cached.length > 0) {
            dispatch({ type: "SET_ITEMS", payload: cached });
            return;
        }

        // Charger la page 0 depuis l'API
        try {
            dispatch({ type: "SET_LOADING", payload: true });
            const response: PaginatedResponse<Match> = await fetchMyMatches(userId, state.filter, 0);
            const enrichedData = enrichMatches(response.data);

            dispatch({ type: "SET_ITEMS", payload: enrichedData });
            dispatch({
                type: "APPEND_ITEMS", payload: {
                    items: [],
                    hasNext: response.hasNext,
                    page: 0
                }
            });
            dispatch({ type: "SET_COUNT", payload: { filter: state.filter, count: response.totalCount } });
            cacheRef.current[state.filter] = enrichedData;
        } catch (error: any) {
            const message = error?.response?.data?.message ?? error?.message ?? t.myMatches.errors.loadingFailed;
            dispatch({ type: "SET_ERROR", payload: message });
            toast.error(message);

            // En cas d'erreur, utiliser le cache si disponible
            if (cached && cached.length > 0) {
                dispatch({ type: "SET_ITEMS", payload: cached });
            }
        } finally {
            dispatch({ type: "SET_LOADING", payload: false });
        }
    }, [userId, state.filter, t, toast]);

    // Fonction de chargement de plus de données (page suivante)
    const loadMore = useCallback(async () => {
        if (!state.hasNext || state.loadingMore) return;

        try {
            dispatch({ type: "SET_LOADING_MORE", payload: true });
            const nextPage = state.currentPage + 1;
            const response: PaginatedResponse<Match> = await fetchMyMatches(userId, state.filter, nextPage);
            const enrichedData = enrichMatches(response.data);

            dispatch({
                type: "APPEND_ITEMS", payload: {
                    items: enrichedData,
                    hasNext: response.hasNext,
                    page: nextPage
                }
            });

            // Accumuler dans le cache
            cacheRef.current[state.filter] = [...cacheRef.current[state.filter], ...enrichedData];
        } catch (error: any) {
            const message = error?.response?.data?.message ?? error?.message ?? t.myMatches.errors.loadingFailed;
            dispatch({ type: "SET_ERROR", payload: message });
            toast.error(message);
        } finally {
            dispatch({ type: "SET_LOADING_MORE", payload: false });
        }
    }, [userId, state.filter, state.hasNext, state.loadingMore, state.currentPage, t, toast]);

    // Changement de filtre
    const setFilter = useCallback((newFilter: FilterKind) => {
        dispatch({ type: "SET_FILTER", payload: newFilter });
        dispatch({ type: "RESET_PAGINATION" });
    }, []);

    // Rafraîchissement (reset à page 0)
    const refresh = useCallback(() => {
        dispatch({ type: "RESET_PAGINATION" });
        loadInitial(true);
    }, [loadInitial]);

    // Chargement initial au montage et changement de filtre
    useEffect(() => {
        loadInitial();
    }, [state.filter, loadInitial]);

    return {
        // État
        items: state.items,
        loading: state.loading,
        loadingMore: state.loadingMore,
        filter: state.filter,
        error: state.error,
        hasNext: state.hasNext,
        counts: state.counts,

        // Actions
        setFilter,
        refresh,
        loadMore,
    };
}
