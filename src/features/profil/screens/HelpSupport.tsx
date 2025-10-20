// src/screens/HelpSupport.tsx
import React, { useState, memo } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Linking } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { palette } from "../../../shared/styles/theme";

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
  const expanded = expandedId === id;
  return (
    <View style={s.faqItem}>
      <TouchableOpacity
        style={s.faqQuestion}
        onPress={() => onToggle(id)}
        accessibilityRole="button"
        accessibilityLabel={expanded ? "Réduire la réponse" : "Afficher la réponse"}
        activeOpacity={0.8}
      >
        <Text style={s.questionText}>{title}</Text>
        <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={20} color={palette.text.primary} />
      </TouchableOpacity>
      {expanded && <Text style={s.answerText}>{answer}</Text>}
    </View>
  );
});

export default function HelpSupport() {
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
    <ScrollView style={s.container} contentContainerStyle={s.containerContent}>
      <Text style={s.title}>Aide & Support</Text>

      <Text style={s.subtitle}>FAQ</Text>
      <View style={s.body}>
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

        <Text style={s.subtitle}>Contact</Text>
        <TouchableOpacity style={s.contactBtn} onPress={contactSupport} activeOpacity={0.9}>
          <Ionicons name="mail-outline" size={20} color={palette.background} />
          <Text style={s.contactText}>Contacter le support</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.background },
  containerContent: { paddingBottom: 24 },

  title: {
    color: palette.text.primary,
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
    marginTop: 12,
  },
  subtitle: {
    color: palette.primary,
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 16,
    marginBottom: 10,
    textAlign: "left",
    paddingHorizontal: 16,
  },

  body: {
    paddingHorizontal: 16,
    // largeur max pour confort de lecture
    alignSelf: "center",
    width: "100%",
    maxWidth: 820,
  },

  faqItem: {
    backgroundColor: palette.surface,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: palette.border,
    overflow: "hidden",
  },
  faqQuestion: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
  },
  questionText: { color: palette.text.primary, fontSize: 16, flex: 1, paddingRight: 10 },

  answerText: {
    color: palette.text.primary,
    fontSize: 14,
    padding: 15,
    backgroundColor: palette.background,
    lineHeight: 20,
  },

  contactBtn: {
    flexDirection: "row",
    backgroundColor: palette.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  contactText: { color: palette.background, fontWeight: "bold", marginLeft: 8, fontSize: 16 },
});
