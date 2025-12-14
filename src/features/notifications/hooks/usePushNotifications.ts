import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { useEffect, useRef } from 'react';
import { Alert } from 'react-native';

export default function usePushNotifications() {
  const expoPushToken = useRef<string>("");

  useEffect(() => {
    registerForPushNotificationsAsync().then(token => {
      if (token) {
        expoPushToken.current = token;
        console.log('✅ Expo Push Token:', token);
      }
    });

    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notif cliquée:', response);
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
      Alert.alert('Expo Push Token', token);
      console.log('✅ Expo Push Token généré:', token);
      return token;
    } catch (error) {
      console.log('❌ ERREUR getExpoPushTokenAsync:', error);
      return null;
    }
  }
}  
