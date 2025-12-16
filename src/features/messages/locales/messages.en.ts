// messages.en.ts - English translations for the messages feature

import type { MessagesTranslations } from "./messages.types";

export const messagesEn: MessagesTranslations = {
    inbox: {
        title: "Inbox",
        emptyTitle: "No conversations",
        emptySubtitle: "Your conversations with match organizers and participants will appear here.",
        activeConversations: "Active Conversations",
        newOpportunities: "New Conversations",
    },
    conversation: {
        participants: "Participants",
    },
    messages: {
        title: "Messages",
        messagePlaceholder: "Your message...",
        defaultMessage: "Start a conversation",
    },
    date: {
        today: "Today",
        yesterday: "Yesterday",
        format: "%s at %s",
    },
};
