// 🔐 Statuts d'auth "source de vérité"
// - objet "as const" => inférence de types stricte
// - type AuthStatus qui ne peut être QUE ces valeurs
export const AUTH_STATUS = {
  AUTHENTICATED: "authenticated",
  GUEST: "guest",
} as const;

export type AuthStatus = typeof AUTH_STATUS[keyof typeof AUTH_STATUS];
