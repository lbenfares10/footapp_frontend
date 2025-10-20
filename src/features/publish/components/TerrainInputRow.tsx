import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { palette } from "../../../shared/styles/theme";

type Props = {
  adresse: string;
  onOpenList: () => void;   // déclenche la recherche Overpass + affiche l’overlay liste
  onOpenMap: () => void;    // ouvre la modale carte
};

export default function TerrainInputRow({ adresse, onOpenList, onOpenMap }: Props) {
  return (
    <View style={s.row}>
      <TouchableOpacity style={[s.inputBtn, { flex: 1 }]} onPress={onOpenList}>
        <Text style={adresse ? s.value : s.placeholder}>{adresse || "Sélectionner un terrain..."}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={s.addBtn} onPress={onOpenMap}>
        <Text style={s.addBtnText}>+ Autre</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  inputBtn: {
    backgroundColor: palette.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: palette.border,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  value: { color: palette.text.primary },
  placeholder: { color: palette.secondary },
  addBtn: { backgroundColor: palette.primary, borderRadius: 6, marginLeft: 8, paddingVertical: 12, paddingHorizontal: 16 },
  addBtnText: { color: palette.background, fontWeight: "600" },
});
