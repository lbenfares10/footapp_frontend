import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import ProfileOverview from "../../../features/profil/screens/ProfileOverview";
import EditProfile from "../../../features/profil/screens/EditProfile";
import Settings from "../../../features/profil/screens/Settings";
import HelpSupport from "../../../features/profil/screens/HelpSupport";
import PrivacyPolicy from "../../../features/profil/screens/PrivacyPolicy";
import TermsConditions from "../../../features/profil/screens/TermsConditions";
import About from "../../../features/profil/screens/About";
import { NotificationsScreen } from "../../../features/notifications/screens/NotificationsScreen";
import NotificationsBell from "../../../features/notifications/components/NotificationBell";

const Stack = createNativeStackNavigator();

export default function ProfileStack() {
  const { theme } = useTheme();
  const { t } = useTranslation();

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
        component={ProfileOverview}
        options={({ navigation }) => ({
          title: t.profil.profile.title,
          headerRight: () => <NotificationsBell navigation={navigation} />, 
        })}
      />
      <Stack.Screen
        name="EditProfile"
        component={EditProfile}
        options={{ title: t.profil.editProfile.title }}
      />
      <Stack.Screen
        name="Settings"
        component={Settings}
        options={{ title: t.profil.settings.title }}
      />
      <Stack.Screen
        name="HelpSupport"
        component={HelpSupport}
        options={{ title: t.profil.help.title }}
      />
      <Stack.Screen
        name="About"
        component={About}
        options={{ title: t.profil.about.title }}
      />
      <Stack.Screen
        name="PrivacyPolicy"
        component={PrivacyPolicy}
        options={{ title: t.profil.privacy.title }}
      />
      <Stack.Screen
        name="TermsConditions"
        component={TermsConditions}
        options={{ title: t.profil.terms.title }}
      />
      <Stack.Screen
              name="Notifications"
              component={NotificationsScreen}
              options={{ title: "Notifications" }}
      />
    </Stack.Navigator>
  );
}
