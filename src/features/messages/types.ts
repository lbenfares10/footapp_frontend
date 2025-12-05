/**
 * ============================================================================
 * TYPES POUR LA FEATURE MESSAGES
 * ============================================================================
 * 
 * Définit les interfaces TypeScript utilisées pour la communication
 * avec l'API backend des messages.
 */

/**
 * Requête pour envoyer un nouveau message dans une conversation.
 * 
 * @property conversationId ID de la conversation dans laquelle envoyer le message
 * @property content Contenu textuel du message (non vide)
 */
export interface SendMessageRequest {
    conversationId: number;
    content: string;
}
