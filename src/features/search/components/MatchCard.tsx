import React, { useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Match } from "../../../data/dto/Match";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";

const CARD_WIDTH = Dimensions.get("window").width - 32;

type Props = {
  item: Match;
  onDetails: (id: number) => void;
  onParticipate: (id: number) => void;
};

export default function MatchCard({
  item,
  onDetails,
  onParticipate,
}: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const d = new Date(item.dateHeure);
  const participants = item.participants?.length ?? 0;
  const full = participants >= item.nbJoueursMax;

  const formattedDate = d.toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const formattedTime = d.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const ratio = Math.min(participants / item.nbJoueursMax, 1);
  const remaining = item.nbJoueursMax - participants;

  const statusColor =
    full ? theme.colors.status.warning : ratio >= 0.7 ? theme.colors.status.success : theme.colors.accent.default;

  const statusLabel = full
    ? "Complet"
    : remaining === 1
      ? "1 place restante"
      : `${remaining} places dispo`;

  return (
    <View style={styles.card}>
      {/* HEADER : format + date + statut */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.formatBadge}>
            <Ionicons name="football-outline" size={16} color={theme.colors.accent.onAccent} />
            <Text style={styles.formatText}>{item.format}</Text>
          </View>
          <Text style={styles.dateText}>
            {formattedDate} • {formattedTime}
          </Text>
        </View>

        <View style={styles.headerRight}>
          <Text style={[styles.statusLabel, { color: statusColor }]}>
            {statusLabel}
          </Text>
          <View style={styles.countRow}>
            <Ionicons name="people-outline" size={14} color={theme.colors.text.secondary} />
            <Text style={styles.countText}>
              {participants}/{item.nbJoueursMax}
            </Text>
          </View>
          <View style={styles.progressContainer}>
            <View style={styles.progressBackground} />
            <View
              style={[
                styles.progressFill,
                { width: `${ratio * 100}%`, backgroundColor: statusColor },
              ]}
            />
          </View>
        </View>
      </View>

      {/* SEPARATEUR */}
      <View style={styles.separator} />

      {/* TERRAIN */}
      <View style={styles.row}>
        <Ionicons
          name="location-outline"
          size={16}
          color={theme.colors.accent.default}
          style={styles.rowIcon}
        />
        <View style={{ flex: 1 }}>
          <Text style={styles.terrainName} numberOfLines={1}>
            {item.terrain?.nom ?? "Terrain"}
          </Text>
          <Text style={styles.terrainSub} numberOfLines={1}>
            {item.terrain?.adresse ?? "-"} • {item.terrain?.ville ?? "-"}
          </Text>
        </View>
      </View>

      {/* BALLON */}
      <View style={styles.row}>
        <Ionicons
          name={item.hasBallon ? "checkmark-circle" : "alert-circle-outline"}
          size={18}
          color={item.hasBallon ? theme.colors.status.success : theme.colors.status.warning}
          style={styles.rowIcon}
        />
        <Text
          style={[
            styles.ballText,
            { color: item.hasBallon ? theme.colors.status.success : theme.colors.status.warning },
          ]}
        >
          {item.hasBallon
            ? "Ballon fourni par un joueur "
            : "Aucun ballon prévu pour l'instant"}
        </Text>
      </View>

      {/* BOUTONS ACTIONS */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => onDetails(item.id)}
          activeOpacity={0.85}
        >
          <Ionicons name="eye-outline" size={18} color={theme.colors.accent.onAccent} />
          <Text style={styles.primaryBtnText}>Détails</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.secondaryBtn,
            full && styles.secondaryBtnDisabled,
          ]}
          onPress={() => onParticipate(item.id)}
          disabled={full}
          activeOpacity={0.85}
        >
          <Ionicons
            name={full ? "close-circle-outline" : "checkmark-outline"}
            size={18}
            color={full ? theme.colors.status.warning : theme.colors.accent.default}
          />
          <Text
            style={[
              styles.secondaryBtnText,
              full && { color: theme.colors.status.warning },
            ]}
          >
            {full ? "Complet" : "Participer"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: theme.colors.bg.surface,
    borderRadius: 18,
    padding: 14,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    shadowColor: theme.colors.shadow.default,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },

  // header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  headerLeft: {
    flex: 1,
    paddingRight: 8,
  },
  formatBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.accent.default,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
  },
  formatText: {
    color: theme.colors.accent.onAccent,
    fontWeight: "700",
    fontSize: 13,
    marginLeft: 6,
  },
  dateText: {
    marginTop: 6,
    fontSize: 12,
    color: theme.colors.text.secondary,
  },

  headerRight: {
    alignItems: "flex-end",
    minWidth: 110,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: "700",
  },
  countRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  countText: {
    marginLeft: 4,
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  progressContainer: {
    marginTop: 6,
    width: 100,
    height: 6,
    borderRadius: 999,
    overflow: "hidden",
    position: "relative",
  },
  progressBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.border.default,
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },

  separator: {
    height: 1,
    backgroundColor: theme.colors.border.default,
    marginVertical: 10,
  },

  // rows
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  rowIcon: {
    marginRight: 8,
  },
  terrainName: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.text.primary,
  },
  terrainSub: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },

  ballText: {
    fontSize: 13,
    flex: 1,
  },
  proposeBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: theme.colors.accent.default + "55",
    marginLeft: 8,
  },
  proposeText: {
    marginLeft: 4,
    fontSize: 12,
    fontWeight: "600",
    color: theme.colors.accent.default,
  },

  // actions
  actionsRow: {
    flexDirection: "row",
    marginTop: 12,
    gap: 10,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: theme.colors.accent.default,
    borderRadius: 999,
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  primaryBtnText: {
    color: theme.colors.accent.onAccent,
    fontWeight: "700",
    marginLeft: 6,
    fontSize: 14,
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: theme.colors.bg.surface,
    borderRadius: 999,
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },
  secondaryBtnDisabled: {
    opacity: 0.6,
  },
  secondaryBtnText: {
    marginLeft: 6,
    fontWeight: "700",
    color: theme.colors.accent.default,
    fontSize: 14,
  },
});
