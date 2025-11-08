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
export async function login(data: AuthRequest, opts?: ApiOpts): Promise<string> {
  const apiURL = "/api/auth/login";
  try {
    const res = await http.post<AuthResponse>(
      apiURL,
      data,
      { signal: withTimeoutSignal({ signal: opts?.signal, timeoutMs: opts?.timeoutMs ?? 10000 }) } // 10s
    );
    const token = res.data?.token;
    if (!token) throw new Error("Token manquant dans la réponse");
    return token;
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Connexion impossible"));
  }
}

// SSO Apple
export async function loginWithApple(data: AppleLoginRequest, opts?: ApiOpts): Promise<string> {
  try {
    const res = await http.post<AuthResponse>(
      "/auth/login/apple",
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

// SSO Google
export async function loginWithGoogle(data: GoogleLoginRequest, opts?: ApiOpts): Promise<string> {
  try {
    const res = await http.post<AuthResponse>(
      "/auth/login/google",
      data,
      { signal: withTimeoutSignal({ signal: opts?.signal, timeoutMs: opts?.timeoutMs ?? 12000 }) }
    );
    const token = res.data?.token;
    if (!token) throw new Error("Token manquant dans la réponse");
    return token;
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Connexion Google impossible"));
  }
}

// Logout local (server-side logout si besoin plus tard)
export async function logout(): Promise<void> {
  await removeTokenFromStorage();
  // (option) appeler /api/auth/logout si le backend l'expose
}

// Récupérer les infos de l'utilisateur connecté avec son ID
export async function getUserById(userId: number) {
  const apiURL = `/api/utilisateurs/${userId}`;
  try {
    const user = await http.get<User>(apiURL);
    return user;
  } catch (error) {
    throw new Error(getHttpErrorMessage(error, "Impossible de récupérer les informations de l'utilisateur connecté."));
  }
}

// Mot de passe oublié
export async function requestPasswordReset(email: string, opts?: ApiOpts): Promise<void> {
  try {
    await http.post<void>(
      "/api/auth/reset-password",
      { email } as PasswordResetRequest,
      { signal: withTimeoutSignal({ signal: opts?.signal, timeoutMs: opts?.timeoutMs ?? 10000 }) }
    );
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Impossible d'envoyer l'email de réinitialisation"));
  }
}

// SSO Google
export async function handleGoogle(idToken: string): Promise<void> {
  try {
    await http.post<void>(
      "/api/auth/google-idtoken",
      JSON.stringify({ idToken })
    );
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Erreur lors de la demande la connexion Google vers l'API"));
  }
}
