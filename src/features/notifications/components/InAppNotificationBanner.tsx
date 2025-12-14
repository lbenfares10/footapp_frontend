import React, { useEffect, useMemo } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNotifications } from "../services/NotificationProvider";
import { useNavigation } from "@react-navigation/native";
import type { Theme } from "../../../shared/theme/types";
import { useTheme } from "../../../shared/theme/provider";

export const InAppNotificationBanner: React.FC = () => {
  const { notifications, markAsRead, openedAt } = useNotifications();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();

  const styles = useMemo(() => createStyles(theme), [theme]);

  // 🔥 seulement non lues ET plus récentes que l’ouverture
  const current = notifications.find(
    (n) => !n.read && n.createdAt > openedAt
  );

  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(() => {
    }, 10_000);
    return () => clearTimeout(timer);
  }, [current, markAsRead]);


  if (!current) return null;

  const iconName =
    current.type === "success"
      ? "checkmark-circle-outline"
      : current.type === "error"
      ? "close-circle-outline"
      : current.type === "warning"
      ? "alert-circle-outline"
      : "information-circle-outline";

  const backgroundColor =
    current.type === "success"
      ? "#2E7D32"
      : current.type === "error"
      ? "#C62828"
      : current.type === "warning"
      ? "#EF6C00"
      : "#1565C0";

  const handlePress = () => {
    // 👉 clic sur le bandeau : NAVIGATION SEULEMENT
    if (current.target) {
      navigation.navigate(current.target.screen, current.target.params);
    }
    markAsRead(current.id);

  };

  const handleClose = () => {
    // 👉 clic sur la croix : mark as read (front + backend)
    markAsRead(current.id);
  };

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor }]}
      activeOpacity={0.9}
      onPress={handlePress}
    >
      <Ionicons
        name={iconName}
        size={20}
        color="#FFFFFF"
        style={styles.icon}
      />
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{current.title}</Text>
        <Text style={styles.message} numberOfLines={2}>
          {current.message}
        </Text>
      </View>

      <TouchableOpacity
        onPress={handleClose}
        style={styles.closeButton}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="close-outline" size={18} color="#FFFFFF" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      position: "absolute",
      top: 100,
      left: 12,
      right: 12,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 12,
      flexDirection: "row",
      alignItems: "center",
      shadowColor: "#000",
      shadowOpacity: 0.18,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 6 },
      elevation: 5,
      zIndex: 100,
    },
    icon: { marginRight: 8 },
    title: {
      color: "#FFFFFF",
      fontWeight: "700",
      fontSize: 14,
      marginBottom: 2,
    },
    message: {
      color: "#F5F5F5",
      fontSize: 13,
    },
    closeButton: {
      position: "absolute",
      top: 6,
      right: 6,
    },
  });
