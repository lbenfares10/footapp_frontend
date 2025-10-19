import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Modal } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { palette } from "../../../shared/styles/theme";

type Coord = { latitude: number; longitude: number };

type Props = {
  visible: boolean;
  initial: Coord;
  pin: Coord | null;
  onChangePin: (c: Coord) => void;
  onValidate: () => void;
  onCancel: () => void;
};

export default function MapPickerModal({ visible, initial, pin, onChangePin, onValidate, onCancel }: Props) {
  return (
    <Modal visible={visible} animationType="slide">
      <View style={{ flex: 1, backgroundColor: palette.background }}>
        <MapView
          style={{ flex: 1 }}
          initialRegion={{
            latitude: initial.latitude,
            longitude: initial.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
          onPress={(e) => onChangePin(e.nativeEvent.coordinate)}
        >
          {pin && <Marker coordinate={pin} draggable onDragEnd={(e) => onChangePin(e.nativeEvent.coordinate)} />}
        </MapView>

        <TouchableOpacity style={s.ctaPrimary} onPress={onValidate}>
          <Text style={s.ctaTextDark}>Valider l'emplacement</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.ctaDanger} onPress={onCancel}>
          <Text style={s.ctaTextDark}>Annuler</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  ctaPrimary: { backgroundColor: palette.primary, padding: 14, borderRadius: 12, alignItems: "center", margin: 12 },
  ctaDanger: { backgroundColor: palette.danger, padding: 14, borderRadius: 12, alignItems: "center", marginHorizontal: 12, marginBottom: 16 },
  ctaTextDark: { color: palette.background, fontWeight: "700", fontSize: 16 },
});
