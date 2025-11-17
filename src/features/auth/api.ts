// API d'authentification
// - utilise le client http partagé
// - pose/retire le token via storage
// - remonte des erreurs lisibles

import { http, getHttpErrorMessage, withTimeoutSignal } from "../../shared/lib/http";
import { ApiOpts, AppleLoginRequest, AuthRequest, GoogleLoginRequest, PasswordResetRequest } from "./types/AuthRequest";
import { AuthResponse } from "./types/AuthResponse";
import { RegisterRequest } from "./types/RegisterRequest";
import { removeTokenFromStorage } from "./services/storage";
import { User } from "../../data/dto/User";

// Register
export async function register(data: RegisterRequest): Promise<string> {
  const apiURL = "/api/auth/register";
  try {
    const res = await http.post<string>(apiURL, data);
    return res.data; // Backend renvoie un message de succès
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Inscription impossible"));
  }
}

// Login
export async function login(data: AuthRequest, opts?: ApiOpts): Promise<AuthResponse> {
  const apiURL = "/api/auth/login";
  try {
    const res = await http.post<AuthResponse>(
      apiURL,
      data,
      { signal: withTimeoutSignal({ signal: opts?.signal, timeoutMs: opts?.timeoutMs ?? 10000 }) } // 10s
    );
    const token = res.data?.token;
    if (!token) throw new Error("Token manquant dans la réponse");
    return res.data;
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Connexion impossible"));
  }
}

// SSO Google
export async function loginWithGoogle(idToken: string, opts?: ApiOpts): Promise<AuthResponse> {
  try {
    const res = await http.post<AuthResponse>(
      "/api/auth/google",
      { idToken }
    );
    const token = res.data?.token;
    if (!token) throw new Error("Token manquant dans la réponse");
    return res.data;
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Connexion Google impossible"));
  }
}

// SSO Apple
export async function loginWithApple(data: AppleLoginRequest, opts?: ApiOpts): Promise<string> {
  try {
    const res = await http.post<AuthResponse>(
      "/api/auth/login/apple",
      data,
      { signal: withTimeoutSignal({ signal: opts?.signal, timeoutMs: opts?.timeoutMs ?? 12000 }) }
    );
    const token = res.data?.token;
    if (!token) throw new Error("Token manquant dans la réponse");
    return token;
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Connexion Apple impossible"));
  }
}



// Logout local (server-side logout si besoin plus tard)
export async function logout(): Promise<void> {
  await removeTokenFromStorage();
  // (option) appeler /api/auth/logout si le backend l'expose
}

// Récupérer les infos de l'utilisateur connecté avec son ID
export async function getUserById(userId: number) {
  const apiURL = `/api/users/${userId}`;
  try {
    const user = await http.get<User>(apiURL);
    return user;
  } catch (error) {
    throw new Error(getHttpErrorMessage(error, "Impossible de récupérer les informations de l'utilisateur connecté."));
  }
}

// Mot de passe oublié
export async function requestPasswordReset(email: string) {
  try {
    const res = http.post('/api/auth/password/reset-request', { email });
    return res;
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Erreur lors de requestPasswordReset"));
  }
}

export async function confirmPasswordReset(email: string, code: string, newPassword: string) {
  try {
    const res = http.post('/api/auth/password/reset-confirm', { email, code, newPassword });
    return res;
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Erreur lors de confirmPasswordReset"));
  }
}
