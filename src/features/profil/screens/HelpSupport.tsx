// src/features/profil/screens/HelpSupport.tsx
import React, { useMemo, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking, Platform } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import { useToast } from "../../../shared/toast/ToastProvider";

const FAQ_EMAIL = "matchnacontact@gmail.com";

export default function HelpSupport() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const toast = useToast();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const handleEmailSupport = useCallback(async () => {
    const subject = encodeURIComponent(t.profil.help.emailSubject);
    const body = encodeURIComponent(t.profil.help.emailBody);
    const mailtoUrl = `mailto:${FAQ_EMAIL}?subject=${subject}&body=${body}`;

    try {
      const supported = await Linking.canOpenURL(mailtoUrl);
      if (supported) {
        await Linking.openURL(mailtoUrl);
        toast.success(t.profil.help.toast.emailSuccess);
      } else {
        toast.error(t.profil.help.toast.emailError);
      }
    } catch (error) {
      toast.error(t.profil.help.toast.emailError);
    }
  }, [t, toast]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Header Section */}
      <View style={styles.header}>
        <Text style={styles.subtitle}>{t.profil.help.description}</Text>
      </View>

      {/* Contact Section */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.contactCard}
          onPress={handleEmailSupport}
          activeOpacity={0.9}
        >
          <View style={styles.contactIconBg}>
            <Ionicons name="mail" size={24} color={theme.colors.accent.default} />
          </View>
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>{t.profil.help.emailSupport}</Text>
            <Text style={styles.contactSublabel}>{FAQ_EMAIL}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.colors.text.muted} />
        </TouchableOpacity>
        <Text style={styles.contactHint}>{t.profil.help.contactDescription}</Text>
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
    paddingBottom: 40,
  },
  header: {
    marginTop: 10,
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.text.primary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 8,
    lineHeight: 22,
  },
  section: {
    marginBottom: 32,
  },
  contactCard: {
    flexDirection: "row",
    backgroundColor: theme.colors.bg.elevated,
    padding: 16,
    borderRadius: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.colors.border.muted,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  contactIconBg: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: theme.colors.accent.default + '15', // 15% opacity
    alignItems: "center",
    justifyContent: "center",
  },
  contactInfo: {
    flex: 1,
    marginLeft: 16,
  },
  contactLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.text.primary,
  },
  contactSublabel: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  contactHint: {
    fontSize: 13,
    color: theme.colors.text.muted,
    textAlign: 'center',
    marginTop: 12,
    paddingHorizontal: 20,
    lineHeight: 18,
  },
});
