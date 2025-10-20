// src/screens/AboutApp.tsx
import React from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking, Alert } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { palette } from "../../../shared/styles/theme";

export default function About() {
  const openExternal = async (url: string) => {
    try {
      const ok = await Linking.canOpenURL(url);
      if (!ok) throw new Error("URL non supportée");
      await Linking.openURL(url);
    } catch (e: any) {
      Alert.alert("Erreur", e?.message ?? "Impossible d’ouvrir le lien");
    }
  };

  const openWebsite = () => openExternal("https://footapp.com"); // Remplace par ton site
  const openGitHub = () => openExternal("https://github.com/tonrepo/footapp"); // Remplace par ton repo

  return (
    <ScrollView style={s.container} contentContainerStyle={s.containerContent}>
      <Text style={s.title}>À Propos de FootApp</Text>

      <View style={s.body}>
        <View style={s.infoCard}>
          <Text style={s.description}>
            FootApp est une application mobile pour organiser et participer à des matchs de football locaux. Créez,
            rejoignez et gérez vos matchs facilement avec des amis ou la communauté.
          </Text>
        </View>

        <View style={s.infoCard}>
          <Text style={s.label}>Version</Text>
          <Text style={s.value}>1.0.0</Text>
        </View>

        <View style={s.infoCard}>
          <Text style={s.label}>Développé par</Text>
          <Text style={s.value}>Larbi Benfares (Développeur Full-Stack)</Text>
          <Text style={s.value}>Youssef Chaiboub (Développeur Full-Stack)</Text>
        </View>

        <View style={s.infoCard}>
          <Text style={s.label}>Technologies</Text>
          <Text style={s.value}>React Native / Expo (Frontend), Spring Boot (Backend)</Text>
        </View>

        <TouchableOpacity style={s.linkBtn} onPress={openWebsite} activeOpacity={0.9}>
          <Ionicons name="globe-outline" size={20} color={palette.background} />
          <Text style={s.linkText}>Visiter le site</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.linkBtn} onPress={openGitHub} activeOpacity={0.9}>
          <Ionicons name="logo-github" size={20} color={palette.background} />
          <Text style={s.linkText}>Voir sur GitHub</Text>
        </TouchableOpacity>

        <Text style={s.footer}>© 2025 FootApp. Tous droits réservés.</Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.background },
  containerContent: { paddingBottom: 24 },

  title: {
    color: palette.text.primary,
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
    backgroundColor: palette.surface,
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: palette.border,
  },
  description: { color: palette.text.primary, fontSize: 16, lineHeight: 22 },

  label: { color: palette.text.secondary, fontSize: 16, fontWeight: "bold", marginBottom: 5 },
  value: { color: palette.text.primary, fontSize: 16 },

  linkBtn: {
    flexDirection: "row",
    backgroundColor: palette.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  linkText: { color: palette.background, fontWeight: "bold", marginLeft: 8, fontSize: 16 },

  footer: { color: palette.text.secondary, textAlign: "center", marginTop: 20, fontSize: 14 },
});
