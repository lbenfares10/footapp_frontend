import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import type { FilterKind } from "../api";
import { palette } from "../../../shared/styles/theme";

type Props = {
  value: FilterKind;
  onChange: (f: FilterKind) => void;
};

export default function FilterTabs({ value, onChange }: Props) {
  const Tab = ({ id, label }: { id: FilterKind; label: string }) => (
    <TouchableOpacity onPress={() => onChange(id)} style={[styles.tab, value === id && styles.tabActive]}>
      <Text style={[styles.tabText, value === id && styles.tabTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
  return (
    <View style={styles.tabs}>
      <Tab id="created" label="Créés" />
      <Tab id="participating" label="Participant" />
      <Tab id="requested" label="En attente" />
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: "row", gap: 8, paddingHorizontal: 12, paddingTop: 12 },
  tab: {
    flex: 1,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: "center",
  },
  tabActive: { backgroundColor: palette.primary, borderColor: palette.primary },
  tabText: { color: palette.text.primary, fontWeight: "700" },
  tabTextActive: { color: palette.background },
});
