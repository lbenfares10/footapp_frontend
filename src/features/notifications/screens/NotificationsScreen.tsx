import React, { useMemo, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

import { useNotifications } from "../services/NotificationProvider";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";
import { InAppNotification } from "../../../data/types/InAppNotification";

export const NotificationsScreen: React.FC = () => {
  const { notifications, markAsRead, markAllAsRead } = useNotifications();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const handlePressNotification = useCallback(
    (notif: InAppNotification) => {
      // 1) mark as read (id est une string)
      markAsRead(notif.id);

      // 2) si target existe, on navigue
      if (notif.target?.screen) {
        navigation.navigate(notif.target.screen, notif.target.params ?? {});
      }
    },
    [markAsRead, navigation]
  );

  return (
    <View style={styles.screen}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Notifications</Text>
        {notifications.some((n) => !n.read) && (
          <TouchableOpacity onPress={markAllAsRead}>
            <Text style={styles.markAll}>Tout marquer comme lu</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Tu n’as aucune notification pour l’instant.
          </Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.item, !item.read && styles.itemUnread]}
            onPress={() => handlePressNotification(item)}
          >
            <View style={styles.itemIcon}>
              <Ionicons
                name={
                  item.type === "success"
                    ? "checkmark-circle-outline"
                    : item.type === "error"
                    ? "close-circle-outline"
                    : item.type === "warning"
                    ? "alert-circle-outline"
                    : "information-circle-outline"
                }
                size={20}
                color={
                  item.read
                    ? theme.colors.text.secondary
                    : theme.colors.accent.default
                }
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              <Text style={styles.itemMessage} numberOfLines={2}>
                {item.message}
              </Text>
            </View>

            {!item.read && <View style={styles.unreadDot} />}
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.bg.surface,
    },
    headerRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 8,
    },
    title: {
      fontSize: 20,
      fontWeight: "700",
      color: theme.colors.text.primary,
    },
    markAll: {
      fontSize: 13,
      color: theme.colors.accent.default,
      fontWeight: "600",
    },
    listContent: {
      paddingHorizontal: 12,
      paddingBottom: 24,
    },
    empty: {
      textAlign: "center",
      marginTop: 40,
      color: theme.colors.text.secondary,
    },
    item: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 10,
      paddingHorizontal: 10,
      borderRadius: 12,
      backgroundColor: theme.colors.bg.surface,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    itemUnread: {
      backgroundColor: theme.colors.bg.elevated ?? theme.colors.bg.surface,
      borderColor: theme.colors.accent.default + "55",
    },
    itemIcon: {
      marginRight: 10,
    },
    itemTitle: {
      fontSize: 15,
      fontWeight: "600",
      color: theme.colors.text.primary,
      marginBottom: 2,
    },
    itemMessage: {
      fontSize: 13,
      color: theme.colors.text.secondary,
    },
    unreadDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.colors.accent.default,
      marginLeft: 8,
    },
  });