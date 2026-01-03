import { DrawerNavigationProp, DrawerScreenProps } from "@react-navigation/drawer";
import { NavigatorScreenParams } from "@react-navigation/native";
import { NativeStackNavigationProp, NativeStackScreenProps } from "@react-navigation/native-stack";
import { User } from "../../data/dto/User";
import { Terrain } from "../../features/publish/components/TerrainMap";
import { Match } from "../../data/dto/Match";
import { EditMatchParams } from "../../data/types/EditMatchParams";

/** ----- Root ----- */
export type RootStackParamList = {
  Splash: undefined;
  Landing: undefined;
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
  CompleteProfile: undefined;
};

export type RootScreenProps<ScreenName extends keyof RootStackParamList = keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, ScreenName>;
export type RootNavigationProp<ParamList extends RootStackParamList = RootStackParamList> = NativeStackNavigationProp<ParamList>;


/** ----- Auth stack ----- */
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ResetPassword: { email: string };
};

/** ----- Tabs ----- */
export type MainTabParamList = {
  Search: NavigatorScreenParams<SearchStackParamList>;
  Publish: { initialMatch?: EditMatchParams } | undefined;
  MyMatches: NavigatorScreenParams<MyMatchesStackParamList>;
  Chat: NavigatorScreenParams<ChatStackParamList>;
  Profile: NavigatorScreenParams<ProfileStackParamList>;
};

/** ----- Stacks/Tabs imbriqués ----- */
export type SearchStackParamList = {
  SearchHome: undefined;  // Screen principal de recherche
  SearchResults: {
    ville?: string;      // Param pour ville (optionnel, depuis Home)
    date?: string;       // Param pour date (ISO string, optionnel)
    format?: string;     // Param pour format (ex: "5v5", optionnel)
  };
  MatchDetails: { id: number };  // Param requis pour ID du match
  UserProfile: { user: User };   // Param requis pour afficher le profil d'un utilisateur
  Notifications: undefined;      // Écran des notifications
  Publish: {
    initialMatch?: EditMatchParams;
  };
};

export type MyMatchesStackParamList = {
  MyMatchesHome: undefined;
  MatchDetails: { id: number };
  UserProfile: { user: User };
};

export type ChatStackParamList = {
  Inbox: undefined;
  Messages: { otherUserId?: number; conversationId?: string } | undefined;
};

// Types pour ProfileStack (nested dans MainTabs.Profile)
export type ProfileStackParamList = {
  ProfileTab: undefined;  // Pointe vers ProfileStack
  EditProfileDirect: undefined;
  Settings: undefined;
  TermsConditions: undefined;
  PrivacyPolicy: undefined;
  HelpSupport: undefined;
  About: undefined;
};
export type ProfileStackScreenProps<ScreenName extends keyof ProfileStackParamList = keyof ProfileStackParamList> = DrawerScreenProps<ProfileStackParamList, ScreenName>;
export type ProfileStackNavigationProp<ParamList extends ProfileStackParamList = ProfileStackParamList> = DrawerNavigationProp<ParamList>;
