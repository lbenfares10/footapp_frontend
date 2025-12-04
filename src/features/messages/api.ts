import { http } from "../../shared/lib/http";
import { SendMessageRequest } from "./types";
import { Page } from "../../data/model/Page";
import { Conversation } from "../../data/dto/Conversation";
import { Message } from "../../data/dto/Message";

// reconstruit wss/ws à partir de baseURL
export function computeWsUrl(): string {
  const base = http.defaults.baseURL ?? "";
  return base.startsWith("https")
    ? base.replace(/^https/, "wss") + "/api/ws"
    : base.replace(/^http/, "ws") + "/api/ws";
}

export async function axiosJson<T>(p: Promise<any>): Promise<T> {
  try {
    const r = await p;
    return r.data as T;
  } catch (e: any) {
    const s = e?.response?.status;
    const b =
      typeof e?.response?.data === "string"
        ? e.response.data
        : JSON.stringify(e?.response?.data ?? {});
    throw new Error(`HTTP ${s ?? "??"} • ${b}`);
  }
}

export const messagesApi = {
  getMessages: (conversationId: number, page = 0, size = 20) =>
    axiosJson<Page<Message>>(http.get(`/api/messages/conversations/${conversationId}`, { params: { page, size } })),

  sendMessage: (req: SendMessageRequest) =>
    axiosJson<Message>(http.post("/api/messages", req)),

  createConversationForMatch: (matchId: number) =>
    axiosJson<Conversation>(http.post(`/api/messages/matches/${matchId}`)),
};
