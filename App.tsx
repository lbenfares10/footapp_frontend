// React
import React, { useMemo } from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";

// Navigation
import RootNavigator from "./src/app/navigation/RootNavigator";
import { GestureHandlerRootView } from "react-native-gesture-handler";

// Theme
import { ThemeProvider, useTheme } from "./src/shared/theme/provider";
import { AuthProvider } from "./src/features/auth/provider/AuthProvider";

import { KeyboardProvider } from "react-native-keyboard-controller";
import { StatusBar, View } from "react-native";
import { NotificationProvider } from "./src/features/notifications/services/NotificationProvider";
import { InAppNotificationBanner } from "./src/features/notifications/components/InAppNotificationBanner";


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

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer theme={navigationTheme}>
        <StatusBar
          translucent
          barStyle={mode === "dark" ? "dark-content" : "light-content"}
        />
        <View style={{ flex: 1 }}>
          <RootNavigator />
          <InAppNotificationBanner />
        </View>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <KeyboardProvider>
          <SafeAreaProvider>
            <NotificationProvider>
              <AppContent />
            </NotificationProvider>
          </SafeAreaProvider>
        </KeyboardProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

