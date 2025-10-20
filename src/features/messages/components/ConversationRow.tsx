import React from "react";
import { Image, Text, TouchableOpacity, View, StyleSheet } from "react-native";
import { palette } from "../../../shared/styles/theme";

type Props = {
  id: string;
  otherDisplayName: string;
  otherAvatarUrl: string;
  lastMessageText?: string | null;
  lastMessageAt?: string | null;
  unreadCount: number;
  timeLabel: string;
  onPress: () => void;
};

export default function ConversationRow({
  otherDisplayName,
  otherAvatarUrl,
  lastMessageText,
  unreadCount,
  timeLabel,
  onPress,
}: Props) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.row}>
      <View>
        <Image source={{ uri: otherAvatarUrl }} style={styles.avatar} />
        {unreadCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{unreadCount}</Text>
          </View>
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.top}>
          <Text style={styles.name}>{otherDisplayName}</Text>
          <Text style={styles.time}>{timeLabel}</Text>
        </View>
        <Text numberOfLines={1} style={styles.preview}>
          {lastMessageText ?? "Démarrer la conversation…"}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 14,
    backgroundColor: palette.surface,
    shadowColor: palette.background,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: palette.border,
  },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: palette.surface },
  badge: {
    position: "absolute",
    right: -4,
    top: -4,
    backgroundColor: palette.danger,
    borderRadius: 10,
    minWidth: 20,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: { color: palette.background, fontSize: 11, fontWeight: "700", textAlign: "center" },

  content: { flex: 1, marginLeft: 12 },
  top: { flexDirection: "row", justifyContent: "space-between" },
  name: { fontSize: 16, fontWeight: "700", color: palette.text.primary },
  time: { fontSize: 12, color: palette.text.secondary },
  preview: { marginTop: 4, fontSize: 14, color: palette.text.secondary },
});
