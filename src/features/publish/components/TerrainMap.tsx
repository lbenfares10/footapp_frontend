import React, { useCallback, useRef, useState } from "react";
import { View, TouchableOpacity, Text, StyleSheet, Alert, Platform, Keyboard, ActivityIndicator, Dimensions } from "react-native";
import MapView, { Marker } from "react-native-maps";
import Tooltip from 'react-native-walkthrough-tooltip';
import Animated, { useAnimatedStyle, SharedValue } from "react-native-reanimated";
import { palette } from "../../../shared/styles/theme";
import { parseFullAddress, getTerrainLabel } from "../services/address";
import { createBoundingBox, reverseGeocode , searchSoccerPitches } from "../services/osm";
import { filterCloseTerrains } from "../services/terrainUtils";
import CountrySearch from "../components/CountrySearsh";
import CitySearch from "../components/CitySearsh";
import { getTerrainsByVille } from "../api";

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

export type Props = {
  userLocation: Coord | null;
  onSelectTerrain: (terrain: Terrain | null, details?: TerrainDetails, coords?: Coord) => void;
  addMode: boolean;
  onToggleAddMode: (add: boolean) => void;
  translateY?: SharedValue<number>;
};

export default function TerrainMap({ 
  userLocation, 
  onSelectTerrain, 
  addMode, 
  onToggleAddMode,
  translateY,
}: Props) {
  const [terrains, setTerrains] = useState<Terrain[]>([]);
  const [loading, setLoading] = useState(false);
  const [countryCode, setCountryCode] = useState("");
  const [searchCountry, setSearchCountry] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<{ code: string; name: string } | null>(null);
  const [searchCity, setSearchCity] = useState("");
  const [ville, setVille] = useState("");
  const [showTooltip, setShowTooltip] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [customPin, setCustomPin] = useState<Coord | null>(null);
  const [mapCenter, setMapCenter] = useState<Coord | null>(userLocation);

  const mapRef = useRef<MapView>(null);

  const loadTerrainsAroundLocation = async (location: { latitude: number; longitude: number }, villeName?: string) => {
    setLoading(true);
    let allTerrains = [];
    const bbox = createBoundingBox(location, 0.05);
    const osmList = await searchSoccerPitches(bbox);
    allTerrains.push(...osmList);

    //console.log("firsst terrains:", list.slice(0, 5));
    if (villeName) {
      try {
        const dbTerrains = await getTerrainsByVille(villeName);
        const validTerrains = dbTerrains.filter(t => 
          t.latitude != null && t.longitude != null
        );
        allTerrains.push(...validTerrains);
      } catch (error) {
        console.warn("Pas de terrains trouvés dans la DB pour cette ville");
      }
    }
    setTerrains(filterCloseTerrains(allTerrains, 500));
    setLoading(false);
  };

  const searchHere = async () => {
    if (!mapCenter) {
      Alert.alert("Erreur", "Position invalide");
      return;
    }
    Keyboard.dismiss();
    await loadTerrainsAroundLocation(mapCenter);
  };

  const searchByCityAndCountry = async () => {
    if (!searchCity.trim()) {
      Alert.alert("Erreur", "Tapez une ville");
      return;
    }
    if (!countryCode) {
      Alert.alert("Erreur", "Choisissez un pays");
      return;
    }
    Keyboard.dismiss();
    setLoading(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchCity)}&countrycodes=${countryCode}&limit=1`;
      const resp = await fetch(url, { headers: { "User-Agent": USER_AGENT, "Accept-Language": "fr" } });
      const data = await resp.json();
      if (data.length === 0) {
        Alert.alert("Erreur", "Ville introuvable");
        setLoading(false);
        return;
      }
      const result = data[0];

      // ✅ Vérifications de sécurité
      if (!result || !result.lat || !result.lon || !result.display_name) {
        console.error("Données invalides de Nominatim:", result);
        throw new Error("Données de localisation invalides");
      }
      
      const newLocation = { 
        latitude: parseFloat(result.lat), 
        longitude: parseFloat(result.lon) 
      };
      
      // ✅ Vérification que les nombres sont valides
      if (isNaN(newLocation.latitude) || isNaN(newLocation.longitude)) {
        throw new Error("Coordonnées invalides");
      }
      mapRef.current?.animateToRegion({ ...newLocation, latitudeDelta: 0.1, longitudeDelta: 0.1 }, 1000);
      setMapCenter(newLocation);
      await loadTerrainsAroundLocation(newLocation, searchCity);
      setVille(result.display_name.split(",")[0]);
    } catch {
      Alert.alert("Erreur", "Impossible de rechercher cette ville");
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
    if (searchCity.trim()) {
      details.ville = searchCity;
    }
    const nom = getTerrainLabel(terrain.tags || {});
    onSelectTerrain(terrain, { ...details, nom }, coords);
    onToggleAddMode(false);
  }, [onSelectTerrain, onToggleAddMode]);

  const onMapPress = useCallback(async (e: any) => {
    if (!addMode) return;
    const coords: Coord = e.nativeEvent.coordinate;
    setCustomPin(coords);

    const fullAddress = await reverseGeocode(coords);
    const details = parseFullAddress(fullAddress);
    console.log("New terrain details:", details);
    console.log("New terrain coords:", coords);
    console.log("Full address:", fullAddress);
    onSelectTerrain(null, details, coords);
  }, [addMode, onSelectTerrain]);

  const onMapRegionChange = useCallback((region: any) => {
    setMapCenter({
      latitude: region.latitude,
      longitude: region.longitude,
    });
  }, []);

  // ✅ Animation pour disparaître quand formulaire au MAX
  const searchZoneAnimatedStyle = useAnimatedStyle(() => {
    if (!translateY) return {};
    
    const isNearMax = translateY.value < (SCREEN_HEIGHT - SCREEN_HEIGHT * 0.9);
    
    return {
      opacity: isNearMax ? 0 : 1,
      pointerEvents: isNearMax ? 'none' : 'auto',
    } as any;
  });

  // ✅ Animation similaire pour le bouton "Ajouter"
  const addButtonAnimatedStyle = useAnimatedStyle(() => {
    if (!translateY) return {};
    
    const isNearMax = translateY.value < (SCREEN_HEIGHT - SCREEN_HEIGHT * 0.9);
    
    return {
      opacity: isNearMax ? 0 : 1,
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
        showsMyLocationButton
        onPress={onMapPress}
        onRegionChange={onMapRegionChange}
      >
        {terrains.map((terrain, idx) => {
          const center = terrain?.center ?? { lat: terrain?.lat, lon: terrain?.lon };
          if (!center) return null;
          const title = terrain.nom || getTerrainLabel(terrain.tags) || "Terrain sans nom";
          return (
            <Marker
              key={terrain.id || idx}
              coordinate={{ latitude: center.lat, longitude: center.lon }}
              pinColor="red"
              onPress={() => onSelectMarker(terrain)}
              title={title}
              description={terrain.adresse||terrain?.tags?.addr_street || "" }
            />
          );
        })}
        {customPin && (
          <Marker
            coordinate={customPin}
            pinColor="green"
            title="Nouveau terrain"
            draggable
            onDragEnd={onMapPress}
          />
        )}
      </MapView>

      <View style={styles.overlayZone} pointerEvents="box-none">
        {/* ✅ SearchZone avec animation */}
        <Animated.View style={[styles.searchZone, searchZoneAnimatedStyle]}>
          <View style={{ flexDirection: 'row', marginBottom: 8 }}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <CountrySearch
                defaultCountryCode={countryCode}
                onSelectCountry={(country: { code: string; name: string }) => {
                  setSelectedCountry(country);
                  setCountryCode(country.code);
                  setSearchCountry(country.name);
                  setSearchCity("");
                }}
                onFocus={() => setIsTyping(true)}
                onBlur={() => setIsTyping(false)}
              />
            </View>
            <View style={{ flex: 1 }}>
              <CitySearch
                countryCode={countryCode}
                onSelectCity={setSearchCity}
                onFocus={() => setIsTyping(true)}
                onBlur={() => setIsTyping(false)}
              />
            </View>
            <TouchableOpacity style={styles.searchHereButton} onPress={searchByCityAndCountry}>
              {loading ? (
                <ActivityIndicator />
              ) : (
                <Text style={styles.searchHereText}>🔍</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* ✅ Ligne avec "Rechercher ici" */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <TouchableOpacity 
              style={[styles.searchHereMapButton, loading && styles.searchHereMapButtonDisabled]} 
              onPress={searchHere}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.searchHereMapButtonText}>🔄 Rechercher ici</Text>
              )}
            </TouchableOpacity>
            
            <View style={{ width: 0 }} />
          </View>
        </Animated.View>

        {!isTyping && (
          <Animated.View style={[styles.addButtonContainer, addButtonAnimatedStyle]}>
            <TouchableOpacity
              style={[styles.addButtonBar, addMode && styles.addButtonActive]}
              onPress={() => {
                onToggleAddMode(!addMode);
                if (!addMode) {
                  Alert.alert("Mode ajout", "Clique sur la carte pour placer un nouveau terrain");
                }
              }}
            >
              <Text style={styles.addButtonText}>
                {addMode ? "✓ Mode ajout" : "+ Ajouter"}
              </Text>
            </TouchableOpacity>

            {!addMode && (
              <Tooltip
                isVisible={showTooltip}
                content={
                  <View style={styles.tooltipContent}>
                    <Text style={styles.tooltipText}>
                      Clique sur "Ajouter" pour activer le mode ajout de terrain.{'\n\n'}
                      Tu pourras ensuite placer un point directement sur la carte.
                    </Text>
                  </View>
                }
                placement="left"
                onClose={() => setShowTooltip(false)}
                tooltipStyle={styles.tooltipStyle}
              >
                <TouchableOpacity 
                  style={styles.infoButton}
                  onPress={() => setShowTooltip(!showTooltip)}
                >
                  <Text style={styles.infoButtonText}>ⓘ</Text>
                </TouchableOpacity>
              </Tooltip>
            )}
          </Animated.View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "transparent" },
  map: { ...StyleSheet.absoluteFillObject },
  overlayZone: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    pointerEvents: 'box-none',
  },
  searchZone: {
    position: "absolute",
    top: Platform.OS === "ios" ? 44 : 24,
    left: 10,
    right: 10,
    zIndex: 101,
    backgroundColor: "transparent",
    borderRadius: 12,
    padding: 10,
    elevation: 0,
    shadowOpacity: 0,
  },
  searchHereButton: { 
    backgroundColor: palette.primary, 
    padding: 10, 
    borderRadius: 8, 
    alignItems: "center",
    justifyContent: "center",
    width: 44,
  },
  searchHereText: { 
    color: "#fff", 
    fontWeight: "600",
    fontSize: 16,
  },
  searchHereMapButton: {
    backgroundColor: palette.primary,
    borderRadius: 20,
    paddingVertical: 9,
    paddingHorizontal: 22,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: 'row',
  },
  searchHereMapButtonDisabled: {
    opacity: 0.6,
  },
  searchHereMapButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
  addButtonContainer: {
    position: 'absolute',
    alignSelf: 'flex-end',
    marginRight: 10,
    marginTop: Platform.OS === "ios" ? 100 : 88,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 102,
  },
  addButtonBar: {
    borderRadius: 20,
    backgroundColor: palette.primary,
    paddingVertical: 9,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 0,
  },
  addButtonActive: {
    backgroundColor: '#10b981',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  infoButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  infoButtonText: {
    color: palette.primary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  tooltipStyle: {
    backgroundColor: '#000',
    padding: 12,
    borderRadius: 8,
    maxWidth: 220,
  },
  tooltipContent: {
    padding: 4,
  },
  tooltipText: {
    color: '#000',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
});
