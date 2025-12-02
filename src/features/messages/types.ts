import { User } from "../../data/dto/User";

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

export interface Conversation {
    id: number;
    participants: User[];
    lastMessage?: Message;
    updatedAt: string;
    unreadCount?: number;
}

export interface SendMessageRequest {
    recipientId?: number;
    conversationId?: number;
    content: string;
}
