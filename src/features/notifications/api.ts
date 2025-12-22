import { NotificationDto } from '../../data/dto/Notification';
import { http } from "../../shared/lib/http";

export const notificationService = {
  getNotifications: async (userId: number): Promise<NotificationDto[]> => {
    //console.log("Fetching notifications for userId:", userId);
    const response = await http.get('/api/notifications', {
      params: { userId }
    });
    //console.log("Fetched notifications:", response.data);
    return response.data;
  },

  getUnreadCount: async (userId: number): Promise<number> => {
    const response = await http.get('/api/notifications/unread', {
      params: { userId }
    });
    return response.data;
  },

  markAsRead: async (id: number, userId: number): Promise<void> => {
    await http.post(`/api/notifications/${id}/read`, null, {
      params: { userId }
    });
  },

  markAllAsRead: async (userId: number): Promise<void> => {
    await http.post('/api/notifications/mark-all-read', null, {
      params: { userId }
    });
  },

  delete: async (id: number, userId: number): Promise<void> => {
    await http.delete(`/api/notifications/${id}`, {
      params: { userId },
    });
  },

  deleteAll: async (userId: number): Promise<void> => {
    await http.delete("/api/notifications", {
      params: { userId },
    });
  },
};
