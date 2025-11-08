import { User } from "../../../data/dto/User";

export type AuthContextData = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  signIn: (email: string, password: string, opts?: { signal?: AbortSignal }) => Promise<void>;
  signInWithApple?: (idToken: string, nonce?: string) => Promise<void>;
  signInWithGoogle?: (idToken: string) => Promise<void>;
  resetPassword?: (email: string) => Promise<void>;
  signOut: () => void;
  updateUser: (patchOrUser: any) => void;
  isAuthenticated: boolean;
};