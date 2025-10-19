// Imports React
import React, { useEffect } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { NavigationProp } from "@react-navigation/native";

// Imports Types
import type { AuthStackParamList, RootStackParamList } from "../../../app/navigation/types";

// Imports Services
import { bootstrapAuth } from "../services/bootstrap";

// Imports Constantes
import { AUTH_STATUS } from "../constants";

// Imports Themes
import { palette } from "../../../shared/styles/theme";

type Props = NativeStackScreenProps<AuthStackParamList, "Splash">;

export default function Splash(props: Props) {
  // Navigation du root pour pouvoir reset vers "Main" (tabs) proprement.
  const rootNav = useNavigation<NavigationProp<RootStackParamList>>();

  useEffect(() => {
    let isActive = true; // Sémaphore pour éviter setState/navigate après unmount

    (async () => {
      try {
        const status = await bootstrapAuth();

        if (!isActive) return;

        if (status === AUTH_STATUS.AUTHENTICATED) {
          // ✅ Session OK : on envoie l'utilisateur dans l'app (tabs)
          // On reset au niveau root pour qu'il n'y ait pas de "Back" vers Auth.
          rootNav.reset({ index: 0, routes: [{ name: "Main" as never }] });
        } else {
          // 🚪 Pas de session : on reste dans AuthStack → Login
          props.navigation.reset({ index: 0, routes: [{ name: "Login" }] });
        }
      } catch {
        // En cas d'erreur inattendue, on sécurise : on envoie sur Login.
        if (!isActive) return;
        props.navigation.reset({ index: 0, routes: [{ name: "Login" }] });
      }
    })();

    return () => {
      // Cleanup : on marque inactif pour couper toute navigation asynchrone en vol
      isActive = false;
    };
  }, [rootNav, props.navigation]);

  return (
    <View style={s.container}>
      {/* Loader simple : on pourra passer au splash natif plus tard */}
      <ActivityIndicator size="large" color={palette.primary} />
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.background,
  },
});
