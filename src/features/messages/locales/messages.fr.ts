// messages.fr.ts - Traductions françaises pour la feature messages

import type { MessagesTranslations } from "./messages.types";

export const messagesFr: MessagesTranslations = {
    inbox: {
        title: "Discussions",
        emptyTitle: "Aucune conversation",
        emptySubtitle: "Vos conversations avec les organisateurs et participants de matchs apparaîtront ici.",
        activeConversations: "Conversations actives",
        newOpportunities: "Nouvelles conversations",
    },
    conversation: {
        participants: "Participants",
    },
    messages: {
        title: "Messages",
        messagePlaceholder: "Votre message...",
        defaultMessage: "Commencer une conversation",
    },
    date: {
        today: "Aujourd'hui",
        yesterday: "Hier",
        format: "Le %s à %s",
    },
};
