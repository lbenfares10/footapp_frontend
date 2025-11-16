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
  I18nManager,
  Pressable,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";

// API
import { register as registerApi } from "../api";

// Constantes
import { NIVEAUX, POSITIONS } from "../../../shared/constants";
import { PAYS } from "../../geo/countries";

// Services
import { validateRegisterForm } from "../services/registerValidation";

// Composants
import KeyboardContainer from "../../../shared/ui/KeyboardContainer";
import CountryPickerModal from "../components/CountryPickerModal";

// Thème
import { COLORS } from "../../../shared/styles/colors";

// Dégradé indigo→violet (identique Login)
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


export default function Register({ navigation }: { navigation: any }) {
  // État des champs
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [ville, setVille] = useState("");
  const [pays, setPays] = useState<string>("FR");
  const [niveauJeu, setNiveauJeu] = useState<(typeof NIVEAUX)[number] | "">("");
  const [positionPreferee, setPositionPreferee] = useState<(typeof POSITIONS)[number] | "">("");

  // État UI
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; ville?: string; pays?: string }>({});
  const [countryPickerOpen, setCountryPickerOpen] = useState(false);

  // Bouton activable si tous les champs requis sont remplis
  const canSubmit: boolean =
    !!email.trim() &&
    !!password.trim() &&
    !!nom.trim() &&
    !!prenom.trim() &&
    !!niveauJeu &&
    !!positionPreferee &&
    !!pays &&
    !loading;

  // Validation du formulaire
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

      // Appel API
      await registerApi({
        email,
        password,
        nom,
        prenom,
        pays,
        ville,
        niveauJeu,
        positionPreferee,
      });

      Alert.alert("Succès", "Compte créé avec succès. Vous pouvez vous connecter.", [
        { text: "OK", onPress: () => navigation.replace("Login") },
      ]);
    } catch (err: any) {
      Alert.alert("Inscription échouée", err?.message ?? "Erreur inconnue");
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

        {/* Email */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={[styles.input, errors.email && styles.inputError]}
            placeholder="user@mail.com"
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              if (errors.email) setErrors((x) => ({ ...x, email: undefined }));
            }}
            textContentType="emailAddress"
            autoComplete="email"
            importantForAutofill="yes"
          />
          {!!errors.email && <Text style={styles.error}>{errors.email}</Text>}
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
          style={[styles.primaryBtnWrapper, (!canSubmit) && styles.buttonDisabled]}
          onPress={onSubmit}
          disabled={!canSubmit}
          accessibilityRole="button"
          accessibilityLabel="Créer le compte"
        >
          <Gradient style={styles.primaryButton}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Créer le compte</Text>
            )}
          </Gradient>
        </TouchableOpacity>

        {/* Lien Login */}
        <TouchableOpacity onPress={() => navigation.replace("Login")} accessibilityRole="link">
          <Text style={styles.link}>Déjà inscrit ? Se connecter</Text>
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
  title: { fontSize: 28, color: COLORS.textPrimary, marginBottom: 10, textAlign: "center", marginTop: 20, fontWeight: "700" },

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
  segment: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, alignItems: "center" },
  segmentActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  segmentText: { color: COLORS.textPrimary, fontWeight: "700" },
  segmentTextActive: { color: "#fff" },

  // Chips (positions)
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  chip: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 999, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { color: COLORS.textPrimary, fontWeight: "700" },
  chipTextActive: { color: "#fff" },

  // CTA principal (gradient)
  primaryBtnWrapper: { borderRadius: 14, overflow: "hidden", marginTop: 8 },
  primaryButton: { paddingVertical: 14, alignItems: "center" },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },

  link: { color: COLORS.info, textAlign: "center", marginTop: 16, marginBottom: 24, fontWeight: "600" },
  error: { color: COLORS.danger, marginTop: 6, fontSize: 12 },

  // ------ Country picker styles ------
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

  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    maxHeight: "85%",
  },
  modalTitle: { color: COLORS.textPrimary, fontSize: 18, fontWeight: "700", marginBottom: 10 },
  modalSearch: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  suggestionRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 },
  suggestionChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  suggestionChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  suggestionText: { color: COLORS.textPrimary, fontWeight: "700" },
  suggestionTextActive: { color: "#fff" },

  countryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    marginBottom: 8,
  },
  countryRowActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  countryLabel: { color: COLORS.textPrimary, fontWeight: "700" },
  countryLabelActive: { color: "#fff" },

  emptyText: { color: COLORS.textSecondary, textAlign: "center", marginVertical: 12 },
  modalClose: {
    marginTop: 8,
    alignSelf: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalCloseText: { color: COLORS.textPrimary, fontWeight: "700" },
});
