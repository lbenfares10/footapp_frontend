// React
import React, { useMemo, useEffect } from "react";
import * as NavigationBar from "expo-navigation-bar";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";

// Navigation
import RootNavigator from "./src/app/navigation/RootNavigator";

// Theme
import { ThemeProvider, useTheme } from "./src/shared/theme/provider";
import { AuthProvider } from "./src/features/auth/provider/AuthProvider";

import { KeyboardProvider } from "react-native-keyboard-controller";
import { StatusBar, View } from "react-native";

const SystemNavigationBarColor = () => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();

  if (insets.bottom === 0) return null;

  return (
    <View
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: insets.bottom,
        backgroundColor: theme.colors.accent.default,
        zIndex: 1000,
      }}
      pointerEvents="none"
    />
  );
};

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
    <View style={{ flex: 1 }}>
      <NavigationContainer theme={navigationTheme}>
        <StatusBar translucent barStyle={mode === "dark" ? "dark-content" : "light-content"} />
        <RootNavigator />
      </NavigationContainer>
      <SystemNavigationBarColor />
    </View>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <KeyboardProvider>
          <SafeAreaProvider>
            <AppContent />
          </SafeAreaProvider>
        </KeyboardProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
