import { Match } from "../../data/dto/Match";
import { PaginatedResponse } from "../../data/dto/PaginatedResponse";
import { http, getHttpErrorMessage } from "../../shared/lib/http";

export type FilterKind = "created" | "participating" | "requested";

export function getEndpoint(userId: number, filter: FilterKind) {
  const apiURL = `/api/users/${userId}`;

  if (filter === "created") return `${apiURL}/matches/created`;
  if (filter === "participating") return `${apiURL}/matches/participating`;
  return `${apiURL}/matches/requests`;
}

export async function fetchMyMatches(
  userId: number,
  filter: FilterKind,
  page: number = 0,
  limit: number = 4
): Promise<PaginatedResponse<Match>> {
  try {
    const url = getEndpoint(userId, filter);
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });
    const fullUrl = `${url}?${params.toString()}`;
    const { data } = await http.get<PaginatedResponse<Match>>(fullUrl);
    return data;
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Impossible de charger les matchs"));
  }
}

// Fonction pour charger tous les matches (sans pagination) - pour compatibilité
export async function fetchAllMyMatches(userId: number, filter: FilterKind): Promise<Match[]> {
  try {
    const url = getEndpoint(userId, filter);
    const { data } = await http.get<Match[]>(url);
    return data ?? [];
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Impossible de charger les matchs"));
  }
}
