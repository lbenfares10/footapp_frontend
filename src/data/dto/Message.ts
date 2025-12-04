export interface Message {
    id: number;
    content: string;
    senderId: number;
    conversationId: number;
    sentAt: string;
    read: boolean;
    senderName?: string;
    senderAvatar?: string;
}