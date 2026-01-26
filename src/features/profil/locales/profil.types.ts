// profil.types.ts - Types pour les traductions de la feature profil

export interface ProfilTranslations {
    settings: {
        title: string;
        preferences: string;
        notificationsForMatches: string;
        darkMode: string;
        language: string;
        french: string;
        english: string;
        arabic: string;
        notifications: {
            enabled: string;
            disabled: string;
            permissionsRequired: string;
            enableError: string;
            disableError: string;
        };
        errors: {
            loadFailed: string;
            saveFailed: string;
        };
    };
    editProfile: {
        title: string;
        loading: string;
        sectionIdentity: string;
        sectionLocation: string;
        sectionPlayer: string;
        lastName: string;
        lastNamePlaceholder: string;
        firstName: string;
        firstNamePlaceholder: string;
        country: string;
        selectCountry: string;
        city: string;
        cityPlaceholder: string;
        skillLevel: string;
        preferredPosition: string;
        email: string;
        emailHint: string;
        saveButton: string;
        cancelButton: string;
        successTitle: string;
        successMessage: string;
        sessionExpired: string;
        sessionExpiredMessage: string;
        errors: {
            lastNameRequired: string;
            firstNameRequired: string;
            cityRequired: string;
            countryRequired: string;
            skillLevelRequired: string;
            positionRequired: string;
            fillAllFields: string;
            updateFailed: string;
        };
    };
    profile: {
        title: string;
        userFallback: string;
        cityLabel: string;
        levelLabel: string;
        positionLabel: string;
        mvpLabel: string;
        myReviews: string;
        accountSection: string;
        editProfile: string;
        settings: string;
        supportSection: string;
        helpSupport: string;
        about: string;
        legalSection: string;
        privacy: string;
        termsConditions: string;
        logout: string;
        logoutConfirmTitle: string;
        logoutConfirmMessage: string;
        deleteAccount: string;
        deleteAccountConfirmTitle: string;
        deleteAccountConfirmMessage: string;
        cancel: string;
        version: string;
    };
    about: {
        title: string;
        description: string;
        versionLabel: string;
        developedBy: string;
        visitWebsite: string;
        footer: string;
        errorTitle: string;
        errorMessage: string;
    };
    help: {
        title: string;
        description: string;
        contactDescription: string;
        emailSupport: string;
        emailSubject: string;
        emailBody: string;
        toast: {
            emailError: string;
            emailSuccess: string;
        };
    };
    userProfile: {
        title: string;
        userFallback: string;
        city: string;
        level: string;
        position: string;
        mvp: string;
        reviews: string;
        giveReview: string;
    };
    privacy: {
        title: string;
        description: string;
        openButton: string;
        footer: string;
    };
    terms: {
        title: string;
        lastUpdated: string;
        section1: string;
        section1Content: string;
        section2: string;
        section2Content: string;
        section3: string;
        section3Content: string;
        section4: string;
        section4Content: string;
        section5: string;
        section5Content: string;
        section6: string;
        section6Content: string;
        section7: string;
        section7Content: string;
        footer: string;
    };
}
