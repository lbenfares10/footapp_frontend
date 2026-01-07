import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useToast } from "../../../shared/toast/ToastProvider";

// ✅ TYPES pour data push
interface PushData {
  matchId?: string;
  type?: string;
}

export const navigationRef = { current: null as any };
export const setNavigationRef = (ref: any) => {
  navigationRef.current = ref;
};

export default function usePushNotifications() {
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const toast = useToast();


  useEffect(() => {
    console.log("🚀 Initialisation notifications push");

    // 1️⃣ HANDLER EN PREMIER (affiche même app ouverte)
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldShowBanner: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowList: false,  // ✅ OBLIGATOIRE iOS
      }),
    });

    registerForPushNotificationsAsync().then(token => {
      if (token) {
        setExpoPushToken(token);
        console.log('✅ Expo Push Token généré:', token);
        // Toast retiré - géré dans AppContent après enregistrement backend
      } else {
        console.error('❌ Échec génération push token');
        // Toast retiré - pas d'erreur visible pour utilisateurs non connectés
      }
    }).catch(error => {
      console.error('❌ Erreur initialisation push:', error);
      // Toast retiré - pas d'erreur visible pour utilisateurs non connectés
    });

    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notif cliquée:', response);

      // Récupère les data du push (matchId, type)
      const data = response.notification.request.content.data as PushData;
      const { matchId, type } = data;

      console.log('📱 Push data:', { matchId, type });

      // Navigation intelligente selon type
      // ✅ NAVIGATION POUR TOUS LES TYPES
      if (matchId && type && navigationRef.current) {
        switch (type) {
          // Match details
          case 'match_reminder':
          case 'match_accepted':
          case 'match_full':
          case 'match_cancelled_pending':
          case 'location_changed':
          case 'date_changed':
          case 'player_left':
          case 'ballon_cancelled':
          case 'cancelled_self':
            navigationRef.current.navigate('MatchDetails', { id: Number(matchId) });
            break;

          // Gestion demandes / mes matchs
          case 'match_cancelled':
          case 'new_request':
            navigationRef.current.navigate('MyMatches');
            break;

          // Recherche nouveaux matchs
          case 'new_match_city':
            navigationRef.current.navigate('SearchHome');
            break;


          default:
            console.log('❓ Type inconnu:', type);
        }
      }
    });

    return () => subscription.remove();
  }, []);


  async function registerForPushNotificationsAsync() {
    if (!Device.isDevice) {
      console.log('❌ Pas un device physique');
      return;
    }
    console.log("✅ Device physique détecté pour les push notifications");

    const { status } = await Notifications.requestPermissionsAsync();
    console.log('🔍 Permission status:', status);
    if (status !== 'granted') {
      console.log('❌ Permission refusée');
      return;
    }

    console.log('🔍 Génération token...');
    try {
      const projectId = '8cc43a56-9ca1-4870-b23b-c15b2c08438e';
      const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
      console.log('🔍 Token data reçu:', tokenData);
      const token = tokenData.data;
      console.log('✅ Expo Push Token généré:', token);
      // Toast retiré - géré dans AppContent après enregistrement backend
      return token;
    } catch (error) {
      console.log('❌ ERREUR getExpoPushTokenAsync:', error);
      return null;
    }
  }

  return {
    expoPushToken,
    requestPermissions: registerForPushNotificationsAsync
  };
}
