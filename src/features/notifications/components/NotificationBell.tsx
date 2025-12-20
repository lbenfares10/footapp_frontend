import React from "react";
import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNotifications } from "../services/NotificationProvider";

type Props = {
  navigation: any;
};

const NotificationsBell: React.FC<Props> = ({ navigation }) => {
  const { unreadCount } = useNotifications();

  return (
    <Pressable
      onPress={() => navigation.navigate("Notifications")}
      style={{ marginRight: 30 }}
    >
      <View>
        <Ionicons
          name="notifications-outline"
          size={32}        // cloche plus grande
          color="#FFFFFF"
        />
        {unreadCount > 0 && (
          <View
            style={{
              position: "absolute",
              top: -1,
              right: 2,
              minWidth: 16,
              height: 19,
              borderRadius: 10,
              backgroundColor: "#E53935",
              justifyContent: "center",
              alignItems: "center",
              paddingHorizontal: 2,
              borderWidth: 1.5,
              borderColor: "#FFFFFF",
            }}
          >
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 12,   // texte plus petit
                fontWeight: "700",
              }}
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
};

export default NotificationsBell;
