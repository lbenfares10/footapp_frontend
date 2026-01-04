// SearchCard.tsx
// ⚠️ On conserve 100% les props, la logique et DateTimePicker.
// ✅ On ne change que l'affichage (verre dépoli, inputs plus lisibles sur image), + commentaires.

import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from "react-native";
import DateTimePickerModal from "react-native-modal-datetime-picker";

// Thème & constantes
import { MATCH_FORMATS, MatchFormat } from "../../../shared/constants";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";

type Props = {
  ville: string;
  onVilleChange: (v: string) => void;

  date: Date;
  onDateChange: (d: Date) => void;

  format: MatchFormat;
  onFormatChange: (f: MatchFormat) => void;

  onSubmit: () => void;
  disabled?: boolean;
};

export default function SearchCard({
  ville,
  onVilleChange,
  date,
  onDateChange,
  format,
  onFormatChange,
  onSubmit,
  disabled,
}: Props) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [showPicker, setShowPicker] = useState(false);

  const onPickDate = (selected: Date) => {
    setShowPicker(false);
    const today = new Date(new Date().setHours(0, 0, 0, 0));
    if (selected && selected >= today) {
      onDateChange(selected);
    }
  };

  return (
    <View
      style={styles.card}
      accessibilityLabel="Formulaire recherche"
      accessibilityHint="Renseigner ville, date et format"
    >
      {/* === Ville === */}
      <View style={styles.row}>
        <Text style={styles.label}>{t.search.searchCard.city}</Text>
        <TextInput
          style={styles.input}
          placeholder={t.search.searchCard.cityPlaceholder}
          placeholderTextColor="rgba(255,255,255,0.7)"
          value={ville}
          onChangeText={onVilleChange}
          returnKeyType="next"
          accessibilityLabel="Saisir la ville du match"
        />
      </View>

      {/* === Date === */}
      <View style={styles.row}>
        <Text style={styles.label}>{t.search.searchCard.date}</Text>
        <TouchableOpacity
          style={styles.input}
          onPress={() => setShowPicker(true)}
          accessibilityRole="button"
          accessibilityLabel="Choisir la date du match"
        >
          <Text style={styles.inputText}>{date.toLocaleDateString()}</Text>
        </TouchableOpacity>
      </View>

      {/* === DatePicker natif === */}
      <DateTimePickerModal
        isVisible={showPicker}
        mode="date"
        date={date}
        onConfirm={onPickDate}
        onCancel={() => setShowPicker(false)}
        minimumDate={new Date()}
        textColor="#FFFFFF"
        accentColor={theme.colors.accent.default}
      />

      {/* === Format === */}
      <View style={styles.row}>
        <Text style={styles.label}>{t.search.searchCard.format}</Text>
        <View style={styles.grid}>
          {MATCH_FORMATS.map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.chip, format === f && styles.chipActive]}
              onPress={() => onFormatChange(f)}
              accessibilityRole="button"
              accessibilityLabel={`Choisir le format ${f}`}
              accessibilityState={{ selected: format === f }}
            >
              <Text
                style={[styles.chipText, format === f && styles.chipTextActive]}
              >
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* === CTA === */}
      <TouchableOpacity
        style={[styles.cta, disabled && styles.ctaDisabled]}
        onPress={onSubmit}
        disabled={!!disabled}
        accessibilityRole="button"
        accessibilityLabel="Rechercher des matches"
        accessibilityState={{ disabled: !!disabled }}
      >
        <Text style={styles.ctaText}>{t.search.searchCard.searchButton}</Text>
      </TouchableOpacity>
    </View>
  );
}

// === Styles : “verre dépoli” simple (sans lib), lisible sur image ===
const createStyles = (theme: Theme) => StyleSheet.create({
  card: {
    // Fond translucide pour l'effet glass sur l'image
    backgroundColor: "rgba(255,255,255,0.12)",
    borderColor: "rgba(255,255,255,0.35)",
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,

    // Ombre douce (iOS) / elevation (Android)
    shadowColor: theme.colors.shadow.default,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },

  row: { marginBottom: 14 },

  // Textes clairs (lisibles sur fond sombre de l'image)
  label: {
    color: theme.colors.text.inverse,
    opacity: 0.9,
    marginBottom: 6,
    fontWeight: "700",
  },

  input: {
    backgroundColor: "rgba(255,255,255,0.14)",
    color: theme.colors.text.inverse,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
  },
  inputText: {
    color: theme.colors.text.inverse,
    fontWeight: "600",
  },

  datePicker: {
    fontSize: 14,
    color: theme.colors.text.inverse,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
  },

  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },

  chip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
  },
  chipActive: {
    backgroundColor: theme.colors.accent.default,
    borderColor: theme.colors.accent.default,
  },
  chipText: { color: theme.colors.text.inverse, fontWeight: "800" },
  chipTextActive: { color: theme.colors.bg.surface },

  cta: {
    backgroundColor: theme.colors.accent.default,
    borderRadius: 14,
    alignItems: "center",
    paddingVertical: 16,
    marginTop: 6,
  },
  ctaDisabled: { opacity: 0.6 },
  ctaText: { color: theme.colors.bg.surface, fontWeight: "800", fontSize: 16 },
});
