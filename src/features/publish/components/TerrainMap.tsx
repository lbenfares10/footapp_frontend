import React, { useCallback, useRef, useState, useMemo, useEffect } from "react";
import { View, TouchableOpacity, Text, StyleSheet, Platform, Keyboard, ActivityIndicator, Dimensions } from "react-native";
import MapView, { Marker } from "react-native-maps";
import Animated, { useAnimatedStyle, SharedValue, withTiming, withSpring, FadeInUp, FadeOutUp } from "react-native-reanimated";
import Icon from "react-native-vector-icons/Feather";

import { parseFullAddress, getTerrainLabel } from "../services/address";
import { createBoundingBox, reverseGeocode, searchSoccerPitches } from "../services/osm";
import { filterCloseTerrains } from "../services/terrainUtils";
import CountrySearch from "../components/CountrySearsh";
import CitySearch from "../components/CitySearsh";
import { getTerrainsByVille } from "../api";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import { useToast } from "../../../shared/toast/ToastProvider";
import { geocodeCityByCountry } from "../../geo/geocodeville";

const USER_AGENT = "footapp-mobile/1.0 (contact@tonapp.com)";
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

export type Props = {
  userLocation: Coord | null;
  onSelectTerrain: (terrain: Terrain | null, details?: TerrainDetails, coords?: Coord) => void;
  addMode: boolean;
  onToggleAddMode: (add: boolean) => void;
  translateY?: SharedValue<number>;
  initialMatch?: EditMatchParams;
};

export default function TerrainMap({
  userLocation,
  initialMatch,
  onSelectTerrain,
  addMode,
  onToggleAddMode,
  translateY,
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
  const [mapCenter, setMapCenter] = useState<Coord | null>(userLocation);
  const [tempMessage, setTempMessage] = useState<string>("");

  const mapRef = useRef<MapView>(null);
  const { theme } = useTheme();
  const { t } = useTranslation();
  const toast = useToast();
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
  }, [selectedTerrain]); // Se déclenche quand selectedTerrain change


  // Fonction pour afficher un message temporaire avec animation
  const showTempMessage = useCallback((message: string) => {
    setTempMessage(message);
  }, []);

  // --- LOGIQUE METIER ---

  const loadTerrainsAroundLocation = async (location: { latitude: number; longitude: number }, villeName?: string) => {
    setLoading(true);
    let allTerrains = [];
    try {
      const bbox = createBoundingBox(location, 0.05);
      const osmList = await searchSoccerPitches(bbox);
      allTerrains.push(...osmList);

      if (villeName) {
        try {
          const dbTerrains = await getTerrainsByVille(villeName);
          const validTerrains = dbTerrains.filter(t => t.latitude != null && t.longitude != null);
          allTerrains.push(...validTerrains);
        } catch (error) {
          toast.warning("Pas de terrains DB");
        }
      }
      console.log("allTerrains", allTerrains);
      if (allTerrains.length === 0) {
        toast.warning("Aucun terrain trouvé. Zoomez ou changez de zone.");
      }
      setTerrains(filterCloseTerrains(allTerrains, 500));
    } catch (e) {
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
    const center = terrain?.center ?? { lat: terrain?.lat, lon: terrain?.lon };
    if (!center) {
      onSelectTerrain(null);
      return;
    }
    const coords = { latitude: center.lat, longitude: center.lon };
    const fullAddress = await reverseGeocode(coords);
    const details = parseFullAddress(fullAddress);
    if (searchCity.trim()) details.ville = searchCity;
    const nom = getTerrainLabel(terrain.tags || {});
    onSelectTerrain(terrain, { ...details, nom }, coords);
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
          latitude: userLocation?.latitude || 48.864716,
          longitude: userLocation?.longitude || 2.349014,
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
          >
            {
              loading ?
                <ActivityIndicator color={theme.colors.accent.onAccent} size="small" /> :
                <Icon name="target" size={20} color={theme.colors.accent.onAccent} />
            }
          </TouchableOpacity>

          {/* Bouton "MA POSITION" */}
          <TouchableOpacity
            style={styles.fabButton}
            onPress={centerOnUser}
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
          >
            <Icon
              name={addMode ? "check" : "plus"}
              size={28}
              color={addMode ? theme.colors.accent.default : theme.colors.accent.onAccent}
            />
          </TouchableOpacity>
        </Animated.View>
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
});
