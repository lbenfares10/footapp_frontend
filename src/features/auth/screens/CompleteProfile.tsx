import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
  ScrollView,
  Pressable,
  I18nManager,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";

// Contexte d'auth
import { useAuth } from "../provider/AuthProvider";

// Constantes
import { NIVEAUX, POSITIONS } from "../../../shared/constants";
import { PAYS } from "../../geo/countries";

// Composants
import KeyboardContainer from "../../../shared/ui/KeyboardContainer";
import CountryPickerModal from "../components/CountryPickerModal";

// Thème
import { COLORS } from "../../../shared/styles/colors";
import { updateUserAPI } from "../../profil/api";
import { useNavigation } from "@react-navigation/native";
import { validateRegisterForm } from "../services/registerValidation";

// Gradient réutilisé
const Gradient: React.FC<{ style?: any; children?: React.ReactNode; colors?: string[] }> = ({
  style,
  children,
  colors = [COLORS.primary, COLORS.primaryAlt],
}) => {
  const Component: any = LinearGradient ?? View;
  return (
    <Component
      style={style}
      colors={LinearGradient ? colors : undefined}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      {children}
    </Component>
  );
};

export default function CompleteProfile() {
  const { user, updateUser } = useAuth();

  // -------------------- Champs pré-remplis depuis user --------------------
  const [password, setPassword] = useState("");
  const [nom, setNom] = useState(user?.nom ?? "");
  const [prenom, setPrenom] = useState(user?.prenom ?? "");
  const [ville, setVille] = useState(user?.ville ?? "");
  const [pays, setPays] = useState<string>(user?.pays ?? "FR");
  const [niveauJeu, setNiveauJeu] = useState<(typeof NIVEAUX)[number] | "">(
    (user as any)?.niveauJeu ?? ""
  );
  const [positionPreferee, setPositionPreferee] = useState<(typeof POSITIONS)[number] | "">(
    (user as any)?.positionPreferee ?? ""
  );

  // email : souvent on ne le change pas ici (SSO), on peut juste l’afficher en read-only
  const email = user?.email ?? "";

  // -------------------- État UI --------------------
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [countryPickerOpen, setCountryPickerOpen] = useState(false);
  const [errors, setErrors] = useState<{ ville?: string; pays?: string; password?: string }>({});

  // Bouton activable si tous les champs requis sont remplis
  const canSubmit: boolean =
    !!password.trim() &&
    !!nom.trim() &&
    !!prenom.trim() &&
    !!pays &&
    !!ville.trim() &&
    !!niveauJeu &&
    !!positionPreferee &&
    !loading;

  // -------------------- Submit --------------------
  const onSubmit = async () => {
    if (!canSubmit) {
      Alert.alert("Champs requis", "Merci de compléter tous les champs obligatoires.");
      return;
    }

    setLoading(true);
    try {
        // Validation et gestion des erreurs
        const registerErrors = await validateRegisterForm({ email, password, ville, pays });
        setErrors(registerErrors);
        if (Object.keys(registerErrors).length > 0) return;

        // Appel API pour mettre à jour le profil
        const patch = {
            email: email,
            password: password,
            nom: nom,
            prenom: prenom,
            pays: pays,
            ville: ville,
            niveauJeu: niveauJeu,
            positionPreferee: positionPreferee,
        };
        const updatedUser = await updateUserAPI(user!.id, patch);

        // On met à jour le user dans le provider
        updateUser(updatedUser, true); // true = profil complété

        Alert.alert("Profil mis à jour", "Ton profil a été complété avec succès.", [
            {
                text: "OK"
            },
        ]);
    } catch (err: any) {
      Alert.alert("Erreur", err?.message ?? "Impossible de mettre à jour le profil.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardContainer style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        showsVerticalScrollIndicator={false}
      >

        {/* Email en read-only */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={[styles.input, { opacity: 0.7 }]}
            value={email}
            editable={false}
            selectTextOnFocus={false}
          />
        </View>

        {/* Mot de passe */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Mot de passe</Text>
          <View style={styles.inputPwdWrapper}>
            <TextInput
              style={[styles.input, styles.inputPwd, errors.password && styles.inputError]}
              placeholder="••••••••"
              placeholderTextColor={COLORS.textMuted}
              secureTextEntry={!showPwd}
              value={password}
              onChangeText={(t) => {
                setPassword(t);
                if (errors.password) setErrors((x) => ({ ...x, password: undefined }));
              }}
              textContentType="newPassword"
              autoComplete="password-new"
            />
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={showPwd ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              onPress={() => setShowPwd((v) => !v)}
              style={styles.eyeBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name={showPwd ? "eye-off" : "eye"} size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          <Text style={styles.hint}>8+ caractères, 1 minuscule, 1 majuscule, 1 chiffre.</Text>
          {!!errors.password && <Text style={styles.error}>{errors.password}</Text>}
        </View>

        {/* Nom */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Nom</Text>
          <TextInput
            style={styles.input}
            placeholder="Nom"
            placeholderTextColor={COLORS.textMuted}
            value={nom}
            onChangeText={setNom}
            textContentType="name"
            autoComplete="name"
            importantForAutofill="yes"
          />
        </View>

        {/* Prénom */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Prénom</Text>
          <TextInput
            style={styles.input}
            placeholder="Prénom"
            placeholderTextColor={COLORS.textMuted}
            value={prenom}
            onChangeText={setPrenom}
            textContentType="name"
            autoComplete="name"
            importantForAutofill="yes"
          />
        </View>

        {/* Pays */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Pays</Text>
          <Pressable
            onPress={() => setCountryPickerOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Ouvrir la sélection du pays"
            style={styles.countryField}
          >
            <Ionicons name="earth" size={18} color={COLORS.textSecondary} style={{ marginRight: 8 }} />
            <Text style={styles.countryFieldText}>
              {PAYS.find((x) => x.code === pays)?.label ?? "Sélectionner un pays"}
            </Text>
            <Ionicons name="chevron-down" size={18} color={COLORS.textSecondary} style={{ marginLeft: "auto" }} />
          </Pressable>

          <CountryPickerModal
            visible={countryPickerOpen}
            onClose={() => setCountryPickerOpen(false)}
            countries={PAYS}
            value={pays}
            onSelect={(code) => {
              setPays(code);
              setCountryPickerOpen(false);
              if (errors.pays) setErrors((x) => ({ ...x, pays: undefined }));
            }}
            COLORS={COLORS}
          />
          {!!errors.pays && <Text style={styles.error}>{errors.pays}</Text>}
        </View>

        {/* Ville */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Ville</Text>
          <TextInput
            style={[styles.input, errors.ville && styles.inputError]}
            placeholder="Ville"
            placeholderTextColor={COLORS.textMuted}
            value={ville}
            onChangeText={(t) => {
              setVille(t);
              if (errors.ville) setErrors((x) => ({ ...x, ville: undefined }));
            }}
            textContentType="addressCity"
          />
          {!!errors.ville && <Text style={styles.error}>{errors.ville}</Text>}
        </View>

        {/* Niveau de jeu (segments) */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Niveau de jeu</Text>
          <View style={styles.segmentRow}>
            {NIVEAUX.map((n) => (
              <TouchableOpacity
                key={n}
                style={[styles.segment, niveauJeu === n && styles.segmentActive]}
                onPress={() => setNiveauJeu(n)}
                accessibilityRole="button"
                accessibilityLabel={`Niveau ${n}`}
              >
                <Text style={[styles.segmentText, niveauJeu === n && styles.segmentTextActive]}>{n}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Position préférée (chips) */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Position préférée</Text>
          <View style={styles.grid}>
            {POSITIONS.map((p) => (
              <TouchableOpacity
                key={p}
                style={[styles.chip, positionPreferee === p && styles.chipActive]}
                onPress={() => setPositionPreferee(p)}
                accessibilityRole="button"
                accessibilityLabel={`Position ${p}`}
              >
                <Text style={[styles.chipText, positionPreferee === p && styles.chipTextActive]}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* CTA principal */}
        <TouchableOpacity
          style={[styles.primaryBtnWrapper, !canSubmit && styles.buttonDisabled]}
          onPress={onSubmit}
          disabled={!canSubmit}
          accessibilityRole="button"
          accessibilityLabel="Valider le profil"
        >
          <Gradient style={styles.primaryButton}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Enregistrer le profil</Text>
            )}
          </Gradient>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardContainer>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */
const styles = StyleSheet.create({
  container: { padding: 24, backgroundColor: COLORS.bg, gap: 14 },
  title: {
    fontSize: 28,
    color: COLORS.textPrimary,
    marginBottom: 18,
    textAlign: "center",
    marginTop: 20,
    fontWeight: "700",
  },

  formGroup: { marginBottom: 12 },
  label: { color: COLORS.textSecondary, marginBottom: 6, fontWeight: "600" },

  input: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputError: { borderColor: COLORS.danger },
  inputPwdWrapper: { position: "relative", justifyContent: "center" },
    inputPwd: { paddingRight: 44 },
    eyeBtn: { position: "absolute", right: I18nManager.isRTL ? undefined : 10, left: I18nManager.isRTL ? 10 : undefined, height: "100%", justifyContent: "center", alignItems: "center", paddingHorizontal: 6 },
    hint: { color: COLORS.textSecondary, marginTop: 6, fontSize: 12 },

  // Segments
  segmentRow: { flexDirection: "row", gap: 10 },
  segment: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
  },
  segmentActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  segmentText: { color: COLORS.textPrimary, fontWeight: "700" },
  segmentTextActive: { color: "#fff" },

  // Chips (positions)
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { color: COLORS.textPrimary, fontWeight: "700" },
  chipTextActive: { color: "#fff" },

  // CTA principal (gradient)
  primaryBtnWrapper: { borderRadius: 14, overflow: "hidden", marginTop: 8 },
  primaryButton: { paddingVertical: 14, alignItems: "center" },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },

  error: { color: COLORS.danger, marginTop: 6, fontSize: 12 },

  // Country picker
  countryField: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  countryFieldText: { color: COLORS.textPrimary, fontSize: 16, fontWeight: "700" },
});
