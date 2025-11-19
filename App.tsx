// React
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { DefaultTheme, Theme as NavTheme } from "@react-navigation/native";

// Navigation
import RootNavigator from "./src/app/navigation/RootNavigator";

// Theme
import { palette } from "./src/shared/styles/theme";
import { AuthProvider } from "./src/features/auth/provider/AuthProvider";

import { KeyboardProvider } from "react-native-keyboard-controller";

// Thème Navigation (conservateur, on reste proche de DarkTheme)
const navigationTheme: NavTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: palette.background,
    card: palette.background,
    text: palette.primary,
    border: "#00000000",
    primary: palette.primary,
  },
};

export default function App() {
    return (
      <AuthProvider>
        <KeyboardProvider>
          <NavigationContainer theme={navigationTheme}>
              <RootNavigator />
          </NavigationContainer>
        </KeyboardProvider>
      </AuthProvider>
    );
}
