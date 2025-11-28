// src/screens/HelpSupport.tsx
import React, { useState, memo, useMemo } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Linking } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";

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
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [expanded, setExpanded] = useState<number | null>(null);

  const faqData = [
    { id: 1, question: "Comment créer un match ?", answer: "Allez dans l'onglet Publier, remplissez le formulaire (date, lieu, niveau), et publiez." },
    { id: 2, question: "Comment m'inscrire à un match ?", answer: "Recherchez dans l'onglet Rechercher, cliquez sur un match, puis Demander à rejoindre." },
    { id: 3, question: "Que faire si j'ai un problème ?", answer: "Contactez le support via ce bouton ou par email support@footapp.com." },
    { id: 4, question: "Comment changer mon profil ?", answer: "Onglet Profil > Éditer Profil pour modifier nom, ville, etc." },
  ];

  const toggleFAQ = (id: number) => setExpanded(expanded === id ? null : id);

  const contactSupport = () => {
    Alert.alert(
      "Support",
      "Envoyez un email à support@footapp.com ou utilisez le chat in-app (bientôt disponible).",
      [
        { text: "Ouvrir l’e-mail", onPress: () => Linking.openURL("mailto:support@footapp.com") },
        { text: "OK" },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>FAQ</Text>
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
        <Text style={styles.sectionTitle}>Besoin d'aide ?</Text>
        <TouchableOpacity style={styles.contactBtn} onPress={contactSupport} activeOpacity={0.9}>
          <Ionicons name="mail-outline" size={20} color={theme.colors.accent.onAccent} />
          <Text style={styles.contactText}>Contacter le support</Text>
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
