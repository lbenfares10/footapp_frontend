// auth.types.ts - Types pour les traductions de la feature auth

export interface AuthTranslations {
    login: {
        title: string;
        email: string;
        emailPlaceholder: string;
        password: string;
        passwordPlaceholder: string;
        loginButton: string;
        loginButtonGoogle: string;
        forgotPassword: string;
        createAccount: string;
        or: string;
        legalText: string;
        terms: string;
        privacy: string;
        retryIn: string;
        errors: {
            invalidCredentials: string;
            network: string;
            generic: string;
            fixErrors: string;
            validEmail: string;
        };
    };
    register: {
        title: string;
        subtitle: string;
        sectionProfile: string;
        sectionLocation: string;
        sectionPlayer: string;
        lastName: string;
        lastNamePlaceholder: string;
        firstName: string;
        firstNamePlaceholder: string;
        email: string;
        emailPlaceholder: string;
        password: string;
        passwordPlaceholder: string;
        passwordHint: string;
        country: string;
        selectCountry: string;
        city: string;
        cityPlaceholder: string;
        skillLevel: string;
        preferredPosition: string;
        createAccountButton: string;
        alreadyHaveAccount: string;
        successTitle: string;
        successMessage: string;
        errors: {
            fixForm: string;
            registrationFailed: string;
            unknownError: string;
        };
    };
    completeProfile: {
        title: string;
        subtitle: string;
        email: string;
        password: string;
        passwordPlaceholder: string;
        passwordHint: string;
        sectionIdentity: string;
        sectionLocation: string;
        sectionPlayer: string;
        firstName: string;
        firstNamePlaceholder: string;
        lastName: string;
        lastNamePlaceholder: string;
        country: string;
        selectCountry: string;
        city: string;
        cityPlaceholder: string;
        skillLevel: string;
        preferredPosition: string;
        saveProfile: string;
        successTitle: string;
        successMessage: string;
        errors: {
            fixForm: string;
            updateFailed: string;
        };
    };
    resetPassword: {
        title: string;
        subtitle: string;
        codeLabel: string;
        codePlaceholder: string;
        newPassword: string;
        newPasswordPlaceholder: string;
        confirmPassword: string;
        confirmPasswordPlaceholder: string;
        passwordHint: string;
        validateButton: string;
        successTitle: string;
        successMessage: string;
        errors: {
            emailMissing: string;
            fixForm: string;
        };
    };
    countryPicker: {
        title: string;
        searchPlaceholder: string;
        noResults: string;
        close: string;
    };
    landing: {
        getStarted: string;
    };
}
