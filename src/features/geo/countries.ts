// Liste des pays (code ISO + libellé) basée sur typed-countries.

import { countries } from "typed-countries";

export type Country = { code: string; label: string };

export const PAYS: Country[] = countries.map((c) => ({
  code: c.iso,
  label: c.name,
}));
