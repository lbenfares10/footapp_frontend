// src/features/notifications/services/NotificationProvider.tsx
import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { notificationService } from "../api";
import { mapToInAppNotifications } from "../../../shared/utils/notificationMapper";
import { InAppNotification } from "../../../data/types/InAppNotification";
import { NotificationContextValue } from "../../../data/types/NotificationContextValue";
import { Client } from "@stomp/stompjs";
import {
  createNotificationsClient,
  attachNotificationsHandlers,
} from "./notificationsWsClient";
import { useAuth } from "../../auth/provider/AuthProvider";
import { useToast } from "../../../shared/toast/ToastProvider";

const NotificationContext = createContext<NotificationContextValue | undefined>(
  undefined
);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const { user, token } = useAuth();
  const userId = user?.id;
  // moment où le provider est monté = ouverture de session/app
  const [openedAt] = useState(() => Date.now());

  const stompClientRef = useRef<Client | null>(null);
  const toast = useToast();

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
      toast.error("Erreur chargement notifications backend:" + error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Charge les notifications au démarrage
  useEffect(() => {
    if (userId) {
      loadFromBackend();
    }
  }, [userId, loadFromBackend]);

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
        toast.error("Erreur mark as read:" + error);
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
        toast.error("Erreur mark all:" + error);
      }
    },
    [userId, loadFromBackend]
  );

  const deleteNotification = useCallback(
    async (id: string) => {
      if (!userId) return;

      try {
        await notificationService.delete(parseInt(id, 10), userId);
        await loadFromBackend();
      } catch (error) {
        toast.error("Erreur delete notification:" + error);
      }
    },
    [userId, loadFromBackend]
  );

  const deleteAllNotifications = useCallback(
    async () => {
      if (!userId) return;

      try {
        await notificationService.deleteAll(userId);
        await loadFromBackend();
      } catch (error) {
        toast.error("Erreur delete all notifications:" + error);
      }
    },
    [userId]
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Connexion WebSocket notifications
  useEffect(() => {
    if (!userId || !token) return;

    const client = createNotificationsClient(token);

    attachNotificationsHandlers(client, (newNotifs) => {
      setNotifications((prev) => {
        const merged = [...newNotifs, ...prev];

        // Auto-hide bannières après 5s (sans toucher à read)
        newNotifs.forEach((n) => {
          setTimeout(() => {
            setNotifications((innerPrev) =>
              innerPrev.map((notif) =>
                notif.id === n.id ? { ...notif, bannerVisible: false } : notif
              )
            );
          }, 4000);
        });

        return merged;
      });
    });

    console.log("[WS NOTIF] Activation du client STOMP");
    client.activate(); // 👈 IMPORTANT

    stompClientRef.current = client;

    return () => {
      if (stompClientRef.current) {
        console.log("[WS NOTIF] Deactivate STOMP client");
        stompClientRef.current.deactivate();
        stompClientRef.current = null;
      }
    };
  }, [userId, token]);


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
        deleteNotification,
        deleteAllNotifications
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
