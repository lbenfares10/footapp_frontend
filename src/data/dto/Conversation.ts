import { Message } from "./Message";
import { User } from "./User";

export interface Conversation {
    id: number;
    matchId: number;
    participants: User[];
    lastMessage?: Message;
    updatedAt: string;
    unreadCount?: number;
}
