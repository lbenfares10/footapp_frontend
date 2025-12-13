export interface NotificationDto {
    id: number;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
    matchId?: number;
    read: boolean;
    createdAt: string;
  }