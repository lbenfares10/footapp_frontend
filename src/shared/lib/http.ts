// Client Axios centralisé, prêt pour RN/Expo.
// - baseURL lit une var d'env si dispo, sinon fallback local
// - intercepteur request ajoute le token si présent
// - intercepteur response normalise quelques erreurs fréquentes

import axios, { AxiosError } from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AUTH_TOKEN_KEY } from "../constants";

const DEFAULT_BASE_URL =
  // Priorité aux variables Expo (prod/dev), sinon fallback local
  process.env.EXPO_PUBLIC_API_URL ||
  "http://192.168.1.134:8081";

export const http = axios.create({
  baseURL: DEFAULT_BASE_URL,
  timeout: 15_000,
});

// 📨 Intercepteur REQUEST: ajoute Authorization: Bearer <token> si dispo
http.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      config.headers = config.headers ?? {};
      (config.headers as any).Authorization = `Bearer ${token}`;
    }
  } catch {
    // pas de crash ici; on laisse passer la requête sans token
  }
  return config;
});

// 📩 Intercepteur RESPONSE: place pour gérer 401/403 globalement
http.interceptors.response.use(
  (resp) => resp,
  async (error: AxiosError) => {
    const status = (error.response?.status ?? 0) as number;
    if (status === 401 || status === 403) {
      // TODO (plus tard): purge token + redirect vers Login via un navigationRef
      // await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
    }
    return Promise.reject(error);
  }
);

// 🧰 Helper pour normaliser les erreurs axios → message lisible
export function getHttpErrorMessage(err: unknown, fallback = "Erreur inconnue") {
  if (axios.isAxiosError(err)) {
    const data: any = err.response?.data;
    // backend peut renvoyer { message: "..."} ou autre format
    if (typeof data === "string") return data;
    if (data?.message && typeof data.message === "string") return data.message;
    if (err.message) return err.message;
  } else if (err instanceof Error) {
    return err.message;
  }
  return fallback;
}
