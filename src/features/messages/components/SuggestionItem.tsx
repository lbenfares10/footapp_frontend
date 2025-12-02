import React, { useMemo } from "react";
import { Image, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";

type Props = {
  id: number;
  displayName: string;
  avatarUrl: string;
  onPress: () => void;
};

export default function SuggestionItem({ displayName, avatarUrl, onPress }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <TouchableOpacity onPress={onPress} style={styles.root}>
      <Image source={{ uri: avatarUrl }} style={styles.avatar} />
      <Text numberOfLines={1} style={styles.name}>{displayName}</Text>
    </TouchableOpacity>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  root: { alignItems: "center", marginRight: 12, width: 72 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: theme.colors.bg.elevated },
  name: { marginTop: 6, fontSize: 12, color: theme.colors.text.secondary, textAlign: "center" },
});
