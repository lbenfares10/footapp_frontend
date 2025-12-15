// React
import React, { createContext, useContext, useState, useCallback } from "react";

/* -------------------------------------------------------------------------- */
/*                               Types                                       */
/* -------------------------------------------------------------------------- */

/**
 * Type de toast disponible
 * - success : Opération réussie (vert)
 * - error : Erreur (rouge)
 * - warning : Avertissement (orange)
 * - info : Information (bleu)
 */
export type ToastType = "success" | "error" | "warning" | "info";

/**
 * Configuration d'un toast
 */
export interface ToastConfig {
    /** Message à afficher dans le toast */
    message: string;
    /** Type de toast (détermine la couleur et l'icône) */
    type: ToastType;
    /** Durée d'affichage en millisecondes (défaut: 3000ms) */
    duration?: number;
}

/**
 * Toast interne avec identifiant unique
 */
export interface ToastItem extends ToastConfig {
    /** Identifiant unique du toast */
    id: string;
}

/**
 * Contexte du ToastProvider
 */
interface ToastContextValue {
    /** Liste des toasts actuellement affichés */
    toasts: ToastItem[];
    /** Afficher un toast de succès */
    success: (message: string, duration?: number) => void;
    /** Afficher un toast d'erreur */
    error: (message: string, duration?: number) => void;
    /** Afficher un toast d'avertissement */
    warning: (message: string, duration?: number) => void;
    /** Afficher un toast d'information */
    info: (message: string, duration?: number) => void;
    /** Supprimer un toast par son ID */
    removeToast: (id: string) => void;
}

/* -------------------------------------------------------------------------- */
/*                               Context                                     */
/* -------------------------------------------------------------------------- */

/**
 * Context pour les toasts
 */
const ToastContext = createContext<ToastContextValue | undefined>(undefined);

/* -------------------------------------------------------------------------- */
/*                            Provider Component                             */
/* -------------------------------------------------------------------------- */

/**
 * ToastProvider - Provider pour gérer les toasts de l'application
 *
 * Ce provider gère une queue de toasts qui s'affichent en bas de l'écran.
 * Les toasts sont automatiquement supprimés après leur durée d'affichage.
 *
 * Fonctionnalités :
 * - Queue de toasts (plusieurs toasts peuvent s'afficher simultanément)
 * - Auto-dismiss après la durée configurée
 * - 4 types de toasts : success, error, warning, info
 * - API simple via le hook useToast
 *
 * @example
 * ```tsx
 * <ToastProvider>
 *   <App />
 * </ToastProvider>
 * ```
 */
export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    /* ---------------------------------------------------------------------- */
    /*                           État local                                   */
    /* ---------------------------------------------------------------------- */

    // Liste des toasts actuellement affichés
    const [toasts, setToasts] = useState<ToastItem[]>([]);

    /* ---------------------------------------------------------------------- */
    /*                           Fonctions                                   */
    /* ---------------------------------------------------------------------- */

    /**
     * Ajoute un nouveau toast à la queue
     * Configure un timer pour le supprimer automatiquement
     *
     * @param config - Configuration du toast
     */
    const addToast = useCallback((config: ToastConfig) => {
        // Génère un ID unique basé sur le timestamp
        const id = `toast-${Date.now()}-${Math.random()}`;

        const newToast: ToastItem = {
            ...config,
            id,
            duration: config.duration || 3000, // Durée par défaut : 3 secondes
        };

        // Ajoute le toast à la liste
        setToasts((prev) => [...prev, newToast]);

        // Configure le timer pour supprimer automatiquement le toast
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, newToast.duration);
    }, []);

    /**
     * Supprime un toast manuellement (avant la fin du timer)
     *
     * @param id - ID du toast à supprimer
     */
    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    /**
     * Affiche un toast de succès
     *
     * @param message - Message à afficher
     * @param duration - Durée d'affichage (optionnel)
     */
    const success = useCallback(
        (message: string, duration?: number) => {
            addToast({ message, type: "success", duration });
        },
        [addToast]
    );

    /**
     * Affiche un toast d'erreur
     *
     * @param message - Message à afficher
     * @param duration - Durée d'affichage (optionnel)
     */
    const error = useCallback(
        (message: string, duration?: number) => {
            addToast({ message, type: "error", duration });
        },
        [addToast]
    );

    /**
     * Affiche un toast d'avertissement
     *
     * @param message - Message à afficher
     * @param duration - Durée d'affichage (optionnel)
     */
    const warning = useCallback(
        (message: string, duration?: number) => {
            addToast({ message, type: "warning", duration });
        },
        [addToast]
    );

    /**
     * Affiche un toast d'information
     *
     * @param message - Message à afficher
     * @param duration - Durée d'affichage (optionnel)
     */
    const info = useCallback(
        (message: string, duration?: number) => {
            addToast({ message, type: "info", duration });
        },
        [addToast]
    );

    /* ---------------------------------------------------------------------- */
    /*                           Rendu                                       */
    /* ---------------------------------------------------------------------- */

    return (
        <ToastContext.Provider
            value={{
                toasts,
                success,
                error,
                warning,
                info,
                removeToast,
            }}
        >
            {children}
        </ToastContext.Provider>
    );
};

/* -------------------------------------------------------------------------- */
/*                               Hook                                        */
/* -------------------------------------------------------------------------- */

/**
 * Hook pour utiliser les toasts
 *
 * @throws Error si utilisé en dehors d'un ToastProvider
 * @returns Fonctions pour afficher des toasts
 *
 * @example
 * ```tsx
 * const toast = useToast();
 * 
 * // Afficher un toast de succès
 * toast.success("Match créé avec succès!");
 * 
 * // Afficher un toast d'erreur
 * toast.error("Erreur de connexion");
 * 
 * // Afficher un toast avec durée personnalisée
 * toast.info("Nouvelle fonctionnalité", 5000);
 * ```
 */
export const useToast = () => {
    const context = useContext(ToastContext);

    if (!context) {
        throw new Error("useToast doit être utilisé dans un ToastProvider");
    }

    return context;
};
