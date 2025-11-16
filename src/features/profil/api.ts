import { http } from "../../shared/lib/http";

// Modifier les infos de l'utilisateur
export async function updateUserRemote(userId: number, patch: Partial<any>) {
  await http.put(`/api/users/${userId}`, patch);
  return patch; // ou retourne la res.data si ton API renvoie l'objet complet
}