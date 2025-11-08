import React, { createContext, useContext, useEffect, useState } from "react";
import { AuthContextData } from "../context/AuthContext";
import { User } from "../../../data/dto/User";
import { getTokenFromStorage, getUserFromStorage, setUserAtStorage, setTokenAtStorage, removeTokenFromStorage, removeUserFromStorage } from "../services/storage";
import { jwtDecode } from "jwt-decode";
import { getUserById, login, loginWithApple, loginWithGoogle, requestPasswordReset } from "../api";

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
    const [isLoading, setIsLoading] = useState(true);

    // ---- helper commun pour consolider la session ----
    async function finalizeLogin(tokenFromAPI: string) {
      const decoded = jwtDecode<JwtPayload>(tokenFromAPI);
      await setTokenAtStorage(tokenFromAPI);
      setToken(tokenFromAPI);

      const userId = decoded.uid;
      const response = await getUserById(userId);
      const userData: User = response.data;

      await setUserAtStorage(JSON.stringify(userData));
      setUser(userData);
    }

    // ---- Recharger la session au démarrage ----
    useEffect(() => {
      (async () => {
        try {
          const storedToken = await getTokenFromStorage();
          const storedUser = await getUserFromStorage();

          if (storedToken) {
            // vérifie l’expiration du JWT
            try {
              const { exp } = jwtDecode<JwtPayload>(storedToken);
              const nowSec = Math.floor(Date.now() / 1000);
              if (exp && exp <= nowSec) {
                // expiré → purge
                await removeTokenFromStorage();
                await removeUserFromStorage();
              } else if (storedUser) {
                setToken(storedToken);
                setUser(JSON.parse(storedUser));
              }
            } catch {
              // token illisible → purge
              await removeTokenFromStorage();
              await removeUserFromStorage();
            }
          }
        } catch (err) {
          console.error("Error loading auth data:", err);
        } finally {
          setIsLoading(false);
        }
      })();
    }, []);

    // ---- Connexion ----
    async function signIn(email: string, motDePasse: string, opts?: { signal?: AbortSignal }) {
      try {
        // Gestion du token
        const tokenFromAPI: string = await login({ email, motDePasse }, { signal: opts?.signal });
        await finalizeLogin(tokenFromAPI);
      } catch (error) {
        console.error('Login failed:', error);
        throw error;
      }
    }

    // ---- SSO Apple ----
    async function signInWithApple(idToken: string, nonce?: string) {
      const jwt = await loginWithApple({ idToken, nonce });
      await finalizeLogin(jwt);
    }

    // ---- SSO Google ----
    async function signInWithGoogle(idToken: string) {
      const jwt = await loginWithGoogle({ idToken });
      await finalizeLogin(jwt);
    }

    // ---- Mot de passe oublié ----
    async function resetPassword(email: string) {
      try {
        await requestPasswordReset(email); // ex: envoie un email avec un lien
      } catch (error) {
        console.error("Reset password failed:", error);
        throw error;
      }
    }

    // ---- Déconnexion ----
    async function signOut() {
      await removeTokenFromStorage();
      await removeUserFromStorage();
      setUser(null);
      setToken(null);
    }

    // ---- Update User ----
    function updateUser(patchOrUser: Partial<User> | User) {
      setUser((prev) => {
        const next = prev ? { ...prev, ...patchOrUser } : (patchOrUser as User);
        setUserAtStorage(JSON.stringify(next)).catch?.(() => {});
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
