// API d'authentification
// - utilise le client http partagé
// - pose/retire le token via storage
// - remonte des erreurs lisibles

import { http, getHttpErrorMessage } from "../../shared/lib/http";
import { AuthRequest } from "./types/AuthRequest";
import { AuthResponse } from "./types/AuthResponse";
import { RegisterRequest } from "./types/RegisterRequest";
import { setToken, removeToken } from "./services/storage";

// 📝 Register
export async function register(data: RegisterRequest): Promise<string> {
  try {
    const res = await http.post<string>("/api/auth/register", data);
    // Backend renvoie un message de succès (string)
    return res.data;
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Inscription impossible"));
  }
}

// 🔐 Login
export async function login(data: AuthRequest): Promise<string> {
  try {
    const res = await http.post<AuthResponse>("/api/auth/login", data);
    const token = res.data?.token;
    if (!token) throw new Error("Token manquant dans la réponse");
    await setToken(token);
    return token;
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Connexion impossible"));
  }
}

// 🚪 Logout local (server-side logout si besoin plus tard)
export async function logout(): Promise<void> {
  await removeToken();
  // (option) appeler /api/auth/logout si le backend l'expose
}
