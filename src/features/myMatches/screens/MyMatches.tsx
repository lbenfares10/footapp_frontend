import React, { useEffect, useMemo, useState, useCallback } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { Match } from "../../../data/dto/Match";
import { fetchMyMatches, FilterKind } from "../api";
import { palette } from "../../../shared/styles/theme";
import MyMatchCard from "../components/MyMatchCard";
import FilterTabs from "../components/FilterTabs";
import { useAuth } from "../../auth/provider/AuthProvider";

export default function MyMatchesHome({ navigation }: any) {
  const [items, setItems] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterKind>("created");

  const { user } = useAuth();
  const userId = user!.id; 

  // charge la liste selon filtre
  const fetchByFilter = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchMyMatches(userId, filter);
      setItems(data);
    } catch (e: any) {
      const message = e?.response?.data?.message ?? e?.message ?? "Chargement échoué";
      Alert.alert("Erreur", message);
    } finally {
      setLoading(false);
    }
  }, [userId, filter]);

  // refresh quand filter change
  useEffect(() => {
    fetchByFilter();
  }, [fetchByFilter]);

  const renderItem = useCallback(({ item }: { item: Match }) => (
    <MyMatchCard item={item} onDetails={(id) => navigation.navigate("MatchDetails", { id })} />
  ), [navigation]);

  if (loading) {
    return <View style={styles.center}><ActivityIndicator color={palette.primary} /></View>;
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
        ListEmptyComponent={<Text style={styles.empty}>Aucun match pour ce filtre.</Text>}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: palette.background },
  listContent: { padding: 12, paddingBottom: 24 },
  itemSep: { height: 10 },
  empty: { color: palette.text.secondary, textAlign: "center", marginTop: 30 },
});
