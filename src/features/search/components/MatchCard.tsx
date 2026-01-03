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
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import { getCurrencyByCode } from "../../../shared/utils/supportedCurrencies";

const CARD_WIDTH = Dimensions.get("window").width - 32;

type Props = {
  item: Match;
  userId: number;
  onDetails: (id: number) => void;
  onParticipate: (id: number) => void;
  onCancelParticipation: (id: number) => void;
  onCancelRequest: (id: number) => void;
};

export default function MatchCard({
  item,
  userId,
  onDetails,
  onParticipate,
  onCancelParticipation,
  onCancelRequest,
}: Props) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const d = new Date(item.dateHeure);
  const participants = item.participants?.length ?? 0;
  const full = participants >= item.nbJoueursMax;

  const formattedDay = d.toLocaleDateString("fr-FR", {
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

  const statusColor = full
    ? theme.colors.status.warning
    : ratio >= 0.7
      ? theme.colors.status.success
      : theme.colors.text.inverse; // texte sur header vert

  const statusLabel = full
    ? t.search.matchCard.status.full
    : remaining === 1
      ? t.search.matchCard.status.oneSpotLeft
      : `${remaining} ${t.search.matchCard.status.spotsAvailable}`;

  const currencySymbol = getCurrencyByCode(item.currency || "EUR")?.symbol || "€";

  const priceLabel =
    item.prixParPersonne === 0 || item.prixParPersonne == null
      ? t.search.matchCard.pricing.free
      : `${item.prixParPersonne}${currencySymbol}${t.search.matchCard.pricing.perPerson}`;
  const priceIsFree =
    item.prixParPersonne === 0 || item.prixParPersonne == null;

  const isUserParticipant = (match: Match, userId: number): boolean =>
    match.participants?.some((p) => p.id === userId) ?? false;

  const isUserInPending = (match: Match, userId: number): boolean =>
    match.demandes?.some((d) => d.id === userId) ?? false;

  const userIsParticipant = isUserParticipant(item, userId);
  const userIsInPending = isUserInPending(item, userId);

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.9}
      onPress={() => onDetails(item.id)}
    >
      {/* HEADER COLORÉ */}
      <View style={styles.coloredHeader}>
        <View style={styles.headerLeft}>
          <Text style={styles.dayText}>{formattedDay}</Text>
          <Text style={styles.timeText}>{formattedTime}</Text>
        </View>

        <View style={styles.headerRight}>
          <View style={styles.formatPill}>
            <Ionicons
              name="football-outline"
              size={16}
              color={theme.colors.accent.onAccent}
            />
            <Text style={styles.formatText}>{item.format}</Text>
          </View>
          <Text style={[styles.statusText, { color: statusColor }]}>
            {statusLabel}
          </Text>
        </View>
      </View>

      {/* CONTENU */}
      <View style={styles.content}>
        {/* TERRAIN */}
        <View style={styles.terrainRow}>
          <Ionicons
            name="location-outline"
            size={18}
            color={theme.colors.accent.default}
            style={styles.rowIcon}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.terrainName} numberOfLines={1}>
              {item.terrain?.nom ?? "Terrain"}
            </Text>
            <Text style={styles.terrainSub} numberOfLines={1}>
              {`${item.terrain?.adresse ?? "-"} • ${item.terrain?.ville ?? "-"}`}
            </Text>
          </View>
        </View>

        {/* PRIX + REMPLISSAGE */}
        <View style={styles.metaRow}>
          <View
            style={[
              styles.pricePillWhite,
              priceIsFree && styles.pricePillFreeBorder,
            ]}
          >
            <Ionicons
              name={priceIsFree ? "pricetag-outline" : "cash-outline"}
              size={16}
              color={
                priceIsFree
                  ? theme.colors.status.success
                  : theme.colors.accent.default
              }
            />
            <Text
              style={[
                styles.priceTextWhite,
                priceIsFree && { color: theme.colors.status.success },
              ]}
            >
              {priceLabel}
            </Text>
          </View>

          <View style={styles.partBlock}>
            <View style={styles.progressContainer}>
              <View style={styles.progressBackground} />
              <View
                style={[
                  styles.progressFill,
                  { width: `${ratio * 100}%` },
                ]}
              />
            </View>
            <View style={styles.countRow}>
              <Ionicons
                name="people-outline"
                size={15}
                color={theme.colors.text.secondary}
              />
              <Text style={styles.countText}>
                {participants}/{item.nbJoueursMax}
              </Text>
            </View>
          </View>
        </View>

        {/* BALLON */}
        <View style={styles.ballRow}>
          <Ionicons
            name={
              item.hasBallon ? "checkmark-circle" : "alert-circle-outline"
            }
            size={18}
            color={
              item.hasBallon
                ? theme.colors.status.success
                : theme.colors.status.warning
            }
            style={styles.rowIcon}
          />
          <Text
            style={[
              styles.ballText,
              {
                color: item.hasBallon
                  ? theme.colors.status.success
                  : theme.colors.status.warning,
              },
            ]}
          >
            {item.hasBallon
              ? t.search.matchCard.ball.provided
              : t.search.matchCard.ball.notProvided}
          </Text>
        </View>

        {/* ACTIONS */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => onDetails(item.id)}
            activeOpacity={0.9}
          >
            <Ionicons
              name="eye-outline"
              size={18}
              color={theme.colors.accent.onAccent}
            />
            <Text style={styles.primaryBtnText}>{t.search.matchCard.actions.details}</Text>
          </TouchableOpacity>

          {userIsParticipant ? (
            <TouchableOpacity
              style={[styles.secondaryBtn, styles.cancelParticipationBtn]}
              onPress={() => onCancelParticipation(item.id)}
              activeOpacity={0.9}
            >
              <Ionicons
                name="close-circle-outline"
                size={18}
                color={theme.colors.status.onDanger}
              />
              <Text style={styles.cancelParticipationText}>{t.search.matchCard.actions.cancel}</Text>
            </TouchableOpacity>
          ) : userIsInPending ? (
            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => onCancelRequest(item.id)}
              activeOpacity={0.9}
            >
              <Ionicons
                name="time-outline"
                size={18}
                color={theme.colors.accent.default}
              />
              <Text style={styles.secondaryBtnText}>{t.search.matchCard.actions.cancelRequest}</Text>
            </TouchableOpacity>
          ) : full ? (
            <TouchableOpacity
              style={[styles.secondaryBtn, styles.secondaryBtnDisabled]}
              disabled
              activeOpacity={0.9}
            >
              <Ionicons
                name="close-circle-outline"
                size={18}
                color={theme.colors.status.warning}
              />
              <Text
                style={[
                  styles.secondaryBtnText,
                  { color: theme.colors.status.warning },
                ]}
              >
                {t.search.matchCard.status.full}
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => onParticipate(item.id)}
              activeOpacity={0.9}
            >
              <Ionicons
                name="checkmark-outline"
                size={18}
                color={theme.colors.accent.default}
              />
              <Text style={styles.secondaryBtnText}>{t.search.matchCard.actions.participate}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    card: {
      width: CARD_WIDTH,
      borderRadius: 22,
      marginVertical: 8,
      overflow: "hidden",
      backgroundColor: theme.colors.bg.elevated,
      shadowColor: theme.colors.shadow.default,
      shadowOpacity: 0.08,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 6 },
      elevation: 3,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },

    coloredHeader: {
      backgroundColor: theme.colors.accent.default,
      paddingHorizontal: 14,
      paddingVertical: 10,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    headerLeft: {
      flexDirection: "column",
    },
    dayText: {
      fontSize: 15,
      fontWeight: "700",
      color: theme.colors.accent.onAccent,
      textTransform: "capitalize",
    },
    timeText: {
      marginTop: 2,
      fontSize: 13,
      color: theme.colors.accent.onAccent,
      opacity: 0.8,
    },
    headerRight: {
      alignItems: "flex-end",
    },
    formatPill: {
      flexDirection: "row",
      alignItems: "center",
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 4,
      backgroundColor: "rgba(255,255,255,0.15)",
      marginBottom: 4,
    },
    formatText: {
      color: theme.colors.accent.onAccent,
      fontWeight: "700",
      fontSize: 13,
      marginLeft: 6,
    },
    statusText: {
      fontSize: 13,
      fontWeight: "600",
      color: theme.colors.accent.onAccent,
    },

    content: {
      paddingHorizontal: 14,
      paddingVertical: 12,
      backgroundColor: theme.colors.bg.surface,
    },

    terrainRow: {
      flexDirection: "row",
      alignItems: "center",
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

    metaRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: 10,
    },
    pricePillWhite: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: theme.colors.accent.default + "55",
      backgroundColor: theme.colors.bg.surface,
    },
    pricePillFreeBorder: {
      borderColor: theme.colors.status.success + "55",
    },
    priceTextWhite: {
      marginLeft: 6,
      fontSize: 13,
      fontWeight: "600",
      color: theme.colors.accent.default,
    },
    partBlock: {
      alignItems: "flex-end",
    },
    progressContainer: {
      width: 120,
      height: 8,
      borderRadius: 999,
      overflow: "hidden",
      position: "relative",
      marginBottom: 4,
    },
    progressBackground: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: theme.colors.border.muted,
    },
    progressFill: {
      height: "100%",
      borderRadius: 999,
      backgroundColor: theme.colors.status.success,
    },
    countRow: {
      flexDirection: "row",
      alignItems: "center",
    },
    countText: {
      marginLeft: 4,
      fontSize: 12,
      color: theme.colors.text.secondary,
    },

    ballRow: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 10,
    },
    ballText: {
      fontSize: 13,
      flex: 1,
    },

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
    cancelParticipationBtn: {
      backgroundColor: theme.colors.status.danger,
      borderColor: theme.colors.status.danger + "55",
    },
    cancelParticipationText: {
      marginLeft: 6,
      fontWeight: "700",
      color: theme.colors.status.onDanger,
      fontSize: 14,
    },
  });
