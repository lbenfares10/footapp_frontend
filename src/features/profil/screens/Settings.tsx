import React, { useState, useEffect } from "react";
import { View, Text, Switch, StyleSheet, ScrollView, TouchableOpacity, Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { ProfileDrawerNavigationProp, ProfileDrawerParamList } from "../../../app/navigation/types";
import { getBool, getString, Language, setSetting, SETTINGS_KEYS } from "../services/settings";
import { palette } from "../../../shared/styles/theme";

export default function Settings() {
  // Hook navigation typé interne pour ProfileDrawer
  const nav = useNavigation<ProfileDrawerNavigationProp<ProfileDrawerParamList>>();

  const [notifications, setNotifications] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [language, setLanguage] = useState<Language>("Français");

  useEffect(() => {
    (async () => {
      try {
        const [notifs, mode, lang] = await Promise.all([
          getBool(SETTINGS_KEYS.notifications, false),
          getBool(SETTINGS_KEYS.darkMode, true),
          getString<Language>(SETTINGS_KEYS.language, "Français"),
        ]);
        setNotifications(notifs);
        setDarkMode(mode);
        setLanguage(lang);
      } catch (e) {
        console.error(e);
        Alert.alert("Erreur", "Impossible de charger les paramètres");
      }
    })();
  }, []);

  const toggleNotifications = async (val: boolean) => {
    setNotifications(val);
    try { await setSetting(SETTINGS_KEYS.notifications, val); } 
    catch { Alert.alert("Erreur", "Échec de la sauvegarde"); }
  };

  const toggleDarkMode = async (val: boolean) => {
    setDarkMode(val);
    try { await setSetting(SETTINGS_KEYS.darkMode, val); } 
    catch { Alert.alert("Erreur", "Échec de la sauvegarde"); }
    // NOTE: pour appliquer réellement un thème global, brancher un ThemeContext / react-native-appearance
  };

  const changeLanguage = async (newLang: Language) => {
    setLanguage(newLang);
    try { await setSetting(SETTINGS_KEYS.language, newLang); } 
    catch { Alert.alert("Erreur", "Échec de la sauvegarde"); }
    // NOTE: brancher i18n (ex: i18next) pour appliquer en live
  };

  const goBackToProfile = () => {
    nav.goBack(); // ferme le drawer/page précédente
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Paramètres</Text>

      <View style={styles.settingRow}>
        <Text style={styles.label}>Notifications pour matchs</Text>
        <Switch
          value={notifications}
          onValueChange={toggleNotifications}
          trackColor={{ false: palette.text.secondary, true: palette.primary }}
          thumbColor={palette.background}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.label}>Mode sombre</Text>
        <Switch
          value={darkMode}
          onValueChange={toggleDarkMode}
          trackColor={{ false: palette.text.secondary, true: palette.primary }}
          thumbColor={palette.background}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.label}>Langue</Text>
        <View style={styles.languageOptions}>
          <TouchableOpacity
            style={[styles.langBtn, language === "Français" && styles.langBtnActive]}
            onPress={() => changeLanguage("Français")}
          >
            <Text style={styles.langText}>Français</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.langBtn, language === "English" && styles.langBtnActive]}
            onPress={() => changeLanguage("English")}
          >
            <Text style={styles.langText}>English</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity style={styles.backBtn} onPress={goBackToProfile}>
        <Text style={styles.backText}>Retour au Profil</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.background, padding: 16 },
  title: { color: palette.text.primary, fontSize: 24, fontWeight: "bold", marginBottom: 20, textAlign: "center" },

  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    backgroundColor: palette.surface,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: palette.border,
  },
  label: { color: palette.text.primary, fontSize: 16 },

  languageOptions: { flexDirection: "row", marginTop: 5, justifyContent: "space-around" },
  langBtn: {
    backgroundColor: palette.text.secondary,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
  },
  langBtnActive: { backgroundColor: palette.primary },
  langText: { color: palette.background, fontWeight: "600", fontSize: 14 },

  backBtn: {
    backgroundColor: palette.danger,
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
  },
  backText: { color: palette.background, fontWeight: "bold" },
});
