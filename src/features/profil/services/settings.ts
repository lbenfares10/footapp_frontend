import AsyncStorage from "@react-native-async-storage/async-storage";
import { User } from "../../../data/dto/User";

export const SETTINGS_KEYS = {
  notifications: "notificationsEnabled",
  darkMode: "darkMode",
  language: "language",
} as const;

export type Language = "Français" | "English";

export async function getBool(key: string, fallback = false): Promise<boolean> {
  try {
    const v = await AsyncStorage.getItem(key);
    return v === "true" ? true : v === "false" ? false : fallback;
  } catch {
    return fallback;
  }
}

export async function getString<T extends string>(key: string, fallback: T): Promise<T> {
  try {
    const v = await AsyncStorage.getItem(key);
    return (v as T) ?? fallback;
  } catch {
    return fallback;
  }
}

export async function setSetting(key: string, value: boolean | string) {
  await AsyncStorage.setItem(key, value.toString());
}

export const buildDefaultAvatar = (user?: User | null) => {
    const fullName =
      [user?.prenom, user?.nom].filter(Boolean).join(' ') || 'User';
  
    const encodedName = encodeURIComponent(fullName);
  
    return `https://ui-avatars.com/api/?name=${encodedName}&background=4CB881&color=fff&size=256`;
  };