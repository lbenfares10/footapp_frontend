// messages.types.ts - Types pour les traductions de la feature messages

export interface MessagesTranslations {
    inbox: {
        title: string;
        emptyTitle: string;
        emptySubtitle: string;
        activeConversations: string;
        newOpportunities: string;
    };
    conversation: {
        participants: string;
    };
    messages: {
        title: string;
        messagePlaceholder: string;
        defaultMessage: string;
    };
    date: {
        today: string;
        yesterday: string;
        format: string;
    };
}
