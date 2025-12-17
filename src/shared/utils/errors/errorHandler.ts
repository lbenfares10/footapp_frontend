import { getHttpErrorMessage } from '../../lib/http';
import { useToast } from '../../toast/ToastProvider';

/**
 * Configuration du logging d'erreurs
 */
const LOG_CONFIG = {
    enableConsoleLogging: __DEV__, // Log en console seulement en dev
    enableExternalLogging: false, // Préparer pour Sentry/Firebase Crashlytics plus tard
};

/**
 * Niveau de log
 */
export enum LogLevel {
    DEBUG = 'debug',
    INFO = 'info',
    WARN = 'warn',
    ERROR = 'error',
}

/**
 * Interface pour un logger externe (Sentry, etc.)
 */
interface ExternalLogger {
    log(level: LogLevel, message: string, error?: Error, context?: any): void;
}

/**
 * Logger externe par défaut (console)
 */
const defaultExternalLogger: ExternalLogger = {
    log: (level, message, error, context) => {
        const timestamp = new Date().toISOString();
        const logMessage = `[${timestamp}] ${level.toUpperCase()}: ${message}`;

        if (error) {
            console.error(logMessage, error, context);
        } else {
            console.log(logMessage, context);
        }
    },
};

/**
 * Logger externe actuel
 */
let externalLogger: ExternalLogger = defaultExternalLogger;

/**
 * Définir un logger externe (pour Sentry, etc.)
 */
export function setExternalLogger(logger: ExternalLogger) {
    externalLogger = logger;
}

/**
 * Logger interne
 */
export class Logger {
    private context: string;

    constructor(context: string) {
        this.context = context;
    }

    debug(message: string, context?: any) {
        this.log(LogLevel.DEBUG, message, undefined, context);
    }

    info(message: string, context?: any) {
        this.log(LogLevel.INFO, message, undefined, context);
    }

    warn(message: string, context?: any) {
        this.log(LogLevel.WARN, message, undefined, context);
    }

    error(message: string, error?: Error, context?: any) {
        this.log(LogLevel.ERROR, message, error, context);
    }

    private log(level: LogLevel, message: string, error?: Error, context?: any) {
        const fullMessage = `[${this.context}] ${message}`;

        if (LOG_CONFIG.enableConsoleLogging) {
            defaultExternalLogger.log(level, fullMessage, error, context);
        }

        if (LOG_CONFIG.enableExternalLogging) {
            externalLogger.log(level, fullMessage, error, context);
        }
    }
}

/**
 * Gestionnaire d'erreurs standardisé
 */
export class ErrorHandler {
    private logger: Logger;
    private toast: ReturnType<typeof useToast> | null = null;

    constructor(context: string) {
        this.logger = new Logger(context);
    }

    /**
     * Définir le hook toast (doit être appelé dans un composant)
     */
    setToast(toastHook: ReturnType<typeof useToast>) {
        this.toast = toastHook;
    }

    /**
     * Gérer une erreur API
     */
    handleApiError(error: unknown, fallbackMessage?: string): string {
        const message = getHttpErrorMessage(error, fallbackMessage);
        this.logger.error('API Error', error instanceof Error ? error : new Error(String(error)));
        this.showToast(message, 'error');
        return message;
    }

    /**
     * Gérer une erreur générique
     */
    handleError(error: unknown, message?: string): string {
        const errorMessage = message || 'Une erreur inattendue s\'est produite';
        this.logger.error(errorMessage, error instanceof Error ? error : new Error(String(error)));
        this.showToast(errorMessage, 'error');
        return errorMessage;
    }

    /**
     * Gérer une erreur sans afficher de toast (logging seulement)
     */
    logError(error: unknown, message?: string) {
        const errorMessage = message || 'Erreur silencieuse';
        this.logger.error(errorMessage, error instanceof Error ? error : new Error(String(error)));
    }

    /**
     * Afficher un toast
     */
    private showToast(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'error') {
        if (this.toast) {
            this.toast[type](message);
        }
    }

    /**
     * Wrap une fonction async avec gestion d'erreur
     */
    async wrapAsync<T>(
        asyncFn: () => Promise<T>,
        errorMessage?: string
    ): Promise<T | null> {
        try {
            return await asyncFn();
        } catch (error) {
            this.handleError(error, errorMessage);
            return null;
        }
    }
}

/**
 * Hook pour utiliser ErrorHandler dans les composants
 */
export function useErrorHandler(context: string) {
    const errorHandler = new ErrorHandler(context);
    const toast = useToast();
    errorHandler.setToast(toast);

    return errorHandler;
}

/**
 * Créer un logger pour un module
 */
export function createLogger(context: string): Logger {
    return new Logger(context);
}
