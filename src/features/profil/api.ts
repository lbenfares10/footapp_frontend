import { http, getHttpErrorMessage } from "../../shared/lib/http";

// Modifier les infos de l'utilisateur
export async function updateUserAPI(userId: number, patch: Partial<any>) {
  try {
    await http.put(`/api/users/${userId}`, patch);
    return patch; // ou retourne la res.data si ton API renvoie l'objet complet
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Impossible de mettre à jour le profil"));
  }
}


export async function updatePushToken(userId: number, expoPushToken: string) {
  const apiURL = `/api/users/${userId}/push-token`;
  try {
    await http.put(apiURL, { userId, expoPushToken });
  } catch (e) {
    console.log("⚠️ Impossible d enregistrer le push token, on continue quand même", e);
  }
}
