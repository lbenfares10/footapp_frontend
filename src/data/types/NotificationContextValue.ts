// src/data/types/NotificationContextValue.ts
import { InAppNotification } from './InAppNotification';

export interface NotificationContextValue {
  notifications: InAppNotification[];
  unreadCount: number;
  loading: boolean; // ➕ AJOUTE ÇA
  showNotification: (notification: InAppNotification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  loadFromBackend?: () => Promise<void>; // ➕ optionnel pour pull-to-refresh
}
