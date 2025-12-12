// React
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Types
import { AuthStackParamList } from "../types";

// Theme
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";

// Screens
import Login from "../../../features/auth/screens/Login";
import Register from "../../../features/auth/screens/Register";
import ResetPassword from "../../../features/auth/screens/ResetPassword";

const Stack = createNativeStackNavigator<AuthStackParamList>();

export default function AuthStack() {
  const { theme } = useTheme();
  const { t } = useTranslation();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.accent.default },
        headerTintColor: theme.colors.accent.onAccent,
      }}
    >
      <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
      <Stack.Screen name="Register" component={Register} options={{ title: t.auth.register.title }} />
      <Stack.Screen name="ResetPassword" component={ResetPassword} options={{ title: t.auth.resetPassword.title }} />
    </Stack.Navigator>
  );
}
