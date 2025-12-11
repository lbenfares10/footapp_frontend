import React, { useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";
import { Match } from "../../../data/dto/Match";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width - 32; // 16px de marge de chaque côté

type Props = {
  item: Match;
  onDetails: (id: number) => void;
};

export default function MyMatchCard({ item, onDetails }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const d = new Date(item.dateHeure);
  const participants = item.participants?.length ?? 0;
  const remainingPlaces = item.nbJoueursMax - participants;
  const isFull = remainingPlaces <= 0;

  // Formatage de la date
  const formattedDate = d.toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const formattedTime = d.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  // Couleur du statut selon le nombre de places
  const getStatusColor = () => {
    if (isFull) return theme.colors.status.danger;
    if (remainingPlaces <= 2) return theme.colors.status.warning;
    return theme.colors.status.success;
  };

  const getStatusText = () => {
    if (isFull) return "Complet";
    if (remainingPlaces <= 2) return `${remainingPlaces} place(s) restante(s)`;
    return `${remainingPlaces} places disponibles`;
  };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => onDetails(item.id)}
      style={styles.card}
    >
      {/* === HEADER - INFO FORMAT ET DATE === */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.formatContainer}>
            <Ionicons
              name="football-outline"
              size={20}
              color="white"
              style={styles.formatIcon}
            />
            <Text style={styles.formatText}>{item.format}</Text>
          </View>

          <Text style={styles.dateText}>
            {formattedDate} • {formattedTime}
          </Text>
        </View>

        <View style={styles.headerRight}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor() }]}>
            <Text style={styles.statusText}>{getStatusText()}</Text>
          </View>
        </View>
      </View>

      {/* === CONTENU PRINCIPAL === */}
      <View style={styles.content}>
        {/* Terrain info */}
        <View style={styles.terrainInfo}>
          <View style={styles.terrainIcon}>
            <Ionicons name="map-outline" size={16} color={theme.colors.accent.onAccent} />
          </View>

          <View style={styles.terrainText}>
            <Text style={styles.terrainName} numberOfLines={1}>
              {item.terrain?.nom ?? "Terrain"}
            </Text>
            <Text style={styles.terrainLocation} numberOfLines={1}>
              {item.terrain?.ville ?? "-"}
            </Text>
          </View>
        </View>

        {/* Participants */}
        <View style={styles.participantsRow}>
          <View style={styles.participantsInfo}>
            <View style={styles.participantsContainer}>
              {/* Avatar du créateur (ou premier participant) */}
              <View style={styles.avatarContainer}>
                <View style={[styles.avatar, styles.avatarFallback]}>
                  <Ionicons
                    name="person-outline"
                    size={20}
                    color={theme.colors.bg.surface}
                  />
                </View>
                {participants > 1 && (
                  <View style={[styles.avatar, styles.avatarSecondary]}>
                    <Ionicons
                      name="person-outline"
                      size={16}
                      color={theme.colors.bg.surface}
                    />
                  </View>
                )}
                {participants > 2 && (
                  <Text style={styles.avatarCount}>+{participants - 2}</Text>
                )}
              </View>
            </View>

            <View style={styles.participantsText}>
              <Text style={styles.participantsCount}>
                {participants}/{item.nbJoueursMax}
              </Text>
              <Text style={styles.participantsLabel}>Participants</Text>
            </View>
          </View>

          {/* Barre de progression */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${(participants / item.nbJoueursMax) * 100}%`,
                    backgroundColor: getStatusColor(),
                  },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Prix et Ballon */}
        <View style={styles.detailsRow}>
          {/* Prix */}
          <View style={styles.detailItem}>
            <Ionicons
              name="pricetag-outline"
              size={16}
              color={theme.colors.accent.onAccent}
            />
            <Text style={styles.detailText}>
              {item.prixParPersonne === 0
                ? "Gratuit"
                : `${item.prixParPersonne}€`}
            </Text>
          </View>

          {/* Ballon */}
          <View style={styles.detailItem}>
            <Ionicons
              name={item.hasBallon ? "checkmark-circle-outline" : "close-circle-outline"}
              size={16}
              color={item.hasBallon ? theme.colors.status.success : theme.colors.status.warning}
            />
            <Text style={[
              styles.detailText,
              { color: item.hasBallon ? theme.colors.status.success : theme.colors.status.warning }
            ]}>
              {item.hasBallon ? "Ballon" : "Sans ballon"}
            </Text>
          </View>

          {/* Description (si présente) */}
          {item.description ? (
            <View style={styles.detailItem}>
              <Ionicons
                name="chatbubble-outline"
                size={16}
                color={theme.colors.text.secondary}
              />
              <Text style={styles.detailText} numberOfLines={1}>
                {item.description}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* === FOOTER - ACTIONS === */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onDetails(item.id)}
        >
          <Ionicons
            name="chevron-forward"
            size={20}
            color={theme.colors.accent.onAccent}
          />
          <Text style={styles.actionText}>Voir les détails</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  // === CARD PRINCIPALE ===
  card: {
    width: CARD_WIDTH,
    backgroundColor: theme.colors.bg.surface,
    borderRadius: 20,
    padding: 0,
    marginVertical: 8,
    shadowColor: theme.colors.shadow.default,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },

  // === HEADER ===
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: theme.colors.accent.default,
  },
  headerLeft: {
    flex: 1,
  },
  formatContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  formatIcon: {
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 12,
    padding: 4,
    marginRight: 8,
  },
  formatText: {
    color: "white",
    fontSize: 18,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  dateText: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 14,
    fontWeight: "500",
  },
  headerRight: {
    alignItems: "flex-end",
  },
  statusBadge: {
    minWidth: 100,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignItems: "center",
    shadowColor: theme.colors.shadow.default,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  statusText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  // === CONTENU ===
  content: {
    padding: 16,
  },
  terrainInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  terrainIcon: {
    backgroundColor: theme.colors.accent.default + "20",
    borderRadius: 12,
    padding: 8,
    marginRight: 12,
  },
  terrainText: {
    flex: 1,
  },
  terrainName: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.text.primary,
    marginBottom: 2,
  },
  terrainLocation: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },

  // === PARTICIPANTS ===
  participantsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  participantsInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  participantsContainer: {
    marginRight: 12,
  },
  avatarContainer: {
    position: "relative",
    flexDirection: "row",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.accent.default,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "white",
  },
  avatarSecondary: {
    position: "absolute",
    right: -10,
    top: -2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.accent.secondary,
  },
  avatarCount: {
    position: "absolute",
    right: -8,
    top: -2,
    backgroundColor: theme.colors.accent.default,
    color: "white",
    fontSize: 10,
    fontWeight: "700",
    borderRadius: 10,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  avatarFallback: {
    backgroundColor: theme.colors.accent.default,       // fond coloré
    borderWidth: 2,
    borderColor: "white",                   // petit contour blanc
  },

  participantsText: {
    flex: 1,
  },
  participantsCount: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.text.primary,
    marginBottom: 2,
  },
  participantsLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },

  // === PROGRESS BAR ===
  progressContainer: {
    width: 80,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#E0E0E0", // fond gris clair visible
    overflow: "hidden",
  },
  progressBar: {
    flex: 1,
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },

  // === DÉTAILS ===
  detailsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.default,
  },
  detailItem: {
    alignItems: "center",
    flex: 1,
  },
  detailText: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: "500",
    color: theme.colors.text.primary,
    textAlign: "center",
  },

  // === FOOTER ===
  footer: {
    padding: 16,
    backgroundColor: theme.colors.bg.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.default,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: theme.colors.accent.default + "10",
  },
  actionText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.accent.default,
  },
});
