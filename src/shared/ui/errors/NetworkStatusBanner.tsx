import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { useTheme } from '../../theme/provider';
import { useTranslation } from '../../locales/provider';
import type { Theme } from '../../theme/types';

/**
 * NetworkStatusBanner - Affiche une bannière quand il n'y a pas de connexion internet
 *
 * Surveille l'état de la connexion réseau et affiche un message d'avertissement
 * si l'appareil n'est pas connecté à internet.
 */
export default function NetworkStatusBanner() {
    const [isConnected, setIsConnected] = useState(true);
    const { theme } = useTheme();
    const { t } = useTranslation();

    useEffect(() => {
        // Écouter les changements de statut réseau
        const unsubscribe = NetInfo.addEventListener((state) => {
            setIsConnected(state.isConnected ?? true);
        });

        // Vérifier le statut initial
        NetInfo.fetch().then((state) => {
            setIsConnected(state.isConnected ?? true);
        });

        return unsubscribe;
    }, []);

    // Ne rien afficher si connecté
    if (isConnected) {
        return null;
    }

    const styles = createStyles(theme);

    return (
        <View style={styles.banner}>
            <Text style={styles.text}>
                {t.errors.offline}
            </Text>
        </View>
    );
}

const createStyles = (theme: Theme) => StyleSheet.create({
    banner: {
        backgroundColor: theme.colors.status.warning,
        paddingHorizontal: 16,
        paddingVertical: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: {
        color: theme.colors.text.primary,
        fontSize: 14,
        fontWeight: '500',
        textAlign: 'center',
    },
});
