import { Match } from "../../data/dto/Match";
import { http } from "../../shared/lib/http";
import { toLocalIsoString } from "../../shared/utils/date";

export async function fetchMatchesList(params: { ville?: string; dateIso?: string; chosenFormat?: string }) {
  const url = buildMatchesUrl(params);
  console.log("Fetching matches from URL:", url);
  const { data } = await http.get<Match[]>(url);
  return data ?? [];
}

/** GET /api/matches/:id */
export async function getMatchById(id: number) {
  const { data } = await http.get(`/api/matches/${id}`);
  return data;
}

/** POST /api/matches/:matchId/accepter/:pendingUserId?createurId=:userId */
export async function acceptPending(matchId: number, pendingUserId: number, createurId: number) {
  const { data } = await http.post(
    `/api/matches/${matchId}/accepter/${pendingUserId}`,
    null,
    { params: { createurId } }
  );
  return data;
}

/** POST /api/matches/:matchId/refuser/:pendingUserId?createurId=:userId */
export async function rejectPending(matchId: number, pendingUserId: number, createurId: number) {
  const { data } = await http.post(
    `/api/matches/${matchId}/refuser/${pendingUserId}`,
    null,
    { params: { createurId } }
  );
  return data;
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


function toLocalDateTimeString(dateIso: string): string {
  const d = new Date(dateIso);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const seconds = String(d.getSeconds()).padStart(2, "0");
  return `${year}-${month}-${day}T00:${minutes}:${seconds}`; // ← format attendu par Spring
}
