// src/features/notifications/services/NotificationProvider.tsx
import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import { notificationService } from "../api";
import { mapToInAppNotifications } from "../../../shared/utils/notificationMapper";
import { InAppNotification } from "../../../data/types/InAppNotification";
import { NotificationContextValue } from "../../../data/types/NotificationContextValue";
import { useAuth } from "../../auth/provider/AuthProvider";

const NotificationContext = createContext<NotificationContextValue | undefined>(
  undefined
);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const userId = user?.id;

  // moment où le provider est monté = ouverture de session/app
  const [openedAt] = useState(() => Date.now());

  //console.log("NOTIFICATIONS STATE:", notifications);

  const loadFromBackend = useCallback(async () => {
    if (!userId) {
      console.log("Pas d'utilisateur connecté, skip notifications");
      return;
    }

    setLoading(true);
    try {
      const dtos = await notificationService.getNotifications(userId);
      const backendNotifications = mapToInAppNotifications(dtos);
      setNotifications(backendNotifications);
    } catch (error) {
      console.error("Erreur chargement notifications backend:", error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // ici, showNotification ne crée rien, il peut juste forcer un refresh si tu veux
  const showNotification: NotificationContextValue["showNotification"] =
    useCallback(async () => {
      await loadFromBackend();
    }, [loadFromBackend]);

  const markAsRead = useCallback(
    async (id: string) => {
      if (!userId) return;

      try {
        await notificationService.markAsRead(parseInt(id, 10), userId);
        await loadFromBackend();
      } catch (error) {
        console.error("Erreur mark as read:", error);
      }
    },
    [userId, loadFromBackend]
  );

  const markAllAsRead = useCallback(
    async () => {
      if (!userId) return;

      try {
        await notificationService.markAllAsRead(userId);
        await loadFromBackend();
      } catch (error) {
        console.error("Erreur mark all:", error);
      }
    },
    [userId, loadFromBackend]
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (userId) {
      loadFromBackend();

      const interval = setInterval(() => {
        loadFromBackend();
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [userId, loadFromBackend]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        showNotification,
        markAsRead,
        markAllAsRead,
        loadFromBackend,
        openedAt,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error(
      "useNotifications doit être utilisé dans un NotificationProvider"
    );
  }
  return ctx;
};
