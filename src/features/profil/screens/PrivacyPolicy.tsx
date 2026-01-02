import React, { useMemo } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { useNavigation } from "@react-navigation/native";
import { ProfileStackNavigationProp, ProfileStackParamList } from "../../../app/navigation/types";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import { useToast } from "../../../shared/toast/ToastProvider";

export default function PrivacyPolicy() {
  const navigation = useNavigation<ProfileStackNavigationProp<ProfileStackParamList>>();
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const openPrivacyPolicy = async () => {
    await WebBrowser.openBrowserAsync("https://www.privacypolicies.com/live/fae7f8ca-b626-4d96-8e2e-04e4c5b2f291");
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.body}>
        <Text style={styles.sectionTitle}>{t.profil.privacy.title}</Text>
        <Text style={styles.text}>
          {t.profil.privacy.description}
        </Text>

        <TouchableOpacity style={styles.openButton} onPress={openPrivacyPolicy}>
          <Text style={styles.openButtonText}>{t.profil.privacy.openButton}</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>{t.profil.privacy.footer}</Text>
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
    paddingBottom: 200,
  },
  body: {
    width: "100%",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.accent.default,
    marginTop: 24,
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.default,
  },
  text: {
    color: theme.colors.text.secondary,
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 8,
  },
  link: {
    color: theme.colors.accent.default,
    textDecorationLine: "underline",
    fontWeight: '600',
  },
  footer: {
    color: theme.colors.text.muted,
    textAlign: "center",
    marginTop: 40,
    fontSize: 13,
    fontStyle: "italic",
  },
  openButton: {
    backgroundColor: theme.colors.accent.default,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    marginBottom: 20,
  },
  openButtonText: {
    color: theme.colors.text.inverse,
    fontWeight: "600",
    fontSize: 16,
  },
});
