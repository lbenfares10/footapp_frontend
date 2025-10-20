import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { ProfileDrawerNavigationProp, ProfileDrawerParamList } from "../../../app/navigation/types";
import { palette } from "../../../shared/styles/theme";

export default function TermsConditions() {
  const navigation = useNavigation<ProfileDrawerNavigationProp<ProfileDrawerParamList>>();
  const goBack = () => navigation.goBack();

  return (
    <ScrollView style={s.container} contentContainerStyle={s.contentContainer}>
      {/* Header custom (simple et robuste) */}
      <View style={s.header}>
        <TouchableOpacity
          onPress={goBack}
          style={s.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Revenir en arrière"
        >
          <Ionicons name="arrow-back" size={20} color={palette.text.primary} />
          <Text style={s.backText}>Retour</Text>
        </TouchableOpacity>

        <Text numberOfLines={1} style={s.title}>
          Conditions Générales d'Utilisation
        </Text>

        {/* spacer pour équilibrer */}
        <View style={{ width: 24 }} />
      </View>

      {/* Corps des CGU */}
      <View style={s.body}>
        <Text style={s.sectionTitle}>1. Introduction</Text>
        <Text style={s.text}>
          Bienvenue sur FootApp. En accédant ou utilisant l'application mobile FootApp (ci-après « l'App »),
          vous acceptez d'être lié par ces Conditions Générales d'Utilisation (CGU). Si vous n'acceptez pas ces CGU,
          veuillez ne pas utiliser l'App.
        </Text>

        <Text style={s.sectionTitle}>2. Description de l'App</Text>
        <Text style={s.text}>
          FootApp est une application permettant aux utilisateurs de rechercher, créer et participer à des matchs de football.
          L'App facilite les interactions entre joueurs via des profils, des invitations et des calendriers partagés.
        </Text>

        <Text style={s.sectionTitle}>3. Utilisation de l'App</Text>
        <Text style={s.text}>
          Vous devez être majeur ou avoir l'autorisation parentale pour utiliser l'App. Vous êtes responsable de l'exactitude
          des informations fournies (profil, localisation). L'App est pour un usage personnel non commercial.
          Interdiction de spam, harcèlement ou contenu illégal. FootApp se réserve le droit de suspendre ou supprimer un compte
          en cas de violation.
        </Text>

        <Text style={s.sectionTitle}>4. Contenu Utilisateur</Text>
        <Text style={s.text}>
          Vous conservez les droits sur votre contenu (messages, photos de profil), mais accordez à FootApp une licence
          non-exclusive pour l'afficher et le modérer. Pas de violation de droits d'auteur ou de la vie privée d'autrui.
        </Text>

        <Text style={s.sectionTitle}>5. Responsabilités</Text>
        <Text style={s.text}>
          FootApp n'est pas responsable des interactions entre utilisateurs, blessures lors de matchs ou pertes de données.
          Utilisez l'App à vos risques. Les matchs sont organisés par les utilisateurs ; nous ne garantissons pas leur sécurité.
        </Text>

        <Text style={s.sectionTitle}>6. Données Personnelles</Text>
        <Text style={s.text}>
          Voir la Politique de Confidentialité pour les détails sur la collecte et la protection des données (conformité RGPD).
        </Text>

        <Text style={s.sectionTitle}>7. Modifications et Termination</Text>
        <Text style={s.text}>
          FootApp peut modifier ces CGU (notification via l'App). Vous pouvez supprimer votre compte à tout moment.
          En cas de litige, juridiction française.
        </Text>

        <Text style={s.footer}>
          Ces CGU sont effectives au 07/10/2025. Contact : support@footapp.com pour toute question.
        </Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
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
    // lisibilité: largeur max (centrée)
    alignSelf: "center",
    width: "100%",
    maxWidth: 820,
  },
  sectionTitle: { color: palette.primary, fontSize: 18, fontWeight: "700", marginTop: 18, marginBottom: 8 },
  text: { color: palette.text.primary, fontSize: 16, lineHeight: 24, marginBottom: 12 },
  footer: { color: palette.text.secondary, textAlign: "center", marginTop: 20, marginBottom: 20, fontSize: 14, fontStyle: "italic" },
});
