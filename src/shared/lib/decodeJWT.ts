

/** Décode un JWT en JSON (payload) — renvoie null si invalide */
export function decodeJwt(token: string): Record<string, any> | null {
  try {
    const parts = token.split(".");
    if (!parts[1]) return null;
    const json = base64UrlDecode(parts[1]);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/** Extrait uid numérique depuis le JWT (ou null) */
export function getUidFromToken(token: string | null): number | null {
  if (!token) return null;
  const p = decodeJwt(token);
  if (!p || p.uid == null) return null;
  const n = typeof p.uid === "string" ? Number(p.uid) : p.uid;
  return Number.isFinite(n) ? n : null;
}

export function decodeEmailFromJwt(token: string): string | null {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = Buffer.from(base64, "base64").toString("utf8");
    const payload = JSON.parse(json);
    const email = payload?.sub || payload?.email;
    return typeof email === "string" ? email : null;
  } catch {
    return null;
  }
}

export function base64UrlDecode(input: string): string {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLength = (4 - (base64.length % 4)) % 4;
  const padded = base64 + "=".repeat(padLength);
  try {
    // @ts-ignore
    return Buffer.from(padded, "base64").toString("utf8");
  } catch {
    // @ts-ignore
    const decoded = globalThis.atob ? globalThis.atob(padded) : "";
    try { return decodeURIComponent(escape(decoded)); } catch { return decoded; }
  }
}


