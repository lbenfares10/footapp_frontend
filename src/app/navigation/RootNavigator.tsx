import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { RootStackParamList } from "./types";
import AuthStack from "./stacks/AuthStack";
import MainTabs from "./MainTabs";
import { useAuth } from "../../features/auth/provider/AuthProvider";
import { useTheme } from "../../shared/theme/provider";
import Splash from "../../shared/ui/Splash";

import CompleteProfile from "../../features/auth/screens/CompleteProfile";
import LandingScreen from "../../features/auth/screens/LandingScreen";

const Root = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { isAuthenticated, isLoading, isProfileComplete } = useAuth();
  const { theme } = useTheme();

  return (
    <Root.Navigator screenOptions={{ headerShown: false }}>
      {isLoading ? (
        // Le moment du loading on affiche le Splash
        <Root.Screen name="Splash" component={Splash} />

      ) : isAuthenticated ? !isProfileComplete ? (
        // Profil incomplet
        <Root.Screen
          name="CompleteProfile"
          component={CompleteProfile}
          options={{
            headerShown: true,
            title: "Compléter mon profil",
            headerStyle: { backgroundColor: theme.colors.accent.default },
            headerTintColor: theme.colors.accent.onAccent,
          }}
        />
      ) : (
        // Authentifié => Afficher l'accueil
        <Root.Screen name="Main" component={MainTabs} />

      ) : (
        // Non authentifié => Landing screen
        <>
          <Root.Screen name="Landing" component={LandingScreen} />
          <Root.Screen name="Auth" component={AuthStack} />
        </>
      )}
    </Root.Navigator>
  );
}
