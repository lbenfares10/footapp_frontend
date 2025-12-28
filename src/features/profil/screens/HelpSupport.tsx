// src/screens/HelpSupport.tsx
import React, { useState, memo, useMemo } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Linking } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import { useToast } from "../../../shared/toast/ToastProvider";

// Sous-composant pour une entrée de FAQ (meilleure lisibilité)
const AccordionItem = memo(function AccordionItem({
  id,
  title,
  answer,
  expandedId,
  onToggle,
}: {
  id: number;
  title: string;
  answer: string;
  expandedId: number | null;
  onToggle: (id: number) => void;
}) {
  const { theme } = useTheme();
  const styles = useMemo(() => createAccordionStyles(theme), [theme]);
  const expanded = expandedId === id;

  return (
    <View style={styles.faqItem}>
      <TouchableOpacity
        style={styles.faqQuestion}
        onPress={() => onToggle(id)}
        accessibilityRole="button"
        accessibilityLabel={expanded ? "Réduire la réponse" : "Afficher la réponse"}
        activeOpacity={0.8}
      >
        <Text style={styles.questionText}>{title}</Text>
        <Ionicons
          name={expanded ? "chevron-up" : "chevron-down"}
          size={20}
          color={theme.colors.text.secondary}
        />
      </TouchableOpacity>
      {expanded && (
        <View style={styles.answerContainer}>
          <Text style={styles.answerText}>{answer}</Text>
        </View>
      )}
    </View>
  );
});

export default function HelpSupport() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const toast = useToast();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [expanded, setExpanded] = useState<number | null>(null);

  const faqData = [
    { id: 1, question: t.profil.help.faq.q1, answer: t.profil.help.faq.a1 },
    { id: 2, question: t.profil.help.faq.q2, answer: t.profil.help.faq.a2 },
    { id: 3, question: t.profil.help.faq.q3, answer: t.profil.help.faq.a3 },
    { id: 4, question: t.profil.help.faq.q4, answer: t.profil.help.faq.a4 },
  ];

  const toggleFAQ = (id: number) => setExpanded(expanded === id ? null : id);

  const contactSupport = () => {
    toast.showActionToast({
      message: "Contacter le support technique ?",
      type: "info",
      actions: [
        {
          label: "Plus tard",
          onPress: () => toast.success("Demande reportée"),
          variant: "secondary"
        },
        {
          label: "Contacter",
          onPress: () => {
            toast.error("Oups : Service de support temporairement indisponible");
          }
        }
      ]
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t.profil.help.title}</Text>
        <View style={styles.faqList}>
          {faqData.map((item) => (
            <AccordionItem
              key={item.id}
              id={item.id}
              title={item.question}
              answer={item.answer}
              expandedId={expanded}
              onToggle={toggleFAQ}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t.profil.help.description}</Text>
        <TouchableOpacity style={styles.contactBtn} onPress={contactSupport} activeOpacity={0.9}>
          <Ionicons name="mail-outline" size={20} color={theme.colors.accent.onAccent} />
          <Text style={styles.contactText}>{t.profil.help.contactUs}</Text>
        </TouchableOpacity>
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
    paddingBottom: 40,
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
  faqList: {
    gap: 12,
  },
  contactBtn: {
    flexDirection: "row",
    backgroundColor: theme.colors.accent.default,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: theme.colors.accent.default,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  contactText: {
    color: theme.colors.accent.onAccent,
    fontWeight: "600",
    marginLeft: 8,
    fontSize: 16,
  },
});

const createAccordionStyles = (theme: Theme) => StyleSheet.create({
  faqItem: {
    backgroundColor: theme.colors.bg.elevated,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    overflow: "hidden",
  },
  faqQuestion: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  questionText: {
    color: theme.colors.text.primary,
    fontSize: 15,
    fontWeight: '500',
    flex: 1,
    paddingRight: 10,
  },
  answerContainer: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.surface,
  },
  answerText: {
    color: theme.colors.text.secondary,
    fontSize: 14,
    padding: 16,
    lineHeight: 22,
  },
});
