// React
import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  StyleSheet,
  StatusBar,
  Dimensions,
} from "react-native";
import * as Location from "expo-location";
import {
  GestureHandlerRootView,
  GestureDetector,
  Gesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Location from "expo-location";

// DTO
import { Terrain } from "../../../data/dto/Terrain";

// Components
import TerrainMap from "../components/TerrainMap";
import PublishModal from "../components/PublishModal";

// Theme
import { Terrain } from "../../../data/dto/Terrain";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";
import { useTranslation } from "../../../shared/locales/provider";
import { useToast } from "../../../shared/toast/ToastProvider";

/* -------------------------------------------------------------------------- */
/*                               Constantes                                   */
/* -------------------------------------------------------------------------- */

/**
 * Dimensions de l'écran pour les calculs de positionnement du modal
 */
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { SearchStackParamList } from "../../../app/navigation/types";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

/**
 * Points d'accrochage pour le modal (en pourcentage de la hauteur d'écran)
 * Utilisés pour déterminer les positions d'arrêt lors du glissement
 */
const SNAP_POINTS = {
  MIN: SCREEN_HEIGHT * 0.2,      // Position minimale (modal presque fermé)
  DEFAULT: SCREEN_HEIGHT * 0.4,  // Position par défaut d'ouverture
  MAX: SCREEN_HEIGHT * 0.95,     // Position maximale (modal complètement ouvert)
} as const;

/* -------------------------------------------------------------------------- */
/*                            Composant Principal                             */
/* -------------------------------------------------------------------------- */

/**
 * Publish - Écran principal de publication de matchs
 *
 * Cet écran orchestre le processus de création d'un match en combinant :
 * - Une carte interactive (TerrainMap) pour la sélection du lieu
 * - Un modal animé (PublishModal) contenant le formulaire détaillé
 *
 * Fonctionnalités principales :
 * - Géolocalisation automatique de l'utilisateur
 * - Sélection de terrain sur carte
 * - Modal glissable avec formulaire de création de match
 * - Suivi de progression en temps réel
 * - Animations fluides entre les écrans
 *
 * @returns Le composant Publish rendu
 */

type Props = NativeStackScreenProps<SearchStackParamList, "Publish">;

export default function Publish({ route, navigation }: Props) {  // ⬅️ AJOUTE navigation
  const initialMatch = route.params?.initialMatch; // ⬅️ présent en mode édition
  const isEditMode = !!initialMatch;

  /* ---------------------------------------------------------------------- */
  /*                           État local                                   */
  /* ---------------------------------------------------------------------- */

  // Localisation actuelle de l'utilisateur pour centrer la carte
  const [userLocation, setUserLocation] =
    useState<{ latitude: number; longitude: number } | null>(null);

  // Mode d'ajout de terrain (affichage des contrôles sur la carte)
  const [addMode, setAddMode] = useState(false);

  // État de progression du formulaire dans le modal
  const [progress, setProgress] = useState({ completed: 0, total: 8 });

  // Données du terrain sélectionné sur la carte
  const [terrainData, setTerrainData] = useState<Omit<Terrain, 'id'> | null>(null);
  // terrainData utilisé par MatchForm (Terrain sans id)
  const [terrainData, setTerrainData] = useState<Omit<Terrain, "id"> | null>(
    initialMatch?.terrain ? {
      nom: initialMatch.terrain!.nom,
      ville: initialMatch.terrain!.ville,
      adresse: initialMatch.terrain!.adresse,
      latitude: initialMatch.terrain!.latitude!,
      longitude: initialMatch.terrain!.longitude!,
    } : null
  );

  // Valeur animée pour la position verticale du modal (gestion des gestes)
  const translateY = useSharedValue(SCREEN_HEIGHT - SNAP_POINTS.DEFAULT);

  // Thème de l'application pour les styles dynamiques
  const { theme } = useTheme();
  const { t } = useTranslation();
  const toast = useToast();
  const styles = useMemo(() => createStyles(theme), [theme]);

  /* ---------------------------------------------------------------------- */
  /*                           Effets                                       */
  /* ---------------------------------------------------------------------- */

  /**
   * Effet d'initialisation : demande la permission de géolocalisation
   * et récupère la position actuelle de l'utilisateur au montage du composant
   */
  useEffect(() => {
    (async () => {
      // Demande la permission d'accès à la localisation
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        toast.error(t.publish.map.alerts.locationDenied.title);
        return;
      }

      // Récupère la position GPS actuelle
      const loc = await Location.getCurrentPositionAsync({});
      const curr = {

        latitude: loc.coords.latitude,

        longitude: loc.coords.longitude
        ,
      };
      setUserLocation(curr);
    })();
  }, []); // [] = exécution une seule fois au montage

  /* ---------------------------------------------------------------------- */
  /*                           Callbacks                                   */
  /* ---------------------------------------------------------------------- */

  /**
   * Gestionnaire de sélection de marqueur sur la carte
   * Transforme les données brutes de la carte en objet Terrain structuré
   *
   * @param terrain - Données brutes du terrain (optionnel)
   * @param details - Détails supplémentaires du terrain (nom, adresse, etc.)
   * @param coords - Coordonnées GPS du point sélectionné
   */
  const onSelectMarker = useCallback(
    async (
      terrain: any,
      details?: any,
      coords?: { latitude: number; longitude: number }
    ) => {
      if (coords && details) {
        // Construction de l'objet Terrain avec les données récupérées
        setTerrainData({
          nom: details?.nom || "",
          ville: details?.ville || "",
          adresse: details?.adresseCourte || details?.adresse || "",
          latitude: coords.latitude,
          longitude: coords.longitude,
        });
      }
      // Désactivation du mode ajout après sélection
      setAddMode(false);
    },
    [] // Pas de dépendances = fonction stable
  );

  /**
   * Fonction de réinitialisation complète du formulaire
   * Remet tous les états à zéro et replace le modal en position par défaut
   */
  const resetForm = () => {
    if (isEditMode) {
      // après modification, on revient à l’écran précédent (ex: MatchDetails)
      navigation.goBack();
    } else {
      // création : on reset comme avant
      setTerrainData(null);  // Suppression des données de terrain
      setAddMode(false);     // Désactivation du mode ajout
      // Animation du modal vers la position par défaut avec ressort
      translateY.value = withSpring(SCREEN_HEIGHT - SNAP_POINTS.DEFAULT);
    }
  };

  /**
   * Fonction d'expansion automatique du modal
   * Appelée quand l'utilisateur commence à saisir du texte dans le formulaire
   * Agrandit le modal pour maximiser l'espace disponible
   */
  const expandToMax = () => {
    translateY.value = withSpring(SCREEN_HEIGHT - SNAP_POINTS.MAX, {
      damping: 20,   // Amortissement du ressort (douceur)
      stiffness: 90, // Rigidité du ressort (vitesse)
    });
  };

  /* ---------------------------------------------------------------------- */
  /*                           Rendu JSX                                   */
  /* ---------------------------------------------------------------------- */
  const panGesture = Gesture.Pan()
    .onStart(() => {
      startY.value = translateY.value;
    })
    .onUpdate((event) => {
      const newY = startY.value + event.translationY;
      if (
        newY >= SCREEN_HEIGHT - SNAP_POINTS.MAX &&
        newY <= SCREEN_HEIGHT - SNAP_POINTS.MIN
      ) {
        translateY.value = newY;
      }
    })
    .onEnd((event) => {
      const velocityY = event.velocityY;
      const currentY = translateY.value;

      let snapTo = SNAP_POINTS.DEFAULT;

      const distToMin = Math.abs(
        currentY - (SCREEN_HEIGHT - SNAP_POINTS.MIN)
      );
      const distToDefault = Math.abs(
        currentY - (SCREEN_HEIGHT - SNAP_POINTS.DEFAULT)
      );
      const distToMax = Math.abs(
        currentY - (SCREEN_HEIGHT - SNAP_POINTS.MAX)
      );

      if (Math.abs(velocityY) > 500) {
        if (velocityY > 0) {
          snapTo = SNAP_POINTS.MIN;
        } else {
          snapTo = SNAP_POINTS.MAX;
        }
      } else {
        if (distToMin <= distToDefault && distToMin <= distToMax) {
          snapTo = SNAP_POINTS.MIN;
        } else if (distToMax <= distToDefault && distToMax <= distToMin) {
          snapTo = SNAP_POINTS.MAX;
        } else {
          snapTo = SNAP_POINTS.DEFAULT;
        }
      }

      translateY.value = withSpring(SCREEN_HEIGHT - snapTo, {
        damping: 20,
        stiffness: 90,
      });
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const defaultTerrain: Omit<Terrain, "id"> = {
    nom: "",
    ville: "",
    adresse: "",
    latitude: undefined as any,
    longitude: undefined as any,
  };

  return (
    // Conteneur racine pour les gestes (nécessaire pour react-native-gesture-handler)
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* Configuration de la barre d'état (status bar) */}
      <StatusBar barStyle="dark-content" />

      {/* Conteneur principal de l'écran */}
      <View style={styles.root}>
        {/* ------------------------------------------------------------------ */}
        {/*                         REMARQUE TECHNIQUE                        */}
        {/* ------------------------------------------------------------------ */}
        {/*
          Pour utiliser Google Maps sur Android, ajouter cette clé API
          dans android/app/src/main/AndroidManifest.xml :

          <meta-data
            android:name="com.google.android.geo.API_KEY"
            android:value="VOTRE_CLE_API_GOOGLE_MAPS"/>
        */}

        {/* ------------------------------------------------------------------ */}
        {/*                        Composant Carte                            */}
        {/* ------------------------------------------------------------------ */}
        {/*
          TerrainMap - Carte interactive pour la sélection du terrain
          Props :
          - userLocation : Position GPS pour centrer la carte
          - onSelectTerrain : Callback appelé lors de la sélection d'un lieu
          - addMode : Active/désactive les contrôles d'ajout sur la carte
          - translateY : Valeur animée pour synchroniser avec le modal
        */}
        <TerrainMap
          userLocation={userLocation}
          onSelectTerrain={onSelectMarker}
          addMode={addMode}
          onToggleAddMode={setAddMode}
          translateY={translateY}
        />

        {/* ------------------------------------------------------------------ */}
        {/*                        Composant Modal                            */}
        {/* ------------------------------------------------------------------ */}
        {/*
          PublishModal - Modal animé contenant le formulaire de création
          Props :
          - translateY : Valeur animée pour les gestes de glissement
          - onFormFocus : Callback pour agrandir le modal lors de la saisie
          - onSuccess : Callback appelé après soumission réussie du formulaire
          - terrainData : Données du terrain sélectionné (optionnel)
          - progress : État de progression du formulaire
          - onProgressUpdate : Callback pour mettre à jour la progression
        */}
        <PublishModal
          translateY={translateY}
          onFormFocus={expandToMax}
          onSuccess={resetForm}
          terrainData={terrainData}
          progress={progress}
          onProgressUpdate={setProgress}
        />
      </View>
    </GestureHandlerRootView>
  );
}

/* -------------------------------------------------------------------------- */
/*                               Styles                                      */
/* -------------------------------------------------------------------------- */

/**
 * Fonction de création des styles avec thème dynamique
 * Définit l'apparence visuelle de l'écran Publish
 *
 * @param theme - Objet thème contenant les couleurs et valeurs
 * @returns Styles créés avec StyleSheet.create()
 */
const createStyles = (theme: Theme) => StyleSheet.create({
  /* Conteneur racine de l'écran Publish */
  root: {
    flex: 1,                          // Occupe tout l'espace disponible
    backgroundColor: theme.colors.bg.surface, // Couleur de fond principale
  },
});
