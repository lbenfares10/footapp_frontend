import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../theme/provider';
import { useTranslation } from '../../locales/provider';
import { createLogger } from '../../utils/errors/errorHandler';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error?: Error;
}

/**
 * ErrorBoundary - Composant pour capturer les erreurs JavaScript non gérées
 * 
 * Affiche un écran de fallback au lieu de planter l'app entière.
 * Utile pour les erreurs dans les composants enfants.
 */
class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        const logger = createLogger('ErrorBoundary');
        logger.error('Uncaught error in component tree', error, { errorInfo });
        // Préparé pour envoi à Sentry, etc. en activant LOG_CONFIG.enableExternalLogging
    }

    render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }

            // Fallback par défaut
            return <ErrorFallback error={this.state.error} onRetry={() => this.setState({ hasError: false, error: undefined })} />;
        }

        return this.props.children;
    }
}

/**
 * Composant de fallback par défaut pour l'ErrorBoundary
 */
function ErrorFallback({ error, onRetry }: { error?: Error; onRetry: () => void }) {
    const { theme } = useTheme();
    const { t } = useTranslation();

    const styles = createStyles(theme);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>{t?.errors?.unexpected || 'Erreur inattendue'}</Text>
            <Text style={styles.message}>
                {t?.errors?.tryAgain || 'Une erreur s\'est produite. Essayez de redémarrer l\'application.'}
            </Text>
            {__DEV__ && error && (
                <Text style={styles.errorDetails}>{error.message}</Text>
            )}
            <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
                <Text style={styles.retryText}>{t?.common?.retry || 'Réessayer'}</Text>
            </TouchableOpacity>
        </View>
    );
}

const createStyles = (theme: any) => StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: theme.colors.bg.surface,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.colors.text.primary,
        marginBottom: 16,
        textAlign: 'center',
    },
    message: {
        fontSize: 16,
        color: theme.colors.text.secondary,
        textAlign: 'center',
        marginBottom: 20,
    },
    errorDetails: {
        fontSize: 12,
        color: theme.colors.status.danger,
        textAlign: 'center',
        marginBottom: 20,
        fontFamily: 'monospace',
    },
    retryButton: {
        backgroundColor: theme.colors.accent.default,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    retryText: {
        color: theme.colors.accent.onAccent,
        fontSize: 16,
        fontWeight: '600',
    },
});

export default ErrorBoundary;
