import React, { useMemo } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { ProfileStackNavigationProp, ProfileStackParamList } from "../../../app/navigation/types";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";

export default function TermsConditions() {
  const navigation = useNavigation<ProfileStackNavigationProp<ProfileStackParamList>>();
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const goBack = () => navigation.goBack();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Corps des CGU */}
      <View style={styles.body}>
        <Text style={styles.sectionTitle}>{t.profil.terms.section1}</Text>
        <Text style={styles.text}>
          {t.profil.terms.section1Content}
        </Text>

        <Text style={styles.sectionTitle}>{t.profil.terms.section2}</Text>
        <Text style={styles.text}>
          {t.profil.terms.section2Content}
        </Text>

        <Text style={styles.sectionTitle}>{t.profil.terms.section3}</Text>
        <Text style={styles.text}>
          {t.profil.terms.section3Content}
        </Text>

        <Text style={styles.sectionTitle}>{t.profil.terms.section4}</Text>
        <Text style={styles.text}>
          {t.profil.terms.section4Content}
        </Text>

        <Text style={styles.sectionTitle}>{t.profil.terms.section5}</Text>
        <Text style={styles.text}>
          {t.profil.terms.section5Content}
        </Text>

        <Text style={styles.sectionTitle}>{t.profil.terms.section6}</Text>
        <Text style={styles.text}>
          {t.profil.terms.section6Content}
        </Text>

        <Text style={styles.sectionTitle}>{t.profil.terms.section7}</Text>
        <Text style={styles.text}>
          {t.profil.terms.section7Content}
        </Text>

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
  footer: {
    color: theme.colors.text.muted,
    textAlign: "center",
    marginTop: 40,
    fontSize: 13,
    fontStyle: "italic",
  },
});
