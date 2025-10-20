// src/screens/Inbox.tsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { Client, IMessage } from "@stomp/stompjs";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { axiosJson, computeWsUrl } from "../api";
import { http } from "../../../shared/lib/http";
import SuggestionItem from "../components/SuggestionItem";
import ConversationRow from "../components/ConversationRow";
import { formatTime } from "../../../shared/utils/date";
import { palette } from "../../../shared/styles/theme";
import { ChatStackParamList } from "../../../app/navigation/types";

type UserLite = { id: number; displayName: string; avatarUrl: string };
type LastMessage = { content: string; createdAt: string } | null;
type ConversationItem = { id: string; other: UserLite; lastMessage: LastMessage; unreadCount: number };

export default function Inbox() {
  const chatNav = useNavigation<NativeStackNavigationProp<ChatStackParamList>>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<UserLite[]>([]);
  const [conversations, setConversations] = useState<ConversationItem[]>([]);

  const wsUrl = useMemo(() => computeWsUrl(), []);
  const clientRef = useRef<Client | null>(null);
  const subscriptionsRef = useRef<Record<string, () => void>>({}); // conversationId -> unsubscribe

  const sortConvs = useCallback((list: ConversationItem[]) => {
    return list.slice().sort((a, b) => {
      const ta = a.lastMessage?.createdAt ? +new Date(a.lastMessage.createdAt) : 0;
      const tb = b.lastMessage?.createdAt ? +new Date(b.lastMessage.createdAt) : 0;
      return tb - ta;
    });
  }, []);

  const loadAll = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const [sug, conv] = await Promise.all([
        axiosJson<UserLite[]>(http.get("/api/people/suggestions", { params: { limit: 20 } })),
        axiosJson<ConversationItem[]>(
          http.get("/api/conversations/overview", { params: { page: 0, size: 50 } })
        ),
      ]);
      setSuggestions(sug);
      setConversations(sortConvs(conv));
    } catch (e: any) {
      setError(e.message || "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, [sortConvs]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadAll();
    } finally {
      setRefreshing(false);
    }
  }, [loadAll]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // WS client lifecycle
  useEffect(() => {
    const client = new Client({
      webSocketFactory: () =>
        new WebSocket(wsUrl, ["v10.stomp", "v11.stomp", "v12.stomp"]),
      reconnectDelay: 3000,
      forceBinaryWSFrames: true,
      appendMissingNULLonIncoming: true,
      debug: (s) => console.log("[STOMP][Inbox]", s),
      onConnect: () => {
        subscriptionsRef.current = {};
        conversations.forEach((c) => {
          const sub = client.subscribe(`/topic/conversations.${c.id}`, (frame: IMessage) => {
            const msg = JSON.parse(frame.body) as {
              id: string;
              conversationId: string;
              senderId: number;
              content: string;
              createdAt: string;
            };
            setConversations((prev) => {
              const idx = prev.findIndex((x) => x.id === c.id);
              if (idx < 0) return prev;
              const conv = prev[idx];
              const isFromOther = msg.senderId === conv.other.id;
              const updated: ConversationItem = {
                ...conv,
                lastMessage: { content: msg.content, createdAt: msg.createdAt },
                unreadCount: isFromOther ? conv.unreadCount + 1 : conv.unreadCount,
              };
              const next = prev.slice();
              next.splice(idx, 1);
              return sortConvs([updated, ...next]);
            });
          });
          subscriptionsRef.current[c.id] = () => sub.unsubscribe();
        });
      },
    });

    client.activate();
    clientRef.current = client;
    return () => {
      client.deactivate();
      clientRef.current = null;
      subscriptionsRef.current = {};
    };
  }, [wsUrl, conversations, sortConvs]);

  // (Re)subscribe quand la liste de conversations change (même logique)
  useEffect(() => {
    const client = clientRef.current;
    if (!client || !client.connected) return;

    Object.values(subscriptionsRef.current).forEach((unsub) => unsub && unsub());
    subscriptionsRef.current = {};

    conversations.forEach((c) => {
      const sub = client.subscribe(`/topic/conversations.${c.id}`, (frame: IMessage) => {
        const msg = JSON.parse(frame.body) as {
          id: string;
          conversationId: string;
          senderId: number;
          content: string;
          createdAt: string;
        };
        setConversations((prev) => {
          const idx = prev.findIndex((x) => x.id === c.id);
          if (idx < 0) return prev;
          const conv = prev[idx];
          const isFromOther = msg.senderId === conv.other.id;
          const updated: ConversationItem = {
            ...conv,
            lastMessage: { content: msg.content, createdAt: msg.createdAt },
            unreadCount: isFromOther ? conv.unreadCount + 1 : conv.unreadCount,
          };
          const next = prev.slice();
          next.splice(idx, 1);
          return sortConvs([updated, ...next]);
        });
      });
      subscriptionsRef.current[c.id] = () => sub.unsubscribe();
    });

    return () => {
      Object.values(subscriptionsRef.current).forEach((unsub) => unsub && unsub());
      subscriptionsRef.current = {};
    };
  }, [conversations, sortConvs]);

  const startConversation = useCallback(
    async (user: UserLite) => {
      setSuggestions((prev) => prev.filter((u) => u.id !== user.id));
      try {
        const conv = await axiosJson<{ id: string; userA: number; userB: number; createdAt: string }>(
          http.post("/api/conversations/between", { otherUserId: user.id })
        );
        setConversations((prev) =>
          prev.some((c) => c.id === conv.id)
            ? prev
            : sortConvs([{ id: conv.id, other: user, lastMessage: null, unreadCount: 0 }, ...prev])
        );
        chatNav.navigate("Messages", { otherUserId: user.id, conversationId: conv.id });
      } catch (e: any) {
        setSuggestions((prev) => [...prev, user]);
        setError(e.message || "Erreur lors de la création de la conversation");
      }
    },
    [chatNav, sortConvs]
  );

  const openConversation = useCallback(
    (c: ConversationItem) => {
      chatNav.navigate("Messages", { otherUserId: c.other.id, conversationId: c.id });
    },
    [chatNav]
  );

  const renderSuggestion = ({ item }: { item: UserLite }) => (
    <SuggestionItem
      id={item.id}
      displayName={item.displayName}
      avatarUrl={item.avatarUrl}
      onPress={() => startConversation(item)}
    />
  );

  const renderConversation = ({ item }: { item: ConversationItem }) => (
    <ConversationRow
      id={item.id}
      otherDisplayName={item.other.displayName}
      otherAvatarUrl={item.other.avatarUrl}
      lastMessageText={item.lastMessage?.content ?? null}
      lastMessageAt={item.lastMessage?.createdAt ?? null}
      unreadCount={item.unreadCount}
      timeLabel={formatTime(item.lastMessage?.createdAt ?? null)}
      onPress={() => openConversation(item)}
    />
  );

  // --- rendu ---

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color={palette.primary} />
        <Text style={styles.loadingText}>Chargement…</Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.centerPad}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity onPress={loadAll} style={styles.retry}>
          <Text style={styles.retryText}>Réessayer</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>Discussions</Text>
        <Text style={styles.subtitle}>Démarre une nouvelle conversation 👇</Text>
      </View>

      <View style={styles.suggestions}>
        <FlatList
          data={suggestions}
          keyExtractor={(u) => String(u.id)}
          renderItem={renderSuggestion}
          horizontal
          contentContainerStyle={styles.suggestionsContent}
          showsHorizontalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.suggestionsEmpty}>
              <Text style={styles.muted}>Aucune suggestion</Text>
            </View>
          }
        />
      </View>

      <FlatList
        data={conversations}
        keyExtractor={(c) => c.id}
        renderItem={renderConversation}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.text.primary} />
        }
        ListEmptyComponent={
          <View style={styles.convEmpty}>
            <Text style={styles.muted}>Aucune conversation</Text>
          </View>
        }
        contentContainerStyle={styles.convContent}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.background },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: palette.background },
  centerPad: { flex: 1, alignItems: "center", justifyContent: "center", padding: 16, backgroundColor: palette.background },
  loadingText: { marginTop: 8, color: palette.text.secondary },
  error: { marginBottom: 12, textAlign: "center", color: palette.danger },

  retry: { backgroundColor: palette.text.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  retryText: { color: palette.background, fontWeight: "600" },

  header: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: palette.border },
  title: { fontSize: 20, fontWeight: "800", color: palette.text.primary },
  subtitle: { fontSize: 12, color: palette.text.secondary, marginTop: 2 },

  suggestions: { paddingVertical: 10 },
  suggestionsContent: { paddingHorizontal: 16 },
  suggestionsEmpty: { paddingHorizontal: 16 },
  muted: { color: palette.text.secondary },

  convContent: { paddingVertical: 6 },
  convEmpty: { alignItems: "center", marginTop: 40 },
});
