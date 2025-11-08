// Gestion de la participation à un match

import { decodeEmailFromJwt } from "../../../shared/lib/decodeJWT";
import { http } from "../../../shared/lib/http";
import { getTokenFromStorage } from "../../auth/services/storage";


export async function participateInMatch(matchId: number, userId: number): Promise<"pending" | "accepted"> {
    const res = await http.post(`/api/matches/${matchId}/participer/${userId}`);
    const updated = res.data;

    // Convention d’API existante: autoAccept === false => en attente
    return updated?.autoAccept === false ? "pending" : "accepted";
}
