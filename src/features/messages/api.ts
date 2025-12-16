import { http } from "../../shared/lib/http";
import { SendMessageRequest } from "./types";
import { Page } from "../../data/model/Page";
import { Conversation } from "../../data/dto/Conversation";
import { Message } from "../../data/dto/Message";

/**
 * ============================================================================
 * API CLIENT POUR LA FEATURE MESSAGES
 * ============================================================================
 * 
 * Ce module expose toutes les fonctions nécessaires pour interagir avec
 * l'API backend des messages et conversations.
 * 
 * ARCHITECTURE:
 * - Communication REST pour les opérations CRUD (GET, POST)
 * - WebSocket pour la réception en temps réel (géré dans Messages.tsx)
 * 
 * FLUX DE DONNÉES:
 * 1. Envoi de message: POST /api/messages → backend sauvegarde et notifie via WebSocket
 * 2. Récupération: GET /api/messages/conversations/{id} → pagination des messages
 * 3. Création conversation: POST /api/messages/matches/{id} → crée ou récupère la conversation
 */

/**
 * Reconstruit l'URL WebSocket à partir de l'URL de base HTTP.
 *
 * Convertit automatiquement:
 * - http:// → ws://
 * - https:// → wss://
 *
 * @returns L'URL WebSocket complète avec le chemin /api/ws
 *
 * @example
 * baseURL = "https://api.example.com" → "wss://api.example.com/api/ws"
 * baseURL = "http://localhost:8080" → "ws://localhost:8080/api/ws"
 */
export function computeWsUrl(): string {
  const base = http.defaults.baseURL ?? "";
  return base.startsWith("https")
    ? base.replace(/^https/, "wss") + "/api/ws"
    : base.replace(/^http/, "ws") + "/api/ws";
}

/**
 * Wrapper pour les appels axios avec gestion d'erreur standardisée.
 * 
 * Extrait automatiquement le body de la réponse et formate les erreurs
 * de manière cohérente pour le reste de l'application.
 * 
 * @param p Promise retournée par un appel axios
 * @returns Promise résolue avec les données JSON de la réponse
 * @throws Error avec le format "HTTP {status} • {body}" en cas d'erreur
 * 
 * @template T Type de données attendu dans la réponse
 */
export async function axiosJson<T>(p: Promise<any>): Promise<T> {
  try {
    const r = await p;
    return r.data as T;
  } catch (e: any) {
    const s = e?.response?.status;
    const b =
      typeof e?.response?.data === "string"
        ? e.response.data
        : JSON.stringify(e?.response?.data ?? {});
    throw new Error(`HTTP ${s ?? "??"} • ${b}`);
  }
}

/**
 * API client pour les messages et conversations.
 * 
 * Toutes les méthodes retournent des Promises typées et gèrent automatiquement
 * les erreurs HTTP via axiosJson.
 */
export const messagesApi = {
  /**
   * Récupère les messages d'une conversation avec pagination.
   * 
   * Les messages sont retournés par ordre décroissant (plus récents en premier).
   * 
   * @param conversationId ID de la conversation
   * @param page Numéro de page (0-indexé, défaut: 0)
   * @param size Nombre d'éléments par page (défaut: 20)
   * @returns Page paginée contenant les messages
   * 
   * @example
   * const page = await messagesApi.getMessages(123, 0, 20);
   * console.log(page.content); // Array<Message>
   * console.log(page.last); // boolean
   */
  getMessages: (conversationId: number, page = 0, size = 20) =>
    axiosJson<Page<Message>>(http.get(`/api/messages/conversations/${conversationId}`, { params: { page, size } })),

  /**
   * Envoie un nouveau message dans une conversation.
   * 
   * Le backend:
   * 1. Sauvegarde le message en base de données
   * 2. Notifie tous les participants via WebSocket (y compris l'expéditeur)
   * 
   * Note: Le frontend fait un ajout optimiste pour une UX fluide, puis
   * ignore le message WebSocket si déjà présent (déduplication par ID).
   * 
   * @param req Requête contenant l'ID de conversation et le contenu du message
   * @returns Le message créé avec son ID et timestamp
   * 
   * @example
   * const message = await messagesApi.sendMessage({
   *   conversationId: 123,
   *   content: "Salut !"
   * });
   */
  sendMessage: (req: SendMessageRequest) =>
    axiosJson<Message>(http.post("/api/messages", req)),

  /**
   * Crée ou récupère une conversation pour un match donné.
   * 
   * Si une conversation existe déjà pour ce match, elle est retournée.
   * Sinon, une nouvelle conversation est créée avec tous les participants du match.
   * 
   * @param matchId ID du match pour lequel créer/récupérer la conversation
   * @returns La conversation (existante ou nouvellement créée)
   * 
   * @example
   * const conv = await messagesApi.createConversationForMatch(456);
   * navigation.navigate("Messages", { conversationId: conv.id.toString() });
   */
  createConversationForMatch: (matchId: number) =>
    axiosJson<Conversation>(http.post(`/api/messages/matches/${matchId}`)),

  /**
   * Récupère les conversations de l'utilisateur avec le nombre de messages non lus.
   */
  getConversations: () =>
    axiosJson<Conversation[]>(http.get("/api/messages/conversations")),

  /**
   * Marque une conversation comme lue.
   */
  markAsRead: (conversationId: number) =>
    axiosJson<void>(http.post(`/api/messages/conversations/${conversationId}/read`)),

  /**
   * Récupère le nombre total de messages non lus.
   */
  getUnreadCount: () =>
    axiosJson<number>(http.get("/api/messages/unread-count")),
};
