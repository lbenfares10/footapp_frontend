import React, { useState, forwardRef } from "react";
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    TextInputProps,
    TouchableOpacity,
    Platform,
    StyleProp,
    ViewStyle,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useTheme } from "../theme/provider";
import type { Theme } from "../theme/types";

/* -------------------------------------------------------------------------- */
/*                                    Types                                   */
/* -------------------------------------------------------------------------- */

/**
 * Props pour le composant AppInput.
 * Hérite de toutes les props standard de TextInput (onChangeText, value, etc.).
 */
export interface AppInputProps extends TextInputProps {
    /**
     * Libellé affiché au-dessus du champ de saisie.
     */
    label?: string;

    /**
     * Message d'erreur à afficher sous le champ.
     * Si présent, la bordure du champ devient rouge.
     */
    error?: string;

    /**
     * Nom de l'icône Ionicons à afficher à gauche du champ.
     */
    leftIcon?: keyof typeof Ionicons.glyphMap;

    /**
     * Nom de l'icône Ionicons à afficher à droite du champ.
     * Utile pour des actions (ex: clear, search).
     * Note: Si `secureTextEntry` est true, une icône d'œil est gérée automatiquement,
     * sauf si `rightIcon` est explicitement fourni.
     */
    rightIcon?: keyof typeof Ionicons.glyphMap;

    /**
     * Couleur de l'icône de droite.
     * @default theme.colors.text.secondary
     */
    rightIconColor?: string;

    /**
     * Action à exécuter lors du clic sur l'icône de droite.
     */
    onRightIconPress?: () => void;

    /**
     * Styles additionnels pour le conteneur global (label + input + erreur).
     */
    containerStyle?: StyleProp<ViewStyle>;
}

/* -------------------------------------------------------------------------- */
/*                                  Composant                                 */
/* -------------------------------------------------------------------------- */

/**
 * `AppInput` est un champ de saisie complet et stylisé.
 * 
 * Fonctionnalités :
 * - Label optionnel
 * - Gestion des icônes (gauche/droite)
 * - Gestion automatique de l'affichage/masquage du mot de passe (si secureTextEntry)
 * - États visuels : Focus, Erreur, Défaut
 * - Intégration complète du thème
 * - Supporte les Refs (forwardRef)
 * 
 * @example
 * <AppInput
 *   label="Email"
 *   placeholder="votre@email.com"
 *   leftIcon="mail-outline"
 *   value={email}
 *   onChangeText={setEmail}
 * />
 */
export const AppInput = forwardRef<TextInput, AppInputProps>(({
    label,
    error,
    leftIcon,
    rightIcon,
    rightIconColor,
    onRightIconPress,
    containerStyle,
    secureTextEntry,
    ...props
}, ref) => {
    const { theme } = useTheme();
    const styles = getStyles(theme);

    // État local pour gérer le focus et changer la couleur de bordure
    const [isFocused, setIsFocused] = useState(false);

    // État local pour basculer la visibilité du mot de passe
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    // Détermine si on doit afficher le texte en clair ou masqué
    // Si secureTextEntry est false (champ normal), c'est toujours false (visible).
    // Si secureTextEntry est true, cela dépend du toggle isPasswordVisible.
    const isSecure = secureTextEntry && !isPasswordVisible;

    // Gestion de l'icône droite pour le mot de passe
    const renderRightIcon = () => {
        // Cas 1 : Une icône spécifique est demandée via props
        if (rightIcon) {
            return (
                <TouchableOpacity
                    onPress={onRightIconPress}
                    disabled={!onRightIconPress}
                    style={styles.rightIconContainer}
                >
                    <Ionicons
                        name={rightIcon}
                        size={20}
                        color={rightIconColor || theme.colors.text.secondary}
                    />
                </TouchableOpacity>
            );
        }

        // Cas 2 : C'est un champ mot de passe, on affiche le toggle œil
        if (secureTextEntry) {
            return (
                <TouchableOpacity
                    onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                    style={styles.rightIconContainer}
                    accessibilityLabel={isPasswordVisible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                >
                    <Ionicons
                        name={isPasswordVisible ? "eye-off" : "eye"}
                        size={20}
                        color={theme.colors.text.secondary}
                    />
                </TouchableOpacity>
            );
        }

        // Cas 3 : Rien à afficher
        return null;
    };

    return (
        <View style={[styles.container, containerStyle]}>
            {/* --- Label --- */}
            {label && <Text style={styles.label}>{label}</Text>}

            {/* --- Zone de saisie (Input Wrapper) --- */}
            <View
                style={[
                    styles.inputWrapper,
                    isFocused && styles.inputWrapperFocused,
                    !!error && styles.inputWrapperError,
                ]}
            >
                {/* Icône gauche */}
                {leftIcon && (
                    <Ionicons
                        name={leftIcon}
                        size={18}
                        color={isFocused ? theme.colors.accent.default : theme.colors.text.secondary}
                        style={styles.leftIcon}
                    />
                )}

                {/* Champ TextInput natif */}
                <TextInput
                    ref={ref}
                    style={styles.input}
                    placeholderTextColor={theme.colors.text.muted}
                    secureTextEntry={isSecure}
                    onFocus={(e) => {
                        setIsFocused(true);
                        props.onFocus?.(e);
                    }}
                    onBlur={(e) => {
                        setIsFocused(false);
                        props.onBlur?.(e);
                    }}
                    selectionColor={theme.colors.accent.default}
                    {...props}
                />

                {/* Icône droite (ou toggle password) */}
                {renderRightIcon()}
            </View>

            {/* --- Message d'erreur --- */}
            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );
});

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const getStyles = (theme: Theme) => StyleSheet.create({
    container: {
        marginBottom: 14,
    },
    label: {
        color: theme.colors.text.secondary,
        marginBottom: 6,
        fontWeight: "600",
        fontSize: 13,
    },
    inputWrapper: {
        backgroundColor: theme.colors.bg.elevated,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: theme.colors.border.default,
        minHeight: 48,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
    },
    inputWrapperFocused: {
        borderColor: theme.colors.accent.default,
        // Ombre portée subtile sur iOS lors du focus
        ...(Platform.OS === "ios" && {
            shadowColor: theme.colors.accent.default,
            shadowOpacity: 0.12,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 2 },
        }),
    },
    inputWrapperError: {
        borderColor: theme.colors.status.danger,
    },
    leftIcon: {
        marginRight: 8,
        opacity: 0.9,
    },
    input: {
        flex: 1,
        color: theme.colors.text.primary,
        paddingVertical: 12,
        fontSize: 16,
        // Padding droit pour éviter que le texte passe sous l'icône droite
        paddingRight: 8,
    },
    rightIconContainer: {
        padding: 4,
        justifyContent: "center",
        alignItems: "center",
    },
    errorText: {
        marginTop: 6,
        color: theme.colors.status.danger,
        fontSize: 12,
    },
});
