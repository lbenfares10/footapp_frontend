import React, { useEffect, useMemo } from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Platform } from "react-native";

// Navigation
import RootNavigator from "./src/app/navigation/RootNavigator";
import { GestureHandlerRootView } from "react-native-gesture-handler";

// Providers
import { ThemeProvider, useTheme } from "./src/shared/theme/provider";
import { LocaleProvider } from "./src/shared/locales/provider";
import { AuthProvider } from "./src/features/auth/provider/AuthProvider";
import { MessageProvider } from "./src/features/messages/provider/MessageProvider";

import { KeyboardProvider } from "react-native-keyboard-controller";
import { StatusBar, View } from "react-native";
import { NotificationProvider } from "./src/features/notifications/services/NotificationProvider";
import { InAppNotificationBanner } from "./src/features/notifications/components/InAppNotificationBanner";
import { ToastProvider } from "./src/shared/toast/ToastProvider";
import { ToastContainer } from "./src/shared/toast/ToastContainer";
import ErrorBoundary from "./src/shared/ui/errors/ErrorBoundary";
import NetworkStatusBanner from "./src/shared/ui/errors/NetworkStatusBanner";
import { navigationRef } from "./src/app/navigation/navigationRef";
import usePushNotifications from "./src/features/notifications/hooks/usePushNotifications";


const AppContent = () => {
  const { theme, mode } = useTheme();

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

  const pushToken = usePushNotifications();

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
              <MessageProvider>
                {Platform.OS === 'android' ? (
                  <KeyboardProvider>
                    <SafeAreaProvider>
                      <NotificationProvider>
                        <AppContent />
                      </NotificationProvider>
                    </SafeAreaProvider>
                  </KeyboardProvider>
                ) : (
                  <SafeAreaProvider>
                    <NotificationProvider>
                      <AppContent />
                    </NotificationProvider>
                  </SafeAreaProvider>
                )}
              </MessageProvider>
            </AuthProvider>
          </ErrorBoundary>
        </LocaleProvider>
      </ThemeProvider>
    </ToastProvider>
  );
}
