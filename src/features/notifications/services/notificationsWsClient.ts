// src/features/notifications/services/notificationsWsClient.ts
import { Client, IMessage, IFrame } from "@stomp/stompjs";
import { mapToInAppNotifications } from "../../../shared/utils/notificationMapper";
import { InAppNotification } from "../../../data/types/InAppNotification";
import { http } from "../../../shared/lib/http";

export type OnNewNotification = (notifs: InAppNotification[]) => void;

/**
 * Crée et configure un client STOMP pour les notifications.
 * Le token sera passé depuis le composant (via connectHeaders).
 */
export function createNotificationsClient(token: string): Client {
  const wsUrl = computeWsUrl();
  console.log("🔌 WS Notifications →", wsUrl);
  console.log("🔑 Token présent (notif):", token ? "Oui" : "Non");

  const client = new Client({
    webSocketFactory: () =>
      new WebSocket(wsUrl, ["v10.stomp", "v11.stomp", "v12.stomp"]),
    connectHeaders: {
      Authorization: `Bearer ${token}`,
    },
    debug: (msg) => console.log("[STOMP NOTIF]", msg),
    reconnectDelay: 5000,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,
    forceBinaryWSFrames: true,
    appendMissingNULLonIncoming: true,
  });

  return client;
}

/**
 * Attache les handlers et s'abonne à /user/queue/notifications.
 */
export function attachNotificationsHandlers(
  client: Client,
  onNew: OnNewNotification
) {
  client.onConnect = (frame: IFrame) => {
    console.log("✅ WS NOTIF connecté");
    console.log("📡 Frame NOTIF:", frame.command);

    client.subscribe("/user/queue/notifications", (message: IMessage) => {
      try {
        const dto = JSON.parse(message.body);
        const mapped = mapToInAppNotifications([dto]);
        onNew(mapped);
      } catch (e) {
        console.error("❌ Erreur parsing notif WS:", e);
      }
    });
  };

  client.onStompError = (frame: IFrame) => {
    console.error("❌ Erreur STOMP NOTIF:", frame.headers["message"]);
    console.error("📄 Body:", frame.body);
  };

  client.onWebSocketError = (event: any) => {
    console.error("❌ Erreur WebSocket NOTIF:", event);
  };
}


export function computeWsUrl(): string {
  const base = http.defaults.baseURL ?? "";
  return base.startsWith("https")
    ? base.replace(/^https/, "wss") + "/api/ws"
    : base.replace(/^http/, "ws") + "/api/ws";
}