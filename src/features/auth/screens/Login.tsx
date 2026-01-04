import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Image,
  TouchableOpacity,
  TextInput,
  LayoutAnimation,
  Easing,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import * as SecureStore from "expo-secure-store";
import * as WebBrowser from "expo-web-browser";
import * as yup from "yup";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { KeyboardLayout } from "../../../shared/ui/KeyboardLayout";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import { useAuth } from "../provider/AuthProvider";
import GoogleSignInButton from "../components/GoogleSignInButton";
import { requestPasswordReset } from "../api";
import type { AuthStackParamList } from "../../../app/navigation/types";

// Composants UI partagés
import { AppCard } from "../../../shared/ui/AppCard";
import { AppInput } from "../../../shared/ui/AppInput";
import { AppButton } from "../../../shared/ui/AppButton";

/* -------------------------------------------------------------------------- */
/*                                    Types                                   */
/* -------------------------------------------------------------------------- */

type AuthNav = NativeStackNavigationProp<AuthStackParamList>;

import { loginSchema, LoginFormValues } from "../schemas";

/* -------------------------------------------------------------------------- */
/*                                 Constantes                                 */
/* -------------------------------------------------------------------------- */

const EMAIL_KEY = "last_email_login";

/* -------------------------------------------------------------------------- */
/*                               Composant Login                              */
/* -------------------------------------------------------------------------- */

/**
 * Écran de connexion.
 * 
 * Utilise les composants UI partagés (`AppInput`, `AppButton`, `AppCard`)
 * tout en gardant la logique métier locale pour plus de simplicité.
 */
export default function Login() {
  // --- Hooks & Contextes ---
  const navigation = useNavigation<AuthNav>();
  const { signIn } = useAuth();
  const { theme, mode } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(theme), [theme]);

  // --- Refs ---
  const pwdRef = useRef<TextInput>(null);
  const errorShake = useRef(new Animated.Value(0)).current;

  // --- États ---
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof LoginFormValues, string>>>({});
  const [cooldown, setCooldown] = useState(0);

  // --- Effets ---

  // 1. Charger le dernier email utilisé
  useEffect(() => {
    (async () => {
      try {
        const saved = await SecureStore.getItemAsync(EMAIL_KEY);
        if (saved) setEmail(saved);
      } catch { /* ignore */ }
    })();
  }, []);

  // 2. Gérer le cooldown
  useEffect(() => {
    if (!cooldown) return;
    const id = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  // --- Helpers ---

  const triggerShake = () => {
    errorShake.setValue(0);
    Animated.sequence([
      Animated.timing(errorShake, { toValue: 1, duration: 80, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(errorShake, { toValue: -1, duration: 80, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(errorShake, { toValue: 1, duration: 80, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(errorShake, { toValue: 0, duration: 80, easing: Easing.linear, useNativeDriver: true }),
    ]).start();
  };

  const mapError = (e: unknown): string => {
    const msg = (typeof e === "object" && e && "message" in (e as any) && (e as any).message) || String(e ?? "");
    if (/network|timeout|timed out/i.test(msg)) return t.auth.login.errors.network;
    if (/401|invalid|credentials|password/i.test(msg)) return t.auth.login.errors.invalidCredentials;
    return t.auth.login.errors.generic;
  };

  // --- Handlers ---

  const handleEmailChange = (text: string) => {
    setEmail(text);
    if (error) setError(null);
    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    if (error) setError(null);
    if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
  };

  const handleSubmit = async () => {
    setError(null);

    try {
      // 1. Validation
      const values = await loginSchema.validate({ email, password }, { abortEarly: false });
      setFieldErrors({});

      // 2. Connexion
      setLoading(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => { });

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      await signIn(values.email.trim(), values.password, { signal: controller.signal } as any);

      clearTimeout(timeout);

      // 3. Succès
      await SecureStore.setItemAsync(EMAIL_KEY, values.email.trim());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => { });

    } catch (err) {
      // 4. Erreurs
      LayoutAnimation.easeInEaseOut();
      triggerShake();

      if (err instanceof yup.ValidationError) {
        const nextErrors: Partial<Record<keyof LoginFormValues, string>> = {};
        err.inner.forEach((e) => {
          const path = e.path as keyof LoginFormValues | undefined;
          if (path) nextErrors[path] = e.message;
        });
        setFieldErrors(nextErrors);
        setError(t.auth.login.errors.fixErrors);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => { });
      } else {
        setError(mapError(err));
        setCooldown(2);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => { });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    try {
      await loginSchema.validateAt("email", { email, password });
      await requestPasswordReset(email.trim());
      navigation.navigate("ResetPassword", { email: email.trim() });
    } catch (e) {
      triggerShake();
      if (e instanceof yup.ValidationError) {
        setFieldErrors((prev) => ({ ...prev, email: e.message }));
        setError(t.auth.login.errors.validEmail);
      } else {
        setError(mapError(e));
      }
    }
  };

  // --- Render ---

  const shakeTranslate = errorShake.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: [-6, 0, 6],
  });

  const canSubmit = loginSchema.isValidSync({ email, password }) && !loading && cooldown === 0;

  return (
    <View style={styles.outerContainer}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 40 : 0}
      >
        {/* Header */}
        <View style={styles.headerWrapper}>
          <View style={styles.logoBadge}>
            <Image
              source={require("../../../../assets/Logos/matchna_logo_name-png.png")}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
        </View>

        {/* Formulaire */}
        <Animated.View style={{ transform: [{ translateX: shakeTranslate }] }}>
          <AppCard style={styles.cardContent}>
            <AppInput
              label={t.auth.login.email}
              placeholder={t.auth.login.emailPlaceholder}
              value={email}
              onChangeText={handleEmailChange}
              error={fieldErrors.email}
              leftIcon="mail-outline"
              rightIcon={!fieldErrors.email && email.length > 5 && email.includes("@") ? "checkmark-circle" : undefined}
              rightIconColor={theme.colors.status.success}
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
              onSubmitEditing={() => pwdRef.current?.focus()}
            />

            <AppInput
              ref={pwdRef}
              label={t.auth.login.password}
              placeholder={t.auth.login.passwordPlaceholder}
              value={password}
              onChangeText={handlePasswordChange}
              error={fieldErrors.password}
              leftIcon="lock-closed-outline"
              secureTextEntry
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />

            {error && (
              <View style={styles.bannerError}>
                <Ionicons name="alert-circle" size={18} color={theme.colors.text.inverse} />
                <Text style={styles.bannerErrorText}>{error}</Text>
              </View>
            )}

            <AppButton
              title={cooldown > 0 ? `${t.auth.login.retryIn} ${cooldown}s` : t.auth.login.loginButton}
              onPress={handleSubmit}
              loading={loading}
              disabled={!canSubmit}
              style={styles.loginButton}
            />

            <View style={styles.linksRow}>
              <TouchableOpacity onPress={handleForgotPassword}>
                <Text style={styles.link}>{t.auth.login.forgotPassword}</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => navigation.navigate("Register")}>
                <Text style={styles.link}>{t.auth.login.createAccount}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>{t.auth.login.or}</Text>
              <View style={styles.dividerLine} />
            </View>

            <GoogleSignInButton />

            <Text style={styles.legal}>
              {t.auth.login.legalText}{" "}
              <Text style={styles.legalLink}>{t.auth.login.terms}</Text> {t.common.or === "ou" ? "et notre" : "and our"}{" "}
              <Text
                style={styles.legalLink}
                onPress={() => WebBrowser.openBrowserAsync("https://www.privacypolicies.com/live/fae7f8ca-b626-4d96-8e2e-04e4c5b2f291")}
              >
                {t.auth.login.privacy}
              </Text>.
            </Text>

          </AppCard>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const createStyles = (theme: Theme) => StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: theme.colors.bg.surface,
  },
  container: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: theme.colors.bg.surface,
    justifyContent: "center",
  },
  headerWrapper: {
    marginBottom: 20,
    alignItems: "center",
  },
  logoBadge: {
    alignItems: "center",
    justifyContent: "center",
  },
  logoImage: {
    width: 200,
    height: 120,
  },
  cardContent: {
    padding: 20,
  },
  bannerError: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: theme.colors.status.danger,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 4,
    marginBottom: 14,
  },
  bannerErrorText: {
    color: theme.colors.text.inverse,
    flex: 1,
    fontSize: 13,
    fontWeight: "500",
  },
  loginButton: {
    marginTop: 8,
  },
  linksRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },
  link: {
    color: theme.colors.status.info,
    fontWeight: "600",
    fontSize: 14,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.separator,
  },
  dividerText: {
    marginHorizontal: 10,
    color: theme.colors.text.muted,
    fontSize: 14,
  },
  legal: {
    color: theme.colors.text.secondary,
    textAlign: "center",
    marginTop: 16,
    fontSize: 12,
    lineHeight: 18,
  },
  legalLink: {
    color: theme.colors.status.info,
    textDecorationLine: "underline",
  },
});
