import { Match } from "../../data/dto/Match";
import { http, getHttpErrorMessage } from "../../shared/lib/http";

export type FilterKind = "created" | "participating" | "requested";

export function getEndpoint(userId: number, filter: FilterKind) {
  const apiURL = `/api/users/${userId}`;

  if (filter === "created") return `${apiURL}/matches/created`;
  if (filter === "participating") return `${apiURL}/matches/participating`;
  return `${apiURL}/matches/requests`;
}

export async function fetchMyMatches(userId: number, filter: FilterKind) {
  try {
    const url = getEndpoint(userId, filter);
    const { data } = await http.get<Match[]>(url);
    return data ?? [];
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Impossible de charger les matchs"));
  }
}