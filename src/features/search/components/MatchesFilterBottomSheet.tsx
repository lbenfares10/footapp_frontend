import React, { useCallback, useMemo, forwardRef } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";

type Props = {
  theme: Theme;
  maxPrice: number | null;
  minFreeSpots: number | null;
  radiusKm: number;
  onChangeMaxPrice: (value: number | null) => void;
  onChangeMinFreeSpots: (value: number | null) => void;
  onChangeRadiusKm: (value: number) => void;
  onApply: () => void;
};

export const MatchesFilterBottomSheet = forwardRef<BottomSheet, Props>(
  (
    {
      theme,
      maxPrice,
      minFreeSpots,
      radiusKm,
      onChangeMaxPrice,
      onChangeMinFreeSpots,
      onChangeRadiusKm,
      onApply,
    },
    ref
  ) => {
    const { t } = useTranslation();
    const snapPoints = useMemo(() => ["70%"], []);
    const styles = useMemo(() => createStyles(theme), [theme]);

    const handleApply = useCallback(() => {
      onApply();
    }, [onApply]);

    return (
      <BottomSheet
        ref={ref}
        index={-1} // fermé au départ
        snapPoints={snapPoints}
        enablePanDownToClose // swipe vers le bas => fermeture (index -1)
      >
        <BottomSheetView style={styles.content}>
          <Text style={styles.title}>{t.search.filters.title}</Text>

          <View style={styles.section}>
            <Text style={styles.label}>{t.search.filters.radius}</Text>
            <View style={styles.chipsRow}>
              {[3, 10, 25, 50].map((value) => {
                const isSelected = radiusKm === value;
                return (
                  <Pressable
                    key={value}
                    style={[styles.chip, isSelected && styles.chipSelected]}
                    onPress={() => onChangeRadiusKm(value)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        isSelected && styles.chipTextSelected,
                      ]}
                    >
                      {value}{t.search.filters.km}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>{t.search.filters.maxPrice}</Text>
            <View style={styles.chipsRow}>
              {[null, 0, 5, 10, 20].map((value, idx) => {
                const isSelected = maxPrice === value;
                const label =
                  value === null
                    ? t.search.filters.allPrices
                    : value === 0
                      ? t.search.filters.free
                      : `${value}`;
                return (
                  <Pressable
                    key={idx}
                    style={[styles.chip, isSelected && styles.chipSelected]}
                    onPress={() => onChangeMaxPrice(value)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        isSelected && styles.chipTextSelected,
                      ]}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>{t.search.filters.minSpots}</Text>
            <View style={styles.chipsRow}>
              {[null, 1, 2, 4].map((value, idx) => {
                const isSelected = minFreeSpots === value;
                const label = value === null ? t.search.filters.anySpots : `${t.search.filters.atLeast} ${value}`;
                return (
                  <Pressable
                    key={idx}
                    style={[styles.chip, isSelected && styles.chipSelected]}
                    onPress={() => onChangeMinFreeSpots(value)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        isSelected && styles.chipTextSelected,
                      ]}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Pressable style={styles.applyBtn} onPress={handleApply}>
            <Text style={styles.applyText}>{t.search.filters.apply}</Text>
          </Pressable>
        </BottomSheetView>
      </BottomSheet>
    );
  }
);

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    content: {
      flex: 1,
      padding: 16,
      paddingBottom : "35%",
      backgroundColor: theme.colors.bg.surface,
    },
    title: {
      fontSize: 18,
      fontWeight: "700",
      marginBottom: 16,
      color: theme.colors.text.primary,
    },
    section: { marginBottom: 16 },
    label: {
      fontSize: 14,
      fontWeight: "600",
      marginBottom: 8,
      color: theme.colors.text.primary,
    },
    chipsRow: { flexDirection: "row", flexWrap: "wrap" },
    chip: {
      paddingHorizontal: 8,
      paddingVertical: 6,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.colors.border?.default ?? "#ccc",
      marginRight: 8,
      marginBottom: 8,
      backgroundColor: theme.colors.bg.surface,
    },
    chipSelected: {
      backgroundColor: theme.colors.accent.default,
      borderColor: theme.colors.accent.default,
    },
    chipText: { fontSize: 13, color: theme.colors.text.primary },
    chipTextSelected: { color: theme.colors.text.inverse },
    applyBtn: {
      marginTop: 8,
      backgroundColor: theme.colors.accent.default,
      borderRadius: 8,
      paddingVertical: 10,
      alignItems: "center",
    },
    applyText: {
      color: theme.colors.text.inverse,
      fontWeight: "600",
    },
  });
