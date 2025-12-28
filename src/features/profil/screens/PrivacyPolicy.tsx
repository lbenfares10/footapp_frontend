import React, { useMemo } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert } from "react-native";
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
  const toast = useToast();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const goBack = () => navigation.goBack();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Contenu */}
      <View style={styles.body}>
        {/* 1 */}
        <Text style={styles.sectionTitle}>{t.profil.privacy.section1}</Text>
        <Text style={styles.text}>
          {t.profil.privacy.section1Content}
        </Text>

        {/* 2 */}
        <Text style={styles.sectionTitle}>{t.profil.privacy.section2}</Text>
        <Text style={styles.text}>
          {t.profil.privacy.section2Content}
        </Text>

        {/* 3 */}
        <Text style={styles.sectionTitle}>{t.profil.privacy.section3}</Text>
        <Text style={styles.text}>
          {t.profil.privacy.section3Content}
        </Text>

        {/* 4 */}
        <Text style={styles.sectionTitle}>{t.profil.privacy.section4}</Text>
        <Text style={styles.text}>
          {t.profil.privacy.section4Content}
        </Text>

        {/* 5 */}
        <Text style={styles.sectionTitle}>{t.profil.privacy.section5}</Text>
        <Text style={styles.text}>
          {t.profil.privacy.section5Content}
        </Text>
        <TouchableOpacity style={styles.mailBtn} onPress={() => toast.error("Pas de support pour le moment")}>
          <Text style={styles.mailBtnText}>{t.profil.privacy.section5Button}</Text>
        </TouchableOpacity>

        {/* 6 */}
        <Text style={styles.sectionTitle}>{t.profil.privacy.section6}</Text>
        <Text style={styles.text}>
          {t.profil.privacy.section6Content}
        </Text>

        {/* 7 */}
        <Text style={styles.sectionTitle}>{t.profil.privacy.section7}</Text>
        <Text style={styles.text}>
          {t.profil.privacy.section7Content}
        </Text>

        {/* Footer */}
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
  mailBtn: {
    backgroundColor: theme.colors.bg.elevated,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: "center",
    alignSelf: 'flex-start',
    marginVertical: 12,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },
  mailBtnText: {
    color: theme.colors.text.primary,
    fontWeight: "600",
    fontSize: 14,
  },
});
