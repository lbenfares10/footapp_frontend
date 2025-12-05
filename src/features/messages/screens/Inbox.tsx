import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "../../../shared/theme/provider";
import { ChatStackParamList } from "../../../app/navigation/types";
import type { Theme } from "../../../shared/theme/types";
import { messagesApi } from "../api";
import { useAuth } from "../../auth/provider/AuthProvider";
import { fetchMyMatches } from "../../myMatches/api";
import { Match } from "../../../data/dto/Match";
import ConversationRow from "../components/ConversationRow";

/**
 * ============================================================================
 * ÉCRAN INBOX - Liste des conversations (matchs) de l'utilisateur
 * ============================================================================
 * 
 * Cet écran affiche la liste de toutes les conversations (matchs) de l'utilisateur (créés et
 * participations) sous forme de conversations potentielles.
 * 
 * FONCTIONNEMENT:
 * 1. Récupère tous les matchs de l'utilisateur (créés + participations)
 * 2. Fusionne et déduplique les matchs (un match peut être à la fois créé et participé)
 * 3. Trie les matchs par date décroissante (plus récents en premier)
 * 4. Affiche chaque match comme une ligne de conversation
 * 5. Au clic sur un match, crée ou récupère la conversation associée
 * 6. Navigue vers l'écran Messages avec l'ID de conversation
 * 
 * NAVIGATION:
 * - Vers: Messages (avec conversationId en paramètre)
 */
export default function Inbox() {
  // ==================== HOOKS ====================
  const navigation = useNavigation<NativeStackNavigationProp<ChatStackParamList>>();
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { user: currentUser } = useAuth();

  // ==================== ÉTATS ====================
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [matches, setMatches] = useState<Match[]>([]);

  // ==================== CHARGEMENT DES MATCHS ====================
  /**
   * Récupère tous les matchs de l'utilisateur (créés + participations)
   * et les fusionne en une seule liste dédupliquée triée par date.
   * 
   * PROCESSUS:
   * 1. Appels API parallèles pour optimiser les performances
   * 2. Fusion des deux listes
   * 3. Déduplication par ID (un match peut être à la fois créé et participé)
   * 4. Tri par date décroissante (plus récents en premier)
   */
  const fetchMatches = useCallback(async () => {
    if (!currentUser) return;

    try {
      // Récupération parallèle des matchs créés et des participations
      const [created, participating] = await Promise.all([
        fetchMyMatches(currentUser.id, "created"),
        fetchMyMatches(currentUser.id, "participating")
      ]);

      // Fusion et déduplication (un match peut être à la fois créé et participé)
      const all = [...created, ...participating];
      const unique = Array.from(new Map(all.map(m => [m.id, m])).values());

      // Tri par date décroissante (plus récents en premier)
      unique.sort((a, b) => new Date(b.dateHeure).getTime() - new Date(a.dateHeure).getTime());

      setMatches(unique);
    } catch (error) {
      console.error("Erreur chargement matchs:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  // ==================== ACTIONS ====================
  /**
   * Rafraîchissement manuel de la liste (pull-to-refresh).
   * 
   * Appelé lorsque l'utilisateur tire vers le bas pour rafraîchir la liste.
   * Réinitialise l'état de chargement et recharge tous les matchs.
   */
  const onRefresh = () => {
    setRefreshing(true);
    fetchMatches();
  };

  /**
   * Gère le clic sur un match pour ouvrir la conversation.
   * 
   * FLUX:
   * 1. Appel API pour créer ou récupérer la conversation du match
   *    - Si la conversation existe déjà → retourne la conversation existante
   *    - Sinon → crée une nouvelle conversation avec tous les participants
   * 2. Navigation vers l'écran Messages avec l'ID de conversation
   * 
   * @param match Le match sélectionné par l'utilisateur
   */
  const onMatchPress = async (match: Match) => {
    try {
      // Crée ou récupère la conversation associée au match
      const conversation = await messagesApi.createConversationForMatch(match.id);

      // Navigation vers l'écran de chat avec la conversation
      navigation.navigate("Messages", { conversationId: conversation.id.toString() });
    } catch (error) {
      console.error("Erreur création conversation:", error);
    }
  };

  // ==================== RENDU ====================
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.accent.default} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <FlatList
        data={matches}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <ConversationRow
            id={item.id.toString()}
            otherDisplayName={`${item.format} - ${item.terrain?.nom || item.terrain?.adresse || "Terrain"}`}
            otherAvatarUrl={"https://img.icons8.com/ios/50/football2.png"}
            lastMessageText={`Le ${new Date(item.dateHeure).toLocaleDateString()} à ${new Date(item.dateHeure).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
            timeLabel=""
            onPress={() => onMatchPress(item)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Aucun match trouvé.</Text>
          </View>
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.text.primary} />
        }
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

// ==================== STYLES ====================
const createStyles = (theme: Theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bg.surface,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: theme.colors.bg.surface,
  },
  listContent: {
    paddingBottom: 20,
  },
  emptyContainer: {
    padding: 40,
    alignItems: "center",
  },
  emptyText: {
    color: theme.colors.text.muted,
    fontSize: 16,
  },
});
