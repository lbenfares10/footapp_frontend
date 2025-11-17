import { DrawerNavigationProp, DrawerScreenProps } from "@react-navigation/drawer";
import { NavigatorScreenParams } from "@react-navigation/native";
import { NativeStackNavigationProp, NativeStackScreenProps } from "@react-navigation/native-stack";

/** ----- Root ----- */
export type RootStackParamList = {
  Splash: undefined;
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
  Publish: undefined;
  MyMatches: NavigatorScreenParams<MyMatchesStackParamList>;
  Messages: NavigatorScreenParams<ChatStackParamList>;
  Profile: NavigatorScreenParams<ProfileDrawerParamList>;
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
};

export type MyMatchesStackParamList = { 
    MyMatchesHome: undefined 
};

export type ChatStackParamList = { 
    Inbox: undefined; 
    Messages: { otherUserId: number; conversationId?: string } | undefined;
};

// Types pour ProfileDrawer (nested dans MainTabs.Profile)
export type ProfileDrawerParamList = {
    ProfileTab: undefined;  // Pointe vers ProfileStack
    EditProfileDirect: undefined;
    Settings: undefined;
    TermsConditions: undefined;
    PrivacyPolicy: undefined;
    HelpSupport: undefined;
    About: undefined;
};
export type ProfileDrawerScreenProps<ScreenName extends keyof ProfileDrawerParamList = keyof ProfileDrawerParamList> = DrawerScreenProps<ProfileDrawerParamList, ScreenName>;
export type ProfileDrawerNavigationProp<ParamList extends ProfileDrawerParamList = ProfileDrawerParamList> = DrawerNavigationProp<ParamList>;


// Types pour ProfileStack (nested dans ProfileDrawer.ProfileTab)
export type ProfileStackParamList = {
    ProfileOverview: undefined;
    EditProfile: undefined;
};
export type ProfileStackScreenProps<ScreenName extends keyof ProfileStackParamList = keyof ProfileStackParamList> = NativeStackScreenProps<ProfileStackParamList, ScreenName>;
export type ProfileStackNavigationProp<ParamList extends ProfileStackParamList = ProfileStackParamList> = NativeStackNavigationProp<ParamList>;
  




