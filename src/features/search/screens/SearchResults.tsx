import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  SectionList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Pressable,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SearchStackParamList } from "../../../app/navigation/types";
import { Match } from "../../../data/dto/Match";
import { fetchMatchesList,annulerParticipation, annulerDemande  } from "../api";
import { Section } from "../../../data/dto/Section";
import { participateInMatch } from "../services/participation";
import MatchCard from "../components/MatchCard";
import { useAuth } from "../../auth/provider/AuthProvider";
import { proposeBall } from "../services/proposeball";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";
import BottomSheet from "@gorhom/bottom-sheet";
import { MatchesFilterBottomSheet } from "../components/MatchesFilterBottomSheet";
import { Ionicons } from "@expo/vector-icons";
import { useNotifications } from "../../notifications/services/NotificationProvider";

type Props = NativeStackScreenProps<SearchStackParamList, "SearchResults">;

export default function SearchResults({ route, navigation }: Props) {
  const ville: string | undefined = route?.params?.ville;
  const dateIso: string | undefined = route?.params?.date;
  const chosenFormat: string | undefined = route?.params?.format;

  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [minFreeSpots, setMinFreeSpots] = useState<number | null>(null);
  const [radiusKm, setRadiusKm] = useState<number>(50);
  const { showNotification } = useNotifications();

  const [formatFilter, setFormatFilter] = useState<
    "ALL" | "5v5" | "6v6" | "7v7" | "11v11"
  >("ALL");

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const bottomSheetRef = React.useRef<BottomSheet>(null);

  const { user } = useAuth();
  const userId = user?.id ?? null;
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const fetchMatches = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchMatchesList({
        ville,
        dateIso,
        chosenFormat,
        maxPrice,
        minFreeSpots,
        radiusKm,
      });
      setMatches(data);
    } catch (e: any) {
      const msg =
        e?.response?.data?.message ??
        (typeof e?.response?.data === "string" ? e.response.data : null) ??
        e?.message ??
        "Chargement échoué";
      setError(String(msg));
      Alert.alert("Erreur", String(msg));
    } finally {
      setLoading(false);
    }
  }, [ville, dateIso, chosenFormat, maxPrice, minFreeSpots, radiusKm]);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  // ➕ NOUVEAUX HANDLERS
  const handleCancelParticipation = useCallback(async (matchId: number) => {
    if (!userId) {
      Alert.alert("Connexion requise", "Vous devez être connecté.");
      return;
    }

    Alert.alert(
      "Confirmer l'annulation",
      "Voulez-vous vraiment annuler votre participation ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Oui, annuler",
          style: "destructive",
          onPress: async () => {
            try {
              await annulerParticipation(matchId, userId);
              Alert.alert("Annulé", "Votre participation a été annulée.");
              await fetchMatches();
            } catch (e: any) {
              const msg = e?.response?.data?.message ?? e?.message ?? "Erreur";
              Alert.alert("Erreur", String(msg));
            }
          },
        },
      ]
    );
  }, [userId, fetchMatches]);

  const handleCancelRequest = useCallback(async (matchId: number) => {
    if (!userId) {
      Alert.alert("Connexion requise", "Vous devez être connecté.");
      return;
    }

    Alert.alert(
      "Confirmer",
      "Voulez-vous annuler votre demande de participation ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Oui, annuler",
          onPress: async () => {
            try {
              await annulerDemande(matchId, userId);
              Alert.alert("Annulé", "Votre demande a été annulée.");
              await fetchMatches();
            } catch (e: any) {
              const msg = e?.response?.data?.message ?? e?.message ?? "Erreur";
              Alert.alert("Erreur", String(msg));
            }
          },
        },
      ]
    );
  }, [userId, fetchMatches]);

  const visibleMatches = useMemo(() => {
    if (formatFilter === "ALL") return matches;
    return matches.filter((m) => m.format === formatFilter);
  }, [matches, formatFilter]);

  const sections: Section[] = useMemo(
    () => [
      {
        title: visibleMatches.length ? "" : "Aucun match trouvé",
        data: visibleMatches,
      },
    ],
    [visibleMatches]
  );

  const handleParticipate = useCallback(
    async (matchId: number, hasBallon: boolean) => {
      try {
        if (!userId) {
          Alert.alert(
            "Connexion requise",
            "Vous devez être connecté pour participer."
          );
          return;
        }

        const status = await participateInMatch(matchId, userId);

        const participationMsg =
          status === "pending"
            ? "Votre demande de participation est en attente de validation par le créateur du match."
            : "Vous avez été ajouté au match.";

        if (hasBallon) {
          Alert.alert(
            status === "pending" ? "Demande en attente" : "Participation enregistrée",
            participationMsg
          );
          await fetchMatches();
          return;
        }

        Alert.alert(
          status === "pending" ? "Demande en attente" : "Participation enregistrée",
          participationMsg +
            "\n\nLe créateur n'a pas indiqué de ballon pour ce match. Peux-tu en apporter un ?",
          [
            { text: "Non", style: "cancel" },
            {
              text: "Oui, je propose",
              onPress: async () => {
                try {
                  await proposeBall(matchId, userId);
                  Alert.alert(
                    "Merci !",
                    "Ta proposition de ballon a été enregistrée."
                  );
                  await fetchMatches();
                } catch (err: any) {
                  const msg =
                    err?.response?.data?.message ??
                    (typeof err?.response?.data === "string"
                      ? err.response.data
                      : null) ??
                    err?.message ??
                    "Action échouée.";
                  Alert.alert("Erreur", String(msg));
                }
              },
            },
          ]
        );

        await fetchMatches();
      } catch (e: any) {
        const serverMsg =
          e?.response?.data?.message ??
          (typeof e?.response?.data === "string" ? e.response.data : null) ??
          e?.message;

        let title = "Erreur";
        let message = "Action échouée.";
        if (serverMsg) {
          const txt = String(serverMsg).toLowerCase();
          if (txt.includes("déjà inscrit") || txt.includes("deja inscrit")) {
            title = "Déjà inscrit";
            message = "Une participation est déjà enregistrée pour ce match.";
          } else if (txt.includes("en attente")) {
            title = "Demande déjà en attente";
            message =
              "Une demande de participation est déjà en attente pour ce match.";
          } else if (txt.includes("complet")) {
            title = "Match complet";
            message = "Impossible de participer: le match est déjà complet.";
          } else {
            message = String(serverMsg);
          }
        }
        Alert.alert(title, message);
      }
    },
    [userId, fetchMatches]
  );

  const renderItem = useCallback(
    ({ item }: { item: Match }) => (
      <MatchCard
        item={item}
        userId={userId!} // ➕ passe l'ID utilisateur
        onDetails={() => navigation.navigate("MatchDetails", { id: item.id })}
        onParticipate={(id: number) => {
          void handleParticipate(id, item.hasBallon);
        }}
        onCancelParticipation={handleCancelParticipation} // ➕ nouveau
        onCancelRequest={handleCancelRequest} // ➕ nouveau
      />
    ),
    [navigation, handleParticipate, handleCancelParticipation, handleCancelRequest, userId]
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: Section }) =>
      section.title ? (
        <Text style={styles.sectionHeader}>{section.title}</Text>
      ) : null,
    [styles]
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={theme.colors.accent.default} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  const renderFormatChip = (label: string, value: typeof formatFilter) => {
    const selected = formatFilter === value;
    return (
      <Pressable
        key={value}
        onPress={() => setFormatFilter(value)}
        style={[styles.formatChip, selected && styles.formatChipSelected]}
      >
        <Text
          style={[
            styles.formatChipText,
            selected && styles.formatChipTextSelected,
          ]}
        >
          {label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <View style={styles.formatRow}>
          {renderFormatChip("Tout", "ALL")}
          {renderFormatChip("5v5", "5v5")}
          {renderFormatChip("6v6", "6v6")}
          {renderFormatChip("7v7", "7v7")}
          {renderFormatChip("11v11", "11v11")}
        </View>

        <Pressable
          onPress={() => {
            setIsFilterOpen(true);
            bottomSheetRef.current?.expand();
          }}
          style={styles.filterButtonContainer}
        >
          <Ionicons
            name="filter-outline"
            size={18}
            color={theme.colors.accent.default}
          />
          <Text style={styles.filterButton}>Filtres</Text>
        </Pressable>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item?.id ?? Math.random())}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        ItemSeparatorComponent={() => <View style={styles.itemSep} />}
        SectionSeparatorComponent={() => <View style={styles.sectionSep} />}
        stickySectionHeadersEnabled
        contentContainerStyle={styles.listContent}
      />

      {isFilterOpen && (
        <MatchesFilterBottomSheet
          ref={bottomSheetRef}
          theme={theme}
          maxPrice={maxPrice}
          minFreeSpots={minFreeSpots}
          radiusKm={radiusKm}
          onChangeMaxPrice={setMaxPrice}
          onChangeMinFreeSpots={setMinFreeSpots}
          onChangeRadiusKm={setRadiusKm}
          onApply={() => {
            setIsFilterOpen(false);
            bottomSheetRef.current?.close();
            void fetchMatches();
          }}
        />
      )}
    </View>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: theme.colors.bg.surface },
    center: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.colors.bg.surface,
    },
    listContent: {
      padding: 12,
      paddingBottom: 24,
      backgroundColor: theme.colors.bg.surface,
    },
    itemSep: { height: 10 },
    sectionSep: { height: 18 },
    sectionHeader: {
      color: theme.colors.text.primary,
      fontSize: 16,
      fontWeight: "700",
      paddingHorizontal: 12,
      marginBottom: 8,
      marginTop: 14,
    },
    empty: {
      color: theme.colors.text.secondary,
      textAlign: "center",
      marginTop: 32,
    },
    error: {
      color: theme.colors.status.danger,
      textAlign: "center",
    },
    topBar: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 12,
      paddingTop: 8,
      paddingBottom: 4,
      backgroundColor: theme.colors.bg.surface,
    },
    formatRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 4,
      flex: 1,
    },
    formatChip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: theme.colors.border?.default ?? "#ccc",
      marginRight: 6,
    },
    formatChipSelected: {
      backgroundColor: theme.colors.accent.default,
      borderColor: theme.colors.accent.default,
    },
    formatChipText: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.colors.text.primary,
    },
    formatChipTextSelected: {
      color: theme.colors.text.inverse,
    },
    filterButtonContainer: {
      flexDirection: "row",
      alignItems: "center",
    },
    filterButton: {
      color: theme.colors.accent.default,
      fontWeight: "600",
      marginLeft: 4,
    },
  });
