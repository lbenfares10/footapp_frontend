import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Match } from "../../../data/dto/Match";
import { palette } from "../../../shared/styles/theme";

type Props = {
  item: Match;
  onDetails: (id: number) => void;
};

export default function MyMatchCard({ item, onDetails }: Props) {
  const d = new Date(item.dateHeure);
  const participants = item.participants?.length ?? 0;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>
        {item.format} — {d.toLocaleDateString()} {d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
      </Text>
      <Text style={styles.sub}>
        Terrain: {item.terrain?.nom ?? "-"} • {item.terrain?.adresse ?? "-"} • {item.terrain?.ville ?? "-"}
      </Text>
      <Text style={styles.sub}>Places: {participants}/{item.nbJoueursMax}</Text>
      <TouchableOpacity style={styles.btn} onPress={() => onDetails(item.id)}>
        <Text style={styles.btnText}>Détails</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: palette.surface, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: palette.border },
  title: { color: palette.text.primary, fontSize: 16, fontWeight: "700" },
  sub: { color: palette.text.secondary, marginTop: 6 },
  btn: { marginTop: 10, backgroundColor: palette.primary, borderRadius: 10, paddingVertical: 10, alignItems: "center" },
  btnText: { color: palette.background, fontWeight: "700" },
});
