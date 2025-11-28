import React, { useState, useEffect, useMemo } from "react";
import { View, Text, Switch, StyleSheet, ScrollView, TouchableOpacity, Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { ProfileDrawerNavigationProp, ProfileDrawerParamList } from "../../../app/navigation/types";
import { getBool, getString, Language, setSetting, SETTINGS_KEYS } from "../services/settings";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";

export default function Settings() {
  const nav = useNavigation<ProfileDrawerNavigationProp<ProfileDrawerParamList>>();
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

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

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Préférences</Text>

        <View style={styles.settingRow}>
          <Text style={styles.label}>Notifications pour matchs</Text>
          <Switch
            value={notifications}
            onValueChange={toggleNotifications}
            trackColor={{ false: theme.colors.border.default, true: theme.colors.accent.default }}
            thumbColor={theme.colors.text.inverse}
          />
        </View>

        <View style={styles.settingRow}>
          <Text style={styles.label}>Mode sombre</Text>
          <Switch
            value={darkMode}
            onValueChange={toggleDarkMode}
            trackColor={{ false: theme.colors.border.default, true: theme.colors.accent.default }}
            thumbColor={theme.colors.text.inverse}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Langue</Text>
        <View style={styles.languageOptions}>
          <TouchableOpacity
            style={[styles.langBtn, language === "Français" && styles.langBtnActive]}
            onPress={() => changeLanguage("Français")}
          >
            <Text style={[styles.langText, language === "Français" && styles.langTextActive]}>Français</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.langBtn, language === "English" && styles.langBtnActive]}
            onPress={() => changeLanguage("English")}
          >
            <Text style={[styles.langText, language === "English" && styles.langTextActive]}>English</Text>
          </TouchableOpacity>
        </View>
      </View>

    </ScrollView>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bg.surface,
  },
  contentContainer: {
    padding: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.accent.default,
    marginBottom: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.default,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.default,
  },
  label: {
    color: theme.colors.text.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  languageOptions: {
    flexDirection: "row",
    gap: 12,
  },
  langBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: theme.colors.bg.elevated,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    alignItems: 'center',
  },
  langBtnActive: {
    backgroundColor: theme.colors.accent.default,
    borderColor: theme.colors.accent.default,
  },
  langText: {
    color: theme.colors.text.primary,
    fontWeight: "600",
    fontSize: 14,
  },
  langTextActive: {
    color: theme.colors.accent.onAccent,
  },
});
