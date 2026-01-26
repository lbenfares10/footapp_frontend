// React
import React, { useMemo, useEffect } from "react";
import { Text, StyleSheet, TouchableOpacity, View } from "react-native";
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
import { useToast, ToastItem, ToastAction } from "./ToastProvider";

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
        if (toast.isMandatory) return;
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
        .enabled(!toast.isMandatory)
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

    /**
     * Gestionnaire d'action pour les boutons
     */
    const handleAction = (action: ToastAction) => {
        action.onPress();
        handleDismiss();
    };

    return (
        <GestureDetector gesture={panGesture}>
            <Animated.View style={[styles.container, animatedStyle]}>
                <View style={[styles.toast, { backgroundColor }]}>
                    {/* Section message (toujours cliquable pour fermer) */}
                    <TouchableOpacity
                        style={styles.messageSection}
                        activeOpacity={toast.isMandatory ? 1 : 0.9}
                        onPress={handleDismiss}
                        disabled={toast.isMandatory}
                    >
                        {/* Icône du toast */}
                        <Ionicons name={iconName as any} size={22} color={theme.colors.status.onSuccess} style={styles.icon} />

                        {/* Message du toast */}
                        <Text style={styles.message} numberOfLines={2}>
                            {toast.message}
                        </Text>
                    </TouchableOpacity>

                    {/* Section actions (si présentes) */}
                    {toast.actions && toast.actions.length > 0 && (
                        <View style={styles.actionsSection}>
                            {toast.actions.map((action, index) => (
                                <TouchableOpacity
                                    key={index}
                                    style={[
                                        styles.actionButton,
                                        action.variant === 'secondary' && styles.actionButtonSecondary
                                    ]}
                                    onPress={() => handleAction(action)}
                                    activeOpacity={0.7}
                                >
                                    <Text
                                        style={[
                                            styles.actionButtonText,
                                            action.variant === 'secondary' && styles.actionButtonTextSecondary
                                        ]}
                                    >
                                        {action.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                </View>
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
            borderRadius: 12,
            shadowColor: theme.colors.shadow.default,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 6,
            overflow: 'hidden',
        },

        /* Section message */
        messageSection: {
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 12,
            paddingHorizontal: 16,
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

        /* Section actions */
        actionsSection: {
            flexDirection: "row",
            justifyContent: "flex-end",
            paddingHorizontal: 16,
            paddingBottom: 12,
            paddingTop: 8,
        },

        /* Bouton d'action */
        actionButton: {
            backgroundColor: theme.colors.bg.elevated,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 6,
            marginLeft: 8,
            minWidth: 60,
            alignItems: 'center',
        },

        /* Bouton d'action secondaire */
        actionButtonSecondary: {
            backgroundColor: 'transparent',
            borderWidth: 1,
            borderColor: theme.colors.bg.elevated,
        },

        /* Texte du bouton d'action */
        actionButtonText: {
            color: theme.colors.text.primary,
            fontSize: 12,
            fontWeight: "600",
        },

        /* Texte du bouton d'action secondaire */
        actionButtonTextSecondary: {
            color: theme.colors.bg.elevated,
        },
    });
