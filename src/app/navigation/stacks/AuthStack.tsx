// React
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Types
import { AuthStackParamList } from "../types";

// Theme
import { palette } from "../../../shared/styles/theme";

// Screens
import Login from "../../../features/auth/screens/Login";
import Register from "../../../features/auth/screens/Register";
import ResetPassword from "../../../features/auth/screens/ResetPassword";

const Stack = createNativeStackNavigator<AuthStackParamList>();

export default function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: palette.background },
        headerTintColor: palette.text.primary
    }}
    >
      <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
      <Stack.Screen name="Register" component={Register} options={{ title: "Créer un compte" }} />
      <Stack.Screen name="ResetPassword" component={ResetPassword} options={{ title: "Réinitialiser le mot de passe" }} />
    </Stack.Navigator>
  );
}
