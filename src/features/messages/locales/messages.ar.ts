// messages.ar.ts - الترجمات العربية لميزة الرسائل

import type { MessagesTranslations } from "./messages.types";

export const messagesAr: MessagesTranslations = {
    inbox: {
        title: "المحادثات",
        emptyTitle: "لا توجد محادثات",
        emptySubtitle: "ستظهر محادثاتك مع منظمي المباريات والمشاركين هنا.",
        activeConversations: "المحادثات النشطة",
        newOpportunities: "محادثات جديدة",
    },
    conversation: {
        participants: "المشاركون",
    },
    messages: {
        title: "الرسائل",
        messagePlaceholder: "رسالتك...",
        defaultMessage: "ابدأ المحادثة",
    },
    date: {
        today: "اليوم",
        yesterday: "أمس",
        format: "%s في %s",
    },
};
