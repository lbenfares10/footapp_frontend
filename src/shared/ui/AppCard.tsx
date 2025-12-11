import React from "react";
import { View, StyleSheet, ViewStyle, StyleProp } from "react-native";
import { useTheme } from "../theme/provider";
import type { Theme } from "../theme/types";

/* -------------------------------------------------------------------------- */
/*                                    Types                                   */
/* -------------------------------------------------------------------------- */

/**
 * Props pour le composant AppCard.
 */
export interface AppCardProps {
    /**
     * Contenu à afficher à l'intérieur de la carte.
     */
    children: React.ReactNode;

    /**
     * Styles additionnels optionnels pour le conteneur de la carte.
     * Permet de surcharger le padding, la margin, etc.
     */
    style?: StyleProp<ViewStyle>;

    /**
     * Niveau d'élévation de la carte (ombre).
     * @default 2
     */
    elevation?: number;
}

/* -------------------------------------------------------------------------- */
/*                                  Composant                                 */
/* -------------------------------------------------------------------------- */

/**
 * `AppCard` est un conteneur générique stylisé pour afficher du contenu groupé.
 * 
 * Il utilise automatiquement les couleurs du thème courant (fond, bordure)
 * et gère l'ombre de manière cohérente sur iOS et Android.
 * 
 * @example
 * <AppCard>
 *   <Text>Contenu de la carte</Text>
 * </AppCard>
 */
export const AppCard: React.FC<AppCardProps> = ({
    children,
    style,
    elevation = 2
}) => {
    // Récupération du thème courant pour les couleurs dynamiques
    const { theme } = useTheme();

    // Création des styles dynamiques basés sur le thème
    const styles = getStyles(theme, elevation);

    return (
        <View style={[styles.card, style]}>
            {children}
        </View>
    );
};

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

/**
 * Génère les styles de la carte en fonction du thème et de l'élévation.
 * 
 * @param theme - Le thème courant (Light/Dark)
 * @param elevation - La valeur de l'élévation pour l'ombre
 */
const getStyles = (theme: Theme, elevation: number) => StyleSheet.create({
    card: {
        // Couleur de fond de la surface (ex: blanc en light, gris foncé en dark)
        backgroundColor: theme.colors.bg.elevated,

        // Arrondi des coins standardisé
        borderRadius: 18,

        // Espacement interne par défaut (peut être surchargé via props.style)
        padding: 16,

        // Bordure subtile pour définir les contours, surtout utile en mode sombre
        // où les ombres sont moins visibles.
        borderWidth: 1,
        borderColor: theme.colors.border.default,

        // --- Gestion de l'ombre (Shadow) ---

        // iOS : Ombre portée
        shadowColor: theme.colors.shadow.default,
        shadowOpacity: 0.04 * elevation, // Opacité proportionnelle à l'élévation
        shadowRadius: 4 * elevation,
        shadowOffset: { width: 0, height: 2 * elevation },

        // Android : Élévation native
        elevation: elevation,
    },
});
