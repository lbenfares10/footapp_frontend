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

// Supprimer le compte utilisateur
export async function deleteAccountAPI(userId: number) {
  try {
    await http.delete(`/api/users/${userId}`);
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Impossible de supprimer le compte"));
  }
}

export async function uploadUserAvatarAPI(userId: number, fileUri: string) {
  try {
    const form = new FormData();

    form.append("file", {
      uri: fileUri,
      name: "avatar.jpg",
      type: "image/jpeg",
    } as any);

    const res = await http.post(`/api/users/${userId}/avatar`, form, {
      // ⚠️ Important: évite de forcer un boundary custom.
      headers: { "Content-Type": "multipart/form-data" },
    });

    // Ton backend renvoie une String (URL publique)
    return res.data as string;
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Impossible d'uploader l'avatar"));
  }
}
