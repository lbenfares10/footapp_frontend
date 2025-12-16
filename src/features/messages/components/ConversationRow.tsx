import React, { useMemo, useState } from "react";
import { Text, TouchableOpacity, View, StyleSheet, Image } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import { User } from "../../../data/dto/User";

/**
 * ============================================================================
 * COMPOSANT ConversationRow - Ligne de conversation dans la liste
 * ============================================================================
 *
 * Affiche une ligne cliquable représentant une conversation dans la liste
 * des conversations (écran Inbox).
 *
 * DESIGN MODERNE & MINIMALISTE:
 * - Layout épuré sans avatar encombrant
 * - Typographie claire avec hiérarchie visuelle
 * - Séparateur subtil entre les éléments
 * - Espacement généreux pour une meilleure lisibilité
 */

type Props = {
  /** ID unique de la conversation (non utilisé actuellement mais peut servir pour la clé) */
  id: string;
  /** Nom à afficher (ex: "5v5 - Terrain X") */
  otherDisplayName: string;
  /** Nombre de participants dans le match */
  participantCount: number;
  /** Liste des participants */
  participants?: User[];
  /** Texte du dernier message (optionnel) */
  lastMessageText?: string | null;
  /** Label de temps formaté à afficher (ex: "Il y a 2h") */
  timeLabel: string;
  /** Nombre de messages non lus */
  unreadCount?: number;
  /** Callback appelé lors du clic sur la ligne */
  onPress: () => void;
};

/**
 * Composant ConversationRow - Affiche une ligne de conversation moderne et minimaliste.
 *
 * @param props Propriétés du composant
 * @returns Composant React Native affichant la ligne de conversation
 */
export default function ConversationRow({
  otherDisplayName,
  participantCount,
  participants,
  lastMessageText,
  timeLabel,
  unreadCount = 0,
  onPress,
}: Props) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <View style={styles.container}>
      {/* Main row - clickable for navigation */}
      <TouchableOpacity onPress={onPress} style={styles.mainRow}>
        {/* Participant indicator */}
        <View style={styles.participantIndicator}>
          <Ionicons name="people" size={14} color={theme.colors.accent.default} />
          <Text style={styles.participantCount}>{participantCount}</Text>
        </View>

        <View style={styles.content}>
          {/* Titre de la conversation */}
          <Text style={styles.title} numberOfLines={1}>
            {otherDisplayName}
          </Text>

          {/* Aperçu du dernier message */}
          <Text numberOfLines={2} style={[
            styles.message,
            unreadCount > 0 && styles.unreadMessage
          ]}>
            {lastMessageText}
          </Text>
        </View>

        {/* Right side: timestamp and expand button */}
        <View style={styles.rightSection}>
          <Text style={styles.timestamp}>
            {timeLabel}
          </Text>
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>
                {unreadCount > 99 ? '99+' : unreadCount}
              </Text>
            </View>
          )}
          <TouchableOpacity onPress={toggleExpanded} style={styles.expandButton}>
            <Ionicons
              name={isExpanded ? "chevron-up" : "chevron-down"}
              size={16}
              color={theme.colors.text.muted}
            />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>

      {/* Expandable participants section */}
      {isExpanded && participants && participants.length > 0 && (
        <View style={styles.expandedSection}>
          <Text style={styles.participantsTitle}>{t.messages.conversation.participants}</Text>
          <View style={styles.participantsList}>
            {participants.map((participant) => (
              <View key={participant.id} style={styles.participantItem}>
                <Image
                  source={{ uri: participant.photoUrl || "https://i.pravatar.cc/150" }}
                  style={styles.participantAvatar}
                />
                <Text style={styles.participantName}>
                  {participant.prenom} {participant.nom}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  container: {
    backgroundColor: theme.colors.bg.elevated,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.muted,
    marginHorizontal: 16,
    marginVertical: 2,
    borderRadius: 12,
    shadowColor: theme.colors.shadow.default,
    shadowOpacity: 0.03,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  mainRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  participantIndicator: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: theme.colors.accent.default + "15", // 15% opacity
    borderRadius: 16,
  },
  participantCount: {
    fontSize: 12,
    fontWeight: "600",
    color: theme.colors.accent.default,
    marginLeft: 4,
  },
  content: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    color: theme.colors.text.primary,
    marginBottom: 2,
    letterSpacing: -0.1,
  },
  message: {
    fontSize: 13,
    color: theme.colors.text.secondary,
    lineHeight: 18,
    letterSpacing: -0.05,
  },
  rightSection: {
    alignItems: "flex-end",
    minWidth: 50,
  },
  timestamp: {
    fontSize: 11,
    color: theme.colors.text.muted,
    fontWeight: "500",
    marginBottom: 2,
  },
  expandButton: {
    padding: 4,
    marginTop: 2,
  },
  expandedSection: {
    paddingTop: 8,
    paddingHorizontal: 18,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.muted,
  },
  participantsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  participantsList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  participantItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.bg.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },
  participantAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 8,
  },
  participantName: {
    fontSize: 13,
    color: theme.colors.text.primary,
    fontWeight: "500",
  },
  unreadMessage: {
    color: theme.colors.text.primary,
    fontWeight: "600",
  },
  unreadBadge: {
    backgroundColor: theme.colors.accent.default,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    marginBottom: 4,
  },
  unreadText: {
    color: theme.colors.accent.onAccent,
    fontSize: 10,
    fontWeight: 'bold',
  },
});
