// SearchHome.tsx
// ✅ Layout full-screen fiable, aucune logique modifiée.

import React, { useState, useMemo, useEffect } from "react";
import { View, Text, StyleSheet, ImageBackground, Dimensions, Button, Alert } from "react-native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";

import KeyboardContainer from "../../../shared/ui/KeyboardContainer";
import { SearchStackParamList } from "../../../app/navigation/types";
import { MatchFormat } from "../../../shared/constants";
import SearchCard from "../components/SearchCard";
import { useAuth } from "../../auth/provider/AuthProvider";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";
import { useTranslation } from "../../../shared/locales/provider";
import usePushNotifications from "../../notifications/hooks/usePushNotifications";
import { updatePushToken } from "../api";
import { useToast } from "../../../shared/toast/ToastProvider";

type SearchNav = NativeStackNavigationProp<SearchStackParamList>;

export default function SearchHome() {
  const searchNav = useNavigation<SearchNav>();

  const [ville, setVille] = useState("");
  const [date, setDate] = useState(new Date());
  const [format, setFormat] = useState<MatchFormat>("");
  const { theme } = useTheme();
  const { t } = useTranslation();
  const toast = useToast();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const { expoPushToken } = usePushNotifications(); // ← récupère le token

  const onSearch = () => {
    if (!(ville && format)) return;
    searchNav.navigate("SearchResults", {
      ville,
      date: date.toISOString(),
      format,
    });
  };

  useEffect(() => {
    if (!userId || !expoPushToken) {
      toast.error('Pas userId ou token');
      return;
    }

    if (user?.expoPushToken === expoPushToken) {
      toast.info(`Token Identique: ${expoPushToken.slice(0, 20)}...`);
      return;
    }

    toast.info(`Nouveau: ${expoPushToken.slice(0, 20)}...`);
    updatePushToken(userId, expoPushToken);
  }, [userId, expoPushToken, user?.expoPushToken]);


  // Hauteur écran (fallback universel, pas besoin de safe-area/hooks)
  const SCREEN_H = Dimensions.get("window").height;

  return (
    // ⚠️ Même si KeyboardContainer est un ScrollView, on force une hauteur mini
    <KeyboardContainer
      backgroundColor={theme.colors.bg.surface}
      style={{ flex: 1 }}
    >
      {/* Root qui DONNE la hauteur (clé du fix) */}
      <View style={[styles.root, { minHeight: SCREEN_H }]}>
        {/* === BACKGROUND plein écran (absolu) === */}
        <ImageBackground
          source={require("../../../../assets/hero-pitch.jpg")}
          resizeMode="cover"
          style={StyleSheet.absoluteFill} // couvre 100% de root
        />
        {/* Overlay pour lisibilité du titre/carte */}
        <View style={styles.overlay} pointerEvents="none" />

        {/* === CONTENU au-dessus du background === */}
        <View style={styles.content}>
          {/* Titre au-dessus de la carte, comme demandé */}
          <Text style={styles.heroTitle} accessibilityRole="header">
            {t.search.home.title}
          </Text>

          {/* Carte posée SUR l'image */}
          <View style={styles.cardWrapper}>
            <SearchCard
              ville={ville}
              onVilleChange={setVille}
              date={date}
              onDateChange={setDate}
              format={format}
              onFormatChange={setFormat}
              onSubmit={onSearch}
              disabled={!(ville && format)}
            />
          </View>
        </View>


      </View>
    </KeyboardContainer>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  // Donne de la hauteur au background absolu
  root: {
    flexGrow: 1,
    backgroundColor: theme.colors.bg.surface,
    justifyContent: "flex-start",
  },

  // Couche sombre par-dessus l’image pour contraste
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.shadow.default,
    opacity: 0.35,
  },

  // Contenu “par-dessus” le background
  content: {
    flexGrow: 1,
    paddingTop: 24,
  },

  heroTitle: {
    color: theme.colors.text.inverse,
    fontSize: 26,
    fontWeight: "800",
    paddingHorizontal: 20,
    paddingBottom: 14,
  },

  cardWrapper: {
    paddingHorizontal: 20,
    paddingBottom: 24, // un peu d’air en bas
  },
});
