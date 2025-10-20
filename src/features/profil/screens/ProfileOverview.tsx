import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, Alert, Image, TouchableOpacity, ScrollView } from "react-native";
import { useNavigation } from "@react-navigation/native";
import Ionicons from "@expo/vector-icons/Ionicons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { ProfileStackNavigationProp, RootNavigationProp, RootStackParamList } from "../../../app/navigation/types";
import { decodeJwt } from "../../../shared/lib/decodeJWT";
import { http } from "../../../shared/lib/http";
import { palette } from "../../../shared/styles/theme";

// palette + helpers

// Types navigation (inchangés)

// Type User identique
type User = {
  id: number;
  email: string;
  nomComplet?: string;
  ville?: string;
  niveauJeu?: string;
  positionPreferee?: string;
  photoUrl?: string;
};

const defaultAvatar =
  "https://ui-avatars.com/api/?name=Profil&background=22c55e&color=fff&size=256";

export default function ProfileOverview() {
  const navigation = useNavigation<ProfileStackNavigationProp>();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const logout = async () => {
    await AsyncStorage.removeItem("authToken");
    navigation.getParent<RootNavigationProp<RootStackParamList>>()?.reset({
      index: 0,
      routes: [{ name: "Auth" }],
    });
  };

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = await AsyncStorage.getItem("authToken");
      if (!token) throw new Error("Session expirée");
      const payload = decodeJwt(token);
      const email = (payload?.sub as string) || null;
      if (!email) throw new Error("Email introuvable dans le token");
      const res = await http.get<User>(`/api/utilisateurs/email/${encodeURIComponent(email)}`);
      setUser(res.data);
    } catch (e: any) {
      console.error("Load error:", e?.response?.status, e?.response?.data || e?.message);
      setError(e?.message ?? "Chargement profil échoué");
      if (e?.response?.status === 403) {
        Alert.alert("Session expirée", "Reconnecte-toi", [{ text: "OK", onPress: logout }]);
      } else if (e?.response?.status === 400) {
        Alert.alert("Requête invalide", "Vérifie ton email ou contacte le support");
      } else {
        Alert.alert("Erreur", e?.message ?? "Chargement profil échoué");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handlePhoto = async () => {
    if (!user?.id) {
      Alert.alert("Erreur", "ID manquant — recharge le profil");
      return;
    }
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission refusée", "Active l'accès à ta galerie pour choisir une photo.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (result.canceled) return;

    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", {
        uri: result.assets[0].uri,
        type: "image/jpeg",
        name: "avatar.jpg",
      } as any);

      const res = await http.post<{ photoUrl: string }>(
        `/api/utilisateurs/${user.id}/photo`,
        form,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setUser((u) => (u ? { ...u, photoUrl: res.data.photoUrl } : u));
      Alert.alert("Photo changée !", "Ton avatar a bien été mis à jour.");
    } catch (e: any) {
      console.error("Upload error:", e?.response?.status, e?.response?.data || e?.message);
      if (e?.response?.status === 403) Alert.alert("Auth", "Token invalide — reconnecte-toi");
      else Alert.alert("Erreur", e?.message || "Upload échoué");
    } finally {
      setUploading(false);
    }
  };

  const retryLoad = () => load();

  if (loading) {
    return (
      <View style={s.center}>
        <ActivityIndicator color={palette.primary} size="large" />
        <Text style={s.loadingText}>Chargement...</Text>
      </View>
    );
  }

  if (error && !user) {
    return (
      <View style={s.center}>
        <Ionicons name="alert-circle-outline" size={64} color={palette.danger} />
        <Text style={s.errorText}>{error}</Text>
        <TouchableOpacity style={s.retryBtn} onPress={retryLoad}>
          <Text style={s.retryText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Log photoUrl gardé
  console.log(user?.photoUrl);

  return (
    <ScrollView style={s.screen}>
      {/* Header */}
      <View style={s.header}>
        <View style={s.avatarContainer}>
          <Image
            source={{ uri: user?.photoUrl || defaultAvatar }}
            style={s.avatar}
            resizeMode="cover"
            onError={(e) => console.log("Erreur chargement image", e.nativeEvent)}
          />
          <TouchableOpacity style={s.editPhotoBtn} onPress={handlePhoto} disabled={uploading}>
            {uploading ? (
              <ActivityIndicator size="small" color={palette.background} />
            ) : (
              <Ionicons name="camera-outline" size={20} color={palette.background} />
            )}
          </TouchableOpacity>
        </View>
        <Text style={s.title}>Profil de {user?.nomComplet || user?.email || "Utilisateur"}</Text>
      </View>

      {/* Infos */}
      <View style={s.infoSection}>
        <View style={s.infoRow}>
          <Ionicons name="person-outline" size={20} color={palette.text.secondary} style={s.icon} />
          <Text style={s.label}>Nom :</Text>
          <Text style={s.value}>{user?.nomComplet ?? "-"}</Text>
        </View>
        <View style={s.infoRow}>
          <Ionicons name="mail-outline" size={20} color={palette.text.secondary} style={s.icon} />
          <Text style={s.label}>Email :</Text>
          <Text style={s.value}>{user?.email}</Text>
        </View>
        <View style={s.infoRow}>
          <Ionicons name="location-outline" size={20} color={palette.text.secondary} style={s.icon} />
          <Text style={s.label}>Ville :</Text>
          <Text style={s.value}>{user?.ville ?? "-"}</Text>
        </View>
        <View style={s.infoRow}>
          <Ionicons name="star-outline" size={20} color={palette.text.secondary} style={s.icon} />
          <Text style={s.label}>Niveau :</Text>
          <Text style={s.value}>{user?.niveauJeu ?? "-"}</Text>
        </View>
        <View style={s.infoRow}>
          <Ionicons name="football-outline" size={20} color={palette.text.secondary} style={s.icon} />
          <Text style={s.label}>Position :</Text>
          <Text style={s.value}>{user?.positionPreferee ?? "-"}</Text>
        </View>
      </View>

      {/* Actions */}
      <View style={s.actions}>
        <TouchableOpacity style={s.editBtn} onPress={() => navigation.navigate("EditProfile")}>
          <Ionicons name="create-outline" size={20} color={palette.background} />
          <Text style={s.editText}>Éditer Profil</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.logoutBtn} onPress={logout}>
          <Ionicons name="log-out-outline" size={20} color={palette.background} />
          <Text style={s.logoutText}>Se Déconnecter</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: palette.background, padding: 20 },
  screen: { flex: 1, backgroundColor: palette.background },
  loadingText: { color: palette.text.secondary, marginTop: 10, fontSize: 16 },
  errorText: { color: palette.danger, fontSize: 16, textAlign: "center", marginVertical: 10 },
  retryBtn: { backgroundColor: palette.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8, marginTop: 10 },
  retryText: { color: palette.background, fontWeight: "bold" },

  header: { alignItems: "center", padding: 16, backgroundColor: palette.surface, borderBottomWidth: 1, borderBottomColor: palette.border },
  avatarContainer: { position: "relative", marginBottom: 12 },
  avatar: { width: 120, height: 120, borderRadius: 60, borderWidth: 2, borderColor: palette.primary },
  editPhotoBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: palette.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  title: { color: palette.text.primary, fontSize: 20, fontWeight: "700", marginBottom: 24, textAlign: "center" },

  infoSection: { paddingHorizontal: 16 },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    backgroundColor: palette.surface,
    marginBottom: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: palette.border,
  },
  icon: { marginRight: 12 },
  label: { color: palette.text.secondary, fontSize: 16, flex: 1 },
  value: { color: palette.text.primary, fontSize: 16, flex: 2 },

  actions: { padding: 16 },
  editBtn: {
    flexDirection: "row",
    backgroundColor: palette.primary,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  editText: { color: palette.background, fontSize: 16, fontWeight: "bold", marginLeft: 8 },
  logoutBtn: {
    flexDirection: "row",
    backgroundColor: palette.danger,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  logoutText: { color: palette.background, fontSize: 16, fontWeight: "bold", marginLeft: 8 },
});
