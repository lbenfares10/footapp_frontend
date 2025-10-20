import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ProfileStackNavigationProp, RootNavigationProp, RootStackParamList } from "../../../app/navigation/types";

import { http } from "../../../shared/lib/http";
import { palette } from "../../../shared/styles/theme";
import KeyboardContainer from "../../../shared/ui/containers/KeyboardContainer";
import { decodeJwt } from "../../../shared/lib/decodeJWT";


// Interface User alignée backend
interface User {
  id: number;
  email: string;
  nomComplet: string;
  ville: string;
  niveauJeu: string;
  positionPreferee: string;
}

export default function EditProfile() {
  const navigation = useNavigation<ProfileStackNavigationProp>();

  const [user, setUser] = useState<User>({
    id: 0,
    email: "",
    nomComplet: "",
    ville: "",
    niveauJeu: "",
    positionPreferee: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const logout = async () => {
    await AsyncStorage.removeItem("authToken");
    navigation.getParent<RootNavigationProp<RootStackParamList>>()?.reset({
      index: 0,
      routes: [{ name: "Auth" }],
    });
  };

  const loadUser = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("authToken");
      if (!token) {
        Alert.alert("Erreur", "Non connecté");
        navigation.goBack();
        return;
      }
      // Décodage JWT → email (sub)
      const payload = decodeJwt(token);
      const email = (payload?.sub as string) || null;
      if (!email) throw new Error("Email manquant dans le token");

      // GET /api/utilisateurs/email/{email}
      const res = await http.get<User>(
        `/api/utilisateurs/email/${encodeURIComponent(email)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUser(res.data);
    } catch (error: any) {
      console.error(
        "Load error:",
        error?.response?.status,
        error?.response?.data || error?.message
      );
      if (error?.response?.status === 403) {
        Alert.alert("Session expirée", "Reconnecte-toi", [{ text: "OK", onPress: logout }]);
      } else if (error?.response?.status === 400) {
        Alert.alert("Requête invalide", "Email ou token incorrect");
      } else {
        Alert.alert("Erreur", "Impossible de charger les données");
      }
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const canSave =
    user.nomComplet.trim() &&
    user.ville.trim() &&
    user.niveauJeu.trim() &&
    user.positionPreferee.trim();

  const saveChanges = async () => {
    if (!canSave) {
      Alert.alert("Champs invalides", "Remplis tous les champs obligatoires");
      return;
    }
    try {
      setSaving(true);
      const token = await AsyncStorage.getItem("authToken");
      if (!token || !user.id) {
        Alert.alert("Erreur", "Non connecté ou ID manquant");
        return;
      }
      // PUT /api/utilisateurs/{id}
      await http.put(`/api/utilisateurs/${user.id}`, user, {
        headers: { Authorization: `Bearer ${token}` },
      });
      Alert.alert("Succès", "Profil mis à jour !");
      navigation.goBack();
    } catch (error: any) {
      console.error(
        "Save error:",
        error?.response?.status,
        error?.response?.data || error?.message
      );
      if (error?.response?.status === 403) {
        Alert.alert("Session expirée", "Reconnecte-toi");
        logout();
      } else if (error?.response?.status === 400) {
        Alert.alert("Validation échouée", "Vérifie les champs (ex: email valide)");
      } else {
        Alert.alert("Erreur", "Échec de la mise à jour");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={palette.primary} />
        <Text style={s.loadingText}>Chargement...</Text>
      </View>
    );
    }

  return (
    <KeyboardContainer backgroundColor={palette.background} extraOffset={8}>
      <View style={s.container}>
        <Text style={s.title}>Éditer Profil</Text>

        <TextInput
          style={s.input}
          placeholder="Nom complet"
          value={user.nomComplet}
          onChangeText={(t) => setUser({ ...user, nomComplet: t })}
          placeholderTextColor={palette.text.secondary}
          autoCapitalize="words"
          blurOnSubmit={false}
          returnKeyType="next"
        />

        <TextInput
          style={s.input}
          placeholder="Ville"
          value={user.ville}
          onChangeText={(t) => setUser({ ...user, ville: t })}
          placeholderTextColor={palette.text.secondary}
          autoCapitalize="words"
          blurOnSubmit={false}
          returnKeyType="next"
        />

        <TextInput
          style={s.input}
          placeholder="Niveau de jeu (ex: Amateur, Pro)"
          value={user.niveauJeu}
          onChangeText={(t) => setUser({ ...user, niveauJeu: t })}
          placeholderTextColor={palette.text.secondary}
          autoCapitalize="words"
          blurOnSubmit={false}
          returnKeyType="next"
        />

        <TextInput
          style={s.input}
          placeholder="Position préférée (ex: Attaquant)"
          value={user.positionPreferee}
          onChangeText={(t) => setUser({ ...user, positionPreferee: t })}
          placeholderTextColor={palette.text.secondary}
          autoCapitalize="words"
          blurOnSubmit={true}
          returnKeyType="done"
        />

        {/* Email non éditable */}
        <TextInput
          style={[s.input, s.disabledInput]}
          placeholder="Email (non éditable)"
          value={user.email}
          editable={false}
          placeholderTextColor={palette.text.secondary}
        />

        <TouchableOpacity
          style={[s.saveBtn, !canSave && s.saveBtnDisabled]}
          onPress={saveChanges}
          disabled={!canSave || saving}
          activeOpacity={0.8}
        >
          {saving ? (
            <ActivityIndicator color={palette.background} />
          ) : (
            <Text style={s.saveText}>Sauvegarder</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={s.cancelBtn} onPress={() => navigation.goBack()}>
          <Text style={s.cancelText}>Annuler</Text>
        </TouchableOpacity>
      </View>
    </KeyboardContainer>
  );
}

const s = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: palette.background,
    padding: 20,
  },
  loadingText: { color: palette.text.secondary, marginTop: 10, fontSize: 16 },

  container: { flex: 1, backgroundColor: palette.background, padding: 16 },
  title: {
    color: palette.text.primary,
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    backgroundColor: palette.surface,
    color: palette.text.primary,
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: palette.border,
    fontSize: 16,
  },
  disabledInput: { backgroundColor: palette.secondary, color: palette.text.secondary },

  saveBtn: {
    backgroundColor: palette.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
  },
  saveBtnDisabled: { backgroundColor: palette.text.secondary, opacity: 0.6 },
  saveText: { color: palette.background, fontWeight: "bold", fontSize: 16 },

  cancelBtn: {
    backgroundColor: palette.text.secondary,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  cancelText: { color: palette.background, fontWeight: "bold", fontSize: 16 },
});
