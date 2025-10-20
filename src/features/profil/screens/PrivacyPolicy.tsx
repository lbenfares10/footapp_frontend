import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from "react-native";
import { useNavigation } from "@react-navigation/native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { ProfileDrawerNavigationProp, ProfileDrawerParamList } from "../../../app/navigation/types";
import { palette } from "../../../shared/styles/theme";


export default function PrivacyPolicy() {
  const navigation = useNavigation<ProfileDrawerNavigationProp<ProfileDrawerParamList>>();
  const goBack = () => navigation.goBack();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header custom */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={goBack}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Revenir en arrière"
        >
          <Ionicons name="arrow-back" size={20} color={palette.text.primary} />
          <Text style={styles.backText}>Retour</Text>
        </TouchableOpacity>

        <Text numberOfLines={1} style={styles.title}>
          Politique de Confidentialité
        </Text>

        {/* spacer pour équilibrer */}
        <View style={{ width: 24 }} />
      </View>

      {/* Contenu */}
      <View style={styles.body}>
        {/* 1 */}
        <Text style={styles.sectionTitle}>1. Introduction</Text>
        <Text style={styles.text}>
          FootApp respecte votre vie privée. Cette Politique explique comment nous collectons, utilisons et
          protégeons vos données personnelles lors de l'utilisation de l'application.
        </Text>

        {/* 2 */}
        <Text style={styles.sectionTitle}>2. Données Collectées</Text>
        <Text style={styles.text}>
          Nous collectons :{"\n"}
          • Données d'inscription (email, nom, ville, niveau de jeu).{"\n"}
          • Données d'utilisation (recherches de matchs, interactions).{"\n"}
          • Données techniques (IP, type de device) à des fins de sécurité.{"\n"}
          Pas de données sensibles, sauf si vous les partagez volontairement.
        </Text>

        {/* 3 */}
        <Text style={styles.sectionTitle}>3. Utilisation des Données</Text>
        <Text style={styles.text}>
          Les données servent à personnaliser votre expérience (matchs locaux), améliorer l'app,
          vous notifier (nouveaux matchs) et respecter les obligations légales. Nous ne vendons pas vos données à des tiers.
        </Text>

        {/* 4 */}
        <Text style={styles.sectionTitle}>4. Partage des Données</Text>
        <Text style={styles.text}>
          Partage limité avec des prestataires (hébergement, etc.) sous contrats conformes RGPD. En cas d'obligation légale,
          certaines informations peuvent être divulguées.
        </Text>

        {/* 5 */}
        <Text style={styles.sectionTitle}>5. Vos Droits</Text>
        <Text style={styles.text}>
          Conformément au RGPD : accès, rectification, suppression. Contactez-nous à{" "}
          <Text style={styles.link} onPress={() => Linking.openURL("mailto:support@footapp.com")}>
            support@footapp.com
          </Text>
          .
        </Text>
        <TouchableOpacity style={styles.mailBtn} onPress={() => Linking.openURL("mailto:support@footapp.com")}>
          <Text style={styles.mailBtnText}>Contacter le support</Text>
        </TouchableOpacity>

        {/* 6 */}
        <Text style={styles.sectionTitle}>6. Sécurité</Text>
        <Text style={styles.text}>
          Données transmises via HTTPS, authentification par tokens JWT. Stockage local via AsyncStorage pour des
          informations non sensibles.
        </Text>

        {/* 7 */}
        <Text style={styles.sectionTitle}>7. Modifications</Text>
        <Text style={styles.text}>
          Cette Politique peut évoluer. Vous serez notifié dans l'app. Date : 07/10/2025.
        </Text>

        {/* Footer */}
        <Text style={styles.footer}>Contact : support@footapp.com</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.background },
  contentContainer: { paddingBottom: 24 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },
  backBtn: { flexDirection: "row", alignItems: "center", paddingVertical: 6, paddingRight: 8 },
  backText: { color: palette.text.primary, fontSize: 16, fontWeight: "700", marginLeft: 4 },
  title: { color: palette.text.primary, fontSize: 18, fontWeight: "800", flex: 1, textAlign: "center" },

  body: {
    paddingHorizontal: 16,
    paddingTop: 16,
    alignSelf: "center",
    width: "100%",
    maxWidth: 820,
  },
  sectionTitle: { color: palette.primary, fontSize: 18, fontWeight: "700", marginTop: 18, marginBottom: 8 },
  text: { color: palette.text.primary, fontSize: 16, lineHeight: 24, marginBottom: 12 },
  link: { color: palette.text.primary, textDecorationLine: "underline" },

  footer: { color: palette.text.secondary, textAlign: "center", marginTop: 20, marginBottom: 20, fontSize: 14, fontStyle: "italic" },

  mailBtn: {
    backgroundColor: palette.text.primary,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginVertical: 8,
  },
  mailBtnText: { color: palette.background, fontWeight: "bold", fontSize: 16 },
});
