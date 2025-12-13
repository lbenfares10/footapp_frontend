import React, { useRef } from "react";
import {
    Text,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Animated,
    TouchableOpacityProps,
    ViewStyle,
    StyleProp,
    TextStyle,
} from "react-native";
import { useTheme } from "../theme/provider";
import type { Theme } from "../theme/types";

/* -------------------------------------------------------------------------- */
/*                                    Types                                   */
/* -------------------------------------------------------------------------- */

export interface AppButtonProps extends TouchableOpacityProps {
    /**
     * Texte à afficher dans le bouton.
     */
    title: string;

    /**
     * Si true, affiche un indicateur de chargement à la place du texte
     * et désactive le bouton.
     */
    loading?: boolean;

    /**
     * Variante de style du bouton.
     * - `primary`: Fond couleur accent, texte blanc (Action principale)
     * - `secondary`: Fond transparent, bordure accent (Action secondaire) - *À implémenter si besoin*
     * - `text`: Pas de fond, texte accent (Lien)
     * @default "primary"
     */
    variant?: "primary" | "text"; // On commence simple avec primary et text

    /**
     * Styles additionnels pour le conteneur du bouton.
     */
    style?: StyleProp<ViewStyle>;

    /**
     * Styles additionnels pour le texte du bouton.
     */
    textStyle?: StyleProp<TextStyle>;
}

/* -------------------------------------------------------------------------- */
/*                                  Composant                                 */
/* -------------------------------------------------------------------------- */

/**
 * `AppButton` est le bouton standard de l'application.
 * 
 * Fonctionnalités :
 * - Animation de scale au press (feedback tactile visuel)
 * - État de chargement (spinner)
 * - Gestion automatique de l'état désactivé
 * - Intégration du thème
 * 
 * @example
 * <AppButton 
 *   title="Se connecter" 
 *   onPress={handleLogin} 
 *   loading={isLoading} 
 * />
 */
export const AppButton: React.FC<AppButtonProps> = ({
    title,
    loading = false,
    variant = "primary",
    style,
    textStyle,
    disabled,
    onPress,
    ...props
}) => {
    const { theme } = useTheme();
    const styles = getStyles(theme);

    // Valeur animée pour l'effet de "scale" (rétrécissement) lors de l'appui
    const scaleAnim = useRef(new Animated.Value(1)).current;

    // Gestion de l'animation d'appui (Press In)
    const handlePressIn = () => {
        Animated.spring(scaleAnim, {
            toValue: 0.96, // Rétrécit légèrement à 96%
            useNativeDriver: true,
            speed: 20,
        }).start();
    };

    // Gestion de l'animation de relâchement (Press Out)
    const handlePressOut = () => {
        Animated.spring(scaleAnim, {
            toValue: 1, // Revient à la taille normale
            useNativeDriver: true,
            speed: 20,
        }).start();
    };

    // Le bouton est considéré désactivé si la prop disabled est true OU s'il charge
    const isDisabled = disabled || loading;

    // Sélection des styles en fonction de la variante
    const containerStyles = [
        styles.baseContainer,
        variant === "primary" && styles.primaryContainer,
        variant === "text" && styles.textContainer,
        isDisabled && styles.disabledContainer,
        style,
    ];

    const labelStyles = [
        styles.baseText,
        variant === "primary" && styles.primaryText,
        variant === "text" && styles.textText,
        isDisabled && styles.disabledText,
        textStyle,
    ];

    return (
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity
                activeOpacity={0.8}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                onPress={onPress}
                disabled={isDisabled}
                style={containerStyles}
                accessibilityRole="button"
                accessibilityState={{ disabled: isDisabled, busy: loading }}
                {...props}
            >
                {loading ? (
                    // Spinner de chargement
                    <ActivityIndicator
                        color={variant === "primary" ? theme.colors.accent.onAccent : theme.colors.accent.default}
                    />
                ) : (
                    // Texte du bouton
                    <Text style={labelStyles}>{title}</Text>
                )}
            </TouchableOpacity>
        </Animated.View>
    );
};

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const getStyles = (theme: Theme) => StyleSheet.create({
    // --- Conteneur de base ---
    baseContainer: {
        borderRadius: 14,
        paddingVertical: 14,
        paddingHorizontal: 16,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
    },

    // --- Variante Primary ---
    primaryContainer: {
        backgroundColor: theme.colors.accent.default,
        marginTop: 8,
    },

    // --- Variante Text (Lien) ---
    textContainer: {
        backgroundColor: "transparent",
        paddingVertical: 8,
        marginTop: 0,
    },

    // --- État Désactivé ---
    disabledContainer: {
        opacity: 0.6,
    },

    // --- Texte de base ---
    baseText: {
        fontSize: 16,
        fontWeight: "700",
    },

    // --- Texte Primary ---
    primaryText: {
        color: theme.colors.accent.onAccent,
    },

    // --- Texte Text (Lien) ---
    textText: {
        color: theme.colors.status.info,
        fontWeight: "600",
        fontSize: 14,
    },

    // --- Texte Désactivé ---
    disabledText: {
        color: theme.colors.state.disabledOverlay,
    },
});
