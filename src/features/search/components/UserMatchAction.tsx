import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Theme } from "../../../shared/theme/types";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";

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
  const { t } = useTranslation();
  const styles = createStyles(theme);

  if (!userId) return null;

  if (isParticipant) {
    return (
      <TouchableOpacity
        style={[styles.button, styles.cancelBtn]}
        onPress={() => onCancelParticipation(matchId)}  // 👈 FIX !
      >
        <Ionicons name="close-circle-outline" size={20} color={theme.colors.status.onDanger} />
        <Text style={styles.buttonText}>{t.search.userMatchAction.cancelParticipation}</Text>
      </TouchableOpacity>
    );
  }

  if (isPending) {
    return (
      <TouchableOpacity
        style={styles.button}
        onPress={() => onCancelRequest(matchId)}  // 👈 FIX !
      >
        <Ionicons name="time-outline" size={20} color={theme.colors.status.onWarning} />
        <Text style={styles.buttonText}>{t.search.userMatchAction.cancelRequest}</Text>
      </TouchableOpacity>
    );
  }

  if (isFull) {
    return (
      <TouchableOpacity style={[styles.button, styles.disabledBtn]} disabled>
        <Ionicons name="close-circle-outline" size={20} color={theme.colors.status.onWarning} />
        <Text style={styles.buttonText}>{t.search.userMatchAction.full}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={() => onParticipate(matchId, hasBallon)}  // 👈 FIX !
    >
      <Ionicons name="add-circle-outline" size={20} color={theme.colors.status.onSuccess} />
      <Text style={styles.buttonText}>{t.search.userMatchAction.participate}</Text>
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
    color: theme.colors.status.onSuccess,
    marginLeft: 12
  },
});
