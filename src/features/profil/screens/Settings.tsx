import React, { useState, useEffect, useMemo, useCallback } from "react";
import { View, Text, Switch, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { ProfileStackNavigationProp, ProfileStackParamList } from "../../../app/navigation/types";
import { getBool, setSetting, SETTINGS_KEYS } from "../services/settings";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import { useAuth } from "../../auth/provider/AuthProvider";
import usePushNotifications from "../../notifications/hooks/usePushNotifications";
import { updatePushToken } from "../api"; // adapte le chemin
import type { Theme } from "../../../shared/theme/types";
import { useToast } from "../../../shared/toast/ToastProvider";

export default function Settings() {
  const nav = useNavigation<ProfileStackNavigationProp<ProfileStackParamList>>();
  const { theme, mode, setMode } = useTheme();
  const { t, language, setLanguage } = useTranslation();
  const toast = useToast();
  const { user } = useAuth();
  const { expoPushToken, requestPermissions } = usePushNotifications();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [notifications, setNotifications] = useState<boolean>(true);

  const isDarkMode = theme.isDark;

  useEffect(() => {
    (async () => {
      try {
        const notifs = await getBool(SETTINGS_KEYS.notifications, false);
        setNotifications(notifs);
      } catch (e) {
        toast.error(t.profil.settings.errors.loadFailed);
      }
    })();
  }, [t]);

  const toggleNotifications = useCallback(async (val: boolean) => {
    setNotifications(val);

    if (user?.id) {
      if (val) {
        // Activer : demander permissions + token
        try {
          const token = await requestPermissions();
          if (token) {
            await updatePushToken(user.id, token);
            toast.success(t.profil.settings.notifications.enabled);
          } else {
            toast.error(t.profil.settings.notifications.permissionsRequired);
            setNotifications(false); // Remettre à false si échec
            return;
          }
        } catch (error) {
          toast.error(t.profil.settings.notifications.enableError + ': ' + error);
          setNotifications(false);
          return;
        }
      } else {
        // Desactiver : supprimer token
        try {
          await updatePushToken(user.id, '');
          toast.success(t.profil.settings.notifications.disabled);
        } catch (error) {
          toast.error(t.profil.settings.notifications.disableError + ': ' + error);
          setNotifications(true);
          return;
        }
      }
    }

    try {
      await setSetting(SETTINGS_KEYS.notifications, val);
    } catch {
      toast.error(t.profil.settings.errors.saveFailed);
    }
  }, [user?.id, requestPermissions, t]);

  const toggleDarkMode = (val: boolean) => {
    setMode(val ? "dark" : "light");
  };

  const changeLanguage = async (newLangCode: "fr" | "en" | "ar") => {
    try {
      await setLanguage(newLangCode);
    } catch {
      toast.error(t.profil.settings.errors.saveFailed);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t.profil.settings.preferences}</Text>

        <View style={styles.settingRow}>
          <Text style={styles.label}>{t.profil.settings.notificationsForMatches}</Text>
          <Switch
            value={notifications}
            onValueChange={toggleNotifications}
            trackColor={{ false: theme.colors.border.default, true: theme.colors.accent.default }}
            thumbColor={theme.colors.text.inverse}
          />
        </View>

        <View style={styles.settingRow}>
          <Text style={styles.label}>{t.profil.settings.darkMode}</Text>
          <Switch
            value={isDarkMode}
            onValueChange={toggleDarkMode}
            trackColor={{ false: theme.colors.border.default, true: theme.colors.accent.default }}
            thumbColor={theme.colors.text.inverse}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t.profil.settings.language}</Text>
        <View style={styles.languageOptions}>
          <TouchableOpacity
            style={[styles.langBtn, language === "fr" && styles.langBtnActive]}
            onPress={() => changeLanguage("fr")}
          >
            <Text style={[styles.langText, language === "fr" && styles.langTextActive]}>
              {t.profil.settings.french}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.langBtn, language === "en" && styles.langBtnActive]}
            onPress={() => changeLanguage("en")}
          >
            <Text style={[styles.langText, language === "en" && styles.langTextActive]}>
              {t.profil.settings.english}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.langBtn, language === "ar" && styles.langBtnActive]}
            onPress={() => changeLanguage("ar")}
          >
            <Text style={[styles.langText, language === "ar" && styles.langTextActive]}>
              {t.profil.settings.arabic}
            </Text>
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
