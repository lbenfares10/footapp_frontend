// src/screens/AboutApp.tsx
import React, { useMemo } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking, Image } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import { useToast } from "../../../shared/toast/ToastProvider";

export default function About() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const toast = useToast();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const openExternal = async (url: string) => {
    try {
      const ok = await Linking.canOpenURL(url);
      if (!ok) throw new Error("URL non supportée");
      await Linking.openURL(url);
    } catch (e: any) {
      toast.error(e?.message ?? t.profil.about.errorMessage);
    }
  };

  const openWebsite = () => openExternal("https://matchna.fr"); // Remplace par ton site

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.containerContent}>
      <View style={styles.headerWrapper}>
        <View style={styles.logoBadge}>
          <Image
            source={require("../../../../assets/Logos/matchna_logo_name-png.png")}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>
      </View>
      <View style={styles.body}>
        <View style={styles.infoCard}>
          <Text style={styles.description}>
            {t.profil.about.description}
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.label}>{t.profil.about.versionLabel}</Text>
          <Text style={styles.value}>1.0.0</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.label}>{t.profil.about.developedBy}</Text>
          <Text style={styles.value}>BENFARES Larbi </Text>
          <Text style={styles.value}>CHAIBOUB Youssef</Text>
        </View>

        {/* <TouchableOpacity style={styles.linkBtn} onPress={openWebsite} activeOpacity={0.9}>
          <Ionicons name="globe-outline" size={20} color={theme.colors.bg.surface} />
          <Text style={styles.linkText}>{t.profil.about.visitWebsite}</Text>
        </TouchableOpacity> */}

        <Text style={styles.footer}>{t.profil.about.footer}</Text>
      </View>
    </ScrollView>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg.surface },
  containerContent: { paddingVertical: 16 },

  headerWrapper: {
    alignItems: "center",
  },
  logoBadge: {
    alignItems: "center",
    justifyContent: "center",
  },
  logoImage: {
    width: 200,
    height: 120,
  },

  title: {
    color: theme.colors.text.primary,
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
    marginTop: 12,
  },

  body: {
    paddingHorizontal: 16,
    alignSelf: "center",
    width: "100%",
    maxWidth: 820, // largeur max pour confort lecture
  },

  infoCard: {
    backgroundColor: theme.colors.bg.surface,
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },
  description: { color: theme.colors.text.primary, fontSize: 16, lineHeight: 22 },

  label: { color: theme.colors.text.secondary, fontSize: 16, fontWeight: "bold", marginBottom: 5 },
  value: { color: theme.colors.text.primary, fontSize: 16 },

  linkBtn: {
    flexDirection: "row",
    backgroundColor: theme.colors.accent.default,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  linkText: { color: theme.colors.bg.surface, fontWeight: "bold", marginLeft: 8, fontSize: 16 },

  footer: { color: theme.colors.text.secondary, textAlign: "center", marginTop: 20, fontSize: 14 },
});
