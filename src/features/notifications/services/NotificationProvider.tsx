// src/features/notifications/screens/NotificationProvider.tsx
import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { notificationService } from "../api";
import { mapToInAppNotifications } from "../../../shared/utils/notificationMapper";
import { InAppNotification } from "../../../data/types/InAppNotification";
import { NotificationContextValue } from "../../../data/types/NotificationContextValue";
import { useAuth } from "../../auth/provider/AuthProvider"; // ➕ AJOUTÉ

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth(); // ➕ Récupère userId
  const userId = user?.id; // ➕

  console.log("NOTIFICATIONS STATE:", notifications);

  // ➕ CORRIGÉ : utilise userId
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
      console.error('Erreur chargement notifications backend:', error);
    } finally {
      setLoading(false);
    }
  }, [userId]); // ➕ dépendance userId

  // Ta logique existante showNotification (in-app uniquement)
  const showNotification: NotificationContextValue["showNotification"] = useCallback((n) => {
    setNotifications((prev) => [
      {
        ...n,
        read: false,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
  }, []);

  // ➕ CORRIGÉ : utilise userId
  const markAsRead = useCallback(async (id: string) => {
    if (!userId) return;
    
    try {
      await notificationService.markAsRead(parseInt(id), userId);
      await loadFromBackend();
    } catch (error) {
      console.error('Erreur mark as read:', error);
    }
  }, [userId, loadFromBackend]);

  // ➕ CORRIGÉ : utilise userId
  const markAllAsRead = useCallback(async () => {
    if (!userId) return;
    
    try {
      await notificationService.markAllAsRead(userId);
      await loadFromBackend();
    } catch (error) {
      console.error('Erreur mark all:', error);
    }
  }, [userId, loadFromBackend]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  // ➕ CORRIGÉ : load seulement si userId dispo
  useEffect(() => {
    if (userId) {
      loadFromBackend();
      
      const interval = setInterval(() => {
        loadFromBackend();
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [userId, loadFromBackend]); // ➕ dépendance userId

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
