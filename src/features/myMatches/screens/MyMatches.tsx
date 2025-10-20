import React, { useEffect, useMemo, useState, useCallback } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { Match } from "../../../data/dto/Match";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { http } from "../../../shared/lib/http";
import { fetchMyMatches, FilterKind } from "../api";
import { palette } from "../../../shared/styles/theme";
import MyMatchCard from "../components/MyMatchCard";
import FilterTabs from "../components/FilterTabs";

export default function MyMatchesHome({ navigation }: any) {
  const [items, setItems] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<number | null>(null);
  const [filter, setFilter] = useState<FilterKind>("created");

  // charge userId (via token) — silencieux si erreur
  const loadUserId = useCallback(async () => {
    // à sortir d'ici
    const token = await AsyncStorage.getItem("authToken");
    if (!token) throw new Error("Session expirée");
    const base64 = token.split(".")[1];
    if (!base64) throw new Error("Token invalide");
    const json = JSON.parse(atob(base64.replace(/-/g, "+").replace(/_/g, "/")));
    const email = json?.sub as string;
    if (!email) throw new Error("Email introuvable dans le token");
    const u = await http.get(`/api/utilisateurs/email/${encodeURIComponent(email)}`);
    setUserId(u.data.id as number);
  }, []);

  // charge la liste selon filtre
  const fetchByFilter = useCallback(async () => {
    if (userId == null) return;
    const data = await fetchMyMatches(userId, filter);
    setItems(data);
  }, [userId, filter]);

  // init user
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        if (userId == null) await loadUserId();
      } catch (e: any) {
        Alert.alert("Erreur", e?.message ?? "Chargement échoué");
      } finally {
        setLoading(false);
      }
    })();
  }, [loadUserId, userId]);

  // refresh quand user/filtre changent
  useEffect(() => {
    (async () => {
      if (userId == null) return;
      try {
        setLoading(true);
        await fetchByFilter();
      } catch (e: any) {
        Alert.alert("Erreur", e?.message ?? "Chargement échoué");
      } finally {
        setLoading(false);
      }
    })();
  }, [userId, filter, fetchByFilter]);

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
