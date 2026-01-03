import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { MyMatchesStackParamList } from "../types";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import MyMatches from "../../../features/myMatches/screens/MyMatches";
import MatchDetails from "../../../features/search/screens/MatchDetails";
import UserProfileOverview from "../../../features/profil/screens/UserProfileOverview";

const Stack = createNativeStackNavigator<MyMatchesStackParamList>();

export default function MyMatchesStack() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.accent.default },
        headerTintColor: theme.colors.accent.onAccent
      }}
    >
      <Stack.Screen name="MyMatchesHome" component={MyMatches} options={{ title: t.navigation.myMatches }} />
      <Stack.Screen name="MatchDetails" component={MatchDetails} options={{ title: t.search.navigation.matchDetails }} />
      <Stack.Screen name="UserProfile" component={UserProfileOverview} options={{ title: t.profil.userProfile.title }} />
    </Stack.Navigator>
  );
}
