import React, { useMemo } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { ProfileDrawerNavigationProp, ProfileDrawerParamList } from "../../../app/navigation/types";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";

export default function TermsConditions() {
  const navigation = useNavigation<ProfileDrawerNavigationProp<ProfileDrawerParamList>>();
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const goBack = () => navigation.goBack();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Corps des CGU */}
      <View style={styles.body}>
        <Text style={styles.sectionTitle}>1. Introduction</Text>
        <Text style={styles.text}>
          Bienvenue sur FootApp. En accédant ou utilisant l'application mobile FootApp (ci-après « l'App »),
          vous acceptez d'être lié par ces Conditions Générales d'Utilisation (CGU). Si vous n'acceptez pas ces CGU,
          veuillez ne pas utiliser l'App.
        </Text>

        <Text style={styles.sectionTitle}>2. Description de l'App</Text>
        <Text style={styles.text}>
          FootApp est une application permettant aux utilisateurs de rechercher, créer et participer à des matchs de football.
          L'App facilite les interactions entre joueurs via des profils, des invitations et des calendriers partagés.
        </Text>

        <Text style={styles.sectionTitle}>3. Utilisation de l'App</Text>
        <Text style={styles.text}>
          Vous devez être majeur ou avoir l'autorisation parentale pour utiliser l'App. Vous êtes responsable de l'exactitude
          des informations fournies (profil, localisation). L'App est pour un usage personnel non commercial.
          Interdiction de spam, harcèlement ou contenu illégal. FootApp se réserve le droit de suspendre ou supprimer un compte
          en cas de violation.
        </Text>

        <Text style={styles.sectionTitle}>4. Contenu Utilisateur</Text>
        <Text style={styles.text}>
          Vous conservez les droits sur votre contenu (messages, photos de profil), mais accordez à FootApp une licence
          non-exclusive pour l'afficher et le modérer. Pas de violation de droits d'auteur ou de la vie privée d'autrui.
        </Text>

        <Text style={styles.sectionTitle}>5. Responsabilités</Text>
        <Text style={styles.text}>
          FootApp n'est pas responsable des interactions entre utilisateurs, blessures lors de matchs ou pertes de données.
          Utilisez l'App à vos risques. Les matchs sont organisés par les utilisateurs ; nous ne garantissons pas leur sécurité.
        </Text>

        <Text style={styles.sectionTitle}>6. Données Personnelles</Text>
        <Text style={styles.text}>
          Voir la Politique de Confidentialité pour les détails sur la collecte et la protection des données (conformité RGPD).
        </Text>

        <Text style={styles.sectionTitle}>7. Modifications et Termination</Text>
        <Text style={styles.text}>
          FootApp peut modifier ces CGU (notification via l'App). Vous pouvez supprimer votre compte à tout moment.
          En cas de litige, juridiction française.
        </Text>

        <Text style={styles.footer}>
          Ces CGU sont effectives au 07/10/2025. Contact : support@footapp.com pour toute question.
        </Text>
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
  footer: {
    color: theme.colors.text.muted,
    textAlign: "center",
    marginTop: 40,
    fontSize: 13,
    fontStyle: "italic",
  },
});
