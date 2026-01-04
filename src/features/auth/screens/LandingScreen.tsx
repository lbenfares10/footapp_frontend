import React from "react";
import { View, Text, StyleSheet, Image, StatusBar } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import type { RootStackParamList } from "../../../app/navigation/types";

// Composants UI partagés
import { AppButton } from "../../../shared/ui/AppButton";
import { TextInput } from "react-native-gesture-handler";

/* -------------------------------------------------------------------------- */
/*                                    Types                                   */
/* -------------------------------------------------------------------------- */

type RootNav = NativeStackNavigationProp<RootStackParamList>;

/* -------------------------------------------------------------------------- */
/*                               Composant Landing                            */
/* -------------------------------------------------------------------------- */

/**
 * Écran d'accueil pour les utilisateurs non connectés.
 * Affiche le logo et un bouton pour commencer.
 */
export default function LandingScreen() {
    const navigation = useNavigation<RootNav>();
    const { theme } = useTheme();
    const { t } = useTranslation();
    const styles = React.useMemo(() => createStyles(theme), [theme]);

    const handleGetStarted = () => {
        navigation.navigate({ name: "Auth", params: undefined as any });
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Logo */}
            <View style={styles.logoContainer}>
                <Image
                    source={require("../../../../assets/Logos/matchna_logo_name-png.png")}
                    style={styles.logoImage}
                    resizeMode="contain"
                />
            </View>



            {/* Bouton */}
            <View style={styles.buttonContainer}>
                <AppButton
                    title={t.auth.landing.getStarted}
                    onPress={handleGetStarted}
                    style={styles.getStartedButton}
                />
            </View>
        </View>
    );
}

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const createStyles = (theme: Theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.bg.surface,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
    },
    logoContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    logoImage: {
        width: 250,
        height: 150,
    },
    buttonContainer: {
        width: "100%",
        paddingBottom: 50,
    },
    getStartedButton: {
        // Styles par défaut du bouton
    },
    input: {
        width: "100%",
        height: 48,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: theme.colors.border.default,
        paddingHorizontal: 16,
        marginBottom: 16,
    },
});
