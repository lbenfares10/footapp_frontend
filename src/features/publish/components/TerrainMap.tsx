import React, { useCallback, useRef, useState, useMemo, useEffect } from "react";
import { View, TouchableOpacity, Text, StyleSheet, Platform, Keyboard, ActivityIndicator, Dimensions } from "react-native";
import MapView, { Marker } from "react-native-maps";
import Animated, { useAnimatedStyle, SharedValue, withTiming, withSpring, FadeInUp, FadeOutUp, FadeOut } from "react-native-reanimated";
import Icon from "react-native-vector-icons/Feather";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { parseFullAddress, getTerrainLabel } from "../services/address";
import { createBoundingBox, reverseGeocode, searchSoccerPitches } from "../services/osm";
import { filterCloseTerrains } from "../services/terrainUtils";
import CountrySearch from "../components/CountrySearsh";
import CitySearch from "../components/CitySearsh";
import { getTerrainsByVille, getTerrainsInRadius } from "../api";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import { useToast } from "../../../shared/toast/ToastProvider";
import { useAuth } from "../../auth/provider/AuthProvider";
import { geocodeCityByName, geocodeCityByCountry } from "../../geo/geocodeville";

const SCREEN_HEIGHT = Dimensions.get('window').height;

export type Coord = { latitude: number; longitude: number };
export type Terrain = any;
export type TerrainDetails = {
  nom: string;
  rue: string;
  ville: string;
  codePostal: string;
  adresseCourte: string;
};

import { EditMatchParams } from "../../../data/types/EditMatchParams";
const DEFAULT_LOCATION = { latitude: 48.864716, longitude: 2.349014 }; // Paris

export type Props = {
  userLocation: Coord | null;
  onSelectTerrain: (terrain: Terrain | null, details?: TerrainDetails, coords?: Coord) => void;
  addMode: boolean;
  onToggleAddMode: (add: boolean) => void;
  translateY?: SharedValue<number>;
  initialMatch?: EditMatchParams;
  resetTrigger?: number; // Déclencheur de reset pour nettoyer la carte
};

export default function TerrainMap({
  userLocation,
  initialMatch,
  onSelectTerrain,
  addMode,
  onToggleAddMode,
  translateY,
  resetTrigger,
}: Props) {
  // --- ÉTATS ---
  const [terrains, setTerrains] = useState<Terrain[]>([]);
  const [loading, setLoading] = useState(false);
  const [countryCode, setCountryCode] = useState("");
  const [searchCountry, setSearchCountry] = useState("");
  const [, setSelectedCountry] = useState<{ code: string; name: string } | null>(null);
  const [searchCity, setSearchCity] = useState("");
  const [, setVille] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [customPin, setCustomPin] = useState<Coord | null>(null);
  const [mapCenter, setMapCenter] = useState<Coord>( userLocation || DEFAULT_LOCATION);
  const [tempMessage, setTempMessage] = useState<string>("");
  const [showTutorial, setShowTutorial] = useState(false);

  const mapRef = useRef<MapView>(null);
  const { theme } = useTheme();
  const { t } = useTranslation();
  const toast = useToast();
  const { user } = useAuth();
  const styles = useMemo(() => createStyles(theme), [theme]);

  // Calcul de selectedTerrain basé sur initialMatch
  const selectedTerrain = useMemo(() => {
    if (initialMatch?.terrain?.latitude && initialMatch?.terrain?.longitude) {
      const result = {
        latitude: Number(initialMatch.terrain.latitude),
        longitude: Number(initialMatch.terrain.longitude)
      };
      return result;
    }
    return null;
  }, [initialMatch]);

  // Effet pour gérer le pin VERT selon le mode (édition vs création)
  useEffect(() => {
    if (selectedTerrain && typeof selectedTerrain.latitude === 'number' && typeof selectedTerrain.longitude === 'number' && !isNaN(selectedTerrain.latitude) && !isNaN(selectedTerrain.longitude)) {
      // Mode édition : met le pin vert et centre la carte
      const coords = {
        latitude: selectedTerrain.latitude,
        longitude: selectedTerrain.longitude
      };

      setCustomPin(coords);

      // Notifier le parent avec les coordonnées du terrain enregistré pour synchroniser terrainData
      const details = {
        nom: initialMatch?.terrain?.nom || "",
        rue: "",
        ville: initialMatch?.terrain?.ville || "",
        codePostal: "",
        adresseCourte: initialMatch?.terrain?.adresse || ""
      };
      onSelectTerrain(null, details, coords);

      // Centre la carte dessus avec un zoom plus serré
      setTimeout(() => {
        mapRef.current?.animateToRegion({
          ...coords,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        }, 1000);
      }, 500); // Petit délai pour laisser la map charger
    } else {
      // Mode création : nettoie le pin vert
      setCustomPin(null);
    }
  }, [selectedTerrain, initialMatch, onSelectTerrain]); // Se déclenche quand selectedTerrain change

  // Effet pour vérifier si le tutoriel doit être affiché
  useEffect(() => {
    const checkTutorialStatus = async () => {
      try {
        const tutorialSeen = await AsyncStorage.getItem('terrainMapTutorialSeen');
        if (!tutorialSeen) {
          setShowTutorial(true);
        }
      } catch (error) {
        console.warn('Erreur lors de la vérification du tutoriel:', error);
      }
    };

    checkTutorialStatus();
  }, []);

  // Effet pour initialiser la carte avec la ville de l'utilisateur
  // 2. Logique de positionnement
  useEffect(() => {
    // En mode édition avec terrain valide, on ne centre pas sur GPS pour éviter le conflit
    if (selectedTerrain) {
      return; // L'effet d'édition gère déjà le centrage
    }

    // CAS A : GPS activé
    if (userLocation) {
      setMapCenter(userLocation);
      mapRef.current?.animateToRegion({
        ...userLocation,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }, 1000);
    }
    // CAS B : Ville du profil
    else if (user?.ville) {
      geocodeCityByName(user.ville).then(result => {
        const target = result
          ? { latitude: result.latitude, longitude: result.longitude }
          : DEFAULT_LOCATION; // Repli sur default si ville introuvable

        setMapCenter(target);
        mapRef.current?.animateToRegion({
          ...target,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        }, 1000);
      }).catch(() => {
        // En cas d'erreur API, on reste sur la valeur par défaut (déjà initialisée)
      });
    }
  }, [userLocation, user?.ville, selectedTerrain]);

  // Effet pour gérer le reset de la carte
  useEffect(() => {
    if (resetTrigger && resetTrigger > 0) {
      // Vider les terrains affichés
      setTerrains([]);
      // Remettre les champs de recherche à zéro
      setCountryCode("");
      setSearchCountry("");
      setSelectedCountry(null);
      setSearchCity("");
      setCustomPin(null);
      // Remettre la vue par défaut
      setMapCenter(userLocation || DEFAULT_LOCATION);
      mapRef.current?.animateToRegion({
        ...(userLocation || DEFAULT_LOCATION),
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      }, 1000);
    }
  }, [resetTrigger, userLocation]);

  // Fonction pour masquer le tutoriel
  const dismissTutorial = useCallback(async () => {
    try {
      await AsyncStorage.setItem('terrainMapTutorialSeen', 'true');
      setShowTutorial(false);
    } catch (error) {
      console.warn('Erreur lors de la sauvegarde du statut du tutoriel:', error);
      setShowTutorial(false); // Masquer quand même en cas d'erreur
    }
  }, []);


  // Fonction pour afficher un message temporaire avec animation
  const showTempMessage = useCallback((message: string) => {
    setTempMessage(message);
  }, []);

  // --- LOGIQUE METIER ---

  const loadTerrainsAroundLocation = async (location: { latitude: number; longitude: number }, villeName?: string) => {
    console.log("TerrainMap.loadTerrainsAroundLocation - Location:", location);
    setLoading(true);
    let allTerrains = [];
    try {
      const bbox = createBoundingBox(location, 0.05);
      console.log("TerrainMap.loadTerrainsAroundLocation - Bbox:", bbox);
      const osmList = await searchSoccerPitches(bbox);
      console.log("TerrainMap.loadTerrainsAroundLocation - OSM terrains:", osmList);
      allTerrains.push(...osmList);
        try {
          const dbTerrains = await getTerrainsInRadius(location.latitude, location.longitude);
          console.log("TerrainMap.loadTerrainsAroundLocation - DB terrains (raw):", dbTerrains);
          const validTerrains = dbTerrains.filter(t => t.latitude != null && t.longitude != null);
          console.log("TerrainMap.loadTerrainsAroundLocation - DB terrains (filtered):", validTerrains);
          allTerrains.push(...validTerrains);
        } catch (error) {
          console.log("TerrainMap.loadTerrainsAroundLocation - DB error:", error);
          toast.warning("Pas de terrains DB");
        }

      console.log("TerrainMap.loadTerrainsAroundLocation - All terrains before filtering:", allTerrains);
      if (allTerrains.length === 0) {
        toast.warning("Aucun terrain trouvé. Zoomez ou changez de zone.");
      }
      const filteredTerrains = filterCloseTerrains(allTerrains, 500);
      console.log("TerrainMap.loadTerrainsAroundLocation - Final terrains after filtering:", filteredTerrains);
      setTerrains(filteredTerrains);
    } catch (e) {
      console.log("TerrainMap.loadTerrainsAroundLocation - Error:", e);
      toast.error("Erreur lors du chargement des terrains : " + e);
    } finally {
      setLoading(false);
    }
  };

  const searchHere = async () => {
    if (!mapCenter) return;
    showTempMessage(t.publish.map.instructions.searching);
    Keyboard.dismiss();
    await loadTerrainsAroundLocation(mapCenter).finally(() => {
      setTimeout(() => setTempMessage(""), 500);
    });
  };

  const centerOnUser = () => {
    if (!userLocation) {
      toast.error(t.publish.map.alerts.locationUnavailable.title);
      return;
    }
    mapRef.current?.animateToRegion({
      latitude: userLocation.latitude,
      longitude: userLocation.longitude,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    }, 600);
  };

  const searchByCityAndCountry = async () => {
    if (!searchCity.trim() || !countryCode) {
      toast.error(t.publish.map.alerts.countryCityRequired.title);
      return;
    }
    Keyboard.dismiss();
    setLoading(true);
    try {
      const result = await geocodeCityByCountry(searchCity, countryCode);

      if (!result) {
        toast.error(t.publish.map.alerts.cityNotFound.message);
        setLoading(false);
        return;
      }
      const newLocation = { latitude: result.latitude, longitude: result.longitude };

      mapRef.current?.animateToRegion({ ...newLocation, latitudeDelta: 0.1, longitudeDelta: 0.1 }, 1000);
      setMapCenter(newLocation);
      await loadTerrainsAroundLocation(newLocation, searchCity);
      setVille(result.displayName.split(" (")[0]);
    } catch {
      toast.error(t.publish.map.alerts.searchFailed.message);
    }
    setLoading(false);
  };

  const onSelectMarker = useCallback(async (terrain: Terrain) => {
    console.log("TerrainMap.onSelectMarker - Terrain sélectionné:", terrain);
    console.log("TerrainMap.onSelectMarker - terrain.center:", terrain?.center);
    console.log("TerrainMap.onSelectMarker - terrain.lat:", terrain?.lat, "terrain.lon:", terrain?.lon);
    console.log("TerrainMap.onSelectMarker - terrain.latitude:", terrain?.latitude, "terrain.longitude:", terrain?.longitude);
    // Extraction des coordonnées - supporte OSM et DB
    let center;
    if (terrain?.center) {
      console.log("TerrainMap.onSelectMarker - Utilise center");
      center = terrain.center;
    } else if (terrain?.lat !== undefined && terrain?.lon !== undefined) {
      console.log("TerrainMap.onSelectMarker - Utilise lat/lon");
      center = { lat: terrain.lat, lon: terrain.lon };
    } else if (terrain?.latitude !== undefined && terrain?.longitude !== undefined) {
      console.log("TerrainMap.onSelectMarker - Utilise latitude/longitude");
      center = { lat: terrain.latitude, lon: terrain.longitude };
    } else {
      console.log("TerrainMap.onSelectMarker - Aucune coordonnée trouvée");
    }
    console.log("TerrainMap.onSelectMarker - Center extrait:", center);
    if (!center || center.lat === undefined || center.lon === undefined) {
      console.log("TerrainMap.onSelectMarker - Pas de center valide, appel onSelectTerrain(null)");
      onSelectTerrain(null);
      return;
    }
    const coords = { latitude: center.lat, longitude: center.lon };
    console.log("TerrainMap.onSelectMarker - Coordonnées finales:", coords);

    let finalDetails: TerrainDetails;

    // Si c'est un vrai terrain DB (avec nom, ville, adresse), utiliser ses données directement
    if (terrain.nom && terrain.ville && terrain.adresse) {
      console.log("TerrainMap.onSelectMarker - Terrain DB détecté, utilisation données directes");
      finalDetails = {
        nom: terrain.nom,
        rue: "",
        ville: terrain.ville,
        codePostal: "",
        adresseCourte: terrain.adresse
      };
    } else {
      // Terrain OSM : faire reverse geocoding + nom des tags (logique originale)
      console.log("TerrainMap.onSelectMarker - Terrain OSM détecté, reverse geocoding + tags");
      const fullAddress = await reverseGeocode(coords);
      console.log("TerrainMap.onSelectMarker - Adresse complète reverse geocodée:", fullAddress);
      const details = parseFullAddress(fullAddress);
      console.log("TerrainMap.onSelectMarker - Détails parsés:", details);
      if (searchCity.trim()) {
        details.ville = searchCity;
        console.log("TerrainMap.onSelectMarker - Ville remplacée par searchCity:", searchCity);
      }
      const nom = getTerrainLabel(terrain.tags || {});
      console.log("TerrainMap.onSelectMarker - Nom du terrain:", nom);
      finalDetails = { ...details, nom };
    }

    console.log("TerrainMap.onSelectMarker - Détails finaux envoyés:", finalDetails);
    console.log("TerrainMap.onSelectMarker - Appel onSelectTerrain avec:", { terrain, details: finalDetails, coords });
    onSelectTerrain(terrain, finalDetails, coords);
    onToggleAddMode(false);
  }, [onSelectTerrain, onToggleAddMode, searchCity]);

  const onMapPress = useCallback(async (e: any) => {
    if (!addMode) return;
    const coords: Coord = e.nativeEvent.coordinate;
    setCustomPin(coords);
    const fullAddress = await reverseGeocode(coords);
    const details = parseFullAddress(fullAddress);
    onSelectTerrain(null, details, coords);
  }, [addMode, onSelectTerrain]);

  const onMapRegionChange = useCallback((region: any) => {
    setMapCenter({ latitude: region.latitude, longitude: region.longitude });
  }, []);

  // --- ANIMATIONS ---
  const searchZoneAnimatedStyle = useAnimatedStyle(() => {
    if (!translateY) return {};
    const isNearMax = translateY.value < (SCREEN_HEIGHT - SCREEN_HEIGHT * 0.9);
    return {
      opacity: withTiming(isNearMax ? 0 : 1),
      pointerEvents: isNearMax ? 'none' : 'auto',
    } as any;
  });

  const fabStackAnimatedStyle = useAnimatedStyle(() => {
    if (!translateY) return {};
    const isNearMax = translateY.value < (SCREEN_HEIGHT - SCREEN_HEIGHT * 0.9);
    return {
      opacity: withTiming(isNearMax ? 0 : 1),
      transform: [{ scale: withSpring(isNearMax ? 0.8 : 1) }],
      pointerEvents: isNearMax ? 'none' : 'auto',
    } as any;
  });

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={{
          ...DEFAULT_LOCATION,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        }}
        showsUserLocation
        showsMyLocationButton={false}
        onPress={onMapPress}
        // 👇 CHANGEMENT 1 : Utiliser Complete pour la performance
        onRegionChangeComplete={onMapRegionChange}
      >
        {terrains.map((terrain, idx) => {
          // 👇 CHANGEMENT 2 : Récupération robuste des coordonnées (DB ou OSM)
          const rawLat = terrain.latitude ?? terrain.lat ?? terrain.center?.lat;
          const rawLon = terrain.longitude ?? terrain.lon ?? terrain.center?.lon;

          // Sécurité anti-crash
          if (rawLat === undefined || rawLon === undefined || rawLat === null || rawLon === null) return null;

          // 👇 CHANGEMENT 3 : Conversion FORCEE en nombre (C'est ça qui fixe ton bug de zoom)
          const lat = Number(rawLat);
          const lon = Number(rawLon);

          // Si la conversion échoue (NaN), on n'affiche pas
          if (isNaN(lat) || isNaN(lon)) return null;

          return (
            <Marker
              // 👇 CHANGEMENT 4 : Clé unique composée + tracksViewChanges pour forcer le dessin
              key={`${terrain.id || idx}-${lat}-${lon}`}
              tracksViewChanges={true}
              coordinate={{ latitude: lat, longitude: lon }}
              pinColor="red"
              onPress={() => onSelectMarker(terrain)}
            />
          );
        })}

        {customPin && (
          <Marker coordinate={customPin} pinColor="green" draggable onDragEnd={onMapPress} />
        )}
      </MapView>


      <View style={styles.overlayZone} pointerEvents="box-none">

        {/* Banner d'instruction */}
        {addMode && (
          <Animated.View
            entering={FadeInUp.springify()}
            exiting={FadeOutUp}
            style={[styles.instructionBanner, searchZoneAnimatedStyle]}
          >
            <Text style={styles.instructionText}>{t.publish.map.instructions.touchToPlace}</Text>
          </Animated.View>
        )}

        {/* Banner de message temporaire */}
        {tempMessage && (
          <Animated.View
            entering={FadeInUp.springify()}
            exiting={FadeOutUp}
            style={[styles.instructionBanner, searchZoneAnimatedStyle]}
          >
            <Text style={styles.instructionText}>{tempMessage}</Text>
          </Animated.View>
        )}

        {/* Top Search Bar */}
        <Animated.View style={[styles.searchZone, searchZoneAnimatedStyle]}>
          <View style={{ flexDirection: 'row' }}>
            <View style={{ flex: 1, marginRight: 2 }}>
              <CountrySearch
                defaultCountryCode={countryCode}
                onSelectCountry={(c: any) => {
                  setSelectedCountry(c);
                  setCountryCode(c.code);
                  setSearchCountry(c.name);
                }}
                onFocus={() => setIsTyping(true)}
                onBlur={() => setIsTyping(false)}
              />
            </View>
            <View style={{ flex: 1, flexDirection: 'row', gap: 8 }}>
              <View style={{ flex: 1 }}>
                <CitySearch
                  countryCode={countryCode}
                  value={searchCity}
                  onSelectCity={setSearchCity}
                  onFocus={() => setIsTyping(true)}
                  onBlur={() => setIsTyping(false)}
                />
              </View>
              <TouchableOpacity
                style={[styles.iconButton, loading && styles.disabled]}
                onPress={searchByCityAndCountry}
                disabled={loading}
              >
                {
                  loading ?
                    <ActivityIndicator color={theme.colors.accent.onAccent} size="small" /> :
                    <Icon name="search" size={20} color={theme.colors.accent.onAccent} />
                }
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>

        {/* --- BOUTONS FLOTTANTS (DROITE) --- */}

        <Animated.View style={[styles.fabStack, fabStackAnimatedStyle]}>
          {/* Bouton "Rechercher ici" */}
          <TouchableOpacity
            style={styles.fabButton}
            onPress={searchHere}
            disabled={loading}
            accessibilityLabel={loading ? t.publish.map.buttons.searching : t.publish.map.buttons.searchHere}
            accessibilityHint={t.publish.map.buttons.searchHereHint}
          >
            {
              loading ?
                <ActivityIndicator
                  color={theme.colors.accent.onAccent}
                  size="small"
                  accessibilityLabel={t.publish.map.buttons.searching}
                /> :
                <Icon name="target" size={20} color={theme.colors.accent.onAccent} />
            }
          </TouchableOpacity>

          {/* Bouton "MA POSITION" */}
          <TouchableOpacity
            style={styles.fabButton}
            onPress={centerOnUser}
            accessibilityLabel={t.publish.map.buttons.myLocation}
            accessibilityHint={t.publish.map.buttons.myLocationHint}
          >
            <Icon name="navigation" size={20} color={theme.colors.accent.onAccent} />
          </TouchableOpacity>

          {/* Bouton "Ajouter" */}
          <TouchableOpacity
            style={[
              styles.fabButton,
              addMode && styles.fabButtonActive
            ]}
            onPress={() => {
              const newAddMode = !addMode;
              onToggleAddMode(newAddMode);
            }}
            accessibilityLabel={addMode ? t.publish.map.buttons.validateTerrain : t.publish.map.buttons.addTerrain}
            accessibilityHint={addMode ? t.publish.map.buttons.validateTerrainHint : t.publish.map.buttons.addTerrainHint}
          >
            <Icon
              name={addMode ? "check" : "plus"}
              size={28}
              color={addMode ? theme.colors.accent.default : theme.colors.accent.onAccent}
            />
          </TouchableOpacity>
        </Animated.View>

        {/* Tutoriel d'introduction */}
        {showTutorial && (
          <Animated.View
            entering={FadeInUp.springify()}
            exiting={FadeOut}
            style={styles.tutorialOverlay}
            pointerEvents="auto"
          >
            <View style={styles.tutorialContent}>
              <Text style={styles.tutorialTitle}>{t.publish.tutorial.title}</Text>

              <View style={styles.tutorialStep}>
                <Icon name="target" size={24} color={theme.colors.accent.default} />
                <View style={styles.tutorialTextContainer}>
                  <Text style={styles.tutorialStepTitle}>{t.publish.tutorial.steps.searchHere.title}</Text>
                  <Text style={styles.tutorialStepDescription}>
                    {t.publish.tutorial.steps.searchHere.description}
                  </Text>
                </View>
              </View>

              <View style={styles.tutorialStep}>
                <Icon name="navigation" size={24} color={theme.colors.accent.default} />
                <View style={styles.tutorialTextContainer}>
                  <Text style={styles.tutorialStepTitle}>{t.publish.tutorial.steps.myLocation.title}</Text>
                  <Text style={styles.tutorialStepDescription}>
                    {t.publish.tutorial.steps.myLocation.description}
                  </Text>
                </View>
              </View>

              <View style={styles.tutorialStep}>
                <Icon name="plus" size={24} color={theme.colors.accent.default} />
                <View style={styles.tutorialTextContainer}>
                  <Text style={styles.tutorialStepTitle}>{t.publish.tutorial.steps.addTerrain.title}</Text>
                  <Text style={styles.tutorialStepDescription}>
                    {t.publish.tutorial.steps.addTerrain.description}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.tutorialButton}
                onPress={dismissTutorial}
              >
                <Text style={styles.tutorialButtonText}>{t.publish.tutorial.buttonText}</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}
      </View>
    </View>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: "transparent" },
  map: { ...StyleSheet.absoluteFillObject },
  overlayZone: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    pointerEvents: 'box-none',
  },

  // Search
  searchZone: {
    position: "absolute",
    top: Platform.OS === "ios" ? 70 : 50,
    left: 10,
    right: 10,
    zIndex: 101,
  },
  iconButton: {
    backgroundColor: theme.colors.accent.default,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    width: 44,
    height: 44,
    elevation: 2,
    shadowColor: theme.colors.shadow.default,
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
  },

  // Banner
  instructionBanner: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 130 : 110,
    left: 10,
    alignSelf: 'center',
    backgroundColor: theme.colors.accent.default,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    zIndex: 105,
  },
  instructionText: {
    color: theme.colors.accent.onAccent,
    fontWeight: '600',
    fontSize: 14,
  },

  // FABs Right
  fabStack: {
    position: 'absolute',
    right: 10,
    top: Platform.OS === "ios" ? 120 : 100,
    alignItems: 'center',
    gap: 8, // Espace entre les boutons
    zIndex: 102,
  },
  fabButton: {
    width: 44,
    height: 44,
    borderRadius: 8,
    color: theme.colors.accent.onAccent,
    backgroundColor: theme.colors.accent.default,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.colors.shadow.default,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  fabButtonActive: {
    backgroundColor: theme.colors.bg.surface,
  },
  disabled: {
    opacity: 0.6,
  },

  // Tutorial
  tutorialOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 200,
  },
  tutorialContent: {
    backgroundColor: theme.colors.bg.surface,
    borderRadius: 16,
    padding: 24,
    margin: 20,
    maxWidth: 320,
    width: '90%',
    shadowColor: theme.colors.shadow.default,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  tutorialTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginBottom: 20,
  },
  tutorialStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    paddingVertical: 8,
  },
  tutorialTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  tutorialStepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  tutorialStepDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 18,
  },
  tutorialButton: {
    backgroundColor: theme.colors.accent.default,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  tutorialButtonText: {
    color: theme.colors.accent.onAccent,
    fontSize: 16,
    fontWeight: '600',
  },
});
