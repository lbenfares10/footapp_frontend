// messages.types.ts - Types pour les traductions de la feature messages

export interface MessagesTranslations {
    inbox: {
        title: string;
        emptyTitle: string;
        emptySubtitle: string;
    };
    conversation: {
        participants: string;
    };
    messages: {
        title: string;
        messagePlaceholder: string;
    };
    date: {
        today: string;
        yesterday: string;
        format: string;
    };
}
