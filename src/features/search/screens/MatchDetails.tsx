// React
import React, { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, ActivityIndicator, Alert, ScrollView } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

// API
import { acceptPending, getMatchById, rejectPending } from "../api";
import { http } from "../../../shared/lib/http";

// Theme
import { palette } from "../../../shared/styles/theme";

// Composants
import PendingRequests from "../components/PendingRequests";


export default function MatchDetails({ route }: any) {
    const id = route?.params?.id as number;

    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // user courant (id) + "acting" : pending userId en cours d'action (désactive le bouton)
    const [userId, setUserId] = useState<number | null>(null);
    const [acting, setActing] = useState<number | null>(null);

    // charge l'userId courant (silencieux si non connecté)
    const loadUserId = useCallback(async () => {
        try {
            const token = await AsyncStorage.getItem("authToken");
            if (!token) return;
            const base64 = token.split(".")[1];
            if (!base64) return;
            const json = JSON.parse(atob(base64.replace(/-/g, "+").replace(/_/g, "/")));
            const email = json?.sub as string | undefined;
            if (!email) return;
            const u = await http.get(`/api/utilisateurs/email/${encodeURIComponent(email)}`);
            setUserId(u.data.id as number);
        } catch {
        // silencieux: l’écran reste consultable sans actions si non connecté
        }
    }, []);

    // charge les données du match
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

    useEffect(() => {
        (async () => {
        await loadUserId();
        await loadMatch();
        })();
    }, [loadUserId, loadMatch]);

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
    
    // --- rendu ---
    if (loading) {
        return (
        <View style={styles.center}>
            <ActivityIndicator color={palette.primary} />
        </View>
        );
    }

    if (!data) {
        return (
        <View style={styles.center}>
            <Text style={styles.muted}>Introuvable</Text>
        </View>
        );
    }

    const d = new Date(data.dateHeure);
    const isOwner = userId != null && data.createur?.id === userId;
    const needsApproval = isOwner && data.autoAccept === false;
    const demandes: any[] = data.demandes ?? [];

    return (
        <ScrollView contentContainerStyle={styles.screen}>
            <Text style={styles.title}>Match #{data.id}</Text>
            <Text style={styles.line}>Format: {data.format}</Text>
            <Text style={styles.line}>
                Date: {d.toLocaleDateString()} {d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </Text>
            <Text style={styles.line}>Joueurs: {data.participants?.length ?? 0}/{data.nbJoueursMax}</Text>
            <Text style={styles.line}>Terrain: {data.terrain?.nom ?? "-"}</Text>
            <Text style={styles.line}>Adresse: {data.terrain?.adresse ?? "-"}</Text>
            <Text style={styles.line}>Ville: {data.terrain?.ville ?? "-"}</Text>
            <Text style={styles.line}>Créateur: {data.createur?.nomComplet ?? data.createur?.email}</Text>
            {data.demandes?.length ? <Text style={styles.line}>Demandes en attente: {data.demandes.length}</Text> : null}

            {needsApproval && (
                <PendingRequests
                    demandes={demandes}
                    actingId={acting}
                    onAccept={accept}
                    onReject={reject}
                />
            )}
        </ScrollView>
    );
}

// --- styles ---
const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: palette.background },
  screen: { padding: 16, backgroundColor: palette.background },

  title: { color: palette.text.primary, fontSize: 20, fontWeight: "700", marginBottom: 12 },
  line: { color: palette.text.secondary, marginTop: 8 },
  muted: { color: palette.text.secondary },
});