import React, { useMemo, useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";

import { useNotifications } from "../services/NotificationProvider";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import { InAppNotification } from "../../../data/types/InAppNotification";
import { useToast } from "../../../shared/toast/ToastProvider";

export const NotificationsScreen: React.FC = () => {
  const {
    notifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
    loadFromBackend,
  } = useNotifications();

  const { theme } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const toast = useToast();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [refreshing, setRefreshing] = useState(false);

  // 🔄 FORCER RECHARGEMENT QUAND LE SCREEN SE MONTE
  useFocusEffect(
    useCallback(() => {
      const loadNotifications = async () => {
        console.log("📱 NotificationsScreen: focus - rechargement notifications");
        try {
          await loadFromBackend();
        } catch (error) {
          console.error("❌ Erreur rechargement notifications screen:", error);
        }
      };
      loadNotifications();
    }, [loadFromBackend])
  );

  const handlePressNotification = useCallback(
    (notif: InAppNotification) => {
      markAsRead(notif.id);
      if (notif.target?.screen) {
        // ✅ CORRECTION NAVIGATION: utiliser le bon stack selon le screen
        if (notif.target.screen === 'MatchDetails') {
          navigation.navigate('MyMatches', {
            screen: 'MatchDetails',
            params: notif.target.params ?? {},
          });
        } else {
          navigation.navigate("Search", {
            screen: notif.target.screen,
            params: notif.target.params ?? {},
          });
        }
      }
    },
    [markAsRead, navigation]
  );

  // 🔄 PULL-TO-REFRESH
  const onRefresh = useCallback(async () => {
    console.log("🔄 Pull-to-refresh notifications");
    setRefreshing(true);
    try {
      await loadFromBackend();
      toast.success("Notifications actualisées");
    } catch (error) {
      console.error("❌ Erreur refresh notifications:", error);
      toast.error("Erreur de rafraîchissement");
    } finally {
      setRefreshing(false);
    }
  }, [loadFromBackend, toast]);

  const handleDeleteNotification = useCallback(
    (notif: InAppNotification) => {
      deleteNotification(notif.id);
    },
    [deleteNotification]
  );

  const handleDeleteAll = useCallback(() => {
    if (!notifications.length) return;

    toast.showActionToast({
      message: t.notifications.screen.deleteAllMessage,
      type: "warning",
      actions: [
        {
          label: t.notifications.screen.deleteAllCancel,
          onPress: () => { },
          variant: "secondary"
        },
        {
          label: t.notifications.screen.deleteAllConfirm,
          onPress: () => {
            deleteAllNotifications();
            toast.success(t.notifications.screen.deleteAllSuccess);
          }
        }
      ]
    });
  }, [notifications.length, deleteAllNotifications, t, toast]);

  return (
    <View style={styles.screen}>
      <View style={styles.headerRow}>
        {notifications.length > 0 && (
          <>
            <TouchableOpacity
              onPress={markAllAsRead}
              style={styles.actionLeft}
            >
              <Ionicons
                name="checkmark-done-outline"
                size={18}
                color={theme.colors.accent.default}
              />
              <Text style={styles.actionTextPrimary}>{t.notifications.screen.markAllRead}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleDeleteAll}
              style={styles.actionRight}
            >
              <Ionicons
                name="trash-outline"
                size={18}
                color={theme.colors.status.danger}
              />
              <Text style={styles.actionTextDanger}>{t.notifications.screen.deleteAll}</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.accent.default]}
            tintColor={theme.colors.accent.default}
          />
        }
        ListEmptyComponent={
          <Text style={styles.empty}>
            {t.notifications.screen.emptyState}
          </Text>
        }
        renderItem={({ item }) => (
          <View style={[styles.item, !item.read && styles.itemUnread]}>
            <TouchableOpacity
              style={styles.itemContent}
              onPress={() => handlePressNotification(item)}
              activeOpacity={0.7}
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

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleDeleteNotification(item)}
              hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
            >
              <Ionicons
                name="trash-outline"
                size={18}
                color={theme.colors.status.danger}
              />
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
};

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      paddingBottom: "30%",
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
    actionLeft: {
      flexDirection: "row",
      alignItems: "center",
    },
    actionRight: {
      flexDirection: "row",
      alignItems: "center",
    },
    actionTextPrimary: {
      marginLeft: 4,
      fontSize: 15,              // ↑ au lieu de 13
      color: theme.colors.accent.default,
      fontWeight: "700",         // plus bold
    },
    actionTextDanger: {
      marginLeft: 4,
      fontSize: 13,
      color: theme.colors.status.danger,
      fontWeight: "500",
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
      justifyContent: "space-between",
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
    itemContent: {
      flexDirection: "row",
      alignItems: "center",
      flexShrink: 1,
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
    deleteButton: {
      marginLeft: 8,
      padding: 8,
      justifyContent: "center",
      alignItems: "center",
    },
  });
