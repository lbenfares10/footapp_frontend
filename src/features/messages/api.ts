import { User } from "../../data/dto/User";
import { http } from "../../shared/lib/http";
import { Conversation, Message, SendMessageRequest } from "./types";

// reconstruit wss/ws à partir de baseURL
export function computeWsUrl(): string {
  const base = http.defaults.baseURL ?? "";
  return base.startsWith("https")
    ? base.replace(/^https/, "wss") + "/ws"
    : base.replace(/^http/, "ws") + "/ws";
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
  getConversations: () =>
    axiosJson<Conversation[]>(http.get("/api/messages/conversations")),

  getMessages: (conversationId: number) =>
    axiosJson<Message[]>(http.get(`/api/messages/conversations/${conversationId}`)),

  sendMessage: (req: SendMessageRequest) =>
    axiosJson<Message>(http.post("/api/messages", req)),

  getSuggestions: () =>
    axiosJson<User[]>(http.get("api/users")), // Using all users as suggestions for now

  createConversationForMatch: (matchId: number) =>
    axiosJson<Conversation>(http.post(`/api/messages/matches/${matchId}`)),
};
