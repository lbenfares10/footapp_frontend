import React, { useState } from "react";
import { View, TextInput, Button, Alert, Text } from "react-native";
import { RouteProp, useRoute, useNavigation } from "@react-navigation/native";
import { AuthStackParamList } from "../../../app/navigation/types";
import { http } from "../../../shared/lib/http";

type ResetRoute = RouteProp<AuthStackParamList, "ResetPassword">;

export default function ResetPassword() {
  const route = useRoute<ResetRoute>();
  const nav = useNavigation<any>();
  const token = route.params?.token;
  const [pwd, setPwd] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    try {
      setLoading(true);
      await http.post("/api/auth/reset-password/confirm", { token, newPassword: pwd });
      Alert.alert("Mot de passe mis à jour", "Vous pouvez vous reconnecter.");
      nav.navigate("Login");
    } catch (e) {
      Alert.alert("Échec", "Lien invalide ou expiré.");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return <View style={{ padding: 16 }}><Text>Lien invalide.</Text></View>;
  }

  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 18, marginBottom: 8 }}>
        Définir un nouveau mot de passe
      </Text>
      <TextInput
        placeholder="Nouveau mot de passe"
        secureTextEntry
        value={pwd}
        onChangeText={setPwd}
        autoCapitalize="none"
        style={{ borderWidth: 1, padding: 12, borderRadius: 8 }}
      />
      <Button title={loading ? "..." : "Valider"} onPress={onSubmit} disabled={loading || !pwd} />
    </View>
  );
}
