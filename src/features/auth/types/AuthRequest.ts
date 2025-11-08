export type AuthRequest = {
  email: string;
  motDePasse: string;
};

export type AppleLoginRequest = { idToken: string; nonce?: string };   // depuis Expo Apple
export type GoogleLoginRequest = { idToken: string };                  // depuis Expo Google

export type PasswordResetRequest = { email: string };

export type ApiOpts = {
  signal?: AbortSignal;
  timeoutMs?: number; // override ponctuel si besoin
};