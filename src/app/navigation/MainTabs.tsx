// React
import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

// types
import { MainTabParamList } from "./types";

// Components
import CustomTabBar from "./components/CustomTabBar";

// Stacks
import SearchStack from "./stacks/SearchStack";
import Publish from "../../features/publish/screens/Publish";
import MyMatchesStack from "./stacks/MyMatchesStack";
import ChatStack from "./stacks/ChatStack";
import ProfileDrawer from "./stacks/ProfileDrawer";


const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabs() {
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
        options={{ title: "Rechercher" }}
      />
      <Tab.Screen
        name="Publish"
        component={Publish}
        options={{ title: "Publier" }}
      />
      <Tab.Screen
        name="MyMatches"
        component={MyMatchesStack}
        options={{ title: "Vos matchs" }}
      />
      <Tab.Screen
        name="Messages"
        component={ChatStack}
        options={{ title: "Messages" }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileDrawer}
        options={{ tabBarLabel: "Profil", headerShown: false }}
      />
    </Tab.Navigator>
  );
}
