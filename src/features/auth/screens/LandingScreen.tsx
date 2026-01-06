import React, { useEffect } from "react";
import { View, Text, StyleSheet, Image, StatusBar } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring, withDelay } from "react-native-reanimated";

import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import type { RootStackParamList } from "../../../app/navigation/types";

// Composants UI partagés
import { AppButton } from "../../../shared/ui/AppButton";
import LogoBackground from "../components/LogoBackground";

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

    // Animation values
    const logoOpacity = useSharedValue(0);
    const logoScale = useSharedValue(0.5);
    const logoTranslateY = useSharedValue(-200);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: logoOpacity.value,
        transform: [
            { translateY: logoTranslateY.value },
            { scale: logoScale.value },
        ],
    }));

    useEffect(() => {
        logoOpacity.value = withTiming(1, { duration: 1500 });
        logoScale.value = withSpring(1, { damping: 10, stiffness: 100 });
        logoTranslateY.value = withSpring(0, { damping: 10, stiffness: 100 });
    }, []);

    return (
        <LogoBackground style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Logo */}
            <View style={styles.logoContainer}>
                <Animated.Image
                    source={require("../../../../assets/Logos/matchna_logo_name-png.png")}
                    style={[styles.logoImage, animatedStyle]}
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
        </LogoBackground>
    );
}

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const createStyles = (theme: Theme) => StyleSheet.create({
    container: {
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
        width: 350,
        height: 350,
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
