// types.ts - Types pour l'internationalisation

export type Language = "Français" | "English" | "العربية";
export type LanguageCode = "fr" | "en" | "ar";

// Mapping entre les noms affichés et les codes ISO
export const LANGUAGE_MAP: Record<Language, LanguageCode> = {
    "Français": "fr",
    "English": "en",
    "العربية": "ar",
};

export const LANGUAGE_REVERSE_MAP: Record<LanguageCode, Language> = {
    "fr": "Français",
    "en": "English",
    "ar": "العربية",
};

// Langues qui utilisent l'écriture RTL (Right-To-Left)
export const RTL_LANGUAGES: LanguageCode[] = ["ar"];

// Fonction utilitaire pour détecter si une langue est RTL
export const isRTLLanguage = (lang: LanguageCode): boolean =>
    RTL_LANGUAGES.includes(lang);

// Type pour les traductions communes (partagées dans toute l'app)
export interface CommonTranslations {
    common: {
        submit: string;
        cancel: string;
        save: string;
        delete: string;
        edit: string;
        confirm: string;
        back: string;
        next: string;
        loading: string;
        error: string;
        success: string;
        retry: string;
        yes: string;
        no: string;
        or: string;
        search: string;
        filter: string;
        open: string;
        close: string;
        optional: string;
        required: string;
    };
    errors: {
        network: string;
        generic: string;
        loadFailed: string;
        saveFailed: string;
        unauthorized: string;
        unexpected: string;
        tryAgain: string;
        offline: string;
    };
    niveaux: {
        0: string; // Débutant / Beginner
        1: string; // Intermédiaire / Intermediate
        2: string; // Avancé / Advanced
    };
    positions: {
        0: string; // Gardien / Goalkeeper
        1: string; // Défenseur / Defender
        2: string; // Milieu / Midfielder
        3: string; // Attaquant / Forward
    };
    date: {
        now: string;
        justNow: string;
        minutesAgo: string;
        hoursAgo: string;
        today: string;
        yesterday: string;
        daysAgo: string;
        weeksAgo: string;
        monthsAgo: string;
        yearsAgo: string;
        invalidDate: string;
        minute: string;
        hour: string;
        day: string;
        week: string;
        month: string;
        year: string;
    };
    restart: {
        title: string;
        message: string;
    };
    navigation: {
        search: string;
        publish: string;
        myMatches: string;
        messages: string;
        profile: string;
        notifications: string;
    };
}

// Type pour une fonction de traduction
export type TranslationFunction<T> = () => T;
