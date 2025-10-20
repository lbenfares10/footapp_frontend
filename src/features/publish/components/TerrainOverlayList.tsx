import React from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { palette } from "../../../shared/styles/theme";
import { getTerrainLabel, parseAdresse } from "../services/address";

type Props = {
  visible: boolean;
  loading: boolean;
  terrains: any[];
  onSelect: (t: any) => void;
  onClose: () => void;
};

export default function TerrainOverlayList({ visible, loading, terrains, onSelect, onClose }: Props) {
  if (!visible) return null;
  return (
    <View style={s.overlay}>
      {loading ? (
        <ActivityIndicator color={palette.primary} />
      ) : (
        <FlatList
          data={terrains}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => {
            const label = item.tags?.name || getTerrainLabel(item.tags) || `#${item.id}`;
            const parsed = parseAdresse(label);
            return (
              <TouchableOpacity style={s.item} onPress={() => onSelect(item)}>
                <Text style={[s.itemText, { fontWeight: "bold" }]}>{parsed.nom || label}</Text>
                {!!parsed.rue && <Text style={s.sub}>{parsed.rue}</Text>}
                {!!parsed.quartier && <Text style={s.sub}>{parsed.quartier}</Text>}
                {!!parsed.ville && <Text style={s.sub}>{parsed.ville}</Text>}
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={<Text style={s.label}>Aucun terrain trouvé</Text>}
        />
      )}
      <TouchableOpacity style={s.closeBtn} onPress={onClose}>
        <Text style={s.itemText}>Fermer</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 112,
    left: 16,
    right: 16,
    maxHeight: 350,
    backgroundColor: palette.surface,
    borderRadius: 12,
    padding: 8,
    zIndex: 99,
    elevation: 10,
    borderWidth: 1,
    borderColor: palette.border,
  },
  item: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    marginBottom: 6,
  },
  itemText: { color: palette.text.primary },
  sub: { color: palette.text.secondary },
  label: { color: palette.text.secondary, textAlign: "center", marginVertical: 8 },
  closeBtn: { marginTop: 8, alignItems: "center" },
});
