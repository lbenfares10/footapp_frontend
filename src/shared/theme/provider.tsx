// theme/provider.tsx
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Appearance } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { lightTheme, darkTheme } from "./theme";
import type { Theme } from "./types";

// Modes disponibles
type Mode = "light" | "dark" | "system";

// Contenu du contexte
type ThemeContextValue = {
  theme: Theme;            // thème courant
  mode: Mode;              // préférence utilisateur (light/dark/system)
  setMode: (m: Mode) => void; // setter pour changer de mode
};

// Création du contexte global
const ThemeCtx = createContext<ThemeContextValue>({} as any);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<Mode>("system");

  // Détection du mode système (light ou dark)
  const systemScheme = Appearance.getColorScheme() ?? "light";

  // Chargement de la préférence sauvegardée
  useEffect(() => {
    AsyncStorage.getItem("themeMode").then((v) => v && setMode(v as Mode));
  }, []);

  // Détermination du thème effectif (priorité à la préférence utilisateur)
  const effective = mode === "system" ? systemScheme : mode;

  // Sélection du bon jeu de couleurs
  const theme = useMemo(() => (effective === "dark" ? darkTheme : lightTheme), [effective]);

  // Sauvegarde de la préférence utilisateur (persistante)
  useEffect(() => {
    AsyncStorage.setItem("themeMode", mode);
  }, [mode]);

  // Écoute les changements système en live (utile si mode = system)
  useEffect(() => {
    const sub = Appearance.addChangeListener(() => {});
    return () => sub.remove();
  }, []);

  const value = useMemo(() => ({ theme, mode, setMode }), [theme, mode]);

  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
};

/**
 * Hook d'accès rapide au thème.
 * Retourne { theme, mode, setMode } pour usage dans les composants.
 */
export const useTheme = () => useContext(ThemeCtx);
