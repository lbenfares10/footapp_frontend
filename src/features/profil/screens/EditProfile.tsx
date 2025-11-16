import React, { useState, useRef } from "react";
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
import { ProfileStackNavigationProp } from "../../../app/navigation/types";
import { palette } from "../../../shared/styles/theme";
import KeyboardContainer from "../../../shared/ui/KeyboardContainer";
import { useAuth } from "../../auth/provider/AuthProvider";
import { updateUserRemote } from "../api";


export default function EditProfile() {
  const navigation = useNavigation<ProfileStackNavigationProp>();

  // Contexte de connexion
  const { user, updateUser, signOut } = useAuth();
  const [saving, setSaving] = useState(false);
  const snapshotRef = useRef(user); // pour rollback

  // Si l'utilisateur n'est pas bien chargé
  if (!user) {
    return (
      <View style={s.center}>
        <ActivityIndicator color={palette.primary} />
        <Text style={s.loadingText}>Chargement du profil...</Text>
      </View>
    );
  }

  // on tape directement dans le contexte pour un form réactif
  const onChange = (patch: Partial<typeof user>) => {
    updateUser(patch); // optimistic update local
  };

  const canSave =
    user.nom?.trim() &&
    user.prenom?.trim() &&
    user.pays?.trim() &&
    user.ville?.trim() &&
    user.niveauJeu?.trim() &&
    user.positionPreferee?.trim();

  const saveChanges = async () => {
    if (!canSave) {
      Alert.alert("Champs invalides", "Remplis tous les champs obligatoires");
      return;
    }
    try {
      setSaving(true);
      snapshotRef.current = user;
      const patch = {
        nom: user!.nom,
        prenom: user!.prenom,
        pays: user!.pays,
        ville: user!.ville,
        niveauJeu: user!.niveauJeu,
        positionPreferee: user!.positionPreferee,
      };

      // Update Server
      const serverUser = await updateUserRemote(user!.id, patch);

      // Update Context
      updateUser(serverUser);
      
      Alert.alert("Succès", "Profil mis à jour !");
      navigation.goBack();
    } catch (error: any) {
      // rollback si erreur
      if (snapshotRef.current) updateUser(snapshotRef.current);
      if (error?.response?.status === 403) signOut();
      console.error(
        "Save error:",
        error?.response?.status,
        error?.response?.data || error?.message
      );
      if (error?.response?.status === 400) {
        Alert.alert("Validation échouée", "Vérifie les champs (ex: email valide)");
      } else {
        Alert.alert("Erreur", "Échec de la mise à jour");
      }
    } finally {
      setSaving(false);
      snapshotRef.current = null;
    }
  };

  return (
    <KeyboardContainer backgroundColor={palette.background} extraOffset={8}>
      <View style={s.container}>
        <Text style={s.title}>Éditer Profil</Text>

        <TextInput
          style={s.input}
          placeholder="Nom"
          value={user.nom}
          onChangeText={(t) => onChange({ nom: t })}
          placeholderTextColor={palette.text.secondary}
          autoCapitalize="words"
          returnKeyType="next"
        />

        <TextInput
          style={s.input}
          placeholder="Prénom"
          value={user.prenom}
          onChangeText={(t) => onChange({ prenom: t })}
          placeholderTextColor={palette.text.secondary}
          autoCapitalize="words"
          returnKeyType="next"
        />

        <TextInput
          style={s.input}
          placeholder="Pays"
          value={user.pays}
          onChangeText={(t) => onChange({ pays: t })}
          placeholderTextColor={palette.text.secondary}
          autoCapitalize="words"
          returnKeyType="next"
        />

        <TextInput
          style={s.input}
          placeholder="Ville"
          value={user.ville}
          onChangeText={(t) => onChange({ ville: t })}
          placeholderTextColor={palette.text.secondary}
          autoCapitalize="words"
          returnKeyType="next"
        />

        <TextInput
          style={s.input}
          placeholder="Niveau de jeu"
          value={user.niveauJeu}
          onChangeText={(t) => onChange({ niveauJeu: t })}
          placeholderTextColor={palette.text.secondary}
          autoCapitalize="words"
          returnKeyType="next"
        />

        <TextInput
          style={s.input}
          placeholder="Position préférée"
          value={user.positionPreferee}
          onChangeText={(t) => onChange({ positionPreferee: t })}
          placeholderTextColor={palette.text.secondary}
          autoCapitalize="words"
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
