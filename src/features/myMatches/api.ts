import { Match } from "../../data/dto/Match";
import { http } from "../../shared/lib/http";

export type FilterKind = "created" | "participating" | "requested";

export function getEndpoint(userId: number, filter: FilterKind) {
  const apiURL = `/api/utilisateurs/${userId}`;
  
  if (filter === "created") return `${apiURL}/matches/created`;
  if (filter === "participating") return `${apiURL}/matches/participating`;
  return `${apiURL}/matches/requests`;
}

export async function fetchMyMatches(userId: number, filter: FilterKind) {
  const url = getEndpoint(userId, filter);
  const { data } = await http.get<Match[]>(url);
  return data ?? [];
}