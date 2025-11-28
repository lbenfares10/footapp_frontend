import React, { useMemo } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from "react-native";
import { useNavigation } from "@react-navigation/native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { ProfileDrawerNavigationProp, ProfileDrawerParamList } from "../../../app/navigation/types";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";


export default function PrivacyPolicy() {
  const navigation = useNavigation<ProfileDrawerNavigationProp<ProfileDrawerParamList>>();
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const goBack = () => navigation.goBack();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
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

const createStyles = (theme: Theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bg.surface,
  },
  contentContainer: {
    padding: 24,
    paddingBottom: 40,
  },
  body: {
    width: "100%",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.accent.default,
    marginTop: 24,
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.default,
  },
  text: {
    color: theme.colors.text.secondary,
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 8,
  },
  link: {
    color: theme.colors.accent.default,
    textDecorationLine: "underline",
    fontWeight: '600',
  },
  footer: {
    color: theme.colors.text.muted,
    textAlign: "center",
    marginTop: 40,
    fontSize: 13,
    fontStyle: "italic",
  },
  mailBtn: {
    backgroundColor: theme.colors.bg.elevated,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: "center",
    alignSelf: 'flex-start',
    marginVertical: 12,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },
  mailBtnText: {
    color: theme.colors.text.primary,
    fontWeight: "600",
    fontSize: 14,
  },
});
