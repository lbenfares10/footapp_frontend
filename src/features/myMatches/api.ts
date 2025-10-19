import { Match } from "../../data/dto/Match";
import { http } from "../../shared/lib/http";

export type FilterKind = "created" | "participating" | "requested";

export function getEndpoint(userId: number, filter: FilterKind) {
  if (filter === "created") return `/api/utilisateurs/${userId}/matches/created`;
  if (filter === "participating") return `/api/utilisateurs/${userId}/matches/participating`;
  return `/api/utilisateurs/${userId}/matches/requests`;
}

export async function fetchMyMatches(userId: number, filter: FilterKind) {
  const url = getEndpoint(userId, filter);
  const { data } = await http.get<Match[]>(url);
  return data ?? [];
}