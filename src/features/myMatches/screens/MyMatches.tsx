import React, { useMemo, useState, useCallback, useRef } from "react";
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
import { useFocusEffect } from "@react-navigation/native";

export default function MyMatchesHome({ navigation }: any) {
  const [items, setItems] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterKind>("created");

  // cache persistant entre rendus
  const cacheRef = useRef<Record<FilterKind, Match[]>>({
    created: [],
    participating: [],
    requested: [],
  });

  const { user } = useAuth();
  const userId = user!.id;

  const { theme } = useTheme();
  const { t } = useTranslation();
  const toast = useToast();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const fetchByFilter = useCallback(async () => {
    const cache = cacheRef.current;

    // 1) si on a déjà des données pour ce filtre → les afficher instantanément
    const cached = cache[filter];
    if (cached && cached.length > 0) {
      setItems(cached); // l’utilisateur voit quelque chose tout de suite
    }

    // 2) lancer quand même la requête backend pour rafraîchir
    try {
      setLoading(true);
      const data = await fetchMyMatches(userId, filter);
      setItems(data); // remplace par les données fraîches
      cacheRef.current = { ...cache, [filter]: data }; // met à jour le cache
    } catch (e: any) {
      const message = e?.response?.data?.message ?? e?.message ?? t.myMatches.errors.loadingFailed;
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [userId, filter, t]);

  useFocusEffect(
    useCallback(() => {
      fetchByFilter();
    }, [fetchByFilter])
  );

  const renderItem = useCallback(
    ({ item }: { item: Match }) => (
      <MyMatchCard
        item={item}
        onDetails={(id) => navigation.navigate("MatchDetails", { id })}
      />
    ),
    [navigation]
  );

  return (
    <View style={styles.root}>
      <FilterTabs value={filter} onChange={setFilter} />

      {loading && (
        <View style={styles.loadingBar}>
          <ActivityIndicator size="small" color={theme.colors.accent.default} />
        </View>
      )}

      <FlatList
        data={items}
        keyExtractor={(it) => String(it.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.itemSep} />}
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.empty}>
              {t.myMatches.emptyState.noMatches}
            </Text>
          ) : null
        }
        ListFooterComponent={<Text style={{ height: 100 }}>.</Text>}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews
      />
    </View>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: theme.colors.bg.surface },
    center: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.colors.bg.surface,
    },
    listContent: { padding: 12, paddingBottom: 50 },
    itemSep: { height: 10 },
    empty: {
      color: theme.colors.text.secondary,
      textAlign: "center",
      marginTop: 30,
    },
    loadingBar: {
      paddingVertical: 8,
      alignItems: "center",
    },
  });
