import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { SearchStackParamList } from "../types";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";

import SearchHome from "../../../features/search/screens/SearchHome";
import SearchResults from "../../../features/search/screens/SearchResults";
import MatchDetails from "../../../features/search/screens/MatchDetails";
import UserProfileOverview from "../../../features/profil/screens/UserProfileOverview";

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
        options={{ title: t.search.navigation.searchHome }}
      />

      <Stack.Screen
        name="SearchResults"
        component={SearchResults}
        options={{ title: t.search.navigation.searchResults }}
      />

      <Stack.Screen
        name="MatchDetails"
        component={MatchDetails}
        options={{ title: t.search.navigation.matchDetails }}
      />

      <Stack.Screen
        name="UserProfile"
        component={UserProfileOverview}
        options={{ title: t.profil.userProfile.title }}
      />

    </Stack.Navigator>
  );
}
