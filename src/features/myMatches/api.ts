import { Match } from "../../data/dto/Match";
import { InboxMatch } from "../../data/dto/InboxMatch";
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

// Fonction pour charger tous les matches (sans pagination) - optimisée pour Inbox
export async function fetchAllMyMatches(userId: number, filter: FilterKind): Promise<InboxMatch[]> {
  try {
    const allMatches: InboxMatch[] = [];
    let page = 0;
    const limit = 50; // Récupérer 50 par page pour optimiser

    while (true) {
      const response: PaginatedResponse<Match> = await fetchMyMatches(userId, filter, page, limit);
      const inboxMatches: InboxMatch[] = response.data.map(match => ({
        id: match.id,
        format: match.format,
        dateHeure: match.dateHeure,
        terrain: match.terrain ? {
          nom: match.terrain.nom,
          adresse: match.terrain.adresse
        } : null,
        participants: match.participants || []
      }));

      allMatches.push(...inboxMatches);

      // Si plus de pages, arrêter
      if (!response.hasNext) break;
      page++;
    }

    return allMatches;
  } catch (err) {
    throw new Error(getHttpErrorMessage(err, "Impossible de charger les matchs"));
  }
}
