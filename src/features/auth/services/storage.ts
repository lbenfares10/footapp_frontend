import AsyncStorage from "@react-native-async-storage/async-storage";
import { AUTH_TOKEN_KEY, AUTH_USER_KEY } from "../../../shared/constants";

/**
 * ==================== Section USER ====================
 */
/** Lit l'utilisateur dans le stockage persistant */
export async function getUserFromStorage(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(AUTH_USER_KEY);
  } catch {
    // En cas d'erreur de lecture, on retourne null (équivaut à pas de session)
    return null;
  }
}

/** Enregistre/écrase l'utilisateur' d'auth dans le stockage persistant */
export async function setUserAtStorage(user: string): Promise<void> {
  try {
    await AsyncStorage.setItem(AUTH_USER_KEY, user);
  } catch {
    // On ignore pour l’instant ; on pourra logger plus tard
  }
}

/** Supprime l'utilisateur' (logout local) */
export async function removeUserFromStorage(): Promise<void> {
  try {
    await AsyncStorage.removeItem(AUTH_USER_KEY);
  } catch {
    // idem
  }
}


/**
 * ==================== Section TOKEN ====================
 */
/** Lit le token d'auth dans le stockage persistant */
export async function getTokenFromStorage(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    // En cas d'erreur de lecture, on retourne null (équivaut à pas de session)
    return null;
  }
}

/** Enregistre/écrase le token d'auth dans le stockage persistant */
export async function setTokenAtStorage(token: string): Promise<void> {
  try {
    await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
  } catch {
    // On ignore pour l’instant ; on pourra logger plus tard
  }
}

/** Supprime le token (logout local) */
export async function removeTokenFromStorage(): Promise<void> {
  try {
    await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // idem
  }
}
