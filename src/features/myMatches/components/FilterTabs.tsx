import React, { useMemo } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import type { FilterKind } from "../api";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";

type Props = {
  value: FilterKind;
  onChange: (f: FilterKind) => void;
  counts: Record<FilterKind, number>;
};

export default function FilterTabs({ value, onChange, counts }: Props) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const Tab = ({ id, label }: { id: FilterKind; label: string }) => (
    <TouchableOpacity onPress={() => onChange(id)} style={[styles.tab, value === id && styles.tabActive]}>
      <Text style={[styles.tabText, value === id && styles.tabTextActive]}>
        {label} {counts[id] > 0 ? `(${counts[id]})` : ""}
      </Text>
    </TouchableOpacity>
  );
  return (
    <View style={styles.tabs}>
      <Tab id="created" label={t.myMatches.filters.created} />
      <Tab id="participating" label={t.myMatches.filters.participating} />
      <Tab id="requested" label={t.myMatches.filters.requested} />
    </View>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  tabs: { flexDirection: "row", gap: 8, paddingHorizontal: 12, paddingTop: 12 },
  tab: {
    flex: 1,
    backgroundColor: theme.colors.bg.surface,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: "center",
  },
  tabActive: { backgroundColor: theme.colors.accent.default, borderColor: theme.colors.accent.default },
  tabText: { color: theme.colors.text.primary, fontWeight: "700" },
  tabTextActive: { color: theme.colors.accent.onAccent },
});
