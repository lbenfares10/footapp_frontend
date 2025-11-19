import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  StatusBar,
  I18nManager,
  Platform,
  Animated,
  Easing,
  LayoutAnimation,
  Image,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as SecureStore from "expo-secure-store";
import * as yup from "yup";

import type { AuthStackParamList } from "../../../app/navigation/types";
import { useAuth } from "../provider/AuthProvider";
import GoogleSignInButton from "../components/GoogleSignInButton";
import { requestPasswordReset } from "../api";
import { KeyboardLayout } from "../../../shared/ui/KeyboardLayout";
import { COLORS } from "../../../shared/styles/colors";

/* -------------------------------------------------------------------------- */
/*                                    Types                                   */
/* -------------------------------------------------------------------------- */

type AuthNav = NativeStackNavigationProp<AuthStackParamList>;

/* -------------------------------------------------------------------------- */
/*                                 Constantes                                 */
/* -------------------------------------------------------------------------- */

/**
 * Clé utilisée pour mémoriser le dernier email de connexion
 * dans le stockage sécurisé (SecureStore).
 */
const EMAIL_KEY = "last_email_login";

/* -------------------------------------------------------------------------- */
/*                               Composant Login                              */
/* -------------------------------------------------------------------------- */

/**
 * Écran de connexion :
 * - Authentification email / mot de passe
 * - Gestion d’un cooldown anti-spam sur la soumission
 * - Message d’erreur animé (shake)
 * - SSO via Google
 */
export default function Login() {
  // Accès à la navigation
  const authNav = useNavigation<AuthNav>();

  // Accès au contexte d’authentification
  const { signIn } = useAuth();

  // Référence vers le champ mot de passe pour y passer le focus depuis l’email.
  const pwdRef = useRef<TextInput>(null);

  /* ------------------------------- State UI -------------------------------- */

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState< Partial<Record<keyof LoginFormValues, string>> >({});


  const [loading, setLoading] = useState(false); // état de soumission
  const [showPwd, setShowPwd] = useState(false); // affichage / masquage du mot de passe
  const [error, setError] = useState<string | null>(null); // message d’erreur global
  const [cooldown, setCooldown] = useState(0); // anti-spam sur le bouton de connexion

  // États de focus pour styliser les champs (bordure, icône, etc.)
  const [emailFocused, setEmailFocused] = useState(false);
  const [pwdFocused, setPwdFocused] = useState(false);

  /* ------------------------------ Animations ------------------------------- */

  // Valeur animée pour l’effet de "shake" sur la carte en cas d’erreur.
  const errorShake = useRef(new Animated.Value(0)).current;

  // Valeur animée pour un léger scale sur le bouton principal lors du press.
  const primaryPress = useRef(new Animated.Value(0)).current;

  /* -------------------------------------------------------------------------- */
  /*                      Pré-remplissage de l’email mémorisé                   */
  /* -------------------------------------------------------------------------- */

  useEffect(() => {
    (async () => {
      try {
        const saved = await SecureStore.getItemAsync(EMAIL_KEY);
        if (saved) setEmail(saved);
      } catch {
        // Silencieux : échec de lecture non bloquant pour l’écran de login.
      }
    })();
  }, []);

  /* -------------------------------------------------------------------------- */
  /*                              Cooldown anti-spam                            */
  /* -------------------------------------------------------------------------- */

  useEffect(() => {
    if (!cooldown) return;

    // Décrémente le cooldown chaque seconde jusqu’à 0.
    const id = setInterval(
      () => setCooldown((c) => Math.max(0, c - 1)),
      1000
    );

    return () => clearInterval(id);
  }, [cooldown]);

  /* -------------------------------------------------------------------------- */
  /*                                Validation                                  */
  /* -------------------------------------------------------------------------- */

  const onEmailChange = (text: string) => {
    setEmail(text);
    if (error) setError(null);

    // Validation Yup du champ email uniquement
    if (text.length === 0) {
      setFieldErrors((prev) => ({ ...prev, email: undefined }));
    } else {
      try {
        loginSchema.validateSyncAt("email", { email: text, password });
        setFieldErrors((prev) => ({ ...prev, email: undefined }));
      } catch (e) {
        setFieldErrors((prev) => ({
          ...prev,
          email: (e as yup.ValidationError).message,
        }));
      }
    }
  };

  const onPasswordChange = (text: string) => {
    setPassword(text);
    if (error) setError(null);

    if (text.length === 0) {
      setFieldErrors((prev) => ({ ...prev, password: undefined }));
    } else {
      try {
        loginSchema.validateSyncAt("password", { email, password: text });
        setFieldErrors((prev) => ({ ...prev, password: undefined }));
      } catch (e) {
        setFieldErrors((prev) => ({
          ...prev,
          password: (e as yup.ValidationError).message,
        }));
      }
    }
  };

  const loginSchema = yup.object({
    email: yup
      .string()
      .trim()
      .lowercase()
      .email("Format d’email invalide.")
      .required("L’email est requis."),
    password: yup
      .string()
      .trim()
      .min(8, "Au moins 8 caractères.")
      .max(128, "Le mot de passe est trop long.")
      .matches(/[0-9]/, "Doit contenir au moins un chiffre.")
      .matches(/[A-Za-z]/, "Doit contenir au moins une lettre.")
      .required("Le mot de passe est requis."),
  });

  type LoginFormValues = yup.InferType<typeof loginSchema>;

  // Le formulaire est soumis seulement si le schéma Yup est OK
  const canSubmit =
    loginSchema.isValidSync({ email, password }) &&
    !loading &&
    cooldown === 0;

  /* -------------------------------------------------------------------------- */
  /*                        Mapping d’erreurs backend → UI                      */
  /* -------------------------------------------------------------------------- */

  /**
   * Normalise un objet d’erreur quelconque en message lisible pour l’utilisateur.
   * On ne s’expose pas les messages bruts du backend dans l’UI.
   */
  const mapError = (e: unknown): string => {
    const msg =
      (typeof e === "object" &&
        e &&
        "message" in (e as any) &&
        (e as any).message) ||
      String(e ?? "");

    if (/network|timeout|timed out/i.test(msg)) {
      return "Problème réseau. Réessayez.";
    }
    if (/401|invalid|credentials|password/i.test(msg)) {
      return "Identifiants invalides.";
    }
    return "Une erreur est survenue. Réessayez.";
  };

  /* -------------------------------------------------------------------------- */
  /*                           Helpers d’animations                             */
  /* -------------------------------------------------------------------------- */

  /**
   * Lance une animation de "shake" latéral
   * utilisée pour mettre en avant les erreurs.
   */
  const triggerShake = () => {
    errorShake.setValue(0);
    Animated.sequence([
      Animated.timing(errorShake, {
        toValue: 1,
        duration: 80,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      Animated.timing(errorShake, {
        toValue: -1,
        duration: 80,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      Animated.timing(errorShake, {
        toValue: 1,
        duration: 80,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      Animated.timing(errorShake, {
        toValue: 0,
        duration: 80,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // Interpolation pour l’effet de "press" sur le bouton principal.
  const scaleInterpolated = primaryPress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.98],
  });

  /* -------------------------------------------------------------------------- */
  /*                              Handler : submit                              */
  /* -------------------------------------------------------------------------- */

  /**
   * Gestionnaire de soumission de formulaire :
   * - Vérifie les champs
   * - Appelle signIn avec un timeout défensif
   * - Stocke l’email si succès
   * - Gère les erreurs (UI + cooldown)
   */
  const onSubmit = async () => {
    setError(null);

    // Validation complète via Yup avant l'appel API
    try {
      const values = await loginSchema.validate(
        { email, password },
        { abortEarly: false }
      );

      // Si on arrive ici, tout est OK côté validation
      setFieldErrors({}); // reset des erreurs de champ

      try {
        setLoading(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});

        const controller = new AbortController();
        const t = setTimeout(() => controller.abort(), 10000);

        await signIn(values.email.trim(), values.password, {
          signal: controller.signal,
        } as any);

        clearTimeout(t);

        await SecureStore.setItemAsync(EMAIL_KEY, values.email.trim());

        Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        ).catch(() => {});
      } catch (e) {
        const m = mapError(e);
        setError(m);
        LayoutAnimation.easeInEaseOut();
        triggerShake();
        setCooldown(2);
        Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Error
        ).catch(() => {});
      } finally {
        setLoading(false);
      }
    } catch (err) {
      // Erreurs de validation Yup (front)
      if (err instanceof yup.ValidationError) {
        const nextErrors: Partial<Record<keyof LoginFormValues, string>> = {};

        // inner contient les erreurs pour chaque champ
        err.inner.forEach((e) => {
          const path = e.path as keyof LoginFormValues | undefined;
          if (path && !nextErrors[path]) {
            nextErrors[path] = e.message;
          }
        });

        setFieldErrors(nextErrors);
        setError("Veuillez corriger les erreurs dans le formulaire.");
        LayoutAnimation.easeInEaseOut();
        triggerShake();
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        return;
      }

      // Si ce n'est pas une erreur Yup, on affiche un message générique
      setError("Une erreur est survenue. Réessayez.");
      LayoutAnimation.easeInEaseOut();
      triggerShake();
    }
  };


  /* -------------------------------------------------------------------------- */
  /*                        Handler : mot de passe oublié                        */
  /* -------------------------------------------------------------------------- */

  /**
   * Envoie la demande de réinitialisation de mot de passe si l’email est valide,
   * puis redirige vers l’écran ResetPassword avec l’email pré-rempli.
   */
  const onForgotPwd = async () => {
    setError(null);

    try {
      // On valide uniquement le champ email avec Yup
      loginSchema.validateSyncAt("email", { email, password });

      await requestPasswordReset(email.trim());

      LayoutAnimation.easeInEaseOut();
      authNav.navigate("ResetPassword", { email: email.trim() });
    } catch (e) {
      if (e instanceof yup.ValidationError) {
        setFieldErrors((prev) => ({ ...prev, email: e.message }));
        setError("Entrez un email valide pour recevoir un lien de réinitialisation.");
      } else {
        setError(mapError(e));
      }
      LayoutAnimation.easeInEaseOut();
      triggerShake();
    }
  };


  /* -------------------------------------------------------------------------- */
  /*                            Valeurs dérivées UI                             */
  /* -------------------------------------------------------------------------- */

  // Translation horizontale utilisée pour le "shake" de la carte d’erreur.
  const shakeTranslate = errorShake.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: [-6, 0, 6],
  });

  /* -------------------------------------------------------------------------- */
  /*                                   Render                                   */
  /* -------------------------------------------------------------------------- */

  return (
    <KeyboardLayout withScroll contentContainerStyle={styles.container}>
      {/* StatusBar adaptée à un fond clair */}
      <StatusBar barStyle="dark-content" />

      {/* Header avec logo uniquement (look minimaliste) */}
      <View style={styles.headerWrapper}>
        <View
          style={styles.logoBadge}
          accessible
          accessibilityLabel="Logo de l'application"
        >
          <Image
            source={require("../../../../assets/Logos/logo-transparent-png.png")}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>
      </View>

      {/* Carte principale : formulaire + actions secondaires */}
      <Animated.View
        style={[styles.card, { transform: [{ translateX: shakeTranslate }] }]}
        accessibilityRole="summary"
      >
        {/* ----------------------------- Champ Email ----------------------------- */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Email</Text>

          <View
            style={[
              styles.inputWrapper,
              emailFocused && styles.inputFocused,
              email.length > 0 && fieldErrors.email && styles.inputError,
            ]}
          >
            {/* Icône Email à gauche (décorative) */}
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
              onChangeText={onEmailChange}
              onFocus={() => setEmailFocused(true)}
              onBlur={() => setEmailFocused(false)}
              returnKeyType="next"
              onSubmitEditing={() => pwdRef.current?.focus()}
              accessibilityLabel="Adresse email"
            />

            {/* Icône de validation si l’email est correct */}
            {email.length > 0 && !fieldErrors.email && (
              <Ionicons
                name="checkmark-circle"
                size={18}
                color={COLORS.success}
                style={styles.trailingIcon}
                accessibilityLabel="Adresse valide"
              />
            )}
          </View>

          {/* Message d’aide pour le format email */}
          {fieldErrors.email && (
            <Text style={styles.helperError} accessibilityLiveRegion="polite">
              {fieldErrors.email}
            </Text>
          )}
        </View>

        {/* --------------------------- Champ Mot de passe ------------------------ */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Mot de passe</Text>

          <View
            style={[
              styles.inputWrapper,
              pwdFocused && styles.inputFocused,
              password.length > 0 && fieldErrors.password && styles.inputError,
            ]}
          >
            {/* Icône cadenas à gauche (décorative) */}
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
              style={[styles.input, { paddingRight: 44 }]} // padding pour l’icône œil
              placeholder="••••••••"
              placeholderTextColor={COLORS.textMuted}
              secureTextEntry={!showPwd}
              value={password}
              onChangeText={onPasswordChange}
              onFocus={() => setPwdFocused(true)}
              onBlur={() => setPwdFocused(false)}
              textContentType="password"
              autoComplete="password"
              returnKeyType="done"
              onSubmitEditing={onSubmit}
              accessibilityLabel="Mot de passe"
            />

            {/* Bouton œil : afficher / masquer le mot de passe */}
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={
                showPwd ? "Masquer le mot de passe" : "Afficher le mot de passe"
              }
              onPress={() => setShowPwd((v) => !v)}
              style={styles.eyeBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons
                name={showPwd ? "eye-off" : "eye"}
                size={20}
                color={COLORS.textSecondary}
              />
            </TouchableOpacity>
          </View>

          {/* Message d’aide pour la longueur du mot de passe */}
          {fieldErrors.password && (
            <Text style={styles.helperError} accessibilityLiveRegion="polite">
              {fieldErrors.password}
            </Text>
          )}
        </View>

        {/* ----------------------------- Erreur globale -------------------------- */}
        {error && (
          <View
            style={styles.bannerError}
            accessible
            accessibilityRole="alert"
          >
            <Ionicons name="alert-circle" size={18} color="#fff" />
            <Text style={styles.bannerErrorText}>{error}</Text>
          </View>
        )}

        {/* ----------------------------- CTA principal --------------------------- */}
        <Animated.View style={{ transform: [{ scale: scaleInterpolated }] }}>
          <TouchableOpacity
            activeOpacity={0.9}
            onPressIn={() =>
              Animated.timing(primaryPress, {
                toValue: 1,
                duration: 80,
                useNativeDriver: true,
              }).start()
            }
            onPressOut={() =>
              Animated.timing(primaryPress, {
                toValue: 0,
                duration: 120,
                useNativeDriver: true,
              }).start()
            }
            style={{ borderRadius: 14, overflow: "hidden" }}
            onPress={onSubmit}
            disabled={!canSubmit || loading || cooldown > 0}
            accessibilityRole="button"
            accessibilityLabel="Se connecter"
            accessibilityHint="Se connecter à votre compte"
          >
            <View
              style={[
                styles.primaryButton,
                (!canSubmit || cooldown > 0) && styles.buttonDisabled,
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text
                  style={[
                    styles.buttonText,
                    (!canSubmit || cooldown > 0) && styles.buttonTextDisabled,
                  ]}
                >
                  {cooldown > 0
                    ? `Réessayez dans ${cooldown}s`
                    : "Se connecter"}
                </Text>
              )}
            </View>
          </TouchableOpacity>
        </Animated.View>

        {/* ------------------------- Liens secondaires -------------------------- */}
        <View style={styles.linksRow}>
          <TouchableOpacity onPress={onForgotPwd} accessibilityRole="link">
            <Text style={styles.link}>Mot de passe oublié ?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => authNav.navigate("Register")}
            accessibilityRole="link"
          >
            <Text style={styles.link}>Créer un compte</Text>
          </TouchableOpacity>
        </View>

        {/* ------------------------------- Divider SSO -------------------------- */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>ou</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* ----------------------------- SSO Google ----------------------------- */}
        <GoogleSignInButton />

        {/* ------------------------------- Légal -------------------------------- */}
        <Text style={styles.legal}>
          En continuant, vous acceptez nos{" "}
          <Text style={styles.legalLink}>Conditions</Text> et notre{" "}
          <Text style={styles.legalLink}>Politique de confidentialité</Text>.
        </Text>
      </Animated.View>
    </KeyboardLayout>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

/**
 * Tous les styles lisent UNIQUEMENT dans COLORS (thème clair).
 * On centralise ainsi la couleur, mais on laisse les espacements / typo inline.
 */
const styles = StyleSheet.create({
  // Conteneur principal (scrollable via KeyboardLayout.withScroll)
  container: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: COLORS.bg,
    justifyContent: "center",
  },

  // Header avec le logo
  headerWrapper: {
    marginBottom: 10,
    borderRadius: 20,
    alignItems: "center",
  },

  logoImage: { width: 200, height: 120 },
  logoBadge: {
    alignItems: "center",
    justifyContent: "center",
  },

  // Carte contenant le formulaire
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

  // Groupes de champs
  formGroup: { marginBottom: 14 },
  label: { color: COLORS.textSecondary, marginBottom: 6, fontWeight: "600", fontSize: 13 },

  // Wrapper d’input (icône + champ + trailing icon)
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

  // Message d’erreur sous un champ
  helperError: { marginTop: 6, color: COLORS.danger, fontSize: 12 },

  // Bouton pour afficher / masquer le mot de passe
  eyeBtn: {
    position: "absolute",
    right: I18nManager.isRTL ? undefined : 10,
    left: I18nManager.isRTL ? 10 : undefined,
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },

  // Bannière d’erreur globale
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

  // Bouton principal "Se connecter"
  primaryButton: {
    backgroundColor: COLORS.primary,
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

  // Divider SSO
  divider: { flexDirection: "row", alignItems: "center", marginVertical: 14 },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.divider },
  dividerText: { marginHorizontal: 10, color: COLORS.textMuted },

  // Légal
  legal: { color: COLORS.textSecondary, textAlign: "center", marginTop: 12, fontSize: 12 },
  legalLink: { color: COLORS.info, textDecorationLine: "underline" },
});
