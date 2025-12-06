import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View, 
  Text, 
  SectionList, 
  StyleSheet, 
  ActivityIndicator, 
  Alert, 
  TouchableOpacity
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SearchStackParamList } from "../../../app/navigation/types";
import { Match } from "../../../data/dto/Match";
import { fetchMatchesList } from "../api";
import { Section } from "../../../data/dto/Section";
import { participateInMatch } from "../services/participation";
import MatchCard from "../components/MatchCard";
import { palette } from "../../../shared/styles/theme";
import { useAuth } from "../../auth/provider/AuthProvider";
import { proposeBall } from "../services/proposeball";

type Props = NativeStackScreenProps<SearchStackParamList, "SearchResults">;

export default function SearchResults({ route, navigation }: Props) {
    // Paramètres
    const ville: string | undefined = route?.params?.ville;
    const dateIso: string | undefined = route?.params?.date;
    const chosenFormat: string | undefined = route?.params?.format;

    // États
    const [matches, setMatches] = useState<Match[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Contexte
    const { user } = useAuth();
    const userId = user?.id ?? null;

    // Charge la liste des matches (page unique pour l’instant ; pagination possible plus tard)
    const fetchMatches = useCallback(async () => {
        try {
        setLoading(true);
        setError(null);
        const data = await fetchMatchesList({ ville, dateIso, chosenFormat });
        setMatches(data);
        console.log("Matches récupérés:", data);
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
    }, [ville, dateIso, chosenFormat]);

    useEffect(() => {
        fetchMatches();
    }, [fetchMatches]);

    const sections: Section[] = useMemo(
        () => [{ 
            title: matches.length ? "Résultats" : "Aucun match trouvé", 
            data: matches 
        }],
        [matches]
    );

    const handleParticipate = useCallback(
        async (matchId: number, hasBallon: boolean) => {
          try {
            if (!userId) {
              Alert.alert("Connexion requise", "Vous devez être connecté pour participer.");
              return;
            }
      
            const status = await participateInMatch(matchId, userId);
      
            const participationMsg =
              status === "pending"
                ? "Votre demande de participation est en attente de validation par le créateur du match."
                : "Vous avez été ajouté au match.";
      
            // Cas où le créateur a déjà un ballon → une seule alerte classique
            if (hasBallon) {
              Alert.alert(
                status === "pending" ? "Demande en attente" : "Participation enregistrée",
                participationMsg
              );
              await fetchMatches();
              return;
            }
      
            // Cas où il n'y a pas de ballon → une alerte avec 2 boutons
            Alert.alert(
              status === "pending" ? "Demande en attente" : "Participation enregistrée",
              participationMsg + "\n\nLe créateur n'a pas indiqué de ballon pour ce match. Peux-tu en apporter un ?",
              [
                { text: "Non", style: "cancel" },
                {
                  text: "Oui, je propose",
                  onPress: async () => {
                    try {
                      await proposeBall(matchId, userId);
                      Alert.alert("Merci !", "Ta proposition de ballon a été enregistrée.");
                      await fetchMatches();
                    } catch (err: any) {
                      const msg =
                        err?.response?.data?.message ??
                        (typeof err?.response?.data === "string" ? err.response.data : null) ??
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
              message = "Une demande de participation est déjà en attente pour ce match.";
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
            onDetails={() => navigation.navigate("MatchDetails", { id: item.id })} // on garde { id } pour respecter ta nav
            onParticipate={(id: number) => {
                void handleParticipate(id, item.hasBallon);
              }}
        />
        ),
        [navigation, handleParticipate]
    );

    const renderSectionHeader = useCallback(
        ({ section }: { section: Section }) => <Text style={styles.sectionHeader}>{section.title}</Text>,
        []
    );

    // Affichage du Loader
    if (loading) {
        return (
        <View style={styles.center}>
            <ActivityIndicator color={palette.primary} />
        </View>
        );
    }

    // Affichage des erreurs
    if (error) {
        return (
        <View style={styles.center}>
            <Text style={styles.error}>{error}</Text>
        </View>
        );
    }

    return (
        <View style={styles.screen}>
            <SectionList
                sections={sections}
                keyExtractor={(item) => String(item?.id ?? Math.random())}
                renderItem={renderItem}
                renderSectionHeader={renderSectionHeader}
                ItemSeparatorComponent={() => <View style={styles.itemSep} />}
                SectionSeparatorComponent={() => <View style={styles.sectionSep} />}
                stickySectionHeadersEnabled
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={<Text style={styles.empty}>Aucun match</Text>}
            />
        </View>
    );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: palette.background },
  listContent: { padding: 12, paddingBottom: 24, backgroundColor: palette.background },
  itemSep: { height: 10 },
  sectionSep: { height: 18 },
  sectionHeader: { color: palette.text.primary, fontSize: 16, fontWeight: "700", paddingHorizontal: 12, marginBottom: 8, marginTop: 14 },
  empty: { color: palette.text.secondary, textAlign: "center", marginTop: 32 },
  error: { color: palette.danger, textAlign: "center" },
});