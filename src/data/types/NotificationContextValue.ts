// src/data/types/NotificationContextValue.ts
import { InAppNotification } from './InAppNotification';

export type NotificationContextValue = {
  notifications: InAppNotification[];
  unreadCount: number;
  loading: boolean;
  showNotification: () => Promise<void>; // plus besoin de param ici
  markAsRead: (id: string) => Promise<void> | void;
  markAllAsRead: () => Promise<void> | void;
  loadFromBackend: () => Promise<void> | void;
  openedAt: number;
  deleteNotification: (id: string) => Promise<void>;
  deleteAllNotifications: () => Promise<void>;   
};
