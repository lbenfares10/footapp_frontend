import { getTokenFromStorage } from "./storage";
import { AUTH_STATUS, type AuthStatus } from "../constants";

/** (Optionnel) Exemple futur de validation serveur avec timeout */
async function validateTokenWithServer(token: string): Promise<boolean> {
  // Pour l’instant, on "simule" une validation très rapide.
  await delay(50);
  return !!token;
}

/** Point d'entrée : renvoie "authenticated" si session valide, sinon "guest" */
export async function bootstrapAuth(): Promise<AuthStatus> {
  const token = await getTokenFromStorage();
  if (!token) return AUTH_STATUS.GUEST;

  const ok = await validateTokenWithServer(token);
  return ok ? AUTH_STATUS.AUTHENTICATED : AUTH_STATUS.GUEST;
}

/** Timeout utilitaire (éviter de bloquer l'app si réseau lent/bloqué) */
function delay(ms: number) {
  return new Promise((res) => setTimeout(res, ms));
}
