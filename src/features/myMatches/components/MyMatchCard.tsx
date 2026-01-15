import React, { useMemo, memo } from "react";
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
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import { getCurrencyByCode } from "../../../shared/utils/supportedCurrencies";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width - (width * 0.04 * 2); // Adapter à 4% de padding horizontal de chaque côté

type Props = {
  item: Match & {
    computed?: {
      participants: number;
      remainingPlaces: number;
      isFull: boolean;
      isPast: boolean;
      userHasVoted: boolean;
      mvpFinalized: boolean;
      formattedDate: string;
      formattedTime: string;
    };
  };
  onDetails: (id: number) => void;
};

const MyMatchCardComponent = ({ item, onDetails }: Props) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);

  // Utiliser les valeurs pré-calculées si disponibles, sinon calculer
  const computedValues = useMemo(() => {
    if (item.computed) {
      return item.computed;
    }

    // Fallback : calculer si pas de valeurs pré-calculées
    const d = new Date(item.dateHeure);
    const participants = item.participants?.length ?? 0;
    const remainingPlaces = item.nbJoueursMax - participants;
    const isFull = remainingPlaces <= 0;
    const isPast = d < new Date();

    const userHasVoted = item.userHasVoted ?? false;
    const mvpFinalizedFromBackend = item.mvpAwarded ?? false;
    const hoursSinceMatch = (Date.now() - d.getTime()) / (1000 * 60 * 60);
    const isOldMatch = hoursSinceMatch > 24;
    const mvpFinalized = mvpFinalizedFromBackend || isOldMatch;

    const formattedDate = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
    const formattedTime = d.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });

    return {
      participants,
      remainingPlaces,
      isFull,
      isPast,
      userHasVoted,
      mvpFinalized,
      formattedDate,
      formattedTime,
    };
  }, [item]);

  const { participants, remainingPlaces, isFull, isPast, userHasVoted, mvpFinalized, formattedDate, formattedTime } = computedValues;

  // Calculer les valeurs de statut de façon simple
  const statusColor = isFull ? theme.colors.status.danger : (remainingPlaces <= 2 ? theme.colors.status.warning : theme.colors.accent.default);
  const statusText = isFull
    ? t.myMatches.matchCard.full
    : (remainingPlaces <= 2
      ? `${remainingPlaces} ${remainingPlaces === 1 ? t.myMatches.matchCard.remainingPlaces_one : t.myMatches.matchCard.remainingPlaces_other}`
      : `${remainingPlaces} ${t.myMatches.matchCard.availablePlaces}`
    );

  //la devise du match
  const currencySymbol = getCurrencyByCode(item.currency || "EUR")?.symbol || "€";

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => onDetails(item.id)}
      style={styles.card}
    >
      {/* === HEADER - CLEAN DESIGN === */}
      <View style={styles.header}>
        <View style={styles.headerBackground}>
          <View style={styles.headerTop}>
            <View style={styles.formatCapsule}>
              <Text style={styles.formatCapsuleText}>{item.format}</Text>
            </View>
            <View style={styles.dateTimeBlock}>
              {isPast && (
                <View style={styles.pastBadge}>
                  <Ionicons name="checkmark-circle" size={12} color={theme.colors.text.secondary} />
                  <Text style={styles.pastBadgeText}>{t.myMatches.matchCard.past}</Text>
                </View>
              )}
              <Ionicons name="calendar" size={14} color={theme.colors.accent.default} />
              <Text style={[styles.dateTimeText, isPast && styles.dateTimeTextPast]}>
                {formattedDate} - {formattedTime}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* === CONTENU PRINCIPAL === */}
      <View style={styles.content}>
        {isPast ? (
          <>
            {/* Section MVP personnalisée pour les matches passés */}
            <View style={styles.mvpSection}>
              <View style={styles.detailContainer}>
                <View style={styles.detailContent}>
                  <Ionicons name="trophy-outline" size={14} color={theme.colors.accent.default} />
                  <Text style={styles.detailTitle}>MVP</Text>
                  <Text style={styles.detailInfo}>
                    {mvpFinalized
                      ? item.mvpWinners && item.mvpWinners.length > 0
                        ? item.mvpWinners.length === 1
                          ? `${item.mvpWinners[0].prenom} ${item.mvpWinners[0].nom.charAt(0)}.`
                          : `${item.mvpWinners.length} ${t.myMatches.matchCard.winners}`
                        : t.myMatches.matchCard.noWinner
                      : userHasVoted
                        ? t.myMatches.matchCard.voteDone
                        : t.myMatches.matchCard.voteInProgress
                    }
                  </Text>
                </View>
              </View>
            </View>

            {/* Section simplifiée : Organisateur + Nombre de joueurs */}
            <View style={styles.pastMatchSection}>
              <View style={styles.detailContainer}>
                <View style={styles.detailContent}>
                  <Ionicons name="person" size={14} color={theme.colors.accent.default} />
                  <Text style={styles.detailTitle}>{t.myMatches.matchCard.organizer}</Text>
                  <Text style={styles.detailInfo}>
                    {item.createur.prenom} {item.createur.nom.charAt(0)}.
                  </Text>
                </View>
              </View>

              <View style={styles.detailContainer}>
                <View style={styles.detailContent}>
                  <Ionicons name="people" size={14} color={theme.colors.accent.default} />
                  <Text style={styles.detailTitle}>{t.myMatches.matchCard.registeredPlayers}</Text>
                  <Text style={styles.detailInfo}>
                    {participants}/{item.nbJoueursMax}
                  </Text>
                </View>
              </View>
            </View>
          </>
        ) : (
          <>
            {/* Section 1: Terrain, Prix, Ballon - GROUPED DESIGN */}
            <View style={styles.section1}>
              {/* Terrain - Solo Group */}
              <View style={styles.terrainGroup}>
                <View style={styles.terrainItem}>
                  <Ionicons name="location" size={18} color={theme.colors.accent.default} />
                  <View style={styles.terrainTextBlock}>
                    <Text style={styles.terrainLabel}>{t.myMatches.matchCard.terrain}</Text>
                    <Text style={styles.terrainValue} numberOfLines={1}>
                      {item.terrain?.nom ?? t.myMatches.matchCard.unknownTerrain}
                    </Text>
                    <Text style={styles.terrainSubValue}>
                      {item.terrain?.ville ?? t.myMatches.matchCard.unknownCity}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Prix, Ballon & Organisateur - Enhanced Group */}
              <View style={styles.detailsGroup}>
                <View style={styles.detailContainer}>
                  <View style={styles.detailContent}>
                    <Ionicons name="cash" size={14} color={theme.colors.accent.default} />
                    <Text style={styles.detailTitle}>{t.myMatches.matchCard.price}</Text>
                    <Text style={styles.detailInfo}>
                      {item.prixParPersonne === 0 ? t.myMatches.matchCard.free : `${item.prixParPersonne} ${currencySymbol}`}
                    </Text>
                  </View>
                </View>

                <View style={styles.detailContainer}>
                  <View style={styles.detailContent}>
                    <Ionicons
                      name={item.hasBallon ? "football" : "football-outline"}
                      size={14}
                      color={theme.colors.accent.default}
                    />
                    <Text style={styles.detailTitle}>{t.myMatches.matchCard.ball}</Text>
                    <Text style={styles.detailInfo}>
                      {item.hasBallon ? t.myMatches.matchCard.provided : t.myMatches.matchCard.required}
                    </Text>
                  </View>
                </View>

                <View style={styles.detailContainer}>
                  <View style={styles.detailContent}>
                    <Ionicons name="person" size={14} color={theme.colors.accent.default} />
                    <Text style={styles.detailTitle}>{t.myMatches.matchCard.organizer}</Text>
                    <Text style={styles.detailInfo}>
                      {item.createur.prenom} {item.createur.nom.charAt(0)}.
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Section 2: Joueurs */}
            <View style={styles.section2}>
              <View style={styles.participantsRow}>
                <View style={styles.participantsInfo}>
                  <View style={styles.participantsContainer}>
                    <View style={styles.avatarsRow}>
                      {Array.from({ length: Math.min(participants, 3) }).map((_, index) => (
                        <View key={index} style={[styles.avatar, { marginLeft: index > 0 ? -8 : 0 }]}>
                          <Ionicons name="person" size={14} color={theme.colors.bg.surface} />
                        </View>
                      ))}
                      {participants > 3 && (
                        <View style={styles.moreBadge}>
                          <Text style={styles.moreText}>+{participants - 3}</Text>
                        </View>
                      )}
                    </View>
                  </View>

                  <View style={styles.participantsText}>
                    <Text style={styles.participantsCount}>
                      {participants}/{item.nbJoueursMax}
                    </Text>
                    <Text style={styles.participantsLabel}>{t.myMatches.matchCard.registeredPlayers}</Text>
                  </View>
                </View>

                <View style={[styles.statusCapsule, { backgroundColor: statusColor }]}>
                  <Text style={styles.statusCapsuleText}>{statusText}</Text>
                </View>
              </View>
            </View>
          </>
        )}
      </View>

      {/* === FOOTER - ACTIONS === */}
      <TouchableOpacity
        style={styles.footer}
        onPress={() => onDetails(item.id)}
        activeOpacity={0.7}
      >
        <Text style={styles.footerText}>{t.myMatches.matchCard.moreDetails}</Text>
        <Ionicons
          name="eye"
          size={18}
          color={theme.colors.accent.onAccent}
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

export default memo(MyMatchCardComponent);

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
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },

  // === HEADER ===
  header: {
    padding: 0,
    backgroundColor: 'transparent',
    borderRadius: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.default,
  },
  headerBackground: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  formatCapsule: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.accent.default,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: theme.colors.shadow.default,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  formatCapsuleText: {
    color: theme.colors.accent.onAccent,
    fontSize: 14,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  statusCapsule: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: theme.colors.shadow.default,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statusCapsuleText: {
    color: theme.colors.bg.surface,
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  dateTimeBlock: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.bg.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.muted,
    shadowColor: theme.colors.shadow.default,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  dateTimeText: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.text.primary,
    marginLeft: 8,
  },
  dateTimeTextPast: {
    color: theme.colors.text.secondary,
    opacity: 0.7,
  },
  pastBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.text.secondary + "15",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    borderWidth: 1,
    borderColor: theme.colors.text.secondary + "30",
  },
  pastBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: theme.colors.text.secondary,
    marginLeft: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  // === CONTENU ===
  content: {
    padding: 12,
  },
  section1: {
    marginBottom: 12,
  },
  section2: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.muted,
  },

  // === GROUPED DESIGN ===
  terrainGroup: {
    marginBottom: 12,
  },
  terrainItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: theme.colors.accent.default + "08",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.accent.default + "20",
  },
  terrainTextBlock: {
    marginLeft: 10,
    flex: 1,
  },
  terrainLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: theme.colors.text.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  terrainValue: {
    fontSize: 15,
    fontWeight: "600",
    color: theme.colors.text.primary,
    marginBottom: 1,
  },
  terrainSubValue: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  detailsGroup: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  detailContainer: {
    alignItems: "center",
    flex: 1,
    marginHorizontal: 2,
    paddingVertical: 8,
    paddingHorizontal: 6,
    backgroundColor: theme.colors.accent.default + "05",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.accent.default + "15",
  },
  detailContent: {
    alignItems: "center",
    flex: 1,
  },
  detailTitle: {
    fontSize: 10,
    fontWeight: "700",
    color: theme.colors.text.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 1,
  },
  detailInfo: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.text.primary,
  },

  // === PARTICIPANTS ===
  participantsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  participantsInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  participantsContainer: {
    marginRight: 12,
  },
  avatarsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.accent.default,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: theme.colors.bg.surface,
  },
  moreBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.accent.secondary,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: -6,
    borderWidth: 2,
    borderColor: theme.colors.bg.surface,
  },
  moreText: {
    fontSize: 11,
    fontWeight: "700",
    color: theme.colors.bg.surface,
  },

  participantsText: {
    flex: 1,
    justifyContent: "center",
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

  // === MATCHS PASSÉS ===
  mvpSection: {
    margin: 0,
    padding: 0,
  },
  pastMatchSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 5,
  },

  // === DÉTAILS ===
  detailsGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  detailItem: {
    alignItems: "center",
    flex: 1,
    paddingHorizontal: 8,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.accent.default + "15",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: theme.colors.text.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.text.primary,
    textAlign: "center",
    marginBottom: 2,
  },
  detailSubValue: {
    fontSize: 11,
    color: theme.colors.text.secondary,
    textAlign: "center",
  },

  // === FOOTER ===
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: theme.colors.accent.default,
  },
  footerText: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.accent.onAccent,
    marginRight: 6,
  },
});
