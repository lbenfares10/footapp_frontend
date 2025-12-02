import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  TouchableOpacity
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { useTheme } from "../../../shared/theme/provider";
import { formatTime } from "../../../shared/utils/date";
import { ChatStackParamList } from "../../../app/navigation/types";
import type { Theme } from "../../../shared/theme/types";
import { SafeAreaView } from "react-native-safe-area-context";
import { messagesApi } from "../api";
import { useAuth } from "../../auth/provider/AuthProvider";
import { fetchMyMatches } from "../../myMatches/api";
import { Match } from "../../../data/dto/Match";
import ConversationRow from "../components/ConversationRow"; // We can reuse or replace this

export default function Inbox() {
  const navigation = useNavigation<NativeStackNavigationProp<ChatStackParamList>>();
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { user: currentUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [matches, setMatches] = useState<Match[]>([]);

  const fetchMatches = useCallback(async () => {
    if (!currentUser) return;
    try {
      const [created, participating] = await Promise.all([
        fetchMyMatches(currentUser.id, "created"),
        fetchMyMatches(currentUser.id, "participating")
      ]);

      // Merge and deduplicate
      const all = [...created, ...participating];
      const unique = Array.from(new Map(all.map(m => [m.id, m])).values());

      // Sort by date desc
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

  const onRefresh = () => {
    setRefreshing(true);
    fetchMatches();
  };

  const onMatchPress = async (match: Match) => {
    try {
      const conversation = await messagesApi.createConversationForMatch(match.id);
      navigation.navigate("Messages", { conversationId: conversation.id.toString() });
    } catch (error) {
      console.error("Erreur création conversation:", error);
    }
  };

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
            otherAvatarUrl={"https://img.icons8.com/ios/50/football2.png"} // Placeholder or terrain image
            lastMessageText={`Le ${new Date(item.dateHeure).toLocaleDateString()} à ${new Date(item.dateHeure).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
            timeLabel=""
            unreadCount={0} // We don't have this info yet without fetching conversations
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
