import React, { useMemo } from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import StatusIcon, { MsgStatus } from "./StatusIcon";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";

type Props = {
  text: string;
  time: string;
  mine: boolean;
  status?: MsgStatus;
  senderName?: string;
  avatarUrl?: string;
};

export default function Bubble({ text, time, mine, status, senderName, avatarUrl }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={[styles.wrap, { alignItems: mine ? "flex-end" : "flex-start" }]}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', maxWidth: '80%' }}>
        {!mine && (
          <Image
            source={{ uri: avatarUrl || "https://i.pravatar.cc/150" }}
            style={styles.avatar}
          />
        )}
        <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleOther, !mine && { marginLeft: 8 }]}>
          {!mine && senderName && <Text style={styles.senderName}>{senderName}</Text>}
          <Text style={[styles.msg, mine ? styles.msgMine : styles.msgOther]}>{text}</Text>
          <View style={[styles.meta, { justifyContent: mine ? "flex-end" : "flex-start" }]}>
            <Text style={[styles.time, mine ? styles.timeMine : styles.timeOther]}>{time}</Text>
            {mine && <StatusIcon status={status} />}
          </View>
        </View>
      </View>
    </View>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  wrap: { paddingHorizontal: 12, paddingVertical: 6 },
  bubble: {
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
    borderWidth: 1,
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
    color: theme.colors.accent.onAccent,
    marginBottom: 4,
    opacity: 0.9,
  }
});
