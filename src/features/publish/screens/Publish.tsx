import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
  Dimensions,
} from "react-native";
import * as Location from "expo-location";
import { GestureHandlerRootView, GestureDetector, Gesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { palette } from "../../../shared/styles/theme";
import { Terrain } from "../../../data/dto/Terrain";  // ✅ Import du type
import TerrainMap from "../components/TerrainMap";
import MatchForm from "../components/MatchForm";

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const SNAP_POINTS = {
  MIN: SCREEN_HEIGHT * 0.2,
  DEFAULT: SCREEN_HEIGHT * 0.4,
  MAX: SCREEN_HEIGHT * 0.95,
};

export default function Publish() {
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [addMode, setAddMode] = useState(false);

  // ✅ Utilise directement Terrain au lieu de TerrainData
  const [terrainData, setTerrainData] = useState<Omit<Terrain, 'id'> | null>(null);

  const translateY = useSharedValue(SCREEN_HEIGHT - SNAP_POINTS.DEFAULT);
  const startY = useSharedValue(0);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission refusée", "Active la localisation pour utiliser cette fonctionnalité.");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      const curr = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
      setUserLocation(curr);
    })();
  }, []);

  const onSelectMarker = useCallback(
    async (terrain: any, details?: any, coords?: { latitude: number; longitude: number }) => {
      if (coords && details) {
        // ✅ Crée un objet Terrain sans l'id
        setTerrainData({
          nom: details?.nom || "",
          ville: details?.ville || "",
          adresse: details?.adresseCourte || details?.adresse || "",
          latitude: coords.latitude,
          longitude: coords.longitude,
        });
      }
      setAddMode(false);
    },
    []
  );

  const resetForm = () => {
    setTerrainData(null);
    setAddMode(false);
    translateY.value = withSpring(SCREEN_HEIGHT - SNAP_POINTS.DEFAULT);
  };

  // ✅ Fonction pour auto-expand à MAX quand l'utilisateur tape
  const expandToMax = () => {
    translateY.value = withSpring(SCREEN_HEIGHT - SNAP_POINTS.MAX, {
      damping: 20,
      stiffness: 90,
    });
  };

  const panGesture = Gesture.Pan()
    .onStart(() => {
      startY.value = translateY.value;
    })
    .onUpdate((event) => {
      const newY = startY.value + event.translationY;
      if (newY >= SCREEN_HEIGHT - SNAP_POINTS.MAX && newY <= SCREEN_HEIGHT - SNAP_POINTS.MIN) {
        translateY.value = newY;
      }
    })
    .onEnd((event) => {
      const velocityY = event.velocityY;
      const currentY = translateY.value;

      let snapTo = SNAP_POINTS.DEFAULT;

      const distToMin = Math.abs(currentY - (SCREEN_HEIGHT - SNAP_POINTS.MIN));
      const distToDefault = Math.abs(currentY - (SCREEN_HEIGHT - SNAP_POINTS.DEFAULT));
      const distToMax = Math.abs(currentY - (SCREEN_HEIGHT - SNAP_POINTS.MAX));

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

  // ✅ Crée une valeur par défaut si terrainData est null
  const defaultTerrain: Omit<Terrain, 'id'> = {
    nom: "",
    ville: "",
    adresse: "",
    latitude: undefined,
    longitude: undefined,
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={s.root}>
        {/* Faut ajouter dans le fichier android/app/src/main/AndroidManifest.xml et rebuild : 
            <meta-data
              android:name="com.google.android.geo.API_KEY"
              android:value="AIzaSyAcw9TobqTBsUlIuEq5JSl_SD1WNjtfKo8"/>  
        */}

        <TerrainMap
          userLocation={userLocation}
          onSelectTerrain={onSelectMarker}
          addMode={addMode}
          onToggleAddMode={setAddMode}
          translateY={translateY}
        />



        <Animated.View style={[s.bottomSheet, animatedStyle]}>
          <GestureDetector gesture={panGesture}>
            <Animated.View>
              <View style={s.dragHandle}>
                <View style={s.dragIndicator} />
              </View>

              <View style={s.titleArea}>
                <Text style={s.title}>Publier un match</Text>
              </View>
            </Animated.View>
          </GestureDetector>

          {/* ✅ Passe terrainData avec la valeur par défaut */}
          <MatchForm
            terrainData={terrainData || defaultTerrain}
            onSuccess={resetForm}
            onFormFocus={expandToMax}
          />
        </Animated.View>
      </View>
    </GestureHandlerRootView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.background
  },
  bottomSheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: SCREEN_HEIGHT,
    backgroundColor: palette.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  dragHandle: {
    width: '100%',
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: 'transparent',
  },
  dragIndicator: {
    width: 40,
    height: 5,
    backgroundColor: palette.border,
    borderRadius: 3,
  },
  titleArea: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'transparent',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: palette.text.primary,
  },
});
