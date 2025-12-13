import { Match } from "../../data/dto/Match";
import { http } from "../../shared/lib/http";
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

/** ➕ NOUVEAU : Modifier un match (créateur uniquement) */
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

/** ➕ NOUVEAU : Annuler participation à un match */
export async function annulerParticipation(matchId: number, userId: number): Promise<Match> {
  const { data } = await http.delete(`/api/matches/${matchId}/participation`, {
    params: { userId }
  });
  return data;
}

/** ➕ NOUVEAU : Annuler demande (liste d'attente) */
export async function annulerDemande(matchId: number, userId: number): Promise<Match> {
  const { data } = await http.delete(`/api/matches/${matchId}/demande`, {
    params: { userId }
  });
  return data;
}