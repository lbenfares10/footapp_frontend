// React
import React, { useMemo } from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";

// Navigation
import RootNavigator from "./src/app/navigation/RootNavigator";

// Theme
import { ThemeProvider, useTheme } from "./src/shared/theme/provider";
import { AuthProvider } from "./src/features/auth/provider/AuthProvider";

import { KeyboardProvider } from "react-native-keyboard-controller";
import { StatusBar } from "react-native";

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
    <NavigationContainer theme={navigationTheme}>
      <StatusBar barStyle={mode === "dark" ? "dark-content" : "light-content"} />
      <RootNavigator />
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <KeyboardProvider>
          <AppContent />
        </KeyboardProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
