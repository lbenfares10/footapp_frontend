// Client Axios centralisé, prêt pour RN/Expo.
// - baseURL lit une var d'env si dispo, sinon fallback local
// - intercepteur request ajoute le token si présent
// - intercepteur response normalise quelques erreurs fréquentes

import axios, { AxiosError } from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AUTH_TOKEN_KEY } from "../constants";
import { resetToAuth } from "../../app/navigation/navigationRef";
import { createLogger } from "../utils/errors/errorHandler";

// Configuration du retry
const RETRY_CONFIG = {
  maxRetries: 3,
  retryDelay: 1000, // ms
  retryCondition: (error: AxiosError) => {
    // Retry sur erreurs réseau ou 5xx
    const status = error.response?.status;
    return !status || status >= 500 || error.code === 'ERR_NETWORK';
  },
};

const DEFAULT_BASE_URL =  process.env.EXPO_PUBLIC_API_URL ||
   "http://157.173.127.193";   //"";http://192.168.1.157:8081  // si tu utilises pas un émulateur Android

export const http = axios.create({
    baseURL: DEFAULT_BASE_URL,  // ✅ Utilise l'env var !
    timeout: 15_000,
  });
  

  // 📨 Intercepteur REQUEST: ajoute Authorization: Bearer <token> si dispo
http.interceptors.request.use(async (config) => {
  const fullUrl = `${config.baseURL || ''}${config.url || ''}`;
  console.log("📡 Requête →", fullUrl);
  try {
    // ⛔ NE PAS AJOUTER DE TOKEN POUR /api/auth/*
    const url = config.url ?? "";
    if (url.startsWith("/api/auth")) {
  
      return config; // on sort avant d'ajouter le header
    }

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

// 📩 Intercepteur RESPONSE: gestion des erreurs 401/403 + retry
http.interceptors.response.use(
  (resp) => resp,
  async (error: AxiosError & { config?: any }) => {
    const logger = createLogger('HTTP');
    const config = error.config;
    const status = (error.response?.status ?? 0) as number;

    if (status === 401 || status === 403) {
      logger.warn(`Auth error ${status}, redirecting to login`);
      // Purge du token et redirection vers l'écran de connexion
      await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
      resetToAuth();
      return Promise.reject(error);
    }

    // Retry logic
    if (config && RETRY_CONFIG.retryCondition(error)) {
      const retryCount = config._retryCount || 0;
      if (retryCount < RETRY_CONFIG.maxRetries) {
        logger.info(`Retrying request (${retryCount + 1}/${RETRY_CONFIG.maxRetries})`, { url: config.url });
        config._retryCount = retryCount + 1;
        const delay = RETRY_CONFIG.retryDelay * Math.pow(2, retryCount); // Exponential backoff
        return new Promise((resolve) => {
          setTimeout(() => resolve(http(config)), delay);
        });
      }
    }

    // Log final error
    logger.error('HTTP request failed', error);
    return Promise.reject(error);
  }
);

// 🧰 Helper pour normaliser les erreurs axios → message lisible
export function getHttpErrorMessage(err: unknown, fallback = "Erreur réseau") {
  if (axios.isAxiosError(err)) {
    // Si le backend renvoie un message d'erreur explicite
    const backendMessage = (err.response?.data as any)?.message;
    if (backendMessage && typeof backendMessage === "string") {
      return backendMessage;
    }

    const status = err.response?.status;
    if (status === 401) return "Identifiants invalides.";
    if (status === 403) return "Accès refusé.";
    if (status === 404) return "Ressource introuvable.";
    if (status === 429) return "Trop de tentatives, réessayez plus tard.";
    if (status && status >= 500) return "Serveur indisponible. Réessayez.";
    if (err.code === "ERR_CANCELED") return "Requête annulée.";
  }
  return (err as any)?.message || fallback;
}

// Combine un signal externe + un timeout local en un seul signal
export function withTimeoutSignal(opts?: { signal?: AbortSignal; timeoutMs?: number }) {
  if (!opts?.timeoutMs) return opts?.signal;
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), opts.timeoutMs);
  // si l'appelant annule, on annule aussi
  opts?.signal?.addEventListener("abort", () => controller.abort(), { once: true });
  return new AbortControllerProxy(controller, id).signal;
}

// petit util pour clearTimeout proprement
class AbortControllerProxy {
  controller: AbortController;
  id: ReturnType<typeof setTimeout>;
  constructor(controller: AbortController, id: ReturnType<typeof setTimeout>) {
    this.controller = controller;
    this.id = id;
  }
  get signal() {
    const s = this.controller.signal;
    s.addEventListener("abort", () => clearTimeout(this.id), { once: true });
    return s;
  }
}
