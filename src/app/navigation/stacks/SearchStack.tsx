import React from "react";
import { View, TouchableOpacity, Text } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";

import { SearchStackParamList } from "../types";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import { useNotifications } from "../../../features/notifications/services/NotificationProvider";

import SearchHome from "../../../features/search/screens/SearchHome";
import SearchResults from "../../../features/search/screens/SearchResults";
import MatchDetails from "../../../features/search/screens/MatchDetails";
import UserProfileOverview from "../../../features/profil/screens/UserProfileOverview";
import { NotificationsScreen } from "../../../features/notifications/screens/NotificationsScreen";
import NotificationsBell from "../../../features/notifications/components/NotificationBell";

const Stack = createNativeStackNavigator<SearchStackParamList>();

export default function SearchStack() {
  const { theme } = useTheme();
  const { t } = useTranslation();

  return (
    <Stack.Navigator
      initialRouteName="SearchHome"
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.accent.default },
        headerTintColor: theme.colors.accent.onAccent,
        contentStyle: { backgroundColor: theme.colors.bg.surface },
      }}
    >
      <Stack.Screen
        name="SearchHome"
        component={SearchHome}
        options={({ navigation }) => ({
          title: "Rechercher",
          headerRight: () => <NotificationsBell navigation={navigation} />,
        })}
      />

      <Stack.Screen
        name="SearchResults"
        component={SearchResults}
        options={{ title: "Résultats" }}
      />

      <Stack.Screen
        name="MatchDetails"
        component={MatchDetails}
        options={{ title: "Détails du match" }}
      />

      <Stack.Screen
        name="UserProfile"
        component={UserProfileOverview}
        options={{ title: t.profil.userProfile.title }}
      />

      <Stack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{ title: "Notifications" }}
      />
    </Stack.Navigator>
  );
}


