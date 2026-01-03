import { Match } from "../../data/dto/Match";
import { User } from "../../data/dto/User";
import { EditMatchParams } from "../../data/types/EditMatchParams";

// AJOUTE cette fonction dans MatchDetails (avant le return)
const mapMatchToEditParams = (match: Match): EditMatchParams => ({
  id: match.id,
  dateHeure: match.dateHeure,
  format: match.format as "5v5" | "6v6" | "7v7" | "11v11",
  nbJoueursMax: match.nbJoueursMax,
  prixParPersonne: match.prixParPersonne,
  currency: match.currency,
  hasBallon: match.hasBallon,
  autoAccept: match.autoAccept,
  participeCreateur: match.participants?.some((p: User) => p.id === match.createur.id) ?? false,
  description: match.description ?? "",
  terrain: match.terrain,
});

export default mapMatchToEditParams;