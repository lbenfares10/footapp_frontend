import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  StatusBar,
  Alert,
  I18nManager,
  Platform,
  Animated,
  Easing,
  LayoutAnimation,
  UIManager,
  Image,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient"; // fallback géré dans <Gradient/>
import * as Haptics from "expo-haptics";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as SecureStore from "expo-secure-store";

import type { AuthStackParamList } from "../../../app/navigation/types";
import KeyboardContainer from "../../../shared/ui/KeyboardContainer";
import { useAuth } from "../provider/AuthProvider";
import { COLORS } from "../../../shared/styles/colors";

// ---------- Navigation ----------
type AuthNav = NativeStackNavigationProp<AuthStackParamList>;

// ---------- Feature flags ----------
const SSO_ENABLED = true;
const EMAIL_KEY = "last_email_login";

/* -------------------------------------------------------------------------- */
/*                           Composant principal (UI)                          */
/* -------------------------------------------------------------------------- */
export default function Login() {
  const authNav = useNavigation<AuthNav>();
  const { signIn, resetPassword } = useAuth();
  const pwdRef = useRef<TextInput>(null);

  // ---------- État UI/feature (inchangé) ----------
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  // Focus visuel
  const [emailFocused, setEmailFocused] = useState(false);
  const [pwdFocused, setPwdFocused] = useState(false);

  // Animations (inchangé)
  const errorShake = useRef(new Animated.Value(0)).current;
  const primaryPress = useRef(new Animated.Value(0)).current;

  // ---------- Pré-remplir l'email mémorisé ----------
  useEffect(() => {
    (async () => {
      const saved = await SecureStore.getItemAsync(EMAIL_KEY);
      if (saved) setEmail(saved);
    })();
  }, []);

  // ---------- Cooldown anti-spam ----------
  useEffect(() => {
    if (!cooldown) return;
    const id = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  // ---------- Validation ----------
  const isEmailValid = /\S+@\S+\.\S+/.test(email.trim());
  const isPwdValid = motDePasse.trim().length >= 6;
  const canSubmit = isEmailValid && isPwdValid && !loading && cooldown === 0;

  // ---------- Mapping d'erreurs lisibles ----------
  const mapError = (e: unknown): string => {
    const msg =
      (typeof e === "object" && e && "message" in (e as any) && (e as any).message) ||
      String(e ?? "");
    if (/network|timeout|timed out/i.test(msg)) return "Problème réseau. Réessayez.";
    if (/401|invalid|credentials|password/i.test(msg)) return "Identifiants invalides.";
    return "Une erreur est survenue. Réessayez.";
  };

  // ---------- Animations helpers ----------
  const triggerShake = () => {
    errorShake.setValue(0);
    Animated.sequence([
      Animated.timing(errorShake, { toValue: 1, duration: 80, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(errorShake, { toValue: -1, duration: 80, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(errorShake, { toValue: 1, duration: 80, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(errorShake, { toValue: 0, duration: 80, easing: Easing.linear, useNativeDriver: true }),
    ]).start();
  };

  const scaleInterpolated = primaryPress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.98],
  });

  // ---------- Soumission (logique inchangée) ----------
  const onSubmit = async () => {
    setError(null);
    if (!isEmailValid || !isPwdValid) {
      setError("Veuillez vérifier l’email et un mot de passe (≥ 6 caractères).");
      LayoutAnimation.easeInEaseOut();
      triggerShake();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      return;
    }

    try {
      setLoading(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});

      // Timeout défensif 10s
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 10000);

      await signIn(email.trim(), motDePasse, { signal: controller.signal } as any);

      clearTimeout(t);
      await SecureStore.setItemAsync(EMAIL_KEY, email.trim());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) {
      const m = mapError(e);
      setError(m);
      LayoutAnimation.easeInEaseOut();
      triggerShake();
      setCooldown(2);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    } finally {
      setLoading(false);
    }
  };

  // ---------- Mot de passe oublié (logique inchangée) ----------
  const onForgotPwd = async () => {
    setError(null);
    try {
      if (!isEmailValid) {
        setError("Entrez votre email pour recevoir un lien de réinitialisation.");
        LayoutAnimation.easeInEaseOut();
        triggerShake();
        return;
      }
      await resetPassword?.(email.trim());
      setError("Si ce compte existe, un email de réinitialisation a été envoyé.");
      LayoutAnimation.easeInEaseOut();
    } catch (e) {
      setError(mapError(e));
      LayoutAnimation.easeInEaseOut();
    }
  };

  // ---------- Placeholder SSO (inchangé) ----------
  const notImplemented = () =>
    Alert.alert("Bientôt disponible", "Cette fonctionnalité arrive bientôt.");

  // ---------- Dégradé (utilise uniquement les couleurs du thème) ----------
  const Gradient: React.FC<{ style?: any; children?: React.ReactNode; colors?: string[] }> = ({
    style,
    children,
    colors = [COLORS.primary, COLORS.primaryAlt],
  }) => {
    const Component: any = LinearGradient ?? View;
    return (
      <Component
        style={style}
        colors={LinearGradient ? colors : undefined}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {children}
      </Component>
    );
  };

  // Shake transform pour la bannière d’erreur
  const shakeTranslate = errorShake.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: [-6, 0, 6],
  });

  return (
    // Fond global = couleur de thème
    <KeyboardContainer style={{ flex: 1, backgroundColor: COLORS.bg }}>
      {/* Bar clair sur fond clair */}
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* ---------- Header minimaliste ---------- */}
        <View style={styles.headerWrapper}>
          <View style={styles.logoBadge} accessible accessibilityLabel="Logo de l'application">
            <Image
              source={require("../../../../assets/Logos/logo-transparent-png.png")}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
        </View>

        {/* ---------- Card (surface pleine, look sobre) ---------- */}
        <Animated.View
          style={[styles.card, { transform: [{ translateX: shakeTranslate }] }]}
          accessibilityRole="summary"
        >
          {/* Email */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Email</Text>
            <View
              style={[
                styles.inputWrapper,
                emailFocused && styles.inputFocused,
                email.length > 0 && !isEmailValid && styles.inputError,
              ]}
            >
              <Ionicons
                name="mail-outline"
                size={18}
                color={emailFocused ? COLORS.primary : COLORS.textSecondary}
                style={styles.inputIcon}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              />
              <TextInput
                style={styles.input}
                placeholder="user@mail.com"
                placeholderTextColor={COLORS.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                textContentType="emailAddress"
                autoComplete="email"
                importantForAutofill="yes"
                value={email}
                onChangeText={(t) => {
                  setEmail(t);
                  if (error) setError(null);
                }}
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
                returnKeyType="next"
                onSubmitEditing={() => pwdRef.current?.focus()}
                accessibilityLabel="Adresse email"
              />
              {email.length > 0 && isEmailValid && (
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color={COLORS.success}
                  style={styles.trailingIcon}
                  accessibilityLabel="Adresse valide"
                />
              )}
            </View>
            {email.length > 0 && !isEmailValid && (
              <Text style={styles.helperError} accessibilityLiveRegion="polite">
                Format d’email invalide.
              </Text>
            )}
          </View>

          {/* Mot de passe */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Mot de passe</Text>
            <View
              style={[
                styles.inputWrapper,
                pwdFocused && styles.inputFocused,
                motDePasse.length > 0 && !isPwdValid && styles.inputError,
              ]}
            >
              <Ionicons
                name="lock-closed-outline"
                size={18}
                color={pwdFocused ? COLORS.primary : COLORS.textSecondary}
                style={styles.inputIcon}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              />
              <TextInput
                ref={pwdRef}
                style={[styles.input, { paddingRight: 44 }]}
                placeholder="••••••••"
                placeholderTextColor={COLORS.textMuted}
                secureTextEntry={!showPwd}
                value={motDePasse}
                onChangeText={(t) => {
                  setMotDePasse(t);
                  if (error) setError(null);
                }}
                onFocus={() => setPwdFocused(true)}
                onBlur={() => setPwdFocused(false)}
                textContentType="password"
                autoComplete="password"
                returnKeyType="done"
                onSubmitEditing={onSubmit}
                accessibilityLabel="Mot de passe"
              />
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={showPwd ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                onPress={() => setShowPwd((v) => !v)}
                style={styles.eyeBtn}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name={showPwd ? "eye-off" : "eye"} size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
            {motDePasse.length > 0 && !isPwdValid && (
              <Text style={styles.helperError} accessibilityLiveRegion="polite">
                Au moins 6 caractères.
              </Text>
            )}
          </View>

          {/* Erreur globale */}
          {error && (
            <View style={styles.bannerError} accessible accessibilityRole="alert">
              <Ionicons name="alert-circle" size={18} color="#fff" />
              <Text style={styles.bannerErrorText}>{error}</Text>
            </View>
          )}

          {/* CTA principal */}
          <Animated.View style={{ transform: [{ scale: scaleInterpolated }] }}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPressIn={() =>
                Animated.timing(primaryPress, { toValue: 1, duration: 80, useNativeDriver: true }).start()
              }
              onPressOut={() =>
                Animated.timing(primaryPress, { toValue: 0, duration: 120, useNativeDriver: true }).start()
              }
              style={{ borderRadius: 14, overflow: "hidden" }}
              onPress={onSubmit}
              disabled={!canSubmit || loading || cooldown > 0}
              accessibilityRole="button"
              accessibilityLabel="Se connecter"
              accessibilityHint="Se connecter à votre compte"
            >
              <Gradient style={[styles.primaryButton, (!canSubmit || cooldown > 0) && styles.buttonDisabled]}>
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={[styles.buttonText, (!canSubmit || cooldown > 0) && styles.buttonTextDisabled]}>
                    {cooldown > 0 ? `Réessayez dans ${cooldown}s` : "Se connecter"}
                  </Text>
                )}
              </Gradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Liens secondaires */}
          <View style={styles.linksRow}>
            <TouchableOpacity onPress={notImplemented} accessibilityRole="link">
              <Text style={styles.link}>Mot de passe oublié ?</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => authNav.navigate("Register")} accessibilityRole="link">
              <Text style={styles.link}>Créer un compte</Text>
            </TouchableOpacity>
          </View>

          {/* Divider */}
          {SSO_ENABLED ? (
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>ou</Text>
              <View style={styles.dividerLine} />
            </View>
          ) : (
            <View style={{ height: 10 }} />
          )}

          {/* SSO (UI) */}
          {SSO_ENABLED ? (
            <View style={styles.ssoColumn}>
              <TouchableOpacity
                style={styles.ssoGoogle}
                onPress={notImplemented}
                accessibilityRole="button"
                accessibilityLabel="Continuer avec Google"
              >
                <Ionicons name="logo-google" size={20} color="#4285F4" />
                <Text style={styles.ssoText}>Continuer avec Google</Text>
              </TouchableOpacity>

              {/*<TouchableOpacity
                style={styles.ssoApple}
                onPress={notImplemented}
                accessibilityRole="button"
                accessibilityLabel="Continuer avec Apple"
              >
                <Ionicons name="logo-apple" size={20} color="#000" />
                <Text style={styles.ssoText}>Continuer avec Apple</Text>
              </TouchableOpacity>*/}
            </View>
          ) : null}

          {/* Légal */}
          <Text style={styles.legal}>
            En continuant, vous acceptez nos <Text style={styles.legalLink}>Conditions</Text> et notre{" "}
            <Text style={styles.legalLink}>Politique de confidentialité</Text>.
          </Text>
        </Animated.View>
      </ScrollView>
    </KeyboardContainer>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */
/**
 * 🧪 Tous les styles lisent UNIQUEMENT dans COLORS (thème clair).
 * Pas d’autres tokens centralisés (espacements/typos/radius non-thémés).
 *
 * Changement de direction visuelle :
 * - Suppression du "glass" → surfaces pleines et contrastées.
 * - Accent unique indigo/violet, le reste en neutres froids.
 * - Inputs nets (1px), focus clair, coins doux.
 * - Card aéré + ombre très subtile.
 */
const styles = StyleSheet.create({
  // Conteneur scroll
  container: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: COLORS.bg,
    justifyContent: "center",
  },

  // Header minimal
  headerWrapper: {
    marginBottom: 10,
    borderRadius: 20,
    alignItems: "center",
  },

  // Logo
  logoImage: { width: 200, height: 120 },
  logoBadge: {
    alignItems: "center",
    justifyContent: "center",
  },

  // Titre et sous-titre
  title: {
    fontSize: 28,
    color: COLORS.textPrimary,
    marginTop: 12,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 6,
    textAlign: "center",
  },

  // Carte (surface pleine, bord + ombre soft)
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },

  // Formulaire
  formGroup: { marginBottom: 14 },
  label: { color: COLORS.textSecondary, marginBottom: 6, fontWeight: "600", fontSize: 13 },

  // Wrapper d’input
  inputWrapper: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 48,
    alignItems: "center",
    flexDirection: "row",
    paddingHorizontal: 12,
  },

  // Champ texte
  input: {
    flex: 1,
    color: COLORS.textPrimary,
    paddingVertical: 12,
    fontSize: 16,
    fontWeight: "400",
  },
  inputIcon: { marginRight: 8, opacity: 0.9 },
  trailingIcon: { marginLeft: 8 },

  // États focus / erreur
  inputFocused: {
    borderColor: COLORS.primary,
    ...(Platform.OS === "ios"
      ? {
          shadowColor: COLORS.primary,
          shadowOpacity: 0.12,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 },
        }
      : null),
  },
  inputError: { borderColor: COLORS.danger },

  // Message d’aide erreur
  helperError: { marginTop: 6, color: COLORS.danger, fontSize: 12 },

  // Bouton œil (afficher/masquer)
  eyeBtn: {
    position: "absolute",
    right: I18nManager.isRTL ? undefined : 10,
    left: I18nManager.isRTL ? 10 : undefined,
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },

  // Bannière d’erreur (plein, arrondi, contraste)
  bannerError: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.danger,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 4,
    marginBottom: 6,
  },
  bannerErrorText: { color: "#fff", flex: 1 },

  // CTA principal (gradient indigo→violet)
  primaryButton: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  buttonTextDisabled: { color: "rgba(255,255,255,0.9)" },

  // Liens secondaires
  linksRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 10 },
  link: { color: COLORS.info, fontWeight: "600" },

  // Divider (SSO)
  divider: { flexDirection: "row", alignItems: "center", marginVertical: 14 },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.divider },
  dividerText: { marginHorizontal: 10, color: COLORS.textMuted },

  // Boutons SSO (style pilule sobre)
  ssoColumn: {
    width: "100%",
    gap: 12,
  },
  ssoGoogle: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    justifyContent: "center",
    gap: 12,
  },
  ssoApple: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    justifyContent: "center",
    gap: 12,
  },
  ssoText: {
    fontSize: 16,
    color: "#202124",
  },

  // Légal
  legal: { color: COLORS.textSecondary, textAlign: "center", marginTop: 12, fontSize: 12 },
  legalLink: { color: COLORS.info, textDecorationLine: "underline" },
});
