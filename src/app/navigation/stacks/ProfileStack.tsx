import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTheme } from "../../../shared/theme/provider";
import ProfileScreen from "../../../features/profil/screens/ProfileScreen";
import EditProfile from "../../../features/profil/screens/EditProfile";
import Settings from "../../../features/profil/screens/Settings";
import HelpSupport from "../../../features/profil/screens/HelpSupport";
import PrivacyPolicy from "../../../features/profil/screens/PrivacyPolicy";
import TermsConditions from "../../../features/profil/screens/TermsConditions";
import About from "../../../features/profil/screens/About";

const Stack = createNativeStackNavigator();

export default function ProfileStack() {
  const { theme } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.accent.default },
        headerTintColor: theme.colors.accent.onAccent,
        headerTitleStyle: { color: theme.colors.accent.onAccent, fontWeight: "700" },
      }}
    >
      <Stack.Screen
        name="ProfileMain"
        component={ProfileScreen}
        options={{ title: "Profil" }}
      />
      <Stack.Screen
        name="EditProfile"
        component={EditProfile}
        options={{ title: "Éditer Profil" }}
      />
      <Stack.Screen
        name="Settings"
        component={Settings}
        options={{ title: "Paramètres" }}
      />
      <Stack.Screen
        name="HelpSupport"
        component={HelpSupport}
        options={{ title: "Aide & Support" }}
      />
      <Stack.Screen
        name="About"
        component={About}
        options={{ title: "À Propos" }}
      />
      <Stack.Screen
        name="PrivacyPolicy"
        component={PrivacyPolicy}
        options={{ title: "Politique de Confidentialité" }}
      />
      <Stack.Screen
        name="TermsConditions"
        component={TermsConditions}
        options={{ title: "Conditions Générales" }}
      />
    </Stack.Navigator>
  );
}
