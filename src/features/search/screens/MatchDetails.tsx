// React
import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
  Image,
  TouchableOpacity,
  Linking,
} from "react-native";

// Navigation
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { SearchStackParamList } from "../../../app/navigation/types";

// Carte
import MapView, { Marker } from "react-native-maps";

// Icônes
import { MaterialIcons, Ionicons } from "@expo/vector-icons";

// API
import { acceptPending, getMatchById, rejectPending, voteForMvp, deleteMatch } from "../api";

// Composants
import PendingRequests from "../components/PendingRequests";
import UserMatchAction from "../components/UserMatchAction";
import EditMatchAction from "../components/EditMatchAction";
import DeleteMatchAction from "../components/DeleteMatchAction";
import MvpVoteSection from "../components/MvpVoteSection";

// Provider / hooks
import { useAuth } from "../../auth/provider/AuthProvider";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import { useToast } from "../../../shared/toast/ToastProvider";
import { useMatchActions } from "../hooks/useMatchActions";
import mapMatchToEditParams from "../../../shared/utils/mapMatchToEditParams ";
import type { Match } from "../../../data/dto/Match";
import { getCurrencyByCode } from "../../../shared/utils/supportedCurrencies";

export default function MatchDetails({ route }: any) {
  const id = route?.params?.id as number;

  const { user } = useAuth();
  const userId = user?.id ?? null;

  const { theme } = useTheme();
  const { t } = useTranslation();
  const toast = useToast();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const navigation = useNavigation<NativeStackNavigationProp<SearchStackParamList>>();

  // --- Navigation vers le profil d'un utilisateur ---
  const handleUserPress = useCallback(
    (participant: any) => {
      navigation.navigate("UserProfile", { user: participant });
    },
    [navigation]
  );

  const [data, setData] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // --- charge les données du match ---
  const loadMatch = useCallback(async () => {
    try {
      const res = await getMatchById(id);
      setData(res);
    } catch (e: any) {
      toast.error(e?.message ?? t.search.results.errors.loadFailed);
    } finally {
      setLoading(false);
    }
  }, [id, t]);

  const { handleParticipate, handleCancelParticipation, handleCancelRequest } =
    useMatchActions(userId, loadMatch);

  useEffect(() => {
    (async () => {
      await loadMatch();
    })();
  }, [loadMatch]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadMatch();
    setRefreshing(false);
  }, [loadMatch]);

  // --- actions (accepter / refuser) ---
  const accept = useCallback(
    async (pendingUserId: number) => {
      try {
        if (userId == null) throw new Error(t.search.details.errors.sessionRequired);
        setActing(pendingUserId);
        await acceptPending(id, pendingUserId, userId);
        await loadMatch();
      } catch (e: any) {
        toast.error(e?.response?.data || e?.message || t.search.details.errors.actionFailed);
      } finally {
        setActing(null);
      }
    },
    [id, userId, loadMatch, t]
  );

  const reject = useCallback(
    async (pendingUserId: number) => {
      try {
        if (userId == null) throw new Error(t.search.details.errors.sessionRequired);
        setActing(pendingUserId);
        await rejectPending(id, pendingUserId, userId);
        await loadMatch();
      } catch (e: any) {
        toast.error(e?.response?.data || e?.message || t.search.details.errors.actionFailed);
      } finally {
        setActing(null);
      }
    },
    [id, userId, loadMatch, t]
  );

  // --- vote MVP ---
  const handleVote = useCallback(
    async (targetId: number) => {
      try {
        if (userId == null) throw new Error(t.search.details.errors.sessionRequired);
        await voteForMvp(id, userId, targetId);
        toast.success(t.search.details.mvp.success);
        await loadMatch();
      } catch (e: any) {
        toast.error(e?.message || t.search.details.mvp.error);
      }
    },
    [id, userId, loadMatch, t]
  );

  // --- suppression du match ---
  const handleDelete = useCallback(async () => {
    toast.showActionToast({
      message: t.search.deleteMatch.confirmMessage,
      type: "error",
      actions: [
        {
          label: t.search.deleteMatch.cancel,
          onPress: () => { },
          variant: "secondary",
        },
        {
          label: t.search.deleteMatch.confirm,
          onPress: async () => {
            try {
              setLoading(true);
              await deleteMatch(id);
              toast.success(t.search.deleteMatch.success);
              navigation.goBack();
            } catch (e: any) {
              toast.error(e?.message || t.search.deleteMatch.error);
              setLoading(false);
            }
          },
        },
      ],
    });
  }, [id, navigation, t, toast]);

  // --- ouvre Google Maps avec lat/lon ---
  const openInMaps = (lat: number, lon: number, label?: string) => {
    const placeLabel = encodeURIComponent(label || t.search.details.sections.terrain);
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}&query_place_id=${placeLabel}`;
    Linking.openURL(url).catch(() =>
      toast.error(t.search.details.errors.mapsError)
    );
  };

  const openInWaze = (lat: number, lon: number) => {
    const url = `https://waze.com/ul?ll=${lat},${lon}&navigate=yes`;
    Linking.openURL(url).catch(() =>
      toast.error(t.search.details.errors.wazeError)
    );
  };

  // --- rendu états chargement/erreur ---
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.accent.default} />
        <Text style={styles.loaderText}>{t.search.details.loading}</Text>
      </View>
    );
  }

  if (!data) {
    return (
      <View style={styles.center}>
        <Ionicons
          name="football-outline"
          size={64}
          color={theme.colors.text.secondary}
        />
        <Text style={styles.errorTitle}>{t.search.details.notFound.title}</Text>
        <Text style={styles.errorText}>
          {t.search.details.notFound.message}
        </Text>
      </View>
    );
  }

  // --- données formatées ---
  const d = new Date(data.dateHeure);
  const isOwner = userId != null && data.createur?.id === userId;
  const needsApproval = isOwner && data.autoAccept === false;

  const demandes: any[] = data.demandes ?? [];
  const participants: any[] = data.participants ?? [];
  const offresBallons: any[] = data.offresBallons ?? [];

  const isFinished = d.getTime() < Date.now();
  const isParticipant = participants.some((p: any) => p.id === userId);

  // Système de vote MVP (immédiat après match terminé, finalisation automatique 24h après)
  const userHasVoted = data.userHasVoted ?? false; // Considérer undefined comme pas voté
  const mvpFinalizedFromBackend = data.mvpAwarded ?? false;

  // Considérer un match comme finalisé s'il est terminé depuis plus de 24h
  // même si le backend ne l'a pas encore marqué comme tel
  const hoursSinceMatch = (Date.now() - d.getTime()) / (1000 * 60 * 60);
  const isOldMatch = hoursSinceMatch > 24;
  const mvpFinalized = mvpFinalizedFromBackend || isOldMatch;

  const canVote = isFinished && isParticipant && !userHasVoted && !mvpFinalized;
  const hasVoted = isFinished && isParticipant && userHasVoted;
  const voteCandidates = participants.filter((p: any) => p.id !== userId);

  const participantsEnrichis = participants.map((p: any) => ({
    ...p,
    hasOfferedBall: offresBallons.some((o: any) => o.id === p.id),
  }));

  // Afficher la section MVP pour tous les matchs terminés
  const showMvpSection = isFinished;



  const demandesEnrichies = demandes.map((u: any) => ({
    ...u,
    hasOfferedBall: offresBallons.some((o: any) => o.id === u.id),
  }));

  const latitude = data.terrain?.latitude;
  const longitude = data.terrain?.longitude;
  const hasCoords = typeof latitude === "number" && typeof longitude === "number";

  const formattedDate = d.toLocaleDateString("fr-FR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const formattedTime = d.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const userIsParticipant = participants.some((p: any) => p.id === userId);
  const userIsInPending = demandes.some((u: any) => u.id === userId);

  const currencySymbol = getCurrencyByCode(data.currency || "EUR")?.symbol || "€";


  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={styles.screen}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.accent.default]}
            tintColor={theme.colors.accent.default}
          />
        }
      >
        {/* === HEADER SIMPLE === */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>{data.format}</Text>
            <Text style={styles.headerSubtitle}>{formattedDate}</Text>
            <Text style={styles.headerSubtitle}>{formattedTime}</Text>
          </View>
          <View style={styles.headerIcon}>
            <Ionicons
              name="football-outline"
              size={32}
              color={theme.colors.text.inverse}
            />
          </View>
        </View>

        {/* === VOTE MVP === */}
        <MvpVoteSection
          data={data}
          canVote={canVote}
          hasVoted={hasVoted ?? false}
          mvpFinalized={mvpFinalized ?? false}
          voteCandidates={voteCandidates}
          onVote={handleVote}
          showAlways={showMvpSection}
        />

        {/* === INFOS PRINCIPALES === */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t.search.details.sections.matchDetails}</Text>

          <View style={styles.row}>
            <Ionicons
              name="people-outline"
              size={20}
              color={theme.colors.accent.default}
            />
            <View style={styles.rowText}>
              <Text style={styles.label}>{t.search.details.sections.participants}</Text>
              <Text style={styles.value}>
                {participants.length}/{data.nbJoueursMax} {t.search.details.sections.players}
              </Text>
            </View>
          </View>

          <View style={styles.row}>
            <Ionicons
              name="map-outline"
              size={20}
              color={theme.colors.accent.default}
            />
            <View style={styles.rowText}>
              <Text style={styles.label}>{t.search.details.sections.terrain}</Text>
              <Text style={styles.value}>{data.terrain?.nom ?? "-"}</Text>
            </View>
          </View>

          <View style={styles.row}>
            <Ionicons
              name="location-outline"
              size={20}
              color={theme.colors.accent.default}
            />
            <View style={styles.rowText}>
              <Text style={styles.label}>{t.search.details.sections.address}</Text>
              <Text style={styles.value}>{data.terrain?.adresse ?? "-"}</Text>
            </View>
          </View>

          <View style={styles.row}>
            <Ionicons
              name="home-outline"
              size={20}
              color={theme.colors.accent.default}
            />
            <View style={styles.rowText}>
              <Text style={styles.label}>{t.search.details.sections.city}</Text>
              <Text style={styles.value}>{data.terrain?.ville ?? "-"}</Text>
            </View>
          </View>

          <View style={styles.row}>
            <Ionicons
              name="person-outline"
              size={20}
              color={theme.colors.accent.default}
            />
            <View style={styles.rowText}>
              <Text style={styles.label}>{t.search.details.sections.organizer}</Text>
              <Text style={styles.value}>
                {data.createur?.prenom} {data.createur?.nom ?? data.createur?.email}
              </Text>
            </View>
          </View>
        </View>

        {/* === INFOS COMPLÉMENTAIRES === */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t.search.details.sections.information}</Text>

          <View style={styles.row}>
            <Ionicons
              name="pricetag-outline"
              size={20}
              color={theme.colors.accent.default}
            />
            <View style={styles.rowText}>
              <Text style={styles.label}>{t.search.details.sections.pricing}</Text>
              <Text
                style={[
                  styles.value,
                  { color: theme.colors.accent.default },
                ]}
              >
                {data.prixParPersonne === 0
                  ? t.search.details.sections.free
                  : `${data.prixParPersonne}${currencySymbol}${t.search.details.sections.perPerson}`}
              </Text>
            </View>
          </View>

          <View style={styles.row}>
            <Ionicons
              name={
                data.hasBallon
                  ? "checkmark-circle-outline"
                  : "close-circle-outline"
              }
              size={20}
              color={theme.colors.accent.default}
            />
            <View style={styles.rowText}>
              <Text style={styles.label}>{t.search.details.sections.ball}</Text>
              <Text
                style={[
                  styles.value,
                  {
                    color: data.hasBallon
                      ? theme.colors.accent.default
                      : theme.colors.status.warning,
                  },
                ]}
              >
                {data.hasBallon
                  ? t.search.details.sections.ballProvided
                  : t.search.details.sections.bringBall}
              </Text>
            </View>
          </View>

          {data.description ? (
            <View style={styles.row}>
              <Ionicons
                name="chatbubble-outline"
                size={20}
                color={theme.colors.accent.default}
              />
              <View style={styles.rowText}>
                <Text style={styles.label}>{t.search.details.sections.description}</Text>
                <Text style={styles.value}>{data.description}</Text>
              </View>
            </View>
          ) : null}

          {demandes.length > 0 && (
            <View style={styles.row}>
              <Ionicons
                name="time-outline"
                size={20}
                color={theme.colors.status.warning}
              />
              <View style={styles.rowText}>
                <Text style={styles.label}>{t.search.details.sections.pending}</Text>
                <Text
                  style={[
                    styles.value,
                    { color: theme.colors.status.warning },
                  ]}
                >
                  {demandes.length} {t.search.details.sections.pendingRequests}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* === PARTICIPANTS === */}
        {participantsEnrichis.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {t.search.details.sections.participants} ({participantsEnrichis.length})
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingVertical: 8 }}
            >
              {participantsEnrichis.map((p: any) => (
                <TouchableOpacity
                  key={p.id}
                  style={styles.participant}
                  onPress={() => handleUserPress(p)}
                  activeOpacity={0.7}
                >
                  <View style={styles.avatarWrapper}>
                    {p.photoUrl ? (
                      <Image source={{ uri: p.photoUrl }} style={styles.avatar} />
                    ) : (
                      <View style={[styles.avatar, styles.avatarFallback]}>
                        <MaterialIcons
                          name="person"
                          size={24}
                          color={theme.colors.bg.surface}
                        />
                      </View>
                    )}

                    {p.hasOfferedBall && (
                      <View style={styles.ballBadge}>
                        <Ionicons
                          name="football-outline"
                          size={14}
                          color={theme.colors.bg.surface}
                        />
                      </View>
                    )}
                  </View>

                  <Text style={styles.participantName} numberOfLines={1}>
                    {p.prenom} {p.nom}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* === DEMANDES EN ATTENTE (créateur) === */}
        {needsApproval && demandes.length >= 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {t.search.details.pendingRequests.title} ({demandes.length})
            </Text>

            {demandes.length === 0 ? (
              <Text style={styles.sub}>{t.search.details.pendingRequests.noRequests}</Text>
            ) : (
              <PendingRequests
                demandes={demandesEnrichies}
                actingId={acting}
                onAccept={accept}
                onReject={reject}
              />
            )}
          </View>
        )}

        {/* === MINI CARTE === */}
        {hasCoords && (
          <View style={styles.card}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => openInMaps(latitude, longitude, data.terrain?.nom)}
              style={styles.navRow}
            >
              <Ionicons
                name="navigate-outline"
                size={20}
                color={theme.colors.accent.default}
              />
              <View style={styles.rowText}>
                <Text style={styles.label}>{t.search.details.sections.navigation}</Text>
                <Text style={styles.value}>{t.search.details.sections.openGoogleMaps}</Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={theme.colors.text.secondary}
              />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => openInWaze(latitude, longitude)}
              style={[styles.navRow, { marginTop: 8 }]}
            >
              <Ionicons
                name="navigate-outline"
                size={20}
                color={theme.colors.accent.default}
              />
              <View style={styles.rowText}>
                <Text style={styles.label}>{t.search.details.sections.navigation}</Text>
                <Text style={styles.value}>{t.search.details.sections.openWaze}</Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={theme.colors.text.secondary}
              />
            </TouchableOpacity>

            <View style={styles.mapContainer}>
              <MapView
                style={{ flex: 1 }}
                initialRegion={{
                  latitude,
                  longitude,
                  latitudeDelta: 0.008,
                  longitudeDelta: 0.008,
                }}
                scrollEnabled={false}
                zoomEnabled={false}
                rotateEnabled={false}
                pitchEnabled={false}
                pointerEvents="none"
              >
                <Marker
                  coordinate={{ latitude, longitude }}
                  title={data.terrain?.nom}
                  description={data.terrain?.adresse}
                />
              </MapView>
            </View>
          </View>
        )}

        {/* === ACTION UTILISATEUR (participer / annuler etc.) === */}
        {!isOwner && !isFinished && (
          <UserMatchAction
            userId={userId}
            isParticipant={userIsParticipant}
            isPending={userIsInPending}
            isFull={participants.length >= data.nbJoueursMax}
            matchId={id}
            hasBallon={data.hasBallon ?? false}
            onParticipate={handleParticipate}
            onCancelParticipation={handleCancelParticipation}
            onCancelRequest={handleCancelRequest}
          />
        )}

        {/* ✅ BOUTON MODIFIER (vers Publish) - composant indépendant */}
        {isOwner && !isFinished && (
          <EditMatchAction
            onPress={() =>
              navigation.navigate("Publish", {
                initialMatch: mapMatchToEditParams(data)
              })
            }
          />
        )}

        {isOwner && !isFinished && (
          <DeleteMatchAction onPress={handleDelete} />
        )}

      </ScrollView>
    </View>
  );
}

// --- styles ---
const createStyles = (theme: Theme) =>
  StyleSheet.create({
    screen: {
      padding: 16,
      paddingBottom: "37%",
      backgroundColor: theme.colors.bg.surface,
      flexGrow: 1,
    },

    center: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.colors.bg.surface,
    },

    loaderText: {
      marginTop: 12,
      color: theme.colors.text.secondary,
    },

    errorTitle: {
      marginTop: 16,
      fontSize: 18,
      fontWeight: "600",
      color: theme.colors.text.primary,
    },

    errorText: {
      marginTop: 8,
      color: theme.colors.text.secondary,
      textAlign: "center",
      paddingHorizontal: 24,
    },
    // header
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      backgroundColor: theme.colors.accent.default,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
    },

    headerLeft: {
      flex: 1,
    },

    headerTitle: {
      color: theme.colors.text.inverse,
      fontSize: 22,
      fontWeight: "700",
    },

    headerSubtitle: {
      color: theme.colors.text.inverse,
      opacity: 0.9,
      marginTop: 4,
    },

    headerIcon: {
      justifyContent: "center",
      alignItems: "center",
      marginLeft: 12,
    },

    // cards
    card: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },

    cardTitle: {
      fontSize: 18,
      fontWeight: "600",
      color: theme.colors.text.primary,
      marginBottom: 12,
    },

    row: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 8,
    },

    rowText: {
      flex: 1,
      marginLeft: 10,
    },

    label: {
      fontSize: 13,
      color: theme.colors.text.secondary,
    },

    value: {
      fontSize: 15,
      color: theme.colors.text.primary,
      fontWeight: "500",
    },

    // participants
    participant: {
      width: 90,
      marginRight: 12,
      alignItems: "center",
    },

    avatarWrapper: {
      position: "relative",
    },

    avatar: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: theme.colors.bg.surface,
    },

    avatarFallback: {
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.colors.accent.default,
    },

    ballBadge: {
      position: "absolute",
      bottom: -2,
      right: -2,
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: theme.colors.status.success,
      justifyContent: "center",
      alignItems: "center",
      borderWidth: 2,
      borderColor: theme.colors.bg.surface,
    },

    participantName: {
      marginTop: 6,
      fontSize: 13,
      fontWeight: "600",
      color: theme.colors.text.primary,
      textAlign: "center",
    },

    participantLevel: {
      fontSize: 11,
      color: theme.colors.text.secondary,
      textAlign: "center",
    },

    sub: {
      color: theme.colors.text.secondary,
      fontSize: 13,
    },

    // map
    mapContainer: {
      marginTop: 12,
      height: 200,
      borderRadius: 12,
      overflow: "hidden",
    },

    navRow: {
      flexDirection: "row",
      alignItems: "center",
    },

    voteButton: {
      marginTop: 12,
      backgroundColor: theme.colors.accent.default,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 12,
      borderRadius: 12,
    },

    voteButtonText: {
      color: theme.colors.accent.onAccent,
      fontWeight: "600",
      marginLeft: 8,
    },



    votedIndicator: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      marginTop: 12,
      paddingVertical: 8,
      paddingHorizontal: 16,
      backgroundColor: theme.colors.status.success,
      borderRadius: 12,
    },

    votedText: {
      color: theme.colors.bg.surface,
      fontWeight: "600",
      marginLeft: 8,
    },

    winnerContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 12,
      padding: 16,
      backgroundColor: theme.colors.status.success,
      borderRadius: 12,
    },

    winnerInfo: {
      flex: 1,
      marginLeft: 12,
    },

    winnerText: {
      color: theme.colors.bg.surface,
      fontSize: 16,
      fontWeight: "600",
    },

    modalOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0,0,0,0.5)",
      justifyContent: "center",
      alignItems: "center",
      padding: 24,
      zIndex: 999,
    },

    modalContent: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: 16,
      padding: 16,
      width: "100%",
      maxHeight: "80%",
    },

    modalTitle: {
      fontSize: 18,
      fontWeight: "700",
      color: theme.colors.text.primary,
      marginBottom: 16,
      textAlign: "center",
    },

    candidateRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border.muted,
    },

    avatarSmall: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: theme.colors.bg.surface,
    },

    candidateName: {
      flex: 1,
      marginLeft: 12,
      fontSize: 16,
      color: theme.colors.text.primary,
      fontWeight: "500",
    },

    closeButton: {
      marginTop: 16,
      alignItems: "center",
      paddingVertical: 12,
    },

    closeButtonText: {
      color: theme.colors.text.secondary,
      fontWeight: "600",
    },

    // Anciens styles (conservés pour compatibilité)
    ctaButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 12,
      backgroundColor: theme.colors.accent.default,
      marginTop: 12,
    },

    ctaButtonText: {
      color: theme.colors.accent.onAccent,
      fontWeight: "600",
      fontSize: 16,
      marginLeft: 8,
    },
  });
