// messages.en.ts - English translations for the messages feature

import type { MessagesTranslations } from "./messages.types";

export const messagesEn: MessagesTranslations = {
    inbox: {
        title: "Inbox",
        emptyTitle: "No conversations",
        emptySubtitle: "Your conversations with match organizers and participants will appear here.",
    },
    conversation: {
        participants: "Participants",
    },
    messages: {
        title: "Messages",
        messagePlaceholder: "Your message...",
    },
    date: {
        today: "Today",
        yesterday: "Yesterday",
        format: "%s at %s",
    },
};
