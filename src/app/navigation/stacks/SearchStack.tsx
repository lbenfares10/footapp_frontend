
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SearchStackParamList } from "../types";
import { palette } from "../../../shared/styles/theme";
import SearchHome from "../../../features/search/screens/SearchHome";
import SearchResults from "../../../features/search/screens/SearchResults";
import MatchDetails from "../../../features/search/screens/MatchDetails";


const Stack = createNativeStackNavigator<SearchStackParamList>();

export default function SearchStack() {
  return (
    <Stack.Navigator
      initialRouteName="SearchHome"
      screenOptions={{
        headerStyle: { backgroundColor: palette.background },
        headerTintColor: palette.text.primary,
        contentStyle: { backgroundColor: palette.background },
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
    </Stack.Navigator>
  );
}
