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
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRoute, RouteProp } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { Client, IFrame, IMessage } from "@stomp/stompjs";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import Bubble from "../components/Bubble";
import { ChatStackParamList } from "../../../app/navigation/types";
import type { Theme } from "../../../shared/theme/types";
import { messagesApi, computeWsUrl } from "../api";
import { useAuth } from "../../auth/provider/AuthProvider";
import { useMessages } from "../provider/MessageProvider";
import KeyboardLayout from "../../../shared/ui/KeyboardLayout";
import { Message } from "../../../data/dto/Message";
import { useToast } from "../../../shared/toast/ToastProvider";
import { parseBackendDate } from "../../../shared/utils/date";

type MessagesRouteProp = RouteProp<ChatStackParamList, "Messages">;

/**
 * ============================================================================
 * ÉCRAN MESSAGES - Conversation en temps réel avec WebSocket
 * ============================================================================
 * 
 * Cet écran affiche une conversation de groupe liée à un match et permet
 * l'envoi/réception de messages en temps réel via WebSocket.
 * 
 * ARCHITECTURE:
 * - Communication REST pour le chargement initial et l'envoi de messages
 * - WebSocket (STOMP) pour la réception en temps réel des nouveaux messages
 * - Ajout optimiste pour une UX fluide (affichage immédiat pour l'expéditeur)
 * - Déduplication par ID pour éviter les doublons
 * 
 * FONCTIONNEMENT:
 * 1. Chargement initial des messages depuis l'API REST (pagination)
 * 2. Connexion WebSocket pour recevoir les nouveaux messages en temps réel
 * 3. Envoi de messages via API REST qui notifie tous les participants via WebSocket
 * 4. Mise à jour instantanée de l'UI pour l'expéditeur et les destinataires
 * 5. Pagination infinie pour charger les messages plus anciens
 * 
 * PARAMÈTRES DE NAVIGATION:
 * - conversationId: ID de la conversation à afficher (obligatoire)
 */
export default function Messages() {
  // ==================== HOOKS ====================
  const route = useRoute<MessagesRouteProp>();
  const { conversationId } = route.params || {};
  const { theme } = useTheme();
  const { t } = useTranslation();
  const toast = useToast();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { user: currentUser, token } = useAuth();
  const { conversations, markConversationAsRead } = useMessages();
  const insets = useSafeAreaInsets();

  // ==================== ÉTATS ====================
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sending, setSending] = useState(false);
  const [inputText, setInputText] = useState("");
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  // Références
  const flatListRef = useRef<FlatList>(null);
  const stompClient = useRef<Client | null>(null);

  // ==================== CHARGEMENT INITIAL DES MESSAGES ====================
  /**
   * Charge la première page des messages (les plus récents) au montage du composant.
   * 
   * Les messages sont chargés depuis l'API REST avec pagination.
   * Les messages sont triés par date décroissante (plus récents en premier).
   * 
   * Dépendances: conversationId, currentUser
   */
  useEffect(() => {
    const init = async () => {
      if (!currentUser || !conversationId) return;

      try {
        setLoading(true);
        const response = await messagesApi.getMessages(Number(conversationId), 0, 20);
        setMessages(response.content);
        setHasMore(!response.last);
        setPage(0);
      } catch (error) {
        toast.error("Erreur chargement messages:" + error);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [conversationId, currentUser]);

  /**
   * Charge la page suivante de messages (pagination infinie).
   * 
   * Appelé automatiquement lorsque l'utilisateur scroll vers le haut
   * (car la liste est inversée). Les nouveaux messages sont ajoutés
   * à la fin de la liste existante.
   * 
   * Conditions:
   * - Il doit y avoir plus de messages à charger (hasMore = true)
   * - Aucun chargement en cours (loadingMore = false)
   * - conversationId doit être défini
   */
  const loadMore = async () => {
    if (!hasMore || loadingMore || !conversationId) return;

    try {
      setLoadingMore(true);
      const nextPage = page + 1;
      const response = await messagesApi.getMessages(Number(conversationId), nextPage, 20);

      setMessages(prev => [...prev, ...response.content]);
      setHasMore(!response.last);
      setPage(nextPage);
    } catch (error) {
      toast.error("Erreur chargement plus de messages:" + error);
    } finally {
      setLoadingMore(false);
    }
  };

  // ==================== CONNEXION WEBSOCKET ====================
  /**
   * 🔴 TEMPS RÉEL: Établit une connexion WebSocket pour recevoir les messages instantanément
   *
   * FLUX:
   * 1. Connexion au serveur WebSocket avec authentification JWT
   * 2. Souscription à /user/queue/messages (canal personnel de l'utilisateur)
   * 3. Réception des messages en temps réel de TOUTES les conversations
   * 4. Filtrage pour n'afficher que les messages de la conversation active
   * 5. Déduplication pour éviter les doublons (message déjà ajouté localement)
   */
  useEffect(() => {
    if (!currentUser || !token) return;

    const wsUrl = computeWsUrl();
    console.log('🔌 [Messages] Connexion WebSocket à:', wsUrl);
    console.log('🔑 Token présent:', token ? 'Oui' : 'Non');

    // Configuration simplifiée du client STOMP
    const client = new Client({
      webSocketFactory: () => new WebSocket(wsUrl, ["v10.stomp", "v11.stomp", "v12.stomp"]),
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      debug: (str) => {
        console.log('🔵 [Messages] STOMP:', str);
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      forceBinaryWSFrames: true,
      appendMissingNULLonIncoming: true,
    });

    // Callback de connexion réussie
    client.onConnect = (frame: IFrame) => {
      console.log('✅ [Messages] Connecté au serveur STOMP');
      console.log('📡 Frame:', frame.command);

      // Souscription au canal personnel de messages
      const subscription = client.subscribe('/user/queue/messages', (message: IMessage) => {
        if (message.body) {
          try {
            const newMessage: Message = JSON.parse(message.body);
            console.log('📨 [Messages] Message WebSocket reçu:', newMessage.id, 'de', newMessage.senderName);

            setMessages((prev) => {
              // 1. Vérification de duplication (message déjà présent)
              const isDuplicate = prev.some(m => m.id === newMessage.id);
              if (isDuplicate) {
                console.log('⚠️ [Messages] Message dupliqué ignoré (ID:', newMessage.id, ')');
                return prev;
              }

              // 2. Filtrage par conversation active
              if (conversationId && newMessage.conversationId !== Number(conversationId)) {
                console.log('ℹ️ [Messages] Message d\'une autre conversation ignoré');
                return prev;
              }

              // 3. Ajout du nouveau message (au début car inverted)
              console.log('✅ [Messages] Nouveau message ajouté via WebSocket');
              return [newMessage, ...prev];
            });
          } catch (error) {
            toast.error('❌ [Messages] Erreur parsing message WebSocket:' + error);
          }
        }
      });

      console.log('✅ [Messages] Souscription active:', subscription.id);
    };

    // Gestion des erreurs
    client.onStompError = (frame: IFrame) => {
      toast.error('❌ [Messages] Erreur STOMP:' + frame.headers['message']);
      toast.error('📄 Body:' + frame.body);
    };

    client.onDisconnect = () => {
      console.log('🔌 [Messages] Déconnecté');
    };

    client.onWebSocketError = (event: any) => {
      toast.error('❌ [Messages] Erreur WebSocket:' + event);
    };

    client.onWebSocketClose = (event: any) => {
      console.log('🔴 [Messages] WebSocket fermé:', event.code, event.reason);
    };

    // Activation
    console.log('🚀 [Messages] Activation...');
    try {
      client.activate();
      stompClient.current = client;
      console.log('✅ [Messages] Client activé');
    } catch (error) {
      toast.error('❌ [Messages] Erreur activation:' + error);
    }

    // Nettoyage
    return () => {
      console.log('🔌 [Messages] Cleanup');
      if (client.active) {
        client.deactivate();
      }
    };
  }, [currentUser, token, conversationId]);

  // ==================== ANIMATIONS CLAVIER ====================
  /**
   * Gère l'animation de la zone de saisie lors de l'ouverture/fermeture du clavier.
   * 
   * Utilise react-native-reanimated pour des animations fluides.
   * La zone de saisie se déplace au-dessus du clavier lorsqu'il s'ouvre.
   */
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

  /**
   * Style animé pour la zone de saisie.
   * 
   * Calcule la position de la zone de saisie en fonction de l'état du clavier:
   * - Clavier ouvert: positionne au-dessus du clavier (keyboardBottom.value + marge)
   * - Clavier fermé: positionne au-dessus de la TabBar (avec safe area insets)
   */
  const animatedInputStyle = useAnimatedStyle(() => {
    return {
      bottom: keyboardBottom.value > 0
        ? keyboardBottom.value + 30   // Au-dessus du clavier
        : (insets.bottom > 0 ? insets.bottom + 15 : 22) + 90, // Position par défaut (au-dessus de la TabBar)
    };
  });

  // ==================== SCROLL ====================
  /**
   * Style animé pour la liste des messages.
   * 
   * Ajuste la marge inférieure de la liste pour qu'elle ne soit pas masquée
   * par la zone de saisie ou le clavier.
   */
  const animatedListStyle = useAnimatedStyle(() => {
    if (keyboardBottom.value > 0) {
      return {
        bottom: keyboardBottom.value + 110,   // Au-dessus du clavier
        marginBottom: 0,
      };
    } else {
      return {
        bottom: 0,
        marginBottom: (insets.bottom > 0 ? insets.bottom + 15 : 22) + 160, // Position par défaut (au-dessus de la TabBar)
      };
    }
  });

  // ==================== ENVOI DE MESSAGE ====================
  /**
   * Envoie un message via l'API REST
   * 
   * FLUX OPTIMISTE (pour UX fluide):
   * 1. Appel API POST /api/messages
   * 2. Le backend sauvegarde le message en BDD et retourne le MessageDTO avec ID
   * 3. Ajout OPTIMISTE du message dans l'UI locale (affichage immédiat pour le sender)
   * 4. Le backend envoie une notification WebSocket à TOUS les participants (y compris le sender)
   * 5. Le handler WebSocket vérifie si le message existe déjà (déduplication par ID)
   *    - Pour le SENDER: message ignoré car déjà ajouté en optimiste (étape 3)
   *    - Pour les AUTRES: message ajouté via WebSocket (affichage temps réel)
   * 
   * Résultat: Pas de duplication grâce à la vérification par ID dans le handler WebSocket
   */
  const sendMessage = async () => {
    if (!inputText.trim() || !currentUser || !conversationId) return;

    setSending(true);
    try {
      // Envoi du message via API REST (conversationId obligatoire)
      const newMessage = await messagesApi.sendMessage({
        conversationId: Number(conversationId),
        content: inputText
      });

      // ✅ MARQUER COMME LU: L'expéditeur ne doit pas voir son propre message comme non lu
      await markConversationAsRead(Number(conversationId));

      // ✅ AJOUT OPTIMISTE: Affichage immédiat pour le sender (UX fluide)
      // Le message sera ignoré quand il reviendra via WebSocket (déduplication par ID)
      // Ajout au début car inverted
      setMessages((prev) => [newMessage, ...prev]);
      setInputText("");
    } catch (error) {
      toast.error("Erreur envoi message:" + error);
    } finally {
      setSending(false);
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
    <KeyboardLayout>
      {/* Liste des messages (inversée pour afficher les plus récents en bas) */}
      <Animated.View style={[{ flex: 1 }, animatedListStyle]}>
        <FlatList
          ref={flatListRef}
          data={messages}
          inverted // Liste inversée: les messages récents en bas, anciens en haut
          onEndReached={loadMore} // Chargement de plus de messages lors du scroll vers le haut
          onEndReachedThreshold={0.3} // Déclenche loadMore à 30% de la fin
          ListFooterComponent={loadingMore ? <ActivityIndicator size="small" color={theme.colors.accent.default} /> : null}
          keyExtractor={(item, index) => item.id ? `msg-${item.id}` : `temp-${index}-${Date.now()}`}
          renderItem={({ item }) => {
            const parsedDate = parseBackendDate(item.sentAt);
            const timeString = parsedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

            console.log('🔍 Message debug après correction:', {
              sentAt: item.sentAt,
              parsedDate: parsedDate,
              localTimeString: timeString,
              utcTimeString: parsedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' }),
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
            });

            return (
              <Bubble
                text={item.content}
                time={timeString}
                mine={item.senderId === currentUser?.id}
                senderName={item.senderName}
                avatarUrl={item.senderAvatar}
                senderId={item.senderId}
              />
            );
          }}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled" // Permet de cliquer sur les messages même avec le clavier ouvert
          keyboardDismissMode="on-drag" // Ferme le clavier lors du scroll
        />
      </Animated.View>

      {/* Zone de saisie flottante (position animée selon l'état du clavier) */}
      <Animated.View style={[styles.inputContainer, animatedInputStyle]}>
        <TextInput
          style={styles.input}
          placeholder={t.messages.messages.messagePlaceholder}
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
          <Ionicons name="send" size={20} color={theme.colors.accent.onAccent} style={{ marginLeft: 2 }} />
        </TouchableOpacity>
      </Animated.View>
    </KeyboardLayout>
  );
}

// ==================== STYLES ====================
const createStyles = (theme: Theme) => StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: theme.colors.bg.surface,
  },
  listContent: {
    paddingVertical: 16,
    paddingHorizontal: 10
  },
  inputContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: theme.colors.bg.elevated,
    shadowColor: theme.colors.shadow.default,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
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
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
});
