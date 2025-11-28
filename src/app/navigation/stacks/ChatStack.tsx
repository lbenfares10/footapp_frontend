import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ChatStackParamList } from "../types";
import { useTheme } from "../../../shared/theme/provider";
import Inbox from "../../../features/messages/screens/Inbox";
import Messages from "../../../features/messages/screens/Messages";

const Stack = createNativeStackNavigator<ChatStackParamList>();

export default function ChatStack() {
  const { theme } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.accent.default },
        headerTintColor: theme.colors.accent.onAccent,
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <Stack.Screen
        name="Inbox"
        component={Inbox}
        options={{ title: "Discussions" }}
      />
      <Stack.Screen
        name="Messages"
        children={({ route }) => (
          <Messages otherUserId={route.params?.otherUserId ?? 2} />
        )}
        options={{ title: 'Messages' }}
      />
    </Stack.Navigator>
  );
}
