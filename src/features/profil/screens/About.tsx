// src/screens/AboutApp.tsx
import React, { useMemo } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking, Alert } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";

export default function About() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const openExternal = async (url: string) => {
    try {
      const ok = await Linking.canOpenURL(url);
      if (!ok) throw new Error("URL non supportée");
      await Linking.openURL(url);
    } catch (e: any) {
      Alert.alert("Erreur", e?.message ?? "Impossible d'ouvrir le lien");
    }
  };

  const openWebsite = () => openExternal("https://footapp.com"); // Remplace par ton site
  const openGitHub = () => openExternal("https://github.com/tonrepo/footapp"); // Remplace par ton repo

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.containerContent}>
      <View style={styles.body}>
        <View style={styles.infoCard}>
          <Text style={styles.description}>
            FootApp est une application mobile pour organiser et participer à des matchs de football locaux. Créez,
            rejoignez et gérez vos matchs facilement avec des amis ou la communauté.
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.label}>Version</Text>
          <Text style={styles.value}>1.0.0</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.label}>Développé par :</Text>
          <Text style={styles.value}>Larbi Benfares</Text>
          <Text style={styles.value}>Youssef Chaiboub</Text>
        </View>

        <TouchableOpacity style={styles.linkBtn} onPress={openWebsite} activeOpacity={0.9}>
          <Ionicons name="globe-outline" size={20} color={theme.colors.bg.surface} />
          <Text style={styles.linkText}>Visiter le site</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>© 2025 FootApp. Tous droits réservés.</Text>
      </View>
    </ScrollView>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg.surface },
  containerContent: { paddingVertical: 16 },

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
