import React, { useMemo } from "react";
import { View, Text, StyleSheet, ScrollView, Platform } from "react-native";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";

export default function TermsConditions() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const sections = useMemo(() => [
    { title: t.profil.terms.section1, content: t.profil.terms.section1Content },
    { title: t.profil.terms.section2, content: t.profil.terms.section2Content },
    { title: t.profil.terms.section3, content: t.profil.terms.section3Content },
    { title: t.profil.terms.section4, content: t.profil.terms.section4Content },
    { title: t.profil.terms.section5, content: t.profil.terms.section5Content },
    { title: t.profil.terms.section6, content: t.profil.terms.section6Content },
    { title: t.profil.terms.section7, content: t.profil.terms.section7Content },
  ], [t]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Header Section */}
      <View style={styles.header}>
        <Text style={styles.lastUpdated}>{t.profil.terms.lastUpdated}</Text>
      </View>

      {/* Content Sections */}
      <View style={styles.body}>
        {sections.map((section, index) => (
          <View key={index} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionContent}>{section.content}</Text>
            {index < sections.length - 1 && <View style={styles.divider} />}
          </View>
        ))}

        <Text style={styles.footer}>
          {t.profil.terms.footer}
        </Text>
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
    padding: 20,
    paddingBottom: 60,
  },
  header: {
    marginTop: 10,
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.text.primary,
    letterSpacing: -0.5,
    lineHeight: 34,
  },
  lastUpdated: {
    fontSize: 14,
    color: theme.colors.text.muted,
    marginTop: 8,
    fontWeight: '500',
  },
  body: {
    width: "100%",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: 10,
    letterSpacing: -0.3,
  },
  sectionContent: {
    fontSize: 15,
    color: theme.colors.text.secondary,
    lineHeight: 24,
    textAlign: 'justify',
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border.muted,
    marginTop: 24,
    opacity: 0.5,
  },
  footer: {
    color: theme.colors.text.muted,
    textAlign: "center",
    marginTop: 40,
    fontSize: 13,
    lineHeight: 20,
    paddingHorizontal: 20,
  },
});
