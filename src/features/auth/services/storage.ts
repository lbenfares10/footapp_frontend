import AsyncStorage from "@react-native-async-storage/async-storage";
import { AUTH_TOKEN_KEY } from "../../../shared/constants";

/** Lit le token d'auth dans le stockage persistant */
export async function getToken(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    // En cas d'erreur de lecture, on retourne null (équivaut à pas de session)
    return null;
  }
}

/** Enregistre/écrase le token d'auth dans le stockage persistant */
export async function setToken(token: string): Promise<void> {
  try {
    await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
  } catch {
    // On ignore pour l’instant ; on pourra logger plus tard
  }
}

/** Supprime le token (logout local) */
export async function removeToken(): Promise<void> {
  try {
    await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // idem
  }
}
