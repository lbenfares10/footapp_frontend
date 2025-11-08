import React from "react";
import { View, ActivityIndicator } from "react-native";
import { palette } from "../styles/theme";

export default function Splash() {
  return (
    <View style={{ flex: 1, backgroundColor: palette.background, justifyContent: "center", alignItems: "center" }}>
      <ActivityIndicator size="large" color={palette.primary} />
    </View>
  );
}
