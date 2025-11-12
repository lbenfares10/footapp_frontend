import * as ExpoLinking from "expo-linking";
import type { LinkingOptions } from "@react-navigation/native";
import type { RootStackParamList } from "./types";

// Ton domaine pour universal links
const webPrefix = "https://footapp.vercel.app";

// Ton scheme pour deep links internes
const appPrefix = ExpoLinking.createURL("/");

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [webPrefix, appPrefix, "myfootapp://"],
  config: {
    screens: {
      Auth: {
        screens: {
          ResetPassword: {
            path: "reset",
            parse: {
              token: (token: string) => token,
            },
          },
        },
      },
    },
  },
};
