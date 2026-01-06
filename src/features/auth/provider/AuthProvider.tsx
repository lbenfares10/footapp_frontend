import React, { createContext, useContext, useEffect, useState } from "react";
import { AuthContextData } from "../context/AuthContext";
import { User } from "../../../data/dto/User";
import { getTokenFromStorage, getUserFromStorage, setUserAtStorage, setTokenAtStorage, removeTokenFromStorage, removeUserFromStorage, getProfileCompleteFromStorage, setProfileCompleteAtStorage, removeProfileCompleteFromStorage } from "../services/storage";
import { jwtDecode } from "jwt-decode";
import { getUserById, login, loginWithApple, loginWithGoogle, requestPasswordReset } from "../api";
import { AuthResponse } from "../types/AuthResponse";
import { useToast } from "../../../shared/toast/ToastProvider";
import usePushNotifications from "../../../features/notifications/hooks/usePushNotifications";
import { updatePushToken } from "../../search/api";

type JwtPayload = {
  sub: string;  // c’est le "subject", ici = email
  uid: number;  // le claim uid ajouté dans le backend
  exp: number;  // timestamp d’expiration
  iat: number;  // timestamp d’émission
};

// 2. On crée le contexte
const AuthContext = createContext<AuthContextData>({} as AuthContextData);

// 3. Le provider : c’est lui qui possède l’état
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const { expoPushToken } = usePushNotifications();
  const [isLoading, setIsLoading] = useState(true);
  const [isProfileComplete, setIsProfileComplete] = useState(false);
  const toast = useToast();

  // ---- helper commun pour consolider la session ----
  async function finalizeLogin(authResponse: AuthResponse) {
    // Gestion du token
    const decoded = jwtDecode<JwtPayload>(authResponse.token);
    await setTokenAtStorage(authResponse.token);
    setToken(authResponse.token);

    // Gestion du profil utilisateur
    const userId = decoded.uid;
    const response = await getUserById(userId);
    const userData: User = response.data;
    await setUserAtStorage(JSON.stringify(userData));
    setUser(userData);

    // Profil complet ?
    const profileCompleted = authResponse.profileCompleted;
    await setProfileCompleteAtStorage(profileCompleted);
    setIsProfileComplete(profileCompleted);

    // Activer les notifications
    if (expoPushToken) {
      await updatePushToken(userId, expoPushToken);
    }
  }

  // ---- Recharger la session au démarrage ----
  useEffect(() => {
    (async () => {
      try {
        const storedToken = await getTokenFromStorage();
        const storedUser = await getUserFromStorage();
        const storedProfileComplete = await getProfileCompleteFromStorage();

        if (storedToken) {
          // vérifie l'expiration du JWT
          try {
            const { exp } = jwtDecode<JwtPayload>(storedToken);
            const nowSec = Math.floor(Date.now() / 1000);
            if (exp && exp <= nowSec) {
              // expiré → purge
              await removeTokenFromStorage();
              await removeUserFromStorage();
              await removeProfileCompleteFromStorage();
            } else if (storedUser) {
              setToken(storedToken);
              setUser(JSON.parse(storedUser));
              setIsProfileComplete(storedProfileComplete);
            }
          } catch {
            // token illisible → purge
            await removeTokenFromStorage();
            await removeUserFromStorage();
            await removeProfileCompleteFromStorage();
          }
        }
      } catch (err) {
        toast.error("Error loading auth data:" + err);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  // ---- Connexion ----
  async function signIn(email: string, password: string, opts?: { signal?: AbortSignal }) {
    try {
      const authResponse = await login({ email, password }, { signal: opts?.signal });
      await finalizeLogin(authResponse);
    } catch (error) {
      toast.error("Login failed:" + error);
      throw error;
    }
  }

  // ---- SSO Apple ----
  async function signInWithApple(idToken: string, nonce?: string) {
    const authResponse = await loginWithApple({ idToken, nonce });
    //await finalizeLogin(authResponse);
  }

  // ---- SSO Google ----
  async function signInWithGoogle(idToken: string) {
    const authResponse = await loginWithGoogle(idToken);
    await finalizeLogin(authResponse);
  }

  // ---- Mot de passe oublié ----
  async function resetPassword(email: string) {
    try {
      await requestPasswordReset(email); // ex: envoie un email avec un lien
    } catch (error) {
      toast.error("Reset password failed:" + error);
      throw error;
    }
  }

  // ---- Déconnexion ----
  async function signOut() {
    await removeTokenFromStorage();
    await removeUserFromStorage();
    await removeProfileCompleteFromStorage();
    setUser(null);
    setToken(null);
    setIsProfileComplete(false);
  }

  // ---- Update User ----
  function updateUser(patchOrUser: Partial<User> | User, profileCompleted?: boolean) {
    setUser((prev) => {
      const next = prev ? { ...prev, ...patchOrUser } : (patchOrUser as User);
      setUserAtStorage(JSON.stringify(next)).catch?.(() => { });
      if (profileCompleted !== undefined) {
        setIsProfileComplete(profileCompleted);
        setProfileCompleteAtStorage(profileCompleted).catch?.(() => { });
      }
      return next;
    });
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!user,
        isProfileComplete,
        signIn,
        signInWithApple,
        signInWithGoogle,
        resetPassword,
        signOut,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// 4. petit hook pratique
export function useAuth() {
  return useContext(AuthContext);
}
