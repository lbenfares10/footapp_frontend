// React
import React, { useMemo, useEffect } from "react";
import { Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withTiming,
    runOnJS,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";

// Provider & Types
import { useToast, ToastItem } from "./ToastProvider";

// Theme
import { useTheme } from "../theme/provider";
import type { Theme } from "../theme/types";

/* -------------------------------------------------------------------------- */
/*                               Types                                       */
/* -------------------------------------------------------------------------- */

/**
 * Props du composant Toast
 */
interface ToastProps {
    /** Configuration du toast à afficher */
    toast: ToastItem;
}

/* -------------------------------------------------------------------------- */
/*                            Composant Principal                             */
/* -------------------------------------------------------------------------- */

/**
 * Toast - Composant d'affichage d'un toast individuel
 *
 * Affiche un message toast avec animation d'entrée/sortie.
 * Le toast apparaît en bas de l'écran et peut être fermé :
 * - Automatiquement après la durée configurée
 * - Manuellement en appuyant dessus
 * - Par un geste de swipe vers le bas
 *
 * Fonctionnalités :
 * - Animation slide-up à l'apparition
 * - Animation slide-down à la disparition
 * - Icône et couleur selon le type (success, error, warning, info)
 * - Swipe-to-dismiss
 * - Tap-to-dismiss
 *
 * @param props - Les propriétés du composant
 * @returns Le composant Toast rendu
 */
export const Toast: React.FC<ToastProps> = ({ toast }) => {
    /* ---------------------------------------------------------------------- */
    /*                           Hooks & Context                             */
    /* ---------------------------------------------------------------------- */

    const { removeToast } = useToast();
    const { theme } = useTheme();
    const styles = useMemo(() => createStyles(theme), [theme]);

    /* ---------------------------------------------------------------------- */
    /*                           Animations                                  */
    /* ---------------------------------------------------------------------- */

    // Valeur partagée pour la translation verticale (animation slide)
    const translateY = useSharedValue(100);

    // Valeur partagée pour l'opacité
    const opacity = useSharedValue(0);

    /* ---------------------------------------------------------------------- */
    /*                           Effets                                      */
    /* ---------------------------------------------------------------------- */

    /**
     * Animation d'entrée au montage du composant
     */
    useEffect(() => {
        // Anime le toast vers le haut avec un effet de ressort
        translateY.value = withSpring(0, {
            damping: 15,
            stiffness: 100,
        });

        // Fade in
        opacity.value = withTiming(1, { duration: 200 });
    }, [translateY, opacity]);

    /* ---------------------------------------------------------------------- */
    /*                           Fonctions                                   */
    /* ---------------------------------------------------------------------- */

    /**
     * Ferme le toast avec animation
     */
    const handleDismiss = () => {
        // Anime le toast vers le bas
        translateY.value = withTiming(100, { duration: 200 });
        opacity.value = withTiming(0, { duration: 200 }, () => {
            // Supprime le toast après l'animation
            runOnJS(removeToast)(toast.id);
        });
    };

    /* ---------------------------------------------------------------------- */
    /*                           Gestes                                      */
    /* ---------------------------------------------------------------------- */

    /**
     * Geste de swipe vers le bas pour fermer le toast
     */
    const panGesture = Gesture.Pan()
        .onUpdate((event) => {
            // Permet seulement le swipe vers le bas
            if (event.translationY > 0) {
                translateY.value = event.translationY;
            }
        })
        .onEnd((event) => {
            // Si le swipe dépasse 50px ou est rapide, ferme le toast
            if (event.translationY > 50 || event.velocityY > 500) {
                runOnJS(handleDismiss)();
            } else {
                // Sinon, retour à la position initiale
                translateY.value = withSpring(0);
            }
        });

    /* ---------------------------------------------------------------------- */
    /*                           Styles Animés                               */
    /* ---------------------------------------------------------------------- */

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }],
        opacity: opacity.value,
    }));

    /* ---------------------------------------------------------------------- */
    /*                           Configuration                               */
    /* ---------------------------------------------------------------------- */

    /**
     * Détermine l'icône selon le type de toast
     */
    const iconName =
        toast.type === "success"
            ? "checkmark-circle"
            : toast.type === "error"
                ? "close-circle"
                : toast.type === "warning"
                    ? "warning"
                    : "information-circle";

    /**
     * Détermine la couleur de fond selon le type de toast
     */
    const backgroundColor =
        toast.type === "success"
            ? theme.colors.status.success
            : toast.type === "error"
                ? theme.colors.status.danger
                : toast.type === "warning"
                    ? theme.colors.status.warning
                    : theme.colors.status.info;

    /* ---------------------------------------------------------------------- */
    /*                           Rendu JSX                                   */
    /* ---------------------------------------------------------------------- */

    return (
        <GestureDetector gesture={panGesture}>
            <Animated.View style={[styles.container, animatedStyle]}>
                <TouchableOpacity
                    style={[styles.toast, { backgroundColor }]}
                    activeOpacity={0.9}
                    onPress={handleDismiss}
                >
                    {/* Icône du toast */}
                    <Ionicons name={iconName as any} size={22} color={theme.colors.status.onSuccess} style={styles.icon} />

                    {/* Message du toast */}
                    <Text style={styles.message} numberOfLines={2}>
                        {toast.message}
                    </Text>
                </TouchableOpacity>
            </Animated.View>
        </GestureDetector>
    );
};

/* -------------------------------------------------------------------------- */
/*                               Styles                                      */
/* -------------------------------------------------------------------------- */

/**
 * Fonction de création des styles avec thème dynamique
 *
 * @param theme - Objet thème contenant les couleurs et valeurs
 * @returns Styles créés avec StyleSheet.create()
 */
const createStyles = (theme: Theme) =>
    StyleSheet.create({
        /* Conteneur animé du toast */
        container: {
            marginBottom: 8,
            paddingHorizontal: 16,
        },

        /* Toast principal */
        toast: {
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderRadius: 12,
            shadowColor: theme.colors.shadow.default,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 6,
        },

        /* Icône du toast */
        icon: {
            marginRight: 12,
        },

        /* Message du toast */
        message: {
            flex: 1,
            color: theme.colors.status.onSuccess,
            fontSize: 14,
            fontWeight: "600",
            lineHeight: 20,
        },
    });
