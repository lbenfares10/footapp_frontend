// React
import React from "react";
import { View, StyleSheet } from "react-native";

// Components
import { Toast } from "./Toast";

// Provider
import { useToast } from "./ToastProvider";

/* -------------------------------------------------------------------------- */
/*                            Composant Principal                             */
/* -------------------------------------------------------------------------- */

/**
 * ToastContainer - Conteneur pour afficher tous les toasts actifs
 *
 * Ce composant affiche la liste des toasts en bas de l'écran.
 * Il doit être placé à la racine de l'application pour être visible
 * au-dessus de tous les autres composants.
 *
 * Fonctionnalités :
 * - Positionnement absolu en bas de l'écran
 * - Affichage de plusieurs toasts simultanément (queue)
 * - Z-index élevé pour être au-dessus du contenu
 *
 * @example
 * ```tsx
 * <View style={{ flex: 1 }}>
 *   <YourApp />
 *   <ToastContainer />
 * </View>
 * ```
 *
 * @returns Le composant ToastContainer rendu
 */
export const ToastContainer: React.FC = () => {
    /* ---------------------------------------------------------------------- */
    /*                           Hooks & Context                             */
    /* ---------------------------------------------------------------------- */

    const { toasts } = useToast();

    /* ---------------------------------------------------------------------- */
    /*                           Rendu JSX                                   */
    /* ---------------------------------------------------------------------- */

    // Ne rien afficher si aucun toast actif
    if (toasts.length === 0) {
        return null;
    }

    return (
        <View style={styles.container} pointerEvents="box-none">
            {/* Affiche chaque toast de la queue */}
            {toasts.map((toast) => (
                <Toast key={toast.id} toast={toast} />
            ))}
        </View>
    );
};

/* -------------------------------------------------------------------------- */
/*                               Styles                                      */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
    /* Conteneur principal positionné en bas de l'écran */
    container: {
        position: "absolute",
        bottom: 120, // Au-dessus de la navigation bar (hauteur ~60px + marge)
        left: 0,
        right: 0,
        zIndex: 9999, // Au-dessus de tout le contenu
        pointerEvents: "box-none", // Permet les interactions avec le contenu en dessous
    },
});
