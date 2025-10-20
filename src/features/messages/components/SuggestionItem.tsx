import React from "react";
import { Image, Text, TouchableOpacity, StyleSheet } from "react-native";
import { palette } from "../../../shared/styles/theme";

type Props = {
  id: number;
  displayName: string;
  avatarUrl: string;
  onPress: () => void;
};

export default function SuggestionItem({ displayName, avatarUrl, onPress }: Props) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.root}>
      <Image source={{ uri: avatarUrl }} style={styles.avatar} />
      <Text numberOfLines={1} style={styles.name}>{displayName}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: "center", marginRight: 12, width: 72 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: palette.surface },
  name: { marginTop: 6, fontSize: 12, color: palette.text.secondary, textAlign: "center" },
});
