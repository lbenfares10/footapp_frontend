import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { MyMatchesStackParamList } from "../types";
import { useTheme } from "../../../shared/theme/provider";
import MyMatches from "../../../features/myMatches/screens/MyMatches";
import MatchDetails from "../../../features/search/screens/MatchDetails";
import UserProfileScreen from "../../../features/profil/screens/UserProfileScreen";

const Stack = createNativeStackNavigator<MyMatchesStackParamList>();

export default function MyMatchesStack() {
  const { theme } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.accent.default },
        headerTintColor: theme.colors.accent.onAccent
      }}
    >
      <Stack.Screen name="MyMatchesHome" component={MyMatches} options={{ title: "Vos matchs" }} />
      <Stack.Screen name="MatchDetails" component={MatchDetails} options={{ title: "Détails du match" }} />
      <Stack.Screen name="UserProfile" component={UserProfileScreen} options={{ title: "Profil" }} />
    </Stack.Navigator>
  );
}
