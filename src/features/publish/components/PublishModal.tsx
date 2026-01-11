// React
import React, { useMemo, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from "react-native-reanimated";

// DTO
import { Terrain } from "../../../data/dto/Terrain";

// Components
import MatchForm from "./MatchForm";

// Theme
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import { EditMatchParams } from "../../../data/types/EditMatchParams";

/* -------------------------------------------------------------------------- */
/*                               Constantes                                   */
/* -------------------------------------------------------------------------- */

/**
 * Dimensions de l'écran pour les calculs de positionnement
 */
const { height: SCREEN_HEIGHT } = Dimensions.get('window');

/**
 * Points d'accrochage pour le modal (en pourcentage de la hauteur d'écran)
 * - MIN: Position minimale (modal presque fermé)
 * - DEFAULT: Position par défaut d'ouverture
 * - MAX: Position maximale (modal complètement ouvert)
 */
const SNAP_POINTS = {
    MIN: SCREEN_HEIGHT * 0.28,
    DEFAULT: SCREEN_HEIGHT * 0.4,
    MAX: SCREEN_HEIGHT * 0.95,
} as const;

/* -------------------------------------------------------------------------- */
/*                               Types                                       */
/* -------------------------------------------------------------------------- */

/**
 * Props du composant PublishModal
 */
type PublishModalProps = {
    /** Données du match initial (optionnel) */
    initialMatch?: EditMatchParams;
    /** Valeur animée de translation verticale du modal (gérée par react-native-reanimated) */
    translateY: any;
    /** Callback appelé quand un champ du formulaire reçoit le focus */
    onFormFocus: () => void;
    /** Callback appelé quand le formulaire est soumis avec succès */
    onSuccess: () => void;
    /** Données du terrain sélectionné (optionnel) */
    terrainData: Omit<Terrain, 'id'> | null;
    /** État de progression du formulaire */
    progress: { completed: number; total: number };
    /** Callback pour mettre à jour la progression */
    onProgressUpdate: (progress: { completed: number; total: number }) => void;
};

/* -------------------------------------------------------------------------- */
/*                            Composant Principal                             */
/* -------------------------------------------------------------------------- */

/**
 * PublishModal - Modal interactif pour la publication de matchs
 *
 * Ce composant gère l'interface utilisateur complète du modal de publication,
 * incluant les gestes de glissement, le header avec progression, et le formulaire.
 *
 * Fonctionnalités principales :
 * - Gestes de glissement avec points d'accrochage (snap points)
 * - Header moderne avec icône, titre et barre de progression
 * - Intégration du formulaire MatchForm
 * - Animations fluides avec react-native-reanimated
 *
 * @param props - Les propriétés du composant
 * @returns Le composant PublishModal rendu
 */
export default function PublishModal({
    initialMatch,
    translateY,
    onFormFocus,
    onSuccess,
    terrainData,
    progress,
    onProgressUpdate
}: PublishModalProps) {
    const isEditMode = !!initialMatch;

    // État pour déclencher le reset du formulaire
    const [resetTrigger, setResetTrigger] = useState(0);

    // Wrapper pour onSuccess qui reset aussi le formulaire
    const handleSuccess = () => {
        // Incrémente resetTrigger pour vider les champs du formulaire
        setResetTrigger(prev => prev + 1);
        // Appelle le onSuccess original (resetForm dans Publish.tsx)
        onSuccess();
    };

    // Valeur partagée pour mémoriser la position de départ du geste
    const startY = useSharedValue(0);

    // Récupération du thème pour les styles dynamiques
    const { theme } = useTheme();
    const { t } = useTranslation();
    const styles = useMemo(() => createStyles(theme), [theme]);

    /* ---------------------------------------------------------------------- */
    /*                           Gestion des gestes                           */
    /* ---------------------------------------------------------------------- */

    /**
     * Configuration du geste de glissement (Pan Gesture)
     * Permet à l'utilisateur de faire glisser le modal verticalement
     * avec des points d'accrochage intelligents
     */
    const panGesture = Gesture.Pan()
        // Position de départ du geste
        .onStart(() => {
            startY.value = translateY.value;
        })
        // Mise à jour en temps réel pendant le glissement
        .onUpdate((event) => {
            const newY = startY.value + event.translationY;
            // Contrainte du mouvement entre les positions MIN et MAX
            if (newY >= SCREEN_HEIGHT - SNAP_POINTS.MAX && newY <= SCREEN_HEIGHT - SNAP_POINTS.MIN) {
                translateY.value = newY;
            }
        })
        // Logique de fin de geste avec accrochage intelligent
        .onEnd((event) => {
            const velocityY = event.velocityY; // Vitesse verticale du geste
            const currentY = translateY.value;  // Position actuelle

            let snapTo = SNAP_POINTS.DEFAULT; // Position par défaut

            // Calcul des distances aux différents points d'accrochage
            const distToMin = Math.abs(currentY - (SCREEN_HEIGHT - SNAP_POINTS.MIN));
            const distToDefault = Math.abs(currentY - (SCREEN_HEIGHT - SNAP_POINTS.DEFAULT));
            const distToMax = Math.abs(currentY - (SCREEN_HEIGHT - SNAP_POINTS.MAX));

            // Logique basée sur la vitesse (geste rapide)
            if (Math.abs(velocityY) > 500) {
                if (velocityY > 0) {
                    snapTo = SNAP_POINTS.MIN;  // Glissement vers le bas = réduire
                } else {
                    snapTo = SNAP_POINTS.MAX;  // Glissement vers le haut = agrandir
                }
            }
            // Logique basée sur la proximité (geste lent)
            else {
                if (distToMin <= distToDefault && distToMin <= distToMax) {
                    snapTo = SNAP_POINTS.MIN;
                } else if (distToMax <= distToDefault && distToMax <= distToMin) {
                    snapTo = SNAP_POINTS.MAX;
                } else {
                    snapTo = SNAP_POINTS.DEFAULT;
                }
            }

            // Animation vers le point d'accrochage avec ressort
            translateY.value = withSpring(SCREEN_HEIGHT - snapTo, {
                damping: 20,   // Amortissement du ressort
                stiffness: 90, // Rigidité du ressort
            });
        });

    /* ---------------------------------------------------------------------- */
    /*                           Styles animés                               */
    /* ---------------------------------------------------------------------- */

    /**
     * Style animé appliqué au conteneur principal
     * Transforme la translation verticale en transformation CSS
     */
    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }],
    }));

    /* ---------------------------------------------------------------------- */
    /*                       Données par défaut                              */
    /* ---------------------------------------------------------------------- */

    /**
     * Terrain par défaut utilisé quand aucune donnée n'est fournie
     * Permet au formulaire de fonctionner même sans sélection de terrain
     */
    const defaultTerrain: Omit<Terrain, 'id'> = {
        nom: "",
        ville: "",
        adresse: "",
        latitude: undefined,
        longitude: undefined,
    };

    /* ---------------------------------------------------------------------- */
    /*                           Rendu JSX                                   */
    /* ---------------------------------------------------------------------- */

    return (
        // Conteneur principal animé du modal
        <Animated.View style={[styles.bottomSheet, animatedStyle]}>
            {/* Détecteur de gestes pour le glissement vertical */}
            <GestureDetector gesture={panGesture}>
                <Animated.View>
                    {/* Poignée de glissement (drag handle) */}
                    <View style={styles.dragHandle}>
                        <View style={styles.dragIndicator} />
                    </View>

                    {/* Header du modal avec progression */}
                    <View style={styles.headerContainer}>
                        {/* Ligne supérieure : titre + reset + pourcentage */}
                        <View style={styles.headerTop}>
                            <View style={styles.titleContainer}>
                                <Ionicons name="football" size={24} color={theme.colors.accent.default} />
                                <Text style={styles.title}>{isEditMode ? t.publish.modal.editTitle : t.publish.modal.title}</Text>
                            </View>
                            <View style={styles.rightContainer}>
                                <TouchableOpacity
                                    onPress={() => setResetTrigger(prev => prev + 1)}
                                    style={styles.resetButton}
                                >
                                    <Ionicons name="refresh" size={16} color={theme.colors.accent.default} />
                                </TouchableOpacity>
                                <View style={styles.progressContainer}>
                                    <Text style={styles.progressText}>
                                        {Math.round((progress.completed / progress.total) * 100)}%
                                    </Text>
                                </View>
                            </View>
                        </View>

                        {/* Barre de progression visuelle */}
                        <View style={styles.progressBarContainer}>
                            <View style={styles.progressBarBackground}>
                                <View
                                    style={[
                                        styles.progressBarFill,
                                        { width: `${(progress.completed / progress.total) * 100}%` }
                                    ]}
                                />
                            </View>
                        </View>
                    </View>
                </Animated.View>
            </GestureDetector>

            {/* Formulaire de création de match */}
            <MatchForm
                initialMatch={initialMatch}
                terrainData={terrainData || defaultTerrain}
                onSuccess={handleSuccess}
                onFormFocus={onFormFocus}
                onProgressUpdate={onProgressUpdate}
                resetTrigger={resetTrigger}
            />
        </Animated.View>
    );
}

/* -------------------------------------------------------------------------- */
/*                               Styles                                      */
/* -------------------------------------------------------------------------- */

/**
 * Fonction de création des styles avec thème dynamique
 * Tous les styles utilisent les couleurs du thème pour la cohérence
 *
 * @param theme - Objet thème contenant les couleurs et valeurs
 * @returns Styles créés avec StyleSheet.create()
 */
const createStyles = (theme: Theme) => StyleSheet.create({
    /* Conteneur principal du modal (bottom sheet) */
    bottomSheet: {
        position: 'absolute',        // Positionnement absolu par rapport au parent
        left: 0, right: 0, top: 0,   // Occupe toute la largeur, ancré en haut
        height: SCREEN_HEIGHT,       // Hauteur complète de l'écran
        backgroundColor: theme.colors.bg.elevated, // Fond surélevé (plus clair)
        borderTopLeftRadius: 20,     // Coins arrondis en haut
        borderTopRightRadius: 20,
        shadowColor: theme.colors.shadow.default, // Ombre portée
        shadowOffset: { width: 0, height: -2 },   // Ombre vers le bas
        shadowOpacity: 0.25,
        shadowRadius: 10,
        elevation: 5,               // Élévation Android
    },

    /* Zone de la poignée de glissement */
    dragHandle: {
        width: '100%',              // Largeur complète
        height: 40,                 // Hauteur fixe pour la zone tactile
        justifyContent: 'center',   // Centrage vertical
        alignItems: 'center',       // Centrage horizontal
        borderTopLeftRadius: 20,    // Coins arrondis cohérents
        borderTopRightRadius: 20,
        backgroundColor: 'transparent', // Fond transparent
    },

    /* Indicateur visuel de glissement */
    dragIndicator: {
        width: 40,                  // Largeur de l'indicateur
        height: 5,                  // Épaisseur
        backgroundColor: theme.colors.border.default, // Couleur discrète
        borderRadius: 3,            // Légèrement arrondi
    },

    /* Conteneur du header avec progression */
    headerContainer: {
        paddingHorizontal: 20,      // Marge horizontale
        paddingVertical: 16,        // Marge verticale
        backgroundColor: theme.colors.bg.elevated, // Fond cohérent
        borderBottomWidth: 1,       // Séparation subtile
        borderBottomColor: theme.colors.border.default,
    },

    /* Ligne supérieure du header (titre + progression) */
    headerTop: {
        flexDirection: 'row',       // Disposition horizontale
        justifyContent: 'space-between', // Écart maximal
        alignItems: 'center',       // Alignement vertical centré
        marginBottom: 16,           // Espace avant la barre
    },

    /* Conteneur du titre avec icône */
    titleContainer: {
        flexDirection: 'row',       // Icône + texte horizontalement
        alignItems: 'center',       // Alignement vertical
    },

    /* Texte du titre principal */
    title: {
        fontSize: 20,               // Taille importante
        fontWeight: '700',          // Très gras (bold)
        color: theme.colors.text.primary, // Couleur principale
        marginLeft: 8,              // Espace après l'icône
    },

    /* Badge affichant le pourcentage de progression */
    progressContainer: {
        backgroundColor: theme.colors.accent.default, // Couleur accentuée
        paddingHorizontal: 8,       // Padding horizontal
        paddingVertical: 4,         // Padding vertical réduit
        borderRadius: 12,           // Arrondi
    },

    /* Texte du pourcentage dans le badge */
    progressText: {
        fontSize: 12,               // Petite taille
        fontWeight: '600',          // Semi-gras
        color: theme.colors.accent.onAccent, // Couleur contrastée
    },

    /* Conteneur à droite (reset + pourcentage) */
    rightContainer: {
        flexDirection: 'row',       // Disposition horizontale
        alignItems: 'center',       // Alignement vertical centré
        gap: 8,                     // Espace entre reset et pourcentage
    },

    /* Bouton de réinitialisation */
    resetButton: {
        padding: 6,                 // Padding autour de l'icône
        borderRadius: 8,            // Arrondi
        backgroundColor: theme.colors.bg.surface, // Fond léger
        borderWidth: 1,             // Bordure subtile
        borderColor: theme.colors.border.default,
    },

    /* Conteneur de la barre de progression */
    progressBarContainer: {
        marginBottom: 12,           // Espace après la barre
    },

    /* Fond de la barre de progression (partie vide) */
    progressBarBackground: {
        height: 4,                  // Épaisseur de la barre
        backgroundColor: theme.colors.border.default, // Couleur discrète
        borderRadius: 2,            // Arrondi
        overflow: 'hidden',         // Masque le dépassement
    },

    /* Partie remplie de la barre de progression */
    progressBarFill: {
        height: '100%',             // Remplit complètement la hauteur
        backgroundColor: theme.colors.accent.default, // Couleur de progression
        borderRadius: 2,            // Arrondi cohérent
    },
});
