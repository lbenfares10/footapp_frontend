import React, { useMemo } from "react";
import { Image, Text, TouchableOpacity, View, StyleSheet } from "react-native";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";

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
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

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
