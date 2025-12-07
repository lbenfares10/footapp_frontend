import React, { useMemo } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { useTheme } from "../theme/provider";
import type { Theme } from "../theme/types";

export default function Splash() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={theme.colors.accent.default} />
    </View>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bg.surface,
    justifyContent: "center",
    alignItems: "center",
  },
});
