import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Match } from "../../../data/dto/Match";
import { palette } from "../../../shared/styles/theme";


type Props = {
  item: Match;
  onDetails: (id: number) => void;
  onParticipate: (id: number) => void;
};

export default function MatchCard({ item, onDetails, onParticipate }: Props) {
  const d = new Date(item.dateHeure);
  const participants = item.participants?.length ?? 0;
  const full = participants >= item.nbJoueursMax;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>
        {item.format} • {d.toLocaleDateString()} {d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
      </Text>

      <Text style={styles.sub}>
        {item.terrain?.nom ?? "Terrain"} • {item.terrain?.adresse ?? "-"} • {item.terrain?.ville ?? "-"}
      </Text>
      <Text style={styles.sub}>Places: {participants}/{item.nbJoueursMax}</Text>

      <View style={styles.row}>
        <TouchableOpacity style={styles.btn} onPress={() => onDetails(item.id)}>
          <Text style={styles.btnText}>Détails</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btnSecondary, full && styles.btnDisabled]}
          onPress={() => onParticipate(item.id)}
          disabled={full}
        >
          <Text style={styles.btnSecondaryText}>{full ? "Complet" : "Participer"}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: palette.surface, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: palette.border },
  title: { color: palette.text.primary, fontSize: 15, fontWeight: "700" },
  sub: { color: palette.text.secondary, marginTop: 6 },
  row: { flexDirection: "row", gap: 10, marginTop: 12 },
  btn: { flex: 1, backgroundColor: palette.primary, borderRadius: 10, paddingVertical: 10, alignItems: "center" },
  btnText: { color: palette.background, fontWeight: "700" },
  btnSecondary: { flex: 1, backgroundColor: palette.surface, borderRadius: 10, paddingVertical: 10, alignItems: "center", borderWidth: 1, borderColor: palette.border },
  btnSecondaryText: { color: palette.text.primary, fontWeight: "700" },
  btnDisabled: { opacity: 0.5 },
});
