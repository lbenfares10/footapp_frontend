import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { RootStackParamList } from "./types";
import AuthStack from "./stacks/AuthStack";
import MainTabs from "./MainTabs";
import { useAuth } from "../../features/auth/provider/AuthProvider";
import Splash from "../../shared/ui/Splash";

const Root = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Root.Navigator screenOptions={{ headerShown: false }}>
      {isLoading ? (
        // Le moment du loading on affiche le Splash
        <Root.Screen name="Splash" component={Splash} />

      ) : isAuthenticated ? (
        // Authentifié => Afficher l'accueil
        <Root.Screen name="Main" component={MainTabs} />

      ) : (
        // Non authentifié => Retourner à la connexion
        <Root.Screen name="Auth" component={AuthStack} />
      )}
    </Root.Navigator>
  );
}
