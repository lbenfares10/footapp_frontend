import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  SectionList,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import { formatMessageDate } from "../../../shared/utils/date";
import { ChatStackParamList } from "../../../app/navigation/types";
import type { Theme } from "../../../shared/theme/types";
import { messagesApi } from "../api";
import { useAuth } from "../../auth/provider/AuthProvider";
import { useMessages } from "../provider/MessageProvider";
import { fetchAllMyMatches } from "../../myMatches/api";
import { InboxMatch } from "../../../data/dto/InboxMatch";
import ConversationRow from "../components/ConversationRow";
import { useToast } from "../../../shared/toast/ToastProvider";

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
 * 3. Trie les matchs par activité décroissante : conversations avec messages récents en premier, puis celles sans messages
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
  const { t } = useTranslation();
  const toast = useToast();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { user: currentUser } = useAuth();
  const { conversations, refreshConversations, markConversationAsRead } = useMessages();

  // ==================== ÉTATS ====================
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [matches, setMatches] = useState<InboxMatch[]>([]);
  const [newConversationsCollapsed, setNewConversationsCollapsed] = useState(true);

  // ==================== SÉPARATION DES CONVERSATIONS ====================
  /**
   * Sépare les matchs en deux sections : conversations actives et nouvelles opportunités.
   * Trie chaque section par date décroissante.
   */
  const sectionsData = useMemo(() => {
    const activeConversations: InboxMatch[] = [];
    const newConversations: InboxMatch[] = [];

    // Séparer les matchs selon s'ils ont des messages
    matches.forEach(match => {
      const conversation = conversations.find(conv => conv.matchId === match.id);
      const hasMessages = !!(conversation?.lastMessage);

      if (hasMessages) {
        activeConversations.push(match);
      } else {
        newConversations.push(match);
      }
    });

    // Trier chaque section par date décroissante
    const sortByDate = (a: InboxMatch, b: InboxMatch) => {
      const convA = conversations.find(conv => conv.matchId === a.id);
      const convB = conversations.find(conv => conv.matchId === b.id);
      const dateA = convA?.lastMessage?.sentAt || convA?.updatedAt || a.dateHeure;
      const dateB = convB?.lastMessage?.sentAt || convB?.updatedAt || b.dateHeure;
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    };

    activeConversations.sort(sortByDate);
    newConversations.sort(sortByDate);

    // Créer les sections pour SectionList
    const sections = [
      {
        title: 'active',
        displayTitle: t.messages.inbox.activeConversations,
        data: activeConversations,
        count: activeConversations.length,
        collapsible: false,
      },
      {
        title: 'new',
        displayTitle: t.messages.inbox.newOpportunities,
        data: newConversationsCollapsed ? [] : newConversations,
        fullData: newConversations,
        count: newConversations.length,
        collapsible: true,
      },
    ];

    return sections;
  }, [matches, conversations, newConversationsCollapsed, t]);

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
        fetchAllMyMatches(currentUser.id, "created"),
        fetchAllMyMatches(currentUser.id, "participating")
      ]);

      // Fusion et déduplication (un match peut être à la fois créé et participé)
      const all = [...created, ...participating];
      const unique = Array.from(new Map(all.map(m => [m.id, m])).values());

      setMatches(unique);
    } catch (error) {
      toast.error("Erreur chargement matchs:" + error);
    } finally {
      // Ne pas mettre loading à false ici car on peut être appelé depuis l'initialisation
      // qui gère plusieurs appels en parallèle
      // Ne pas mettre refreshing à false ici car on peut être appelé depuis onRefresh
      // qui gère plusieurs appels en parallèle
    }
  }, [currentUser]);

  useEffect(() => {
    const init = async () => {
      try {
        await Promise.all([
          fetchMatches(),
          refreshConversations()
        ]);
      } finally {
        // S'assurer que loading est bien mis à false après l'initialisation
        setLoading(false);
      }
    };
    init();
  }, [fetchMatches, refreshConversations]);

  // ==================== ACTIONS ====================
  /**
   * Rafraîchissement manuel de la liste (pull-to-refresh).
   *
   * Appelé lorsque l'utilisateur tire vers le bas pour rafraîchir la liste.
   * Recharge les matchs ET les conversations pour synchroniser les unread counts.
   */
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        fetchMatches(),
        refreshConversations()
      ]);
    } finally {
      setRefreshing(false);
    }
  };

  /**
   * Gère le clic sur un match pour ouvrir la conversation.
   *
   * FLUX:
   * 1. Appel API pour créer ou récupérer la conversation du match
   *    - Si la conversation existe déjà → retourne la conversation existante
   *    - Sinon → crée une nouvelle conversation avec tous les participants
   * 2. Marque la conversation comme lue (remet le compteur à zéro)
   * 3. Met à jour le cache des conversations pour reclasser automatiquement
   * 4. Navigation vers l'écran Messages avec l'ID de conversation
   *
   * @param match Le match sélectionné par l'utilisateur
   */
  const onMatchPress = async (match: InboxMatch) => {
    try {
      // Crée ou récupère la conversation associée au match
      const conversation = await messagesApi.createConversationForMatch(match.id);

      // Marque la conversation comme lue pour remettre le compteur à zéro
      await markConversationAsRead(conversation.id);

      // Met à jour le cache des conversations pour reclasser automatiquement
      // la nouvelle conversation dans la section "Conversations actives"
      await refreshConversations();

      // Navigation vers l'écran de chat avec la conversation
      navigation.navigate("Messages", { conversationId: conversation.id.toString() });
    } catch (error) {
      toast.error("Erreur création conversation:" + error);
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

  /**
   * Rend un header de section élégant avec icône, titre, compteur et bouton de pliage.
   */
  const renderSectionHeader = ({ section }: { section: typeof sectionsData[0] }) => (
    <TouchableOpacity
      style={styles.sectionHeader}
      onPress={() => section.collapsible && setNewConversationsCollapsed(!newConversationsCollapsed)}
      disabled={!section.collapsible}
    >
      <View style={styles.sectionHeaderContent}>
        <View style={styles.sectionTitleContainer}>
          <Ionicons
            name={section.title === 'active' ? 'chatbubbles' : 'add-circle'}
            size={20}
            color={theme.colors.accent.default}
            style={styles.sectionIcon}
          />
          <Text style={styles.sectionTitle}>{section.displayTitle}</Text>
        </View>
        <View style={styles.sectionMeta}>
          <Text style={styles.sectionCount}>({section.count})</Text>
          {section.collapsible && (
            <Ionicons
              name={newConversationsCollapsed ? "chevron-down" : "chevron-up"}
              size={20}
              color={theme.colors.text.secondary}
              style={{ marginLeft: 8 }}
            />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  /**
   * Rend un élément de conversation dans une section.
   */
  const renderItem = ({ item }: { item: InboxMatch }) => {
    // Trouver la conversation associée à ce match via matchId
    const conversation = conversations.find(conv => conv.matchId === item.id);

    // Utiliser la date du dernier message, ou la date du match comme fallback
    const lastActivityDate = conversation?.lastMessage?.sentAt || conversation?.updatedAt || "";
    const timeLabel = formatMessageDate(lastActivityDate, t.messages.date);

    // Afficher le contenu du dernier message ou un message par défaut
    const lastMessageText = conversation?.lastMessage?.content || t.messages.messages.defaultMessage;

    return (
      <ConversationRow
        id={item.id.toString()}
        otherDisplayName={`${item.format} - ${item.terrain?.nom || item.terrain?.adresse || "Terrain"}`}
        participantCount={item.participants?.length || 0}
        participants={item.participants}
        lastMessageText={lastMessageText}
        timeLabel={timeLabel}
        unreadCount={conversation?.unreadCount || 0}
        onPress={() => onMatchPress(item)}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <SectionList
        sections={sectionsData}
        keyExtractor={(item) => item.id.toString()}
        renderSectionHeader={renderSectionHeader}
        renderItem={renderItem}
        ListFooterComponent={<View style={{ height: 150 }} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>{t.messages.inbox.emptyTitle}</Text>
            <Text style={styles.emptySubtitle}>
              {t.messages.inbox.emptySubtitle}
            </Text>
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.accent.default]}
            tintColor={theme.colors.accent.default}
          />
        }
        contentContainerStyle={matches.length === 0 ? styles.emptyListContent : styles.listContent}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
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
    paddingTop: 0,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingBottom: 20,
  },
  emptyContainer: {
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: theme.colors.text.primary,
    marginBottom: 8,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    textAlign: "center",
    lineHeight: 22,
  },
  sectionHeader: {
    backgroundColor: theme.colors.bg.surface,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.default,
  },
  sectionHeaderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sectionIcon: {
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  sectionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionCount: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
});
