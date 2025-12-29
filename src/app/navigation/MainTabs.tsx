// React
import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

// types
import { MainTabParamList } from "./types";

// Components
import CustomTabBar from "./components/CustomTabBar";

// Localization
import { useTranslation } from "../../shared/locales/provider";

// Stacks
import SearchStack from "./stacks/SearchStack";
import Publish from "../../features/publish/screens/Publish";
import MyMatchesStack from "./stacks/MyMatchesStack";
import ChatStack from "./stacks/ChatStack";
import ProfileStack from "./stacks/ProfileStack";


const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabs() {
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      initialRouteName="Search"
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Search"
        component={SearchStack}
        options={{ title: t.navigation.search }}
      />
      <Tab.Screen
        name="Publish"
        component={Publish}
        options={{ title: t.navigation.publish }}
      />
      <Tab.Screen
        name="MyMatches"
        component={MyMatchesStack}
        options={{ title: t.navigation.myMatches }}
      />
      <Tab.Screen
        name="Chat"
        component={ChatStack}
        options={{ title: t.navigation.messages }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileStack}
        options={{ title: t.navigation.profile }}
      />
    </Tab.Navigator>
  );
}
