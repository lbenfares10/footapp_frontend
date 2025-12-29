import { useReducer, useCallback, useRef, useEffect } from "react";
import { Match } from "../../../data/dto/Match";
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
    filter: FilterKind;
    error: string | null;
};

type Action =
    | { type: "SET_LOADING"; payload: boolean }
    | { type: "SET_ITEMS"; payload: EnrichedMatch[] }
    | { type: "SET_FILTER"; payload: FilterKind }
    | { type: "SET_ERROR"; payload: string | null }
    | { type: "UPDATE_CACHE"; payload: { filter: FilterKind; data: EnrichedMatch[] } };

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
    filter: "created",
    error: null,
};

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case "SET_LOADING":
            return { ...state, loading: action.payload };
        case "SET_ITEMS":
            return { ...state, items: action.payload, error: null };
        case "SET_FILTER":
            return { ...state, filter: action.payload };
        case "SET_ERROR":
            return { ...state, error: action.payload, loading: false };
        case "UPDATE_CACHE":
            // Ici on pourrait mettre à jour un cache global si nécessaire
            return state;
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

    // Cache local persistant
    const cacheRef = useRef<Record<FilterKind, EnrichedMatch[]>>({
        created: [],
        participating: [],
        requested: [],
    });

    // Fonction de chargement des données
    const loadData = useCallback(async (forceRefresh = false) => {
        const cached = cacheRef.current[state.filter];

        // Si on a du cache et pas de refresh forcé, afficher immédiatement
        if (!forceRefresh && cached && cached.length > 0) {
            dispatch({ type: "SET_ITEMS", payload: cached });
            return;
        }

        // Charger depuis l'API
        try {
            dispatch({ type: "SET_LOADING", payload: true });
            const rawData = await fetchMyMatches(userId, state.filter);
            const enrichedData = enrichMatches(rawData);

            dispatch({ type: "SET_ITEMS", payload: enrichedData });
            cacheRef.current[state.filter] = enrichedData;
            dispatch({ type: "UPDATE_CACHE", payload: { filter: state.filter, data: enrichedData } });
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

    // Changement de filtre
    const setFilter = useCallback((newFilter: FilterKind) => {
        dispatch({ type: "SET_FILTER", payload: newFilter });
    }, []);

    // Rafraîchissement
    const refresh = useCallback(() => {
        loadData(true);
    }, [loadData]);

    // Chargement initial
    useEffect(() => {
        const cached = cacheRef.current[state.filter];
        if (!cached || cached.length === 0) {
            loadData();
        } else {
            dispatch({ type: "SET_ITEMS", payload: cached });
        }
    }, [state.filter, loadData]);

    return {
        // État
        items: state.items,
        loading: state.loading,
        filter: state.filter,
        error: state.error,

        // Actions
        setFilter,
        refresh,
        loadData,
    };
}
