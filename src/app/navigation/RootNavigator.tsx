import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { RootStackParamList } from "./types";
import AuthStack from "./stacks/AuthStack";
import MainTabs from "./MainTabs";

const Root = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Root.Navigator screenOptions={{ headerShown: false }} initialRouteName="Auth">
      <Root.Screen name="Auth" component={AuthStack} />
      <Root.Screen name="Main" component={MainTabs} />
    </Root.Navigator>
  );
}
