// React
import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";

// types
import { MainTabParamList } from "./types";

// Theme
import { palette } from "../../shared/styles/theme";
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
      screenOptions={({ route }) => ({
        // Header géré par les stacks enfants
        headerShown: false,

        // Barre d’onglets
        tabBarStyle: { backgroundColor: palette.background },
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: palette.secondary,
        tabBarLabelStyle: { fontSize: 12 },
        tabBarHideOnKeyboard: true,

        // Icônes
        tabBarIcon: ({ color, size, focused }) => {
          let name: keyof typeof Ionicons.glyphMap = "home-outline";
          switch (route.name) {
            case "Search":
              name = focused ? "search" : "search-outline";
              break;
            case "Publish":
              name = focused ? "add-circle" : "add-circle-outline";
              break;
            case "MyMatches":
              name = focused ? "football" : "football-outline";
              break;
            case "Messages":
              name = focused ? "chatbubbles" : "chatbubbles-outline";
              break;
            case "Profile":
              name = focused ? "person" : "person-outline";
              break;
          }
          return <Ionicons name={name} size={size} color={color} />;
        },
      })}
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
            component={ProfileDrawer}     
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
