import { createNavigationContainerRef } from '@react-navigation/native';
import { RootStackParamList } from './types';

/**
 * Référence de navigation pour naviguer depuis des endroits extérieurs aux composants
 * (ex: intercepteurs HTTP pour redirection après 401)
 */
export const navigationRef = createNavigationContainerRef<RootStackParamList>();

/**
 * Fonction utilitaire pour naviguer en toute sécurité
 */
export function navigate(name: keyof RootStackParamList, params?: any) {
    if (navigationRef.isReady()) {
        navigationRef.navigate(name, params);
    }
}

/**
 * Fonction utilitaire pour reset la navigation (utile pour logout)
 */
export function resetToAuth() {
    if (navigationRef.isReady()) {
        navigationRef.reset({
            index: 0,
            routes: [{ name: 'Auth' }],
        });
    }
}
