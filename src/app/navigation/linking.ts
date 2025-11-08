import * as ExpoLinking from "expo-linking"; // si Expo; sinon utilisez "react-native" Linking
import type { LinkingOptions } from "@react-navigation/native";
import type { RootStackParamList } from "./types";

const prefix = ExpoLinking.createURL(""); // si Expo + "scheme" défini; sinon: const prefix = "myapp://";

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [prefix, "myfootapp://"],
  config: {
    screens: {
      // Tu peux mapper Splash/Main si tu veux, pas obligatoire
      Auth: {
        screens: {
          ResetPassword: "reset", // myapp://reset?token=...
        },
      },
    },
  },
};
