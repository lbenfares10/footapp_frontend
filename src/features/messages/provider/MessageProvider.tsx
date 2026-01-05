import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
import { Client, IMessage, IFrame } from "@stomp/stompjs";
import { Message } from "../../../data/dto/Message";
import { Conversation } from "../../../data/dto/Conversation";
import { messagesApi, computeWsUrl } from "../api";
import { useAuth } from "../../auth/provider/AuthProvider";
import { useToast } from "../../../shared/toast/ToastProvider";

/**
 * ============================================================================
 * MESSAGE PROVIDER - Gestion globale des WebSockets et messages
 * ============================================================================
 *
 * Ce provider maintient une connexion WebSocket persistante pour :
 * - Recevoir les messages en temps réel depuis n'importe quel écran
 * - Gérer les compteurs de messages non lus globalement
 * - Fournir un état centralisé pour les conversations
 *
 * ARCHITECTURE:
 * - WebSocket global : connexion persistante indépendante des écrans
 * - État des unread counts : mis à jour en temps réel
 * - Gestion des conversations : cache et synchronisation
 * - Context React : accès partout dans l'app
 */

interface MessageContextType {
    // État des conversations
    conversations: Conversation[];
    unreadTotal: number;

    // Actions
    refreshConversations: () => Promise<void>;
    markConversationAsRead: (conversationId: number) => Promise<void>;
    getConversationUnreadCount: (conversationId: number) => number;

    // État de connexion WebSocket
    isWsConnected: boolean;
}

const MessageContext = createContext<MessageContextType | undefined>(undefined);

export const MessageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // ==================== HOOKS ====================
    const { user: currentUser, token } = useAuth();
    const stompClient = useRef<Client | null>(null);
    const toast = useToast();

    // ==================== ÉTATS ====================
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [unreadTotal, setUnreadTotal] = useState(0);
    const [isWsConnected, setIsWsConnected] = useState(false);

    // ==================== CALCULS ====================
    /**
     * Calcule le nombre total de messages non lus.
     */
    const calculateUnreadTotal = useCallback((convs: Conversation[]) => {
        return convs.reduce((total, conv) => total + (conv.unreadCount || 0), 0);
    }, []);

    /**
     * Récupère le nombre de messages non lus pour une conversation spécifique.
     */
    const getConversationUnreadCount = useCallback((conversationId: number) => {
        const conv = conversations.find(c => c.id === conversationId);
        return conv?.unreadCount || 0;
    }, [conversations]);

    // ==================== CONVERSATIONS ====================
    /**
     * Charge les conversations depuis l'API et met à jour les compteurs.
     */
    const refreshConversations = useCallback(async () => {
        if (!currentUser) return;

        try {
            const convs = await messagesApi.getConversations();
            setConversations(convs);
            setUnreadTotal(calculateUnreadTotal(convs));
        } catch (error) {
            toast.error("Erreur chargement conversations:" + error);
        }
    }, [currentUser, calculateUnreadTotal]);

    /**
     * Marque une conversation comme lue.
     */
    const markConversationAsRead = useCallback(async (conversationId: number) => {
        try {
            await messagesApi.markAsRead(conversationId);

            // Met à jour localement pour UX immédiate
            setConversations(prev =>
                prev.map(conv =>
                    conv.id === conversationId
                        ? { ...conv, unreadCount: 0 }
                        : conv
                )
            );

            // Recalcule le total
            setConversations(current => {
                setUnreadTotal(calculateUnreadTotal(current));
                return current;
            });
        } catch (error) {
            toast.error("Erreur mark as read:" + error);
            // En cas d'erreur, recharge depuis le serveur
            await refreshConversations();
        }
    }, [calculateUnreadTotal, refreshConversations]);

    // ==================== WEBSOCKET ====================
    /**
     * Initialise la connexion WebSocket globale.
     * Cette connexion reste active tant que l'utilisateur est connecté.
     */
    useEffect(() => {
        if (!currentUser || !token) {
            // Déconnecte si l'utilisateur se déconnecte
            if (stompClient.current?.active) {
                stompClient.current.deactivate();
                stompClient.current = null;
                setIsWsConnected(false);
            }
            return;
        }

        const wsUrl = computeWsUrl();
        console.log('🔌 [MessageProvider] Connexion WebSocket globale à:', wsUrl);

        // Configuration du client STOMP
        const client = new Client({
            webSocketFactory: () => new WebSocket(wsUrl, ["v10.stomp", "v11.stomp", "v12.stomp"]),
            connectHeaders: {
                Authorization: `Bearer ${token}`,
            },
            debug: (str) => {
                console.log('🔵 [MessageProvider] STOMP:', str);
            },
            reconnectDelay: 5000,
            heartbeatIncoming: 10000,
            heartbeatOutgoing: 10000,
            forceBinaryWSFrames: true,
            appendMissingNULLonIncoming: true,
        });

        // Callback de connexion réussie
        client.onConnect = (frame: IFrame) => {
            console.log('✅ [MessageProvider] Connecté au serveur STOMP');
            setIsWsConnected(true);

            // Souscription au canal personnel de messages
            const subscription = client.subscribe('/user/queue/messages', (message: IMessage) => {
                if (message.body) {
                    try {
                        const newMessage: Message = JSON.parse(message.body);
                        console.log('📨 [MessageProvider] Nouveau message reçu:', newMessage.id, 'dans conversation', newMessage.conversationId);

                        // Met à jour les conversations avec le nouveau message
                        setConversations(prev => {
                            const updated = prev.map(conv => {
                                if (conv.id === newMessage.conversationId) {
                                    // Incrémente le compteur si ce n'est pas un message de l'utilisateur actuel
                                    const newUnreadCount = newMessage.senderId !== currentUser.id
                                        ? (conv.unreadCount || 0) + 1
                                        : conv.unreadCount || 0;

                                    // Met à jour le dernier message pour permettre le tri en temps réel
                                    return {
                                        ...conv,
                                        unreadCount: newUnreadCount,
                                        lastMessage: newMessage
                                    };
                                }
                                return conv;
                            });

                            // Recalcule le total global
                            setUnreadTotal(calculateUnreadTotal(updated));

                            return updated;
                        });
                    } catch (error) {
                        toast.error('❌ [MessageProvider] Erreur parsing message WebSocket:' + error);
                    }
                }
            });

            console.log('✅ [MessageProvider] Souscription active:', subscription.id);
        };

        // Gestion des erreurs
        client.onStompError = (frame: IFrame) => {
            //toast.error('❌ [MessageProvider] Erreur STOMP:' + frame.headers['message']);
            setIsWsConnected(false);
        };

        client.onDisconnect = () => {
            console.log('🔌 [MessageProvider] Déconnecté');
            setIsWsConnected(false);
        };

        client.onWebSocketError = (event: any) => {
            //toast.error('❌ [MessageProvider] Erreur WebSocket:' + event);
            setIsWsConnected(false);
        };

        client.onWebSocketClose = (event: any) => {
            //console.log('🔴 [MessageProvider] WebSocket fermé:', event.code, event.reason);
            setIsWsConnected(false);
        };

        // Activation
        try {
            client.activate();
            stompClient.current = client;
            console.log('✅ [MessageProvider] Client activé');
        } catch (error) {
            toast.error('❌ [MessageProvider] Erreur activation:' + error);
        }

        // Nettoyage
        return () => {
            console.log('🔌 [MessageProvider] Cleanup');
            if (client.active) {
                client.deactivate();
            }
        };
    }, [currentUser, token, calculateUnreadTotal]);

    // ==================== INITIALISATION ====================
    /**
     * Charge les conversations au démarrage et périodiquement.
     */
    useEffect(() => {
        if (currentUser) {
            refreshConversations();

            // Recharge toutes les 30 secondes pour synchroniser avec le serveur
            const interval = setInterval(() => {
                refreshConversations();
            }, 30000);

            return () => clearInterval(interval);
        }
    }, [currentUser, refreshConversations]);

    // ==================== CONTEXTE ====================
    const contextValue: MessageContextType = {
        conversations,
        unreadTotal,
        refreshConversations,
        markConversationAsRead,
        getConversationUnreadCount,
        isWsConnected,
    };

    return (
        <MessageContext.Provider value={contextValue}>
            {children}
        </MessageContext.Provider>
    );
};

/**
 * Hook pour accéder au contexte des messages.
 * Doit être utilisé dans un composant enfant de MessageProvider.
 */
export const useMessages = () => {
    const context = useContext(MessageContext);
    if (!context) {
        throw new Error("useMessages doit être utilisé dans un MessageProvider");
    }
    return context;
};
