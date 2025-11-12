// app/features/auth/screens/ResetPasswordScreen.tsx
import React, { useMemo, useState } from "react";
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useRoute, RouteProp, useNavigation } from "@react-navigation/native";
import { confirmPasswordReset } from "../api";
import { getHttpErrorMessage } from "../../../shared/lib/http";

type RouteParams = { ResetPassword: { email?: string } };

export default function ResetPasswordScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RouteParams, "ResetPassword">>();

  const emailFromParams = useMemo(() => (route.params as any)?.email, [route.params]);

  const [token, setToken] = useState<string>("");
  const [email, setEmail] = useState<string>(emailFromParams || "");
  const [pwd, setPwd] = useState("");
  const [pwd2, setPwd2] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    const effectiveToken = token?.trim();
    if (!effectiveToken) return Alert.alert("Lien invalide", "Token manquant.");
    if (pwd.length < 8) return Alert.alert("Mot de passe trop court (min 8)");
    if (pwd !== pwd2) return Alert.alert("Les mots de passe ne correspondent pas");

    try {
      setLoading(true);
      if (!email) return Alert.alert("Erreur", "Adresse e-mail manquante.");
      await confirmPasswordReset(email, effectiveToken, pwd);
      Alert.alert("Succès", "Mot de passe mis à jour avec succès.", [
        { text: "OK", onPress: () => (navigation as any).goBack?.() },
      ]);
    } catch (e) {
      Alert.alert("Erreur", getHttpErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ backgroundColor: "#f9fafb" }}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          padding: 24,
          justifyContent: "center",
        }}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={{ fontSize: 15, color: "#6b7280", marginBottom: 24 }}>
          Saisis le code reçu par e-mail, puis ton nouveau mot de passe.
        </Text>

        {/* Champ token avec style code box */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            borderWidth: 1.5,
            borderColor: "#d1d5db",
            borderRadius: 10,
            backgroundColor: "#fff",
            paddingHorizontal: 12,
            marginBottom: 8,
          }}
        >
          <TextInput
            value={token}
            onChangeText={setToken}
            placeholder="Code de réinitialisation"
            autoCapitalize="none"
            autoCorrect={false}
            style={{
              flex: 1,
              paddingVertical: 12,
              fontSize: 16,
              letterSpacing: 1,
              color: "#111827",
            }}
          />
        </View>

        {/* Champs mot de passe */}
        <TextInput
          value={pwd}
          onChangeText={setPwd}
          placeholder="Nouveau mot de passe"
          secureTextEntry
          style={{
            borderWidth: 1.5,
            borderColor: "#d1d5db",
            borderRadius: 10,
            backgroundColor: "#fff",
            padding: 12,
            fontSize: 16,
            marginBottom: 12,
          }}
        />
        <TextInput
          value={pwd2}
          onChangeText={setPwd2}
          placeholder="Confirmer le mot de passe"
          secureTextEntry
          style={{
            borderWidth: 1.5,
            borderColor: "#d1d5db",
            borderRadius: 10,
            backgroundColor: "#fff",
            padding: 12,
            fontSize: 16,
            marginBottom: 20,
          }}
        />

        <TouchableOpacity
          onPress={onSubmit}
          disabled={loading}
          style={{
            backgroundColor: loading ? "#9ca3af" : "#111827",
            borderRadius: 10,
            paddingVertical: 14,
            alignItems: "center",
            shadowColor: "#000",
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 2,
          }}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={{ color: "#fff", fontWeight: "600", fontSize: 16 }}>Valider</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
