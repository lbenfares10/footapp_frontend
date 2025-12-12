import React, { useState } from "react";
import { Modal, View, Text, TextInput, TouchableOpacity, FlatList, Pressable } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useTranslation } from "../../../shared/locales/provider";

// Expect COLORS + countries passed from parent
export default function CountryPickerModal({
  visible,
  onClose,
  countries,
  value,
  onSelect,
  COLORS,
}: {
  visible: boolean;
  onClose: () => void;
  countries: { code: string; label: string }[];
  value?: string;
  onSelect: (code: string) => void;
  COLORS: any;
}) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");

  const suggestions = ["FR", "MA", "BE", "ES"].filter((c) => countries.some((p) => p.code === c));
  const filtered = countries
    .filter((c) => c.label.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => a.label.localeCompare(b.label));

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "flex-end" }}>
        <View
          style={{
            backgroundColor: COLORS.surface,
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: COLORS.border,
            maxHeight: "85%",
          }}
        >
          <Text style={{ color: COLORS.textPrimary, fontSize: 18, fontWeight: "700", marginBottom: 10 }}>
            {t.auth.countryPicker.title}
          </Text>

          <TextInput
            style={{
              backgroundColor: COLORS.surface,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: COLORS.border,
              paddingHorizontal: 12,
              paddingVertical: 10,
              color: COLORS.textPrimary,
              marginBottom: 10,
            }}
            placeholder={t.auth.countryPicker.searchPlaceholder}
            placeholderTextColor={COLORS.textMuted}
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
          />

          {suggestions.length > 0 && (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
              {suggestions.map((code) => {
                const item = countries.find((c) => c.code === code)!;
                const active = value === code;
                return (
                  <TouchableOpacity
                    key={code}
                    onPress={() => onSelect(code)}
                    style={{
                      paddingVertical: 8,
                      paddingHorizontal: 12,
                      borderRadius: 999,
                      backgroundColor: active ? COLORS.primary : COLORS.surface,
                      borderWidth: 1,
                      borderColor: active ? COLORS.primary : COLORS.border,
                    }}
                  >
                    <Text
                      style={{
                        color: active ? "#fff" : COLORS.textPrimary,
                        fontWeight: "700",
                      }}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          <FlatList
            data={filtered}
            keyExtractor={(item) => item.code}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => {
              const active = value === item.code;
              return (
                <Pressable
                  onPress={() => onSelect(item.code)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingVertical: 12,
                    paddingHorizontal: 12,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: active ? COLORS.primary : COLORS.border,
                    backgroundColor: active ? COLORS.primary : COLORS.surface,
                    marginBottom: 8,
                  }}
                >
                  <Text
                    style={{
                      color: active ? "#fff" : COLORS.textPrimary,
                      fontWeight: "700",
                    }}
                  >
                    {item.label}
                  </Text>
                  {active && <Ionicons name="checkmark" size={18} color="#fff" />}
                </Pressable>
              );
            }}
            ListEmptyComponent={
              <Text style={{ color: COLORS.textSecondary, textAlign: "center", marginVertical: 12 }}>
                {t.auth.countryPicker.noResults}
              </Text>
            }
          />

          <TouchableOpacity
            onPress={onClose}
            style={{
              marginTop: 8,
              alignSelf: "center",
              paddingVertical: 10,
              paddingHorizontal: 16,
              borderRadius: 999,
              backgroundColor: COLORS.surface,
              borderWidth: 1,
              borderColor: COLORS.border,
            }}
          >
            <Text style={{ color: COLORS.textPrimary, fontWeight: "700" }}>{t.auth.countryPicker.close}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
