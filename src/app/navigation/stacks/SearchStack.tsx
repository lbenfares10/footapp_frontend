
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SearchStackParamList } from "../types";
import { useTheme } from "../../../shared/theme/provider";
import SearchHome from "../../../features/search/screens/SearchHome";
import SearchResults from "../../../features/search/screens/SearchResults";
import MatchDetails from "../../../features/search/screens/MatchDetails";
import UserProfileScreen from "../../../features/profil/screens/UserProfileScreen";


const Stack = createNativeStackNavigator<SearchStackParamList>();

export default function SearchStack() {
  const { theme } = useTheme();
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
        options={{ title: "Rechercher" }}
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
        component={UserProfileScreen}
        options={{ title: "Profil" }}
      />
    </Stack.Navigator>
  );
}
