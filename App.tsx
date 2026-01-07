import React, { useEffect, useMemo, useRef } from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";

// Navigation
import RootNavigator from "./src/app/navigation/RootNavigator";
import { GestureHandlerRootView } from "react-native-gesture-handler";

// Providers
import { ThemeProvider, useTheme } from "./src/shared/theme/provider";
import { LocaleProvider } from "./src/shared/locales/provider";
import { AuthProvider } from "./src/features/auth/provider/AuthProvider";
import { MessageProvider } from "./src/features/messages/provider/MessageProvider";


import { StatusBar, View } from "react-native";
import { NotificationProvider } from "./src/features/notifications/services/NotificationProvider";
import { InAppNotificationBanner } from "./src/features/notifications/components/InAppNotificationBanner";
import { ToastProvider } from "./src/shared/toast/ToastProvider";
import { ToastContainer } from "./src/shared/toast/ToastContainer";
import ErrorBoundary from "./src/shared/ui/errors/ErrorBoundary";
import NetworkStatusBanner from "./src/shared/ui/errors/NetworkStatusBanner";
import { navigationRef } from "./src/app/navigation/navigationRef";
import usePushNotifications from "./src/features/notifications/hooks/usePushNotifications";
import { useAuth } from "./src/features/auth/provider/AuthProvider";
import { updatePushToken } from "./src/features/search/api";
import { useToast } from "./src/shared/toast/ToastProvider";


const AppContent = () => {
  const { theme, mode } = useTheme();
  const { user, token } = useAuth(); // ✅ Récupérer aussi le token JWT
  const toast = useToast();
  const registeredTokensRef = useRef(new Set()); // ✅ Tracker des tokens déjà enregistrés

  const navigationTheme = useMemo(() => ({
    dark: mode === 'dark',
    colors: {
      primary: theme.colors.accent.default,
      background: theme.colors.bg.surface,
      card: theme.colors.bg.surface,
      text: theme.colors.text.primary,
      border: theme.colors.border.default,
      notification: theme.colors.status.danger,
    },
    fonts: DefaultTheme.fonts,
  }), [theme, mode]);

  const { expoPushToken } = usePushNotifications();

  // 🔄 ENREGISTREMENT DU PUSH TOKEN LORSQU'IL EST DISPONIBLE (UNE SEULE FOIS)
  useEffect(() => {
    const registerToken = async () => {
      if (expoPushToken && user?.id && token) {  // Vérifier user + token JWT
        const tokenKey = `${user.id}-${expoPushToken}`; // Clé unique user-token

        if (!registeredTokensRef.current.has(tokenKey)) {  // Éviter doublons
          console.log("🔄 Enregistrement push token pour user:", user.id);
          try {
            await updatePushToken(user.id, expoPushToken);
            registeredTokensRef.current.add(tokenKey); // Marquer comme enregistré
            console.log("✅ Push token enregistré avec succès");
          } catch (error) {
            console.error("❌ Erreur enregistrement push token:", error);
            toast.error("Erreur activation notifications push");
          }
        } else {
          console.log("ℹ️ Push token déjà enregistré pour cet utilisateur");
        }
      }
    };

    registerToken();
  }, [expoPushToken, user?.id, token]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer ref={navigationRef} theme={navigationTheme}>
        <StatusBar
          translucent
          barStyle={mode === "dark" ? "dark-content" : "light-content"}
        />
        <View style={{ flex: 1 }}>
          <NetworkStatusBanner />
          <RootNavigator />
          <InAppNotificationBanner />
          <ToastContainer />
        </View>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
};

export default function App() {
  return (
    <ToastProvider>
      <ThemeProvider>
        <LocaleProvider>
          <ErrorBoundary>
            <AuthProvider>
              <NotificationProvider>
                <MessageProvider>
                  <SafeAreaProvider>

                    <AppContent />
                  </SafeAreaProvider>
                </MessageProvider>
              </NotificationProvider>
            </AuthProvider>
          </ErrorBoundary>
        </LocaleProvider>
      </ThemeProvider>
    </ToastProvider>
  );
}
