import { http } from "../../shared/lib/http";

export type CreateMatchBody = {
  dateHeure: string;            // date.toISOString()
  format: string;               // "5v5" etc.
  nbJoueursMax: number;
  terrain: { nom?: string; ville: string; adresse: string };
};

export async function createMatch(body: CreateMatchBody, params: { createurId: number; autoAccept: boolean; participe: boolean }) {
  const { data } = await http.post(`/api/matches`, body, { params });
  return data;
}
