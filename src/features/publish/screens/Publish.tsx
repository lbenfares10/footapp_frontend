import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Dimensions,
  StatusBar,
} from "react-native";
import * as Location from "expo-location";
import {
  GestureHandlerRootView,
  GestureDetector,
  Gesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import TerrainMap from "../components/TerrainMap";
import MatchForm from "../components/MatchForm";
import { Terrain } from "../../../data/dto/Terrain";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";

import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { SearchStackParamList } from "../../../app/navigation/types";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

const SNAP_POINTS = {
  MIN: SCREEN_HEIGHT * 0.2,
  DEFAULT: SCREEN_HEIGHT * 0.4,
  MAX: SCREEN_HEIGHT * 0.95,
};

type Props = NativeStackScreenProps<SearchStackParamList, "Publish">;

export default function Publish({ route, navigation }: Props) {  // ⬅️ AJOUTE navigation
  const initialMatch = route.params?.initialMatch; // ⬅️ présent en mode édition
  const isEditMode = !!initialMatch;

  const [userLocation, setUserLocation] =
    useState<{ latitude: number; longitude: number } | null>(null);
  const [addMode, setAddMode] = useState(false);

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

  const translateY = useSharedValue(SCREEN_HEIGHT - SNAP_POINTS.DEFAULT);
  const startY = useSharedValue(0);

  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission refusée",
          "Active la localisation pour utiliser cette fonctionnalité."
        );
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      const curr = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };
      setUserLocation(curr);
    })();
  }, []);

  const onSelectMarker = useCallback(
    async (
      terrain: any,
      details?: any,
      coords?: { latitude: number; longitude: number }
    ) => {
      if (coords && details) {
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
    if (isEditMode) {
      // après modification, on revient à l’écran précédent (ex: MatchDetails)
      navigation.goBack();
    } else {
      // création : on reset comme avant
      setTerrainData(null);
      setAddMode(false);
      translateY.value = withSpring(SCREEN_HEIGHT - SNAP_POINTS.DEFAULT);
    }
  };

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
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.root}>
        <TerrainMap
          userLocation={userLocation}
          onSelectTerrain={onSelectMarker}
          addMode={addMode}
          onToggleAddMode={setAddMode}
          translateY={translateY}
        />

        <Animated.View style={[styles.bottomSheet, animatedStyle]}>
          <GestureDetector gesture={panGesture}>
            <Animated.View>
              <View style={styles.dragHandle}>
                <View style={styles.dragIndicator} />
              </View>

              <View style={styles.titleArea}>
                <Text style={styles.title}>
                  {isEditMode ? "Modifier un match" : "Publier un match"}
                </Text>
              </View>
            </Animated.View>
          </GestureDetector>

          <MatchForm
            terrainData={terrainData || defaultTerrain}
            initialMatch={initialMatch} // ⬅️ clé du mode édition
            onSuccess={resetForm}
            onFormFocus={expandToMax}
          />
        </Animated.View>
      </View>
    </GestureHandlerRootView>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: theme.colors.bg.surface,
    },
    bottomSheet: {
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      height: SCREEN_HEIGHT,
      backgroundColor: theme.colors.bg.surface,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      shadowColor: theme.colors.shadow.default,
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.25,
      shadowRadius: 10,
      elevation: 5,
    },
    dragHandle: {
      width: "100%",
      height: 40,
      justifyContent: "center",
      alignItems: "center",
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      backgroundColor: "transparent",
    },
    dragIndicator: {
      width: 40,
      height: 5,
      backgroundColor: theme.colors.border.default,
      borderRadius: 3,
    },
    titleArea: {
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: "transparent",
    },
    title: {
      fontSize: 20,
      fontWeight: "700",
      color: theme.colors.text.primary,
    },
  });
