// Gestion de la participation à un match

import { decodeEmailFromJwt } from "../../../shared/lib/decodeJWT";
import { http } from "../../../shared/lib/http";
import { getToken } from "../../auth/services/storage";


export async function participateInMatch(matchId: number): Promise<"pending" | "accepted"> {
    // 1) token -> email
    const token = await getToken();
    if (!token) throw new Error("Session expirée");
    const email = decodeEmailFromJwt(token);
    if (!email) throw new Error("Token invalide");

    // 2) GET userId by email (selon ton API actuelle)
    const u = await http.get(`/api/utilisateurs/email/${encodeURIComponent(email)}`);
    const userId = u.data?.id as number | undefined;
    if (!userId) throw new Error("Utilisateur introuvable");

    // 3) POST participation
    const res = await http.post(`/api/matches/${matchId}/participer/${userId}`);
    const updated = res.data;

    // Convention d’API existante: autoAccept === false => en attente
    return updated?.autoAccept === false ? "pending" : "accepted";
}
