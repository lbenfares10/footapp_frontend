import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  SectionList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SearchStackParamList } from "../../../app/navigation/types";
import { Match } from "../../../data/dto/Match";
import {
  fetchMatchesList
} from "../api";
import { Section } from "../../../data/dto/Section";
import MatchCard from "../components/MatchCard";
import { useAuth } from "../../auth/provider/AuthProvider";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import BottomSheet from "@gorhom/bottom-sheet";
import { MatchesFilterBottomSheet } from "../components/MatchesFilterBottomSheet";
import { Ionicons } from "@expo/vector-icons";
import { useMatchActions } from "../hooks/useMatchActions";
import { useToast } from "../../../shared/toast/ToastProvider";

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

  const [formatFilter, setFormatFilter] = useState<
    "ALL" | "5v5" | "6v6" | "7v7" | "11v11"
  >("ALL");

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const bottomSheetRef = React.useRef<BottomSheet>(null);

  const { user } = useAuth();
  const userId = user?.id ?? null;
  const { theme } = useTheme();
  const { t } = useTranslation();
  const toast = useToast();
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
        t.search.results.errors.loadFailed;
      setError(String(msg));
      toast.error(t.search.results.errors.generic + String(msg));
    } finally {
      setLoading(false);
    }
  }, [ville, dateIso, chosenFormat, maxPrice, minFreeSpots, radiusKm]);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  const { handleParticipate, handleCancelParticipation, handleCancelRequest } =
    useMatchActions(userId, fetchMatches);

  const visibleMatches = useMemo(() => {
    if (formatFilter === "ALL") return matches;
    return matches.filter((m) => m.format === formatFilter);
  }, [matches, formatFilter]);

  const sections: Section[] = useMemo(
    () => [
      {
        title: visibleMatches.length ? "" : t.search.results.noMatches,
        data: visibleMatches,
      },
    ],
    [visibleMatches, t]
  );

  const renderItem = useCallback(
    ({ item }: { item: Match }) => (
      <MatchCard
        item={item}
        userId={userId!}
        onDetails={() => navigation.navigate("MatchDetails", { id: item.id })}
        onParticipate={(id: number) => {
          void handleParticipate(id, item.hasBallon);
        }}
        onCancelParticipation={handleCancelParticipation}
        onCancelRequest={handleCancelRequest}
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
      {/* Barre formats + filtre sur UNE ligne */}
      <View style={styles.topBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.formatScrollContent}
        >
          <View style={styles.formatRow}>
            {renderFormatChip(t.search.results.allFormats, "ALL")}
            {renderFormatChip(t.search.results.formats["5v5"], "5v5")}
            {renderFormatChip(t.search.results.formats["6v6"], "6v6")}
            {renderFormatChip(t.search.results.formats["7v7"], "7v7")}
            {renderFormatChip(t.search.results.formats["11v11"], "11v11")}
          </View>
        </ScrollView>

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
          <Text style={styles.filterButton}>{t.search.results.filterButton}</Text>
        </Pressable>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item.id)}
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
    screen: {
      flex: 1,
      paddingBottom: "20%",
      backgroundColor: theme.colors.bg.surface,
    },
    center: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.colors.bg.surface,
    },
    listContent: {
      padding: 12,
      paddingTop: 0,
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
      backgroundColor: theme.colors.bg.surface,
    },
    formatScrollContent: {
      paddingRight: 8,
    },
    formatRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 5,
    },
    formatChip: {
      paddingHorizontal: 8,
      paddingVertical: 6,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: theme.colors.border?.default ?? "#ccc",
      marginRight: 10,
      backgroundColor: theme.colors.bg.surface,
    },
    formatChipSelected: {
      backgroundColor: theme.colors.accent.default,
      borderColor: theme.colors.accent.default,
    },
    formatChipText: {
      fontSize: 15,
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
