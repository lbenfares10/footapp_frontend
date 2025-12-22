import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Theme } from "../../../shared/theme/types";
import { useTheme } from "../../../shared/theme/provider";

type Props = {
  userId: number | null;
  isParticipant: boolean;
  isPending: boolean;
  isFull: boolean;
  matchId: number;
  hasBallon: boolean;  // 👈 AJOUTÉ pour onParticipate
  onParticipate: (matchId: number, hasBallon: boolean) => void;
  onCancelParticipation: (matchId: number) => void;
  onCancelRequest: (matchId: number) => void;
};

export default function UserMatchAction({
  userId,
  isParticipant,
  isPending,
  isFull,
  matchId,
  hasBallon,
  onParticipate,
  onCancelParticipation,
  onCancelRequest,
}: Props) {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  if (!userId) return null;

  if (isParticipant) {
    return (
      <TouchableOpacity 
        style={[styles.button, styles.cancelBtn]} 
        onPress={() => onCancelParticipation(matchId)}  // 👈 FIX !
      >
        <Ionicons name="close-circle-outline" size={20} color="#fff" />
        <Text style={styles.buttonText}>Annuler participation</Text>
      </TouchableOpacity>
    );
  }

  if (isPending) {
    return (
      <TouchableOpacity 
        style={styles.button} 
        onPress={() => onCancelRequest(matchId)}  // 👈 FIX !
      >
        <Ionicons name="time-outline" size={20} color="#fff" />
        <Text style={styles.buttonText}>Annuler demande</Text>
      </TouchableOpacity>
    );
  }

  if (isFull) {
    return (
      <TouchableOpacity style={[styles.button, styles.disabledBtn]} disabled>
        <Ionicons name="close-circle-outline" size={20} color="#fff" />
        <Text style={styles.buttonText}>Complet</Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity 
      style={styles.button} 
      onPress={() => onParticipate(matchId, hasBallon)}  // 👈 FIX !
    >
      <Ionicons name="add-circle-outline" size={20} color="#fff" />
      <Text style={styles.buttonText}>Participer</Text>
    </TouchableOpacity>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 24,
    backgroundColor: theme.colors.accent.default,
  },
  cancelBtn: { 
    backgroundColor: theme.colors.status.danger 
  },
  disabledBtn: { 
    backgroundColor: theme.colors.status.warning 
  },
  buttonText: { 
    fontSize: 16, 
    fontWeight: "600", 
    color: "#fff", 
    marginLeft: 12 
  },
});
