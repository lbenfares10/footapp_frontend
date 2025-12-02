import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Keyboard,
  Platform
} from "react-native";
import { useRoute, RouteProp } from "@react-navigation/native";

// Import des utilitaires et composants
import { useTheme } from "../../../shared/theme/provider";
import Bubble from "../components/Bubble";
import { ChatStackParamList } from "../../../app/navigation/types";
import type { Theme } from "../../../shared/theme/types";
import { messagesApi } from "../api";
import { useAuth } from "../../auth/provider/AuthProvider";
import { Message } from "../types";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import KeyboardLayout from "../../../shared/ui/KeyboardLayout";
import { useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

// --- Types ---
type MessagesRouteProp = RouteProp<ChatStackParamList, "Messages">;

export default function Messages() {
  // --- Hooks ---
  const route = useRoute<MessagesRouteProp>();
  // Paramètres passés via la navigation (ID de la conversation et ID de l'autre utilisateur)
  const { conversationId: initialConversationId, otherUserId } = route.params || {};
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { user: currentUser } = useAuth();
  const insets = useSafeAreaInsets();

  // --- États (State) ---
  const [conversationId, setConversationId] = useState<string | undefined>(initialConversationId);
  const [messages, setMessages] = useState<Message[]>([]); // Liste des messages de la conversation
  const [loading, setLoading] = useState(true); // Indicateur de chargement initial
  const [sending, setSending] = useState(false); // Indicateur d'envoi de message en cours
  const [inputText, setInputText] = useState(""); // Contenu du champ de texte

  const flatListRef = useRef<FlatList>(null); // Référence à la liste pour pouvoir scroller programmatiquement

  // --- Chargement initial ---
  useEffect(() => {
    const init = async () => {
      if (!currentUser) return;

      try {
        // 2. Charger les messages de la conversation depuis l'API
        if (conversationId) {
          const msgs = await messagesApi.getMessages(Number(conversationId));

          // On trie les messages par date (du plus ancien au plus récent) pour l'affichage chronologique
          const sorted = msgs.sort((a, b) =>
            new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime()
          );
          setMessages(sorted);
        } else {
          // Nouvelle conversation, pas de messages
          setMessages([]);
        }
      } catch (error) {
        console.error("Erreur chargement messages:", error);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [conversationId, currentUser]);

  // --- Animations ---

  const keyboardBottom = useSharedValue(0);

  useEffect(() => {
    const show = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      (e) => {
        keyboardBottom.value = withTiming(e.endCoordinates.height, { duration: 250 });
      }
    );

    const hide = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => {
        keyboardBottom.value = withTiming(0, { duration: 250 });
      }
    );

    return () => { show.remove(); hide.remove(); };
  }, []);

  const animatedInputStyle = useAnimatedStyle(() => {
    return {
      bottom: keyboardBottom.value > 0
        ? keyboardBottom.value + 30   // au-dessus du clavier
        : (insets.bottom > 0 ? insets.bottom + 15 : 22) + 22 + 80, // ta position tab bar
    };
  });

  // --- Actions ---

  // Fonction pour envoyer un message
  const sendMessage = async () => {
    // Vérifications de base : texte non vide, utilisateur identifié
    if (!inputText.trim() || !currentUser) return;

    setSending(true); // Active l'état d'envoi (désactive le bouton, etc.)
    try {
      // Appel API POST pour créer le message
      // Si conversationId existe, on l'utilise. Sinon on utilise otherUserId (nouvelle conversation)
      const req = conversationId
        ? { conversationId: Number(conversationId), content: inputText }
        : { recipientId: otherUserId, content: inputText };

      const newMessage = await messagesApi.sendMessage(req);

      // Si c'était une nouvelle conversation, on met à jour l'ID pour les prochains messages
      if (!conversationId) {
        setConversationId(newMessage.conversationId.toString());
      }

      // Ajout du nouveau message à la liste locale des messages
      setMessages((prev) => [...prev, newMessage]);
      setInputText(""); // Vider le champ de saisie

      // Scroll vers le bas pour voir le nouveau message
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);

    } catch (error) {
      console.error("Erreur envoi message:", error);
      // Ici on pourrait afficher une alerte à l'utilisateur
    } finally {
      setSending(false); // Désactive l'état d'envoi
    }
  };

  // --- Rendu (Render) ---

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.accent.default} />
      </View>
    );
  }

  return (
    <KeyboardLayout>
      {/* Liste des messages */}
      <View style={{ flex: 1 }}>
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <Bubble
              text={item.content}
              time={new Date(item.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              mine={item.senderId === currentUser?.id}
              senderName={item.senderName}
              avatarUrl={item.senderAvatar}
            />
          )}
          contentContainerStyle={styles.listContent}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        />
      </View>

      {/* Zone de saisie (Input) - Flottant au-dessus de la TabBar */}
      <Animated.View style={[
        styles.inputContainer,
        animatedInputStyle
      ]}>
        <TextInput
          style={styles.input}
          placeholder="Votre message..."
          placeholderTextColor={theme.colors.text.muted}
          value={inputText}
          onChangeText={setInputText}
          multiline
          returnKeyType="default"
        />
        <TouchableOpacity
          style={[styles.sendButton, (!inputText.trim() || sending) && styles.disabledButton]}
          onPress={sendMessage}
          disabled={!inputText.trim() || sending}
        >
          <Text style={styles.sendButtonText}>Envoyer</Text>
        </TouchableOpacity>
      </Animated.View>
    </KeyboardLayout>
  );
}

// --- Styles ---
const createStyles = (theme: Theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bg.surface,
  },
  safeArea: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: theme.colors.bg.surface,
  },
  listContent: {
    paddingVertical: 16,
    paddingHorizontal: 10,
    paddingBottom: 100,
  },
  inputContainer: {
    position: 'absolute',
    left: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.default,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.elevated,
    shadowColor: theme.isDark ? '#000' : theme.colors.text.primary,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: theme.colors.bg.surface,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 10,
    color: theme.colors.text.primary,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },
  sendButton: {
    backgroundColor: theme.colors.accent.default,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  disabledButton: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: theme.colors.accent.onAccent,
    fontWeight: "600",
  },
});
