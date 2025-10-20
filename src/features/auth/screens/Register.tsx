// React
import React, { useState } from "react";
import {
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert,
  StyleSheet, 
  ScrollView
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

// API
import { register as registerApi } from "../api";

// Theme
import { palette } from "../../../shared/styles/theme";

// Constantes
import { NIVEAUX, POSITIONS } from "../../../shared/constants";
import { PAYS } from "../../geo/countries";

// Services
import { validateRegisterForm } from "../services/registerValidation";

// Composants
import KeyboardContainer from "../../../shared/ui/containers/KeyboardContainer";

export default function Register({ navigation }: { navigation: any }) {
  // État des champs
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [nomComplet, setNomComplet] = useState("");
  const [ville, setVille] = useState("");
  const [niveauJeu, setNiveauJeu] = useState<(typeof NIVEAUX)[number] | "">("");
  const [positionPreferee, setPositionPreferee] = useState<(typeof POSITIONS)[number] | "">("");
  const [pays, setPays] = useState<string>("FR");

  // État UI
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; motDePasse?: string; ville?: string }>({});

  // Bouton activable si tous les champs requis sont remplis
  const canSubmit: boolean =
    !!email.trim() &&
    !!motDePasse.trim() &&
    !!nomComplet.trim() &&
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
        const error = await validateRegisterForm({ email, motDePasse, ville, pays });
        setErrors(error);
        if (Object.keys(error).length > 0) return;

        // Appel API
        await registerApi({ 
            email, 
            motDePasse, 
            nomComplet, 
            ville, 
            niveauJeu, 
            positionPreferee 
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
    <KeyboardContainer backgroundColor={palette.background}>
        <ScrollView contentContainerStyle={styles.container} 
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            showsVerticalScrollIndicator={false}
        >
            {/* Nom complet */}
            <View style={styles.formGroup}>
                <Text style={styles.label}>Nom complet</Text>
                <TextInput
                style={styles.input}
                placeholder="Nom Prénom"
                value={nomComplet}
                onChangeText={setNomComplet}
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
                placeholder="ex: user@mail.com"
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
                    style={[styles.input, styles.inputPwd, errors.motDePasse && styles.inputError]}
                    placeholder="••••••••"
                    secureTextEntry={!showPwd}
                    value={motDePasse}
                    onChangeText={(t) => {
                    setMotDePasse(t);
                    if (errors.motDePasse) setErrors((x) => ({ ...x, motDePasse: undefined }));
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
                    <Ionicons name={showPwd ? "eye-off" : "eye"} size={20} color={palette.text.secondary} />
                </TouchableOpacity>
                </View>
                <Text style={styles.hint}>8+ caractères, 1 minuscule, 1 majuscule, 1 chiffre.</Text>
                {!!errors.motDePasse && <Text style={styles.error}>{errors.motDePasse}</Text>}
            </View>

            {/* Pays (chips) */}
            <View style={styles.formGroup}>
                <Text style={styles.label}>Pays (validation ville)</Text>
                <View style={styles.grid}>
                {PAYS.map((p) => (
                    <TouchableOpacity
                    key={p.code}
                    style={[styles.chip, pays === p.code && styles.chipActive]}
                    onPress={() => setPays(p.code)}
                    accessibilityRole="button"
                    accessibilityLabel={`Choisir ${p.label}`}
                    >
                    <Text style={[styles.chipText, pays === p.code && styles.chipTextActive]}>{p.label}</Text>
                    </TouchableOpacity>
                ))}
                </View>
                <Text style={styles.hint}>Le pays n’est pas envoyé au backend.</Text>
            </View>

            {/* Ville */}
            <View style={styles.formGroup}>
                <Text style={styles.label}>Ville</Text>
                <TextInput
                style={[styles.input, errors.ville && styles.inputError]}
                placeholder="Ville"
                value={ville}
                onChangeText={(t) => {
                    setVille(t);
                    if (errors.ville) setErrors((x) => ({ ...x, ville: undefined }));
                }}
                textContentType="addressCity"
                />
                {!!errors.ville && <Text style={styles.error}>{errors.ville}</Text>}
            </View>

            {/* Niveau de jeu */}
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

            {/* Position préférée */}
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

            {/* CTA */}
            <TouchableOpacity
                style={[styles.button, (!canSubmit) && styles.buttonDisabled]}
                onPress={onSubmit}
                disabled={!canSubmit}
                accessibilityRole="button"
                accessibilityLabel="Créer le compte"
            >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Créer le compte</Text>}
            </TouchableOpacity>

            {/* Lien Login */}
            <TouchableOpacity onPress={() => navigation.replace("Login")} accessibilityRole="link">
                <Text style={styles.link}>Déjà inscrit ? Se connecter</Text>
            </TouchableOpacity>
        </ScrollView>
    </KeyboardContainer>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: palette.background, gap: 14 },
  title: { fontSize: 28, color: palette.text.primary, marginBottom: 10, textAlign: "center", marginTop: 20 },
  formGroup: { marginBottom: 12 },
  label: { color: palette.text.secondary, marginBottom: 6 },
  input: {
    backgroundColor: palette.surface,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: palette.text.primary,
    borderWidth: 1,
    borderColor: palette.border,
  },
  inputError: { borderColor: palette.danger },
  inputPwdWrapper: { position: "relative", justifyContent: "center" },
  inputPwd: { paddingRight: 44 },
  eyeBtn: { position: "absolute", right: 10, height: "100%", justifyContent: "center", alignItems: "center", paddingHorizontal: 6 },
  hint: { color: palette.text.secondary, marginTop: 6, fontSize: 12 },

  segmentRow: { flexDirection: "row", gap: 10 },
  segment: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: "#111827", borderWidth: 1, borderColor: "#374151", alignItems: "center" },
  segmentActive: { backgroundColor: palette.primary, borderColor: palette.primary },
  segmentText: { color: palette.text.primary, fontWeight: "600" },
  segmentTextActive: { color: "#0b1220" },

  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  chip: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 999, backgroundColor: "#111827", borderWidth: 1, borderColor: "#374151" },
  chipActive: { backgroundColor: "#3b82f6", borderColor: "#3b82f6" },
  chipText: { color: palette.text.primary, fontWeight: "600" },
  chipTextActive: { color: "#0b1220" },

  button: { backgroundColor: palette.primary, borderRadius: 10, paddingVertical: 14, alignItems: "center", marginTop: 8 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  link: { color: "#60a5fa", textAlign: "center", marginTop: 16, marginBottom: 24 },
  error: { color: palette.danger, marginTop: 6, fontSize: 12 },
});
