import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ChatStackParamList } from "../types";
import { useTheme } from "../../../shared/theme/provider";
import Inbox from "../../../features/messages/screens/Inbox";
import Messages from "../../../features/messages/screens/Messages";
import { useTranslation } from "../../../shared/locales/provider";
const Stack = createNativeStackNavigator<ChatStackParamList>();

export default function ChatStack() {
  const { theme } = useTheme();
  const { t } = useTranslation();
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
        options={{ title: t.messages.inbox.title }}
      />
      <Stack.Screen
        name="Messages"
        component={Messages}
        options={{ title: t.messages.messages.title }}
      />
    </Stack.Navigator>
  );
}
