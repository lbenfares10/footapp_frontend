import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Écrans

// Palette
import { useTheme } from "../../../shared/theme/provider";
import ProfileOverview from "../../../features/profil/screens/ProfileOverview";
import EditProfile from "../../../features/profil/screens/EditProfile";

const Stack = createNativeStackNavigator();

export default function ProfileStack() {
  const { theme } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.accent.default },
        headerTintColor: theme.colors.accent.onAccent,
        headerTitleStyle: { color: theme.colors.accent.onAccent, fontWeight: "700" },
        headerShown: false, // pour clean UX ; tu peux le passer à true si tu veux des boutons Retour
      }}
    >
      <Stack.Screen
        name="ProfileOverview"
        component={ProfileOverview}
        options={{ title: "Profil" }}
      />
      <Stack.Screen
        name="EditProfile"
        component={EditProfile}
        options={{ title: "Éditer Profil" }}
      />
    </Stack.Navigator>
  );
}
