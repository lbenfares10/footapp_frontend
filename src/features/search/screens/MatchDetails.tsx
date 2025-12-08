// React
import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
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
import { acceptPending, getMatchById, rejectPending } from "../api";

// Composants
import PendingRequests from "../components/PendingRequests";

// Provider
import { useAuth } from "../../auth/provider/AuthProvider";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";

export default function MatchDetails({ route }: any) {
  const id = route?.params?.id as number;

  const { user } = useAuth(); // 👈 utilisateur courant
  const userId = user?.id ?? null;
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation<NativeStackNavigationProp<SearchStackParamList>>();

  // --- Navigation vers le profil d'un utilisateur ---
  const handleUserPress = useCallback((participant: any) => {
    navigation.navigate("UserProfile", { user: participant });
  }, [navigation]);

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<number | null>(null);

  // --- charge les données du match ---
  const loadMatch = useCallback(async () => {
    try {
      const res = await getMatchById(id);
      setData(res);
    } catch (e: any) {
      Alert.alert("Erreur", e?.message ?? "Chargement échoué");
    } finally {
      setLoading(false);
    }
  }, [id]);

  console.log("MatchDetails render", { id, data });

  // au montage, on charge les données
  useEffect(() => {
    (async () => {
      await loadMatch();
    })();
  }, [loadMatch]);

  // --- actions (accepter / refuser) ---
  const accept = useCallback(
    async (pendingUserId: number) => {
      try {
        if (userId == null) throw new Error("Session requise");
        setActing(pendingUserId);
        await acceptPending(id, pendingUserId, userId);
        await loadMatch();
      } catch (e: any) {
        Alert.alert("Erreur", e?.response?.data || e?.message || "Action échouée");
      } finally {
        setActing(null);
      }
    },
    [id, userId, loadMatch]
  );

  const reject = useCallback(
    async (pendingUserId: number) => {
      try {
        if (userId == null) throw new Error("Session requise");
        setActing(pendingUserId);
        await rejectPending(id, pendingUserId, userId);
        await loadMatch();
      } catch (e: any) {
        Alert.alert("Erreur", e?.response?.data || e?.message || "Action échouée");
      } finally {
        setActing(null);
      }
    },
    [id, userId, loadMatch]
  );

  // --- ouvre Google Maps avec lat/lon ---
  const openInMaps = (lat: number, lon: number, label?: string) => {
    const placeLabel = encodeURIComponent(label || "Terrain");
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}&query_place_id=${placeLabel}`;
    Linking.openURL(url).catch(() =>
      Alert.alert("Erreur", "Impossible d’ouvrir la carte.")
    );
  };

  const openInWaze = (lat: number, lon: number) => {
    const url = `https://waze.com/ul?ll=${lat},${lon}&navigate=yes`;
    Linking.openURL(url).catch(() =>
      Alert.alert("Erreur", "Impossible d’ouvrir Waze.")
    );
  };

  // --- rendu états chargement/erreur ---
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.accent.default} />
        <Text style={styles.loaderText}>Chargement du match…</Text>
      </View>
    );
  }

  if (!data) {
    return (
      <View style={styles.center}>
        <Ionicons name="football-outline" size={64} color={theme.colors.text.secondary} />
        <Text style={styles.errorTitle}>Match introuvable</Text>
        <Text style={styles.errorText}>
          Ce match n’existe plus ou a été supprimé.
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

  const participantsEnrichis = participants.map((p: any) => ({
    ...p,
    hasOfferedBall: offresBallons.some((o: any) => o.id === p.id),
  }));

  const demandesEnrichies = demandes.map((u: any) => ({
    id: u.id,
    nom: u.nom,
    prenom: u.prenom,
    hasOfferedBall: offresBallons.some((o: any) => o.id === u.id),
  }));

  const latitude = data.terrain?.latitude;
  const longitude = data.terrain?.longitude;
  const hasCoords =
    typeof latitude === "number" && typeof longitude === "number";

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

  return (
    <ScrollView
      contentContainerStyle={styles.screen}
      showsVerticalScrollIndicator={false}
    >
      {/* === HEADER SIMPLE === */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>{data.format}</Text>
          <Text style={styles.headerSubtitle}>{formattedDate}</Text>
          <Text style={styles.headerSubtitle}>{formattedTime}</Text>
        </View>
        <View style={styles.headerIcon}>
          <Ionicons name="football-outline" size={32} color="white" />
        </View>
      </View>

      {/* === INFOS PRINCIPALES === */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Détails du match</Text>

        <View style={styles.row}>
          <Ionicons name="people-outline" size={20} color={theme.colors.accent.default} />
          <View style={styles.rowText}>
            <Text style={styles.label}>Participants</Text>
            <Text style={styles.value}>
              {participants.length}/{data.nbJoueursMax} joueurs
            </Text>
          </View>
        </View>

        <View style={styles.row}>
          <Ionicons name="map-outline" size={20} color={theme.colors.accent.default} />
          <View style={styles.rowText}>
            <Text style={styles.label}>Terrain</Text>
            <Text style={styles.value}>{data.terrain?.nom ?? "-"}</Text>
          </View>
        </View>

        <View style={styles.row}>
          <Ionicons name="location-outline" size={20} color={theme.colors.accent.default} />
          <View style={styles.rowText}>
            <Text style={styles.label}>Adresse</Text>
            <Text style={styles.value}>{data.terrain?.adresse ?? "-"}</Text>
          </View>
        </View>

        <View style={styles.row}>
          <Ionicons name="home-outline" size={20} color={theme.colors.accent.default} />
          <View style={styles.rowText}>
            <Text style={styles.label}>Ville</Text>
            <Text style={styles.value}>{data.terrain?.ville ?? "-"}</Text>
          </View>
        </View>

        <View style={styles.row}>
          <Ionicons name="person-outline" size={20} color={theme.colors.accent.default} />
          <View style={styles.rowText}>
            <Text style={styles.label}>Organisateur</Text>
            <Text style={styles.value}>
              {data.createur?.prenom}{" "}
              {data.createur?.nom ?? data.createur?.email}
            </Text>
          </View>
        </View>
      </View>

      {/* === INFOS COMPLÉMENTAIRES === */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Informations</Text>

        {data.description ? (
          <View style={styles.row}>
            <Ionicons name="chatbubble-outline" size={20} color={theme.colors.accent.default} />
            <View style={styles.rowText}>
              <Text style={styles.label}>Description</Text>
              <Text style={styles.value}>{data.description}</Text>
            </View>
          </View>
        ) : null}

        <View style={styles.row}>
          <Ionicons
            name="pricetag-outline"
            size={20}
            color={data.prixParPersonne === 0 ? theme.colors.status.success : theme.colors.accent.default}
          />
          <View style={styles.rowText}>
            <Text style={styles.label}>Tarif</Text>
            <Text
              style={[
                styles.value,
                { color: data.prixParPersonne === 0 ? theme.colors.status.success : theme.colors.accent.default },
              ]}
            >
              {data.prixParPersonne === 0
                ? "Gratuit"
                : `${data.prixParPersonne} € par personne`}
            </Text>
          </View>
        </View>

        <View style={styles.row}>
          <Ionicons
            name={data.hasBallon ? "checkmark-circle-outline" : "close-circle-outline"}
            size={20}
            color={data.hasBallon ? theme.colors.status.success : theme.colors.status.warning}
          />
          <View style={styles.rowText}>
            <Text style={styles.label}>Ballon</Text>
            <Text
              style={[
                styles.value,
                { color: data.hasBallon ? theme.colors.status.success : theme.colors.status.warning },
              ]}
            >
              {data.hasBallon
                ? "Ballon fourni par l’organisateur"
                : "Ballon à apporter"}
            </Text>
          </View>
        </View>

        {demandes.length > 0 && (
          <View style={styles.row}>
            <Ionicons name="time-outline" size={20} color={theme.colors.status.warning} />
            <View style={styles.rowText}>
              <Text style={styles.label}>Demandes</Text>
              <Text style={[styles.value, { color: theme.colors.status.warning }]}>
                {demandes.length} joueur(s) en attente
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* === PARTICIPANTS === */}
      {participantsEnrichis.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            Participants ({participantsEnrichis.length})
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
            Demandes en attente ({demandes.length})
          </Text>
          {demandes.length === 0 ? (
            <Text style={styles.sub}>Aucune demande.</Text>
          ) : (
            <PendingRequests
              demandes={demandesEnrichies}
              actingId={acting}
              onAccept={accept}
              onReject={reject}
            />)}
        </View>
      )}

      {/* === MINI CARTE === */}
      {hasCoords && (
        <View style={styles.card}>
          {/* Lien google map */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => openInMaps(latitude, longitude, data.terrain?.nom)}
            style={styles.navRow}
          >
            <Ionicons name="navigate-outline" size={20} color={theme.colors.accent.default} />
            <View style={styles.rowText}>
              <Text style={styles.label}>Navigation</Text>
              <Text style={styles.value}>Ouvrir dans Google Maps</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={theme.colors.text.secondary}
            />
          </TouchableOpacity>

          {/* Lien Waze */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => openInWaze(latitude, longitude)}
            style={[styles.navRow, { marginTop: 8 }]}
          >
            <Ionicons name="navigate-outline" size={20} color={theme.colors.accent.default} />
            <View style={styles.rowText}>
              <Text style={styles.label}>Navigation</Text>
              <Text style={styles.value}>Ouvrir dans Waze</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={theme.colors.text.secondary}
            />
          </TouchableOpacity>

          {/* La map fait juste office d’aperçu, non interactive */}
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
              pointerEvents="none"  // ← empêche tout clic/touch sur la map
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
    </ScrollView>
  );
}

// --- styles ---
const createStyles = (theme: Theme) => StyleSheet.create({
  screen: {
    padding: 16,
    paddingBottom: 120,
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
    color: "white",
    fontSize: 22,
    fontWeight: "700",
  },
  headerSubtitle: {
    color: "rgba(255,255,255,0.9)",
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
});
