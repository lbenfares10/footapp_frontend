import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { palette } from "../../../shared/styles/theme";

type UserLite = { id: number; nom?: string; prenom?: string; email?: string };

type Props = {
  demandes: UserLite[];
  actingId: number | null;             // userId en cours d'action (bouton en disabled)
  onAccept: (pendingUserId: number) => void;
  onReject: (pendingUserId: number) => void;
};

export default function PendingRequests({ demandes, actingId, onAccept, onReject }: Props) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Demandes en attente ({demandes.length})</Text>

      {demandes.length === 0 ? (
        <Text style={styles.sub}>Aucune demande.</Text>
      ) : (
        demandes.map((u) => (
          <View key={u.id} style={styles.rowBetween}>
            <Text style={styles.userLine}>{u.nom && u.prenom ? `${u.prenom} ${u.nom}` : u.email}</Text>

            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.btn, styles.approve]}
                onPress={() => onAccept(u.id)}
                disabled={actingId === u.id}
              >
                <Text style={styles.btnTextDark}>Accepter</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.btn, styles.reject]}
                onPress={() => onReject(u.id)}
                disabled={actingId === u.id}
              >
                <Text style={styles.btnTextDark}>Refuser</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 20,
    padding: 12,
    backgroundColor: palette.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
  },
  sectionTitle: { color: palette.text.primary, fontSize: 16, fontWeight: "700", marginBottom: 8 },
  sub: { color: palette.text.secondary },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  userLine: { color: palette.text.primary },

  actions: { flexDirection: "row", gap: 8 },

  btn: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 },
  approve: { backgroundColor: palette.primary },
  reject: { backgroundColor: palette.danger },
  btnTextDark: { color: palette.background, fontWeight: "700" },
});
