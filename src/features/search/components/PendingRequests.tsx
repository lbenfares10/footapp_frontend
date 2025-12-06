import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { palette } from "../../../shared/styles/theme";

type UserLite = {
  id: number;
  nom?: string;
  prenom?: string;
  hasOfferedBall?: boolean;
};

type Props = {
  demandes: UserLite[];
  actingId: number | null;
  onAccept: (pendingUserId: number) => void;
  onReject: (pendingUserId: number) => void;
};

export default function PendingRequests({
  demandes,
  actingId,
  onAccept,
  onReject,
}: Props) {
  return (
    <View style={styles.section}>      
      {(
        demandes.map((u) => {
          const displayName =
            u.nom && u.prenom ? `${u.prenom} ${u.nom}` : "Inconnu";
          const initials =
            (u.prenom?.[0] ?? "?") + (u.nom?.[0] ?? "").toUpperCase();

          const disabled = actingId === u.id;

          return (
            <View key={u.id} style={styles.row}>
              {/* Avatar + infos */}
              <View style={styles.left}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initials}</Text>
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{displayName}</Text>
                  {u.hasOfferedBall && (
                    <Text style={styles.badgeBall}>A proposé un ballon</Text>
                  )}
                </View>
              </View>

              {/* Actions */}
              <View style={styles.actions}>
                <TouchableOpacity
                  style={[styles.chipBtn, styles.approve, disabled && styles.disabled]}
                  onPress={() => onAccept(u.id)}
                  disabled={disabled}
                  activeOpacity={0.8}
                >
                  <Text style={styles.chipText}>Accepter</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.chipBtn, styles.reject, disabled && styles.disabled]}
                  onPress={() => onReject(u.id)}
                  disabled={disabled}
                  activeOpacity={0.8}
                >
                  <Text style={styles.chipText}>Refuser</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 16,
    padding: 12,
    backgroundColor: palette.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: palette.border,
  },
  sectionTitle: {
    color: palette.text.primary,
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 6,
  },
  sub: {
    color: palette.text.secondary,
    fontSize: 13,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    justifyContent: "space-between",
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },

  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: palette.primary + "22",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  avatarText: {
    fontSize: 13,
    fontWeight: "700",
    color: palette.primary,
  },

  userInfo: {
    flex: 1,
  },
  userName: {
    color: palette.text.primary,
    fontSize: 14,
    fontWeight: "600",
  },
  badgeBall: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: "600",
    color: palette.success,
  },

  actions: {
    flexDirection: "row",
    gap: 6,
  },
  chipBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  approve: {
    backgroundColor: palette.primary,
  },
  reject: {
    backgroundColor: palette.danger,
  },
  chipText: {
    color: palette.background,
    fontWeight: "700",
    fontSize: 12,
  },
  disabled: {
    opacity: 0.6,
  },
});
