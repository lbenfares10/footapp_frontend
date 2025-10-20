import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { palette } from "../../../shared/styles/theme";
import MyMatches from "../../../features/myMatches/screens/MyMatches";
import MatchDetails from "../../../features/search/screens/MatchDetails";

const Stack = createNativeStackNavigator();

export default function MyMatchesStack() {
  return (
    <Stack.Navigator
      screenOptions={{ headerStyle: { backgroundColor: palette.background }, headerTintColor: palette.text.primary }}
    >
      <Stack.Screen name="MyMatchesHome" component={MyMatches} options={{ title: "Vos matchs" }} />
      <Stack.Screen name="MatchDetails" component={MatchDetails} options={{ title: "Détails du match" }} />
    </Stack.Navigator>
  );
}
