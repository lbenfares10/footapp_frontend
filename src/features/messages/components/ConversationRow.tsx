import React, { useMemo } from "react";
import { Image, Text, TouchableOpacity, View, StyleSheet } from "react-native";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";

/**
 * ============================================================================
 * COMPOSANT ConversationRow - Ligne de conversation dans la liste
 * ============================================================================
 * 
 * Affiche une ligne cliquable représentant une conversation dans la liste
 * des conversations (écran Inbox).
 * 
 * AFFICHE:
 * - Avatar de la conversation (ou du match)
 * - Nom/description de la conversation
 * - Aperçu du dernier message (ou texte par défaut)
 * - Timestamp du dernier message
 */

type Props = {
  /** ID unique de la conversation (non utilisé actuellement mais peut servir pour la clé) */
  id: string;
  /** Nom à afficher (ex: "5v5 - Terrain X") */
  otherDisplayName: string;
  /** URL de l'avatar à afficher */
  otherAvatarUrl: string;
  /** Texte du dernier message (optionnel) */
  lastMessageText?: string | null;
  /** Label de temps formaté à afficher (ex: "Il y a 2h") */
  timeLabel: string;
  /** Callback appelé lors du clic sur la ligne */
  onPress: () => void;
};

/**
 * Composant ConversationRow - Affiche une ligne de conversation dans la liste.
 * 
 * @param props Propriétés du composant
 * @returns Composant React Native affichant la ligne de conversation
 */
export default function ConversationRow({
  otherDisplayName,
  otherAvatarUrl,
  lastMessageText,
  timeLabel,
  onPress,
}: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <TouchableOpacity onPress={onPress} style={styles.row}>
      {/* Avatar */}
      <View>
        <Image source={{ uri: otherAvatarUrl }} style={styles.avatar} />
      </View>

      {/* Contenu principal */}
      <View style={styles.content}>
        {/* En-tête: nom + timestamp */}
        <View style={styles.top}>
          <Text style={styles.name}>{otherDisplayName}</Text>
          <Text style={styles.time}>{timeLabel}</Text>
        </View>
        {/* Aperçu du dernier message */}
        <Text numberOfLines={1} style={styles.preview}>
          {lastMessageText ?? "Démarrer la conversation…"}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  row: {
    flexDirection: "row",
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 14,
    backgroundColor: theme.colors.bg.elevated,
    shadowColor: theme.colors.text.primary,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: theme.colors.bg.surface },
  badge: {
    position: "absolute",
    right: -4,
    top: -4,
    backgroundColor: theme.colors.status.danger,
    borderRadius: 10,
    minWidth: 20,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: { color: theme.colors.accent.onAccent, fontSize: 11, fontWeight: "700", textAlign: "center" },

  content: { flex: 1, marginLeft: 12 },
  top: { flexDirection: "row", justifyContent: "space-between" },
  name: { fontSize: 16, fontWeight: "700", color: theme.colors.text.primary },
  time: { fontSize: 12, color: theme.colors.text.secondary },
  preview: { marginTop: 4, fontSize: 14, color: theme.colors.text.secondary },
});
