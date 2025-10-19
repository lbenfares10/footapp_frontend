import { http } from "../../shared/lib/http";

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
