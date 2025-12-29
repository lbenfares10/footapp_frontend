import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
} from "react-native";
import * as yup from "yup";
import { useRoute, RouteProp, useNavigation } from "@react-navigation/native";

// API
import { confirmPasswordReset } from "../api";
import { getHttpErrorMessage } from "../../../shared/lib/http";

// Composants UI partagés
import { AppCard } from "../../../shared/ui/AppCard";
import { AppInput } from "../../../shared/ui/AppInput";
import { AppButton } from "../../../shared/ui/AppButton";
import { KeyboardLayout } from "../../../shared/ui/KeyboardLayout";

// Thème & Locale
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import { useToast } from "../../../shared/toast/ToastProvider";

/* -------------------------------------------------------------------------- */
/*                                    Types                                   */
/* -------------------------------------------------------------------------- */

type RouteParams = { ResetPassword: { email?: string } };

import { resetPasswordSchema, ResetFormValues } from "../schemas";

/* -------------------------------------------------------------------------- */
/*                               Composant ResetPassword                      */
/* -------------------------------------------------------------------------- */

export default function ResetPasswordScreen() {
  // --- Hooks & Contextes ---
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RouteParams, "ResetPassword">>();
  const { theme } = useTheme();
  const { t } = useTranslation();
  const toast = useToast();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const emailFromParams = useMemo(() => route.params?.email, [route.params]);

  // --- États ---
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof ResetFormValues, string>>>({});

  // --- Handlers ---

  const handleSubmit = async () => {
    setFieldErrors({});
    setLoading(true);

    try {
      // 1. Validation
      const values = await resetPasswordSchema.validate(
        { token, password, confirmPassword },
        { abortEarly: false }
      );

      if (!emailFromParams) {
        toast.error(t.auth.resetPassword.errors.emailMissing);
        return;
      }

      // 2. Appel API
      await confirmPasswordReset(emailFromParams, values.token, values.password);

      toast.showActionToast({
        message: t.auth.resetPassword.successTitle,
        type: "success",
        actions: [
          {
            label: "OK",
            onPress: () => navigation.goBack(),
            variant: "secondary"
          }
        ]
      })

    } catch (err: any) {
      if (err instanceof yup.ValidationError) {
        const nextErrors: Partial<Record<keyof ResetFormValues, string>> = {};
        err.inner.forEach((e) => {
          const path = e.path as keyof ResetFormValues | undefined;
          if (path) nextErrors[path] = e.message;
        });
        setFieldErrors(nextErrors);
        toast.error(t.auth.resetPassword.errors.fixForm);
      } else {
        toast.error(getHttpErrorMessage(err));
      }
    } finally {
      setLoading(false);
    }
  };

  // --- Render ---

  return (
    <KeyboardLayout withScroll contentContainerStyle={styles.container}>

      <View style={styles.header}>
        <Text style={styles.title}>{t.auth.resetPassword.title}</Text>
        <Text style={styles.subtitle}>
          {t.auth.resetPassword.subtitle}
        </Text>
      </View>

      <AppCard style={styles.cardContent}>

        <AppInput
          label={t.auth.resetPassword.codeLabel}
          placeholder={t.auth.resetPassword.codePlaceholder}
          value={token}
          onChangeText={setToken}
          error={fieldErrors.token}
          autoCapitalize="none"
          leftIcon="key-outline"
        />

        <AppInput
          label={t.auth.resetPassword.newPassword}
          placeholder={t.auth.resetPassword.newPasswordPlaceholder}
          value={password}
          onChangeText={setPassword}
          error={fieldErrors.password}
          leftIcon="lock-closed-outline"
          secureTextEntry
        />

        <AppInput
          label={t.auth.resetPassword.confirmPassword}
          placeholder={t.auth.resetPassword.confirmPasswordPlaceholder}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          error={fieldErrors.confirmPassword}
          leftIcon="lock-closed-outline"
          secureTextEntry
        />
        <Text style={styles.hint}>{t.auth.resetPassword.passwordHint}</Text>

        <AppButton
          title={t.auth.resetPassword.validateButton}
          onPress={handleSubmit}
          loading={loading}
          style={styles.submitButton}
        />

      </AppCard>
    </KeyboardLayout>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const createStyles = (theme: Theme) => StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: theme.colors.bg.surface,
    justifyContent: "center",
  },
  header: {
    marginBottom: 24,
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: theme.colors.text.primary,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: theme.colors.text.secondary,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  cardContent: {
    padding: 20,
  },
  hint: {
    color: theme.colors.text.secondary,
    fontSize: 12,
    marginTop: -10,
    marginBottom: 16,
    marginLeft: 4,
  },
  submitButton: {
    marginTop: 8,
  },
});
