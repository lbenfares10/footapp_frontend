export interface Message {
    id: number;
    content: string;
    senderId: number;
    conversationId: number;
    sentAt: string;
    senderName?: string;
    senderAvatar?: string;
}