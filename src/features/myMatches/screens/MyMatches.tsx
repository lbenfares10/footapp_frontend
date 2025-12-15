import React, { useEffect, useMemo, useState, useCallback } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { Match } from "../../../data/dto/Match";
import { fetchMyMatches, FilterKind } from "../api";
import MyMatchCard from "../components/MyMatchCard";
import FilterTabs from "../components/FilterTabs";
import { useAuth } from "../../auth/provider/AuthProvider";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import { useToast } from "../../../shared/toast/ToastProvider";

export default function MyMatchesHome({ navigation }: any) {
  const [items, setItems] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterKind>("created");

  const { user } = useAuth();
  const userId = user!.id;

  const { theme } = useTheme();
  const { t } = useTranslation();
  const toast = useToast();
  const styles = useMemo(() => createStyles(theme), [theme]);

  // charge la liste selon filtre
  const fetchByFilter = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchMyMatches(userId, filter);
      setItems(data);
    } catch (e: any) {
      const message = e?.response?.data?.message ?? e?.message ?? t.myMatches.errors.loadingFailed;
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [userId, filter, t]);

  // refresh quand filter change
  useEffect(() => {
    fetchByFilter();
  }, [fetchByFilter]);

  const renderItem = useCallback(({ item }: { item: Match }) => (
    <MyMatchCard item={item} onDetails={(id) => navigation.navigate("MatchDetails", { id })} />
  ), [navigation]);

  if (loading) {
    return <View style={styles.center}><ActivityIndicator color={theme.colors.accent.default} /></View>;
  }

  return (
    <View style={styles.root}>
      <FilterTabs value={filter} onChange={setFilter} />
      <FlatList
        data={items}
        keyExtractor={(it, index) => `${it?.id ?? "x"}-${index}`}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.itemSep} />}
        ListEmptyComponent={<Text style={styles.empty}>{t.myMatches.emptyState.noMatches}</Text>}
        ListFooterComponent={<Text style={{ height: 100 }}>.</Text>}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews
      />
    </View>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.colors.bg.surface },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: theme.colors.bg.surface },
  listContent: { padding: 12, paddingBottom: 50 },
  itemSep: { height: 10 },
  empty: { color: theme.colors.text.secondary, textAlign: "center", marginTop: 30 },
});
