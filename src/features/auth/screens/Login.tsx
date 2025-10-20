// Imports React
import React, { useRef, useState } from "react";
import { 
    View, 
    Text, 
    TextInput, 
    TouchableOpacity, 
    ActivityIndicator, 
    Alert, 
    StyleSheet,
    ScrollView } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { NavigationProp } from "@react-navigation/native";

// Import API
import { login } from "../api";

// Imports Theme
import { palette } from "../../../shared/styles/theme";

// Imports Types
import type { AuthStackParamList, RootStackParamList } from "../../../app/navigation/types";

// Imports Components
import KeyboardContainer from "../../../shared/ui/containers/KeyboardContainer";

type AuthNav = NativeStackNavigationProp<AuthStackParamList>;
type RootNav = NavigationProp<RootStackParamList>;

export default function Login() {
    // Navigation typée : navigation interne à l'AuthStack + reset du Root
    const authNav = useNavigation<AuthNav>();
    const rootNav = useNavigation<RootNav>();

    // Ref pour passer le focus du champ email -> mot de passe avec "Enter"
    const pwdRef = useRef<TextInput>(null);
    
    // État local (Initialisation)
    const [email, setEmail] = useState("");
    const [motDePasse, setMotDePasse] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPwd, setShowPwd] = useState(false);

    // Validation rapide côté client
    const isEmailValid = /\S+@\S+\.\S+/.test(email.trim());
    const canSubmit = isEmailValid && motDePasse.trim().length >= 6 && !loading;

    // Valider le formulaire
    const onSubmit = async () => {
        if (!canSubmit) {
            Alert.alert("Champs invalides", "Vérifier l’email et un mot de passe (≥ 6 caractères).");
            return;
        }
        try {
            setLoading(true);
            await login({ email, motDePasse }); // -> setToken dans la feature
            // Reset au niveau Root : on entre dans les tabs et on enlève l'historique Auth
            rootNav.reset({ index: 0, routes: [{ name: "Main" as never }] });
        } catch (e: any) {
            Alert.alert("Connexion échouée", e?.message ?? "Erreur inconnue");
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardContainer style={{ flex: 1, backgroundColor: palette.background }}>
            <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
                <Text style={styles.title}>Connexion</Text>

                {/* Champ Email */}
                <View style={styles.formGroup}>
                    <Text style={styles.label}>Email</Text>
                    <TextInput
                        style={[styles.input, !isEmailValid && email.length > 0 && styles.inputError]}
                        placeholder="ex: user@mail.com"
                        autoCapitalize="none"
                        autoCorrect={false}
                        keyboardType="email-address"
                        textContentType="emailAddress"
                        autoComplete="email"
                        importantForAutofill="yes"
                        value={email}
                        onChangeText={setEmail}
                        returnKeyType="next"
                        onSubmitEditing={() => pwdRef.current?.focus()}
                    />
                </View>

                {/* Champ Mot de passe */}
                <View style={styles.formGroup}>
                    <Text style={styles.label}>Mot de passe</Text>
                    <View style={styles.inputPwdWrapper}>
                        <TextInput
                            ref={pwdRef}
                            style={[styles.input, styles.inputPwd]}
                            placeholder="••••••••"
                            secureTextEntry={!showPwd}
                            value={motDePasse}
                            onChangeText={setMotDePasse}
                            textContentType="password"
                            autoComplete="password"
                            returnKeyType="done"
                            onSubmitEditing={onSubmit}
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
                </View>

                {/* Bouton Se connecter */}
                <TouchableOpacity 
                    style={[styles.button, !canSubmit && styles.buttonDisabled]} 
                    onPress={onSubmit} 
                    disabled={!canSubmit || loading}
                    accessibilityRole="button"
                    accessibilityLabel="Se connecter"
                >
                    { 
                        loading ? 
                            <ActivityIndicator color="#fff" /> : 
                            <Text style={styles.buttonText}>Se connecter</Text>
                    }
                </TouchableOpacity>

                {/* Lien Créer un compte */}
                <TouchableOpacity onPress={() => authNav.navigate("Register")} accessibilityRole="link">
                    <Text style={styles.link}>Créer un compte</Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardContainer>
    );
}

// Styles : palette centrale (zéro couleur magique en dur ailleurs dans l'app)
const styles = StyleSheet.create({
    container: { flexGrow: 1, padding: 20, backgroundColor: palette.background, justifyContent: "center" },
    title: { fontSize: 28, color: palette.text.primary, marginBottom: 24, textAlign: "center" },
    formGroup: { marginBottom: 14 },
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
    button: { backgroundColor: palette.primary, borderRadius: 10, paddingVertical: 14, alignItems: "center", marginTop: 8 },
    buttonDisabled: { opacity: 0.6 },
    buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
    link: { color: palette.info, textAlign: "center", marginTop: 16 },
});
