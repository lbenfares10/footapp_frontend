import React, { useMemo, useCallback } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl } from "react-native";
import MyMatchCard from "../components/MyMatchCard";
import FilterTabs from "../components/FilterTabs";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import { useMyMatchesLogic } from "../hooks/useMyMatchesLogic";
import { useFocusEffect } from "@react-navigation/native";

export default function MyMatchesHome({ navigation }: any) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(theme), [theme]);

  // Utiliser le hook personnalisé pour toute la logique
  const { items, loading, loadingMore, filter, setFilter, refresh, loadMore, hasNext, counts } = useMyMatchesLogic();

  // Gestion du focus pour rafraîchir occasionnellement
  useFocusEffect(
    useCallback(() => {
      // Ne rien faire au focus - le cache gère l'affichage
    }, [])
  );

  const handleDetails = useCallback((id: number) => {
    navigation.navigate("MatchDetails", { id });
  }, [navigation]);

  const renderItem = useCallback(
    ({ item }: { item: any }) => (
      <MyMatchCard
        item={item}
        onDetails={handleDetails}
      />
    ),
    [handleDetails]
  );

  return (
    <View style={styles.root}>
      <FilterTabs value={filter} onChange={setFilter} counts={counts} />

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
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.loadingMore}>
              <ActivityIndicator size="small" color={theme.colors.accent.default} />
            </View>
          ) : (
            <Text style={{ height: 100 }}>.</Text>
          )
        }
        onEndReached={hasNext ? loadMore : undefined}
        onEndReachedThreshold={0.5}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={3}
        removeClippedSubviews
        getItemLayout={(data, index) => ({
          length: 180, // hauteur approximative d'une carte
          offset: 180 * index + 10 * index, // + séparation
          index,
        })}
        // Supprimé maintainVisibleContentPosition qui causait les espaces blancs lors du scroll rapide
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refresh}
            colors={[theme.colors.accent.default]}
            tintColor={theme.colors.accent.default}
          />
        }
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
    listContent: { paddingHorizontal: '4%', paddingVertical: 12, paddingBottom: 50 },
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
    loadingMore: {
      paddingVertical: 16,
      alignItems: "center",
    },
  });
