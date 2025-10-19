// Validation côté client pour l’inscription.
// - Regex email/pwd
// - Validation de ville (réseau) via le module geo/cities
// - Retourne un objet d’erreurs (clé => message)

import { villeExisteDansPays } from "../../geo/cities";
import { RegisterError } from "../types/RegisterError";
import { ValidateArg } from "../types/ValidateArg";

const EMAIL_REGEX = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

export async function validateRegisterForm({
  email,
  motDePasse,
  ville,
  pays,
}: ValidateArg): Promise<RegisterError> {
  const error: RegisterError = {};

  if (!EMAIL_REGEX.test(email)) error.email = "Email invalide.";
  if (!PASSWORD_REGEX.test(motDePasse)) error.motDePasse = "Min 8, une minuscule, une majuscule, un chiffre.";
  if (!ville.trim()) error.ville = "Ville requise.";
  else if (!pays) error.ville = "Choisir un pays pour valider la ville.";
  else {
    try {
      const ok = await villeExisteDansPays(ville.trim(), pays);
      if (!ok) error.ville = "Ville introuvable dans ce pays.";
    } catch {
      error.ville = "Ville invalide.";
    }
  }

  return error;
}
