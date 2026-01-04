import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { I18nManager, Alert } from "react-native";
import RNRestart from "react-native-restart";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { LanguageCode, CommonTranslations } from "./types";
import { isRTLLanguage } from "./types";
import { commonFr } from "./common.fr";
import { commonEn } from "./common.en";
import { commonAr } from "./common.ar";
import { authFr } from "../../features/auth/locales/auth.fr";
import { authEn } from "../../features/auth/locales/auth.en";
import { authAr } from "../../features/auth/locales/auth.ar";
import { profilFr } from "../../features/profil/locales/profil.fr";
import { profilEn } from "../../features/profil/locales/profil.en";
import { profilAr } from "../../features/profil/locales/profil.ar";
import { reviewsFr } from "../../features/reviews/locales/reviews.fr";
import { reviewsEn } from "../../features/reviews/locales/reviews.en";
import { reviewsAr } from "../../features/reviews/locales/reviews.ar";
import { myMatchesFr } from "../../features/myMatches/locales/myMatches.fr";
import { myMatchesEn } from "../../features/myMatches/locales/myMatches.en";
import { myMatchesAr } from "../../features/myMatches/locales/myMatches.ar";
import { messagesFr } from "../../features/messages/locales/messages.fr";
import { messagesEn } from "../../features/messages/locales/messages.en";
import { messagesAr } from "../../features/messages/locales/messages.ar";
import { publishFr } from "../../features/publish/locales/publish.fr";
import { publishEn } from "../../features/publish/locales/publish.en";
import { publishAr } from "../../features/publish/locales/publish.ar";
import { searchFr } from "../../features/search/locales/search.fr";
import { searchEn } from "../../features/search/locales/search.en";
import { searchAr } from "../../features/search/locales/search.ar";
import { notificationsFr } from "../../features/notifications/locales/notifications.fr";
import { notificationsEn } from "../../features/notifications/locales/notifications.en";
import { notificationsAr } from "../../features/notifications/locales/notifications.ar";
import type { AuthTranslations } from "../../features/auth/locales/auth.types";
import type { ProfilTranslations } from "../../features/profil/locales/profil.types";
import type { ReviewsTranslations } from "../../features/reviews/locales/reviews.types";
import type { MyMatchesTranslations } from "../../features/myMatches/locales/myMatches.types";
import type { MessagesTranslations } from "../../features/messages/locales/messages.types";
import type { PublishTranslations } from "../../features/publish/locales/publish.types";
import type { SearchTranslations } from "../../features/search/locales/search.types";
import type { NotificationsTranslations } from "../../features/notifications/locales/notifications.types";
import { useToast } from "../toast/ToastProvider";

// Clé de stockage pour la langue
const LOCALE_STORAGE_KEY = "language";

// Type pour toutes les traductions de l'app
export interface Translations extends CommonTranslations {
    auth: AuthTranslations;
    profil: ProfilTranslations;
    reviews: ReviewsTranslations;
    myMatches: MyMatchesTranslations;
    messages: MessagesTranslations;
    publish: PublishTranslations;
    search: SearchTranslations;
    notifications: NotificationsTranslations;
}

// Toutes les traductions disponibles par langue
const translations: Record<LanguageCode, Translations> = {
    fr: {
        ...commonFr,
        auth: authFr,
        profil: profilFr,
        reviews: reviewsFr,
        myMatches: myMatchesFr,
        messages: messagesFr,
        publish: publishFr,
        search: searchFr,
        notifications: notificationsFr,
    },
    en: {
        ...commonEn,
        auth: authEn,
        profil: profilEn,
        reviews: reviewsEn,
        myMatches: myMatchesEn,
        messages: messagesEn,
        publish: publishEn,
        search: searchEn,
        notifications: notificationsEn,
    },
    ar: {
        ...commonAr,
        auth: authAr,
        profil: profilAr,
        reviews: reviewsAr,
        myMatches: myMatchesAr,
        messages: messagesAr,
        publish: publishAr,
        search: searchAr,
        notifications: notificationsAr,
    },
};

// Type du contexte
type LocaleContextValue = {
    language: LanguageCode;
    setLanguage: (lang: LanguageCode) => Promise<void>;
    t: Translations;
    isRTL: boolean;
};

// Création du contexte
const LocaleContext = createContext<LocaleContextValue>({} as any);

/**
 * Provider pour gérer la langue de l'application
 */
export const LocaleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [language, setLanguageState] = useState<LanguageCode>("fr");
    const toast = useToast();

    // Charger la langue sauvegardée au démarrage
    useEffect(() => {
        AsyncStorage.getItem(LOCALE_STORAGE_KEY).then((savedLang) => {
            if (savedLang && (savedLang === "fr" || savedLang === "en" || savedLang === "ar")) {
                // Forcer le RTL immédiatement si la langue sauvegardée est arabe
                if (savedLang === "ar") {
                    I18nManager.forceRTL(true);
                }

                setLanguageState(savedLang);
            }
        });
    }, []);

    // Fonction pour changer la langue
    const setLanguage = async (lang: LanguageCode) => {
        try {
            const previousIsRTL = isRTLLanguage(language);
            const newIsRTL = isRTLLanguage(lang);
            setLanguageState(lang);
            await AsyncStorage.setItem(LOCALE_STORAGE_KEY, lang);

            // Si changement de RTL → demander redémarrage
            if (previousIsRTL !== newIsRTL) {
                const currentTranslations = translations[lang]; // Utiliser les traductions de la nouvelle langue
                toast.showActionToast({
                    message: currentTranslations.restart.message,
                    type: "warning",
                    actions: [
                        {
                            label: currentTranslations.common.cancel,
                            onPress: () => { },
                            variant: "secondary"
                        },
                        {
                            label: currentTranslations.common.confirm,
                            onPress: () => RNRestart.Restart(),
                            variant: "primary"
                        }
                    ]
                });
            }
        } catch (error) {
            console.error("Error setting language:", error);
        }
    };

    // Activation automatique du RTL selon la langue (sauf au démarrage)
    useEffect(() => {
        const shouldBeRTL = isRTLLanguage(language);
        if (I18nManager.isRTL !== shouldBeRTL) {
            I18nManager.forceRTL(shouldBeRTL);
        }
    }, [language]);

    // Sélection des traductions selon la langue
    const t = useMemo(() => translations[language], [language]);

    // Détection du sens de lecture
    const isRTL = useMemo(() => isRTLLanguage(language), [language]);

    const value = useMemo(
        () => ({ language, setLanguage, t, isRTL }),
        [language, t, isRTL]
    );

    return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
};

/**
 * Hook pour accéder aux traductions dans n'importe quel composant
 * 
 * @example
 * ```tsx
 * const { t, language, setLanguage } = useTranslation();
 * 
 * return <Text>{t.auth.login.title}</Text>;
 * ```
 */
export const useTranslation = () => useContext(LocaleContext);
