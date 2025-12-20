import React, { useMemo } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNotifications } from "../services/NotificationProvider";
import { useNavigation } from "@react-navigation/native";
import type { Theme } from "../../../shared/theme/types";
import { useTheme } from "../../../shared/theme/provider";

export const InAppNotificationBanner: React.FC = () => {
  const { notifications, markAsRead } = useNotifications();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const styles = useMemo(() => createStyles(theme), [theme]);

  // Prend la première non lue
  const current = notifications.find((n) => !n.read && n.bannerVisible);
  console.log("current notif:", current);

  if (!current) {
    return null;
  }

  const iconName =
    current.type === "success"
      ? "checkmark-circle-outline"
      : current.type === "error"
      ? "close-circle-outline"
      : current.type === "warning"
      ? "alert-circle-outline"
      : "information-circle-outline";

  // ⬇️ même variable, mais avec les couleurs du thème
  const backgroundColor =
    current.type === "success"
      ? theme.colors.status.success
      : current.type === "error"
      ? theme.colors.status.danger
      : current.type === "warning"
      ? theme.colors.status.warning
      : theme.colors.status.info;

  const textColor =
    current.type === "success"
      ? theme.colors.status.onSuccess
      : current.type === "error"
      ? theme.colors.status.onDanger
      : current.type === "warning"
      ? theme.colors.status.onWarning
      : theme.colors.status.onInfo;

  const handlePress = () => {
    if (current.target) {
      navigation.navigate(current.target.screen, current.target.params);
    }
    markAsRead(current.id);
  };

  const handleClose = () => {
    markAsRead(current.id);
  };

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor }]} // ⬅️ comme avant
      activeOpacity={0.9}
      onPress={handlePress}
    >
      <Ionicons
        name={iconName}
        size={20}
        color={textColor} // ⬅️ avant: "#FFFFFF"
        style={styles.icon}
      />
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, { color: textColor }]}>
          {current.title}
        </Text>
        <Text
          style={[styles.message, { color: textColor }]}
          numberOfLines={2}
        >
          {current.message}
        </Text>
      </View>

      <TouchableOpacity
        onPress={handleClose}
        style={styles.closeButton}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="close-outline" size={18} color={textColor} />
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
      shadowColor: theme.colors.shadow.default, // avant: "#000"
      shadowOpacity: 0.18,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 6 },
      elevation: 5,
      zIndex: 100,
    },
    icon: { marginRight: 8 },
    title: {
      // la couleur est surchargée via { color: textColor }
      fontWeight: "700",
      fontSize: 14,
      marginBottom: 2,
    },
    message: {
      // pareil, surchargée via { color: textColor }
      fontSize: 13,
    },
    closeButton: {
      position: "absolute",
      top: 6,
      right: 6,
    },
  });
