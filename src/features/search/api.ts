import { Match } from "../../data/dto/Match";
import { http, getHttpErrorMessage } from "../../shared/lib/http";
import { toLocalDateTimeString } from "../../shared/utils/date";

export async function fetchMatchesList(params: { ville?: string; dateIso?: string; chosenFormat?: string }) {
  try {
    const url = buildMatchesUrl(params);
    console.log("Fetching matches from URL:", url);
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
