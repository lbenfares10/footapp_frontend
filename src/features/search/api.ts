import { Match } from "../../data/dto/Match";
import { http, getHttpErrorMessage } from "../../shared/lib/http";
import { toLocalDateTimeString } from "../../shared/utils/date";
import { geocodeCityByName } from "../geo/geocodeville";
// Récupère la liste de matchs en fonction des paramètres.
// Si ville + date → recherche par rayon (géocodage + /by-city-radius).
// Sinon → fallback sur les endpoints classiques (ville/date/format).
export async function fetchMatchesList(params: {
  ville?: string;
  dateIso?: string;
  chosenFormat?: string;
  maxPrice?: number | null;
  minFreeSpots?: number | null;
  radiusKm?: number;
}) {
  const { ville, dateIso, maxPrice, minFreeSpots, radiusKm } = params;

  const formattedDate = dateIso ? toLocalDateTimeString(dateIso) : undefined;
  try {
    if (ville && formattedDate) {
      const loc = await geocodeCityByName(ville);
      if (loc) {
        return await fetchMatchesByRadius({
          lat: loc.latitude,
          lon: loc.longitude,
          fromDate: formattedDate,
          radiusKm: radiusKm ?? 50,
          maxPrice,
          minFreeSpots,
        });
      }
    }

    const url = buildMatchesUrl(params);
    const { data } = await http.get<Match[]>(url);
    return data ?? [];
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Impossible de charger les matchs"));
  }
}



/** GET /api/matches/:id */
export async function getMatchById(id: number) {
  try {
    const { data } = await http.get(`/api/matches/${id}`);
    return data;
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Impossible de charger le match"));
  }
}

/** POST /api/matches/:matchId/accepter/:pendingUserId?createurId=:userId */
export async function acceptPending(matchId: number, pendingUserId: number, createurId: number) {
  try {
    const { data } = await http.post(
      `/api/matches/${matchId}/accepter/${pendingUserId}`,
      null,
      { params: { createurId } }
    );
    return data;
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Impossible d'accepter le joueur"));
  }
}

/** POST /api/matches/:matchId/refuser/:pendingUserId?createurId=:userId */
export async function rejectPending(matchId: number, pendingUserId: number, createurId: number) {
  try {
    const { data } = await http.post(
      `/api/matches/${matchId}/refuser/${pendingUserId}`,
      null,
      { params: { createurId } }
    );
    return data;
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Impossible de refuser le joueur"));
  }
}

/** POST /api/matches/:matchId/vote?voterId=:voterId&targetUserId=:targetUserId */
export async function voteForMvp(matchId: number, voterId: number, targetUserId: number) {
  try {
    const { data } = await http.post(
      `/api/matches/${matchId}/vote`,
      null,
      { params: { voterId, targetUserId } }
    );
    return data;
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Impossible d'enregistrer le vote"));
  }
}

function buildMatchesUrl(params: { ville?: string; dateIso?: string; chosenFormat?: string }) {
  const { ville, dateIso, chosenFormat } = params;

  // Normalise la date envoyée au backend au format "YYYY-MM-DDTHH:mm:ss"
  const formattedDate = dateIso ? toLocalDateTimeString(dateIso) : undefined;

  if (ville && formattedDate && chosenFormat) {
    console.log("URL with ville, dateHeure, and format:", ville, formattedDate, chosenFormat);
    return `/api/matches/search` +
      `?ville=${encodeURIComponent(ville)}` +
      `&dateHeure=${formattedDate}` +
      `&format=${encodeURIComponent(chosenFormat)}`;
  }

  if (ville && formattedDate) {
    return `/api/matches/byVilleAndAfterDate` +
      `?ville=${encodeURIComponent(ville)}` +
      `&dateHeure=${encodeURIComponent(formattedDate)}`;
  }

  if (ville) {
    return `/api/matches/byVille?ville=${encodeURIComponent(ville)}`;
  }

  if (formattedDate) {
    return `/api/matches/byDate?dateHeure=${encodeURIComponent(formattedDate)}`;
  }

  return "/api/matches";
}


/** Appelle le backend pour récupérer les matches dans un rayon autour de coordonnées. */
async function fetchMatchesByRadius(params: {
  lat: number;
  lon: number;
  fromDate: string;
  radiusKm?: number;
  maxPrice?: number | null;
  minFreeSpots?: number | null;
}): Promise<Match[]> {
  const {
    lat,
    lon,
    fromDate,
    radiusKm = 50,
    maxPrice,
    minFreeSpots,
  } = params;

  const searchParams = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    fromDate,
    radiusKm: String(radiusKm),
  });

  if (maxPrice != null) {
    searchParams.append("maxPrice", String(maxPrice));
  }
  if (minFreeSpots != null) {
    searchParams.append("minFreeSpots", String(minFreeSpots));
  }

  const url = `/api/matches/by-city-radius?${searchParams.toString()}`;

  const { data } = await http.get<Match[]>(url);
  return data ?? [];
}

/** Modifier un match (créateur uniquement) */
export async function modifierMatch(
  matchId: number,
  updatedMatch: Partial<Match>,
  createurId: number
): Promise<Match> {
  const { data } = await http.put(`/api/matches/${matchId}`, updatedMatch, {
    params: { createurId }
  });
  return data;
}

/** Annuler participation à un match */
export async function annulerParticipation(matchId: number, userId: number): Promise<Match> {
  const { data } = await http.delete(`/api/matches/${matchId}/participation`, {
    params: { userId }
  });
  return data;
}

/** Annuler demande (liste d'attente) */
export async function annulerDemande(matchId: number, userId: number): Promise<Match> {
  const { data } = await http.delete(`/api/matches/${matchId}/demande`, {
    params: { userId }
  });
  return data;
}

/** Supprimer un match (créateur uniquement) */
export async function deleteMatch(matchId: number): Promise<void> {
  await http.delete(`/api/matches/${matchId}`);
}

export async function updatePushToken(userId: number, expoPushToken: string) {
  const apiURL = `/api/users/${userId}/push-token`;
  try {
    await http.put(apiURL, { userId, expoPushToken });
  } catch (e) {
    console.log("⚠️ Impossible d enregistrer le push token, on continue quand même", e);
  }
}

export async function proposeBall(matchId: number, userId: number): Promise<Match> {
  const res = await http.post<Match>(
    `/api/matches/${matchId}/proposer-ballon`, // 👈 retiré le slash final
    null,
    { params: { userId } }
  );

  return res.data;
}


export async function participateInMatch(matchId: number, userId: number): Promise<"pending" | "accepted"> {
  const res = await http.post(`/api/matches/${matchId}/participer/${userId}`);
  const updated = res.data;

  // Convention d’API existante: autoAccept === false => en attente
  return updated?.autoAccept === false ? "pending" : "accepted";
}
