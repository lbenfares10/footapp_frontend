import React, { useMemo } from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";

/**
 * ============================================================================
 * COMPOSANT BUBBLE - Bulle de message dans une conversation
 * ============================================================================
 * 
 * Affiche un message individuel avec:
 * - Style différent selon si c'est le message de l'utilisateur courant ou d'un autre
 * - Avatar pour les messages des autres utilisateurs
 * - Nom de l'expéditeur pour les messages des autres
 * - Timestamp formaté
 * 
 * DESIGN:
 * - Messages de l'utilisateur: alignés à droite, style neutre
 * - Messages des autres: alignés à gauche, style accentué avec avatar
 */

type Props = {
  /** Contenu textuel du message */
  text: string;
  /** Timestamp formaté (ex: "14:30") */
  time: string;
  /** true si c'est un message de l'utilisateur courant */
  mine: boolean;
  /** Nom de l'expéditeur (affiché uniquement si mine = false) */
  senderName?: string;
  /** URL de l'avatar de l'expéditeur (affiché uniquement si mine = false) */
  avatarUrl?: string;
  /** ID de l'expéditeur pour générer une couleur unique */
  senderId?: number;
};

/**
 * Génère une couleur distincte et cohérente basée sur l'ID de l'expéditeur.
 * Utilise une palette de couleurs vives et contrastées pour différencier les utilisateurs.
 *
 * @param senderId ID de l'expéditeur
 * @returns Couleur HSL sous forme de string
 */
const generateSenderColor = (senderId?: number): string => {
  if (!senderId) return 'hsl(210, 80%, 50%)'; // Couleur par défaut

  // Palette de couleurs très distinctes
  const distinctHues = [0, 30, 60, 120, 180, 210, 240, 270, 300, 330]; // Rouge, orange, jaune, vert, cyan, bleu, etc.

  // Hash simple pour cohérence
  const hash = senderId.toString().split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const hueIndex = hash % distinctHues.length;

  return `hsl(${distinctHues[hueIndex]}, 80%, 50%)`;
};

/**
 * Composant Bubble - Affiche une bulle de message dans la conversation.
 *
 * @param props Propriétés du composant
 * @returns Composant React Native affichant la bulle de message
 */
export default function Bubble({ text, time, mine, senderName, avatarUrl, senderId }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme, senderId), [theme, senderId]);

  return (
    <View style={[styles.wrap, { alignItems: mine ? "flex-end" : "flex-start" }]}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', maxWidth: '80%' }}>
        {/* Avatar uniquement pour les messages des autres utilisateurs */}
        {!mine && (
          <Image
            source={{ uri: avatarUrl || "https://i.pravatar.cc/150" }}
            style={styles.avatar}
          />
        )}
        <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleOther, !mine && { marginLeft: 8 }]}>
          {/* Nom de l'expéditeur uniquement pour les messages des autres */}
          {!mine && senderName && <Text style={styles.senderName}>{senderName}</Text>}
          {/* Contenu du message */}
          <Text style={[styles.msg, mine ? styles.msgMine : styles.msgOther]}>{text}</Text>
          {/* Métadonnées (timestamp) */}
          <View style={[styles.meta, { justifyContent: mine ? "flex-end" : "flex-start" }]}>
            <Text style={[styles.time, mine ? styles.timeMine : styles.timeOther]}>{time}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const createStyles = (theme: Theme, senderId?: number) => StyleSheet.create({
  wrap: { paddingHorizontal: 12, paddingVertical: 6 },
  bubble: {
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    shadowColor: theme.colors.shadow.default,
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
    borderWidth: 1
  },
  bubbleMine: { backgroundColor: theme.colors.bg.elevated, borderColor: theme.colors.border.default },
  bubbleOther: { backgroundColor: theme.colors.accent.default, borderColor: theme.colors.accent.default },
  msg: { fontSize: 16, lineHeight: 22 },
  msgMine: { color: theme.colors.text.primary },
  msgOther: { color: theme.colors.accent.onAccent },
  meta: { marginTop: 6, flexDirection: "row", alignItems: "center", gap: 8 },
  time: { fontSize: 11 },
  timeMine: { color: theme.colors.text.secondary },
  timeOther: { color: theme.colors.accent.onAccent, opacity: 0.8 },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginBottom: 2,
  },
  senderName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: generateSenderColor(senderId),
    marginBottom: 4,
    opacity: 0.9,
  }
});
