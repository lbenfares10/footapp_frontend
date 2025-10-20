// src/screens/Messages.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Client, IMessage } from "@stomp/stompjs";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useIsFocused } from "@react-navigation/native";
import { axiosJson, computeWsUrl } from "../api";
import { http } from "../../../shared/lib/http";
import { palette } from "../../../shared/styles/theme";
import Bubble from "../components/Bubble";
import KeyboardContainer from "../../../shared/ui/containers/KeyboardContainer";
import { getUidFromToken } from "../../../shared/lib/decodeJWT";

// ===== Types (identiques) =====
type MessageDto = {
  id: string;
  conversationId: string;
  senderId: number;
  content: string;
  createdAt: string; // ISO
};

type MsgStatus = 'pending' | 'sent' | 'delivered' | 'read';
type MsgWithStatus = MessageDto & { _status?: MsgStatus };

type ConversationResponse = {
  id: string;
  userA: number;
  userB: number;
  createdAt: string;
};

type ReadState = {
  me: { userId: number; lastReadAt: string | null };
  other: { userId: number; lastReadAt: string | null };
};

type Props = { otherUserId?: number };

// ===== Statuts depuis serveur =====
function applyStatusesFromReadState(
  base: MessageDto[],
  myId: number,
  readState: ReadState | null
): MsgWithStatus[] {
  const otherLast = readState?.other?.lastReadAt ? +new Date(readState.other.lastReadAt) : null;
  return base.map((m) => {
    if (m.senderId !== myId) return { ...m };
    let st: MsgStatus = "delivered";
    if (otherLast && +new Date(m.createdAt) <= otherLast) st = "read";
    return { ...m, _status: st };
  });
}

export default function Messages({ otherUserId = 2 }: Props) {
  const isFocused = useIsFocused();

  // identity
  const [myId, setMyId] = useState<number | null>(null);
  const [loadingId, setLoadingId] = useState(true);
  const [idError, setIdError] = useState<string | null>(null);

  // data
  const [conversation, setConversation] = useState<ConversationResponse | null>(null);
  const [messages, setMessages] = useState<MsgWithStatus[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // input
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  // ws
  const wsUrl = useMemo(() => computeWsUrl(), []);
  const clientRef = useRef<Client | null>(null);
  const listRef = useRef<FlatList<MsgWithStatus>>(null);
  const scrollToBottom = () =>
    requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));

  // 1) jwt->myId (identique, mais via helper)
  useEffect(() => {
    (async () => {
      setLoadingId(true);
      setIdError(null);
      try {
        const token = await AsyncStorage.getItem("authToken");
        const uid = getUidFromToken(token);
        if (uid == null) setIdError("JWT invalide ou sans uid");
        setMyId(uid);
      } catch (e: any) {
        setIdError(e?.message ?? "Erreur lecture JWT");
      } finally {
        setLoadingId(false);
      }
    })();
  }, []);

  // 2) init conversation + history + read-state -> appliquer statuts
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadingData(true);
      setError(null);
      try {
        const conv = await axiosJson<ConversationResponse>(
          http.post("/api/conversations/between", { otherUserId })
        );
        if (cancelled) return;
        setConversation(conv);

        const list = await axiosJson<MessageDto[]>(
          http.get(`/api/conversations/${conv.id}/messages`, { params: { limit: 30 } })
        );
        if (cancelled) return;

        const base = list.slice().sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));

        let withStatus: MsgWithStatus[] = base as MsgWithStatus[];
        try {
          const rs = await axiosJson<ReadState>(http.get(`/api/conversations/${conv.id}/read-state`));
          if (myId != null) withStatus = applyStatusesFromReadState(base, myId, rs);
        } catch {
          if (myId != null) {
            withStatus = base.map((m) =>
              m.senderId === myId ? { ...m, _status: "delivered" as MsgStatus } : (m as MsgWithStatus)
            );
          }
        }

        setMessages(withStatus);
        setTimeout(scrollToBottom, 0);
      } catch (e: any) {
        setError(e.message || "Erreur réseau");
      } finally {
        if (!cancelled) setLoadingData(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otherUserId, myId]);

  // 3) WS: subscribe messages + read receipts (identique)
  useEffect(() => {
    if (!conversation) return;

    const client = new Client({
      webSocketFactory: () => new WebSocket(wsUrl, ["v10.stomp", "v11.stomp", "v12.stomp"]),
      reconnectDelay: 3000,
      forceBinaryWSFrames: true,
      appendMissingNULLonIncoming: true,
      debug: (s) => console.log("[STOMP][Msg]", s),
      onConnect: () => {
        // messages
        client.subscribe(`/topic/conversations.${conversation.id}`, (frame: IMessage) => {
          const msg: MessageDto = JSON.parse(frame.body);
          setMessages((prev) => {
            if (prev.some((m) => m.id === msg.id)) {
              return prev.map((m) =>
                m.id === msg.id && m.senderId === myId ? { ...m, _status: "delivered" as MsgStatus } : m
              );
            }
            const next: MsgWithStatus[] = [
              ...prev,
              { ...msg, _status: msg.senderId === myId ? ("delivered" as MsgStatus) : undefined },
            ];
            next.sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
            return next;
          });
          scrollToBottom();
        });

        // read receipts
        client.subscribe(`/topic/conversations.${conversation.id}.read`, (frame: IMessage) => {
          const payload = JSON.parse(frame.body) as { userId: number; lastReadAt: string };
          if (payload.userId === otherUserId) {
            const lastReadTs = +new Date(payload.lastReadAt);
            setMessages((prev) =>
              prev.map((m) =>
                m.senderId === myId && +new Date(m.createdAt) <= lastReadTs
                  ? { ...m, _status: "read" as MsgStatus }
                  : m
              )
            );
          }
        });
      },
    });

    client.activate();
    clientRef.current = client;
    return () => {
      client.deactivate();
      clientRef.current = null;
    };
  }, [conversation?.id, wsUrl, myId, otherUserId]);

  // 4) Mark read on focus
  useEffect(() => {
    const markRead = async () => {
      if (!isFocused || !conversation) return;
      try { await axiosJson(http.put(`/api/conversations/${conversation.id}/read`)); } catch {}
    };
    markRead();
  }, [isFocused, conversation?.id]);

  // 5) send (optimiste + statut) — logique identique
  const onSend = async () => {
    const content = text.trim();
    if (!content || !conversation || sending || myId == null) return;
    setSending(true);

    const tmpId = `local-${Date.now()}`;
    const optimistic: MsgWithStatus = {
      id: tmpId,
      conversationId: conversation.id,
      senderId: myId,
      content,
      createdAt: new Date().toISOString(),
      _status: "pending",
    };
    setMessages((prev) => [...prev, optimistic]);
    setText("");
    setTimeout(scrollToBottom, 0);

    try {
      const saved = await axiosJson<MessageDto>(
        http.post(`/api/conversations/${conversation.id}/messages`, { content })
      );
      setMessages((prev) => {
        const filtered = prev.filter((m) => m.id !== tmpId);
        const exists = filtered.find((m) => m.id === saved.id);
        if (exists) {
          return filtered.map((m) => (m.id === saved.id ? { ...m, _status: "delivered" as MsgStatus } : m));
        }
        const next: MsgWithStatus[] = [...filtered, { ...saved, _status: "sent" as MsgStatus }];
        next.sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
        return next;
      });
    } catch (e: any) {
      setMessages((prev) => prev.map((m) => (m.id === tmpId ? { ...m, _status: "pending" as MsgStatus } : m)));
      setError(e.message || "Envoi impossible");
    } finally {
      setSending(false);
    }
  };

  // combined states
  const isLoading = loadingId || loadingData;
  const combinedError = idError || error;

  // ===== Render =====
  if (isLoading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color={palette.primary} />
        <Text style={styles.loadingText}>Chargement…</Text>
      </SafeAreaView>
    );
  }
  if (combinedError) {
    return (
      <SafeAreaView style={styles.centerPad}>
        <Text style={styles.error}>{combinedError}</Text>
        <TouchableOpacity
          onPress={() => { setError(null); setLoadingData(true); }}
          style={styles.retry}
        >
          <Text style={styles.retryText}>Réessayer</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
        <Text style={styles.headerSubtitle}>Conversation avec l’utilisateur #{otherUserId}</Text>
      </View>

      {/* Messages */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={({ item }) => (
          <Bubble
            text={item.content}
            time={new Date(item.createdAt).toLocaleTimeString()}
            mine={myId != null && item.senderId === myId}
            status={item._status}
          />
        )}
        contentContainerStyle={styles.listContent}
        onContentSizeChange={scrollToBottom}
      />

      {/* Input */}
      <KeyboardContainer backgroundColor={palette.background} extraOffset={12}>
        <View style={styles.inputBar}>
          <View style={styles.inputWrap}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Écrire un message…"
              placeholderTextColor={palette.text.secondary}
              style={styles.input}
              multiline
              onSubmitEditing={onSend}
              blurOnSubmit={false}
            />
          </View>

          <TouchableOpacity
            onPress={onSend}
            disabled={sending || !text.trim()}
            style={[styles.sendBtn, (sending || !text.trim()) && styles.sendBtnDisabled]}
          >
            <Text style={styles.sendText}>{sending ? "…" : "Envoyer"}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardContainer>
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
  headerTitle: { fontSize: 18, fontWeight: "700", color: palette.text.primary },
  headerSubtitle: { fontSize: 12, color: palette.text.secondary, marginTop: 2 },

  listContent: { paddingTop: 8, paddingBottom: 12 },

  inputBar: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, borderTopWidth: 1, borderTopColor: palette.border },
  inputWrap: { flex: 1, borderWidth: 1, borderColor: palette.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: palette.surface },
  input: { fontSize: 16, color: palette.text.primary },

  sendBtn: { backgroundColor: palette.text.primary, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12 },
  sendBtnDisabled: { backgroundColor: palette.text.secondary },
  sendText: { color: palette.background, fontWeight: "700" },
});
