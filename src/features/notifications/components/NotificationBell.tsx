import React from "react";
import { View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNotifications } from "../services/NotificationProvider";
import Badge from "../../../shared/ui/Badge";
import { useTheme } from "../../../shared/theme/provider";

type Props = {
  navigation: any;
};

const NotificationsBell: React.FC<Props> = ({ navigation }) => {
  const { theme } = useTheme();
  const { unreadCount } = useNotifications();

  return (
    <Pressable
      onPress={() => navigation.navigate("Notifications")}
      style={{ padding: 5 }}
    >
      <View style={{ position: 'relative' }}>
        <Ionicons
          name="notifications-outline"
          size={28}
          color={theme.colors.accent.onAccent}
        />
        {unreadCount > 0 && (
          <Badge count={unreadCount} />
        )}
      </View>
    </Pressable>
  );
};

export default NotificationsBell;
