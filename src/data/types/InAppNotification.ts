export type InAppNotification = {
  id: string;
  title: string;
  message: string;
  type?: "info" | "success" | "warning" | "error";
  read: boolean;
  createdAt: number;
  target?: {
    screen: string;
    params?: any;
  };
  bannerVisible: boolean;
};