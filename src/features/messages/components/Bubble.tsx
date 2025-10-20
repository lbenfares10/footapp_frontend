import React from "react";
import { View, Text, StyleSheet } from "react-native";
import StatusIcon, { MsgStatus } from "./StatusIcon";
import { palette } from "../../../shared/styles/theme";

type Props = { text: string; time: string; mine: boolean; status?: MsgStatus };

export default function Bubble({ text, time, mine, status }: Props) {
  return (
    <View style={[s.wrap, { alignItems: mine ? "flex-end" : "flex-start" }]}>
      <View style={[s.bubble, mine ? s.bubbleMine : s.bubbleOther]}>
        <Text style={[s.msg, mine ? s.msgMine : s.msgOther]}>{text}</Text>
        <View style={[s.meta, { justifyContent: mine ? "flex-end" : "flex-start" }]}>
          <Text style={[s.time, mine ? s.timeMine : s.timeOther]}>{time}</Text>
          {mine && <StatusIcon status={status} />}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { paddingHorizontal: 12, paddingVertical: 6 },
  bubble: {
    maxWidth: "80%",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
    borderWidth: 1,
  },
  bubbleMine: { backgroundColor: palette.surface, borderColor: palette.border },
  bubbleOther: { backgroundColor: palette.primary, borderColor: palette.border },
  msg: { fontSize: 16, lineHeight: 22 },
  msgMine: { color: palette.text.primary },
  msgOther: { color: palette.text.primary },
  meta: { marginTop: 6, flexDirection: "row", alignItems: "center", gap: 8 },
  time: { fontSize: 11 },
  timeMine: { color: palette.text.secondary },
  timeOther: { color: palette.text.secondary },
});
