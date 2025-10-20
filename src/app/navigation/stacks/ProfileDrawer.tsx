import React from "react";
import { createDrawerNavigator } from "@react-navigation/drawer";
import Ionicons from "@expo/vector-icons/Ionicons";

// Screens

// Types
import { palette } from "../../../shared/styles/theme";
import { ProfileDrawerParamList } from "../types";
import ProfileStack from "./ProfileStack";
import EditProfile from "../../../features/profil/screens/EditProfile";
import Settings from "../../../features/profil/screens/Settings";
import TermsConditions from "../../../features/profil/screens/TermsConditions";
import PrivacyPolicy from "../../../features/profil/screens/PrivacyPolicy";
import HelpSupport from "../../../features/profil/screens/HelpSupport";
import About from "./About";

const Drawer = createDrawerNavigator<ProfileDrawerParamList>();

export default function ProfileDrawer() {
  return (
    <Drawer.Navigator
      initialRouteName="ProfileTab"
      screenOptions={{
        drawerStyle: { backgroundColor: palette.background, width: 280 },
        drawerActiveTintColor: palette.primary,
        drawerInactiveTintColor: palette.text.secondary,
        headerStyle: { backgroundColor: palette.background },
        headerTintColor: palette.text.primary,
        headerTitleStyle: { color: palette.text.primary, fontSize: 18, fontWeight: "bold" }
      }}
    >
      {/* Écran principal */}
      <Drawer.Screen
        name="ProfileTab"
        component={ProfileStack}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
          title: "Aperçu Profil",
          headerTitle: "Aperçu Profil",
        }}
      />

      {/* Sous-pages */}
      <Drawer.Screen
        name="EditProfileDirect"
        component={EditProfile}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="create-outline" size={size} color={color} />
          ),
          title: "Éditer Profil",
          headerTitle: "Éditer Profil",
        }}
      />
      <Drawer.Screen
        name="Settings"
        component={Settings}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color} />
          ),
          title: "Paramètres",
          headerTitle: "Paramètres",
        }}
      />
      <Drawer.Screen
        name="TermsConditions"
        component={TermsConditions}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="document-text-outline" size={size} color={color} />
          ),
          title: "Conditions Générales",
          headerTitle: "Conditions Générales",
        }}
      />
      <Drawer.Screen
        name="PrivacyPolicy"
        component={PrivacyPolicy}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="shield-checkmark-outline" size={size} color={color} />
          ),
          title: "Politique de Confidentialité",
          headerTitle: "Politique de Confidentialité",
        }}
      />
      <Drawer.Screen
        name="HelpSupport"
        component={HelpSupport}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="help-circle-outline" size={size} color={color} />
          ),
          title: "Aide & Support",
          headerTitle: "Aide & Support",
        }}
      />
      <Drawer.Screen
        name="About"
        component={About}
        options={{
          drawerIcon: ({ color, size }) => (
            <Ionicons name="information-circle-outline" size={size} color={color} />
          ),
          title: "À Propos",
          headerTitle: "À Propos",
        }}
      />
    </Drawer.Navigator>
  );
}
