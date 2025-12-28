import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as yup from "yup";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { AuthStackParamList } from "../../../app/navigation/types";

// API
import { register as registerApi } from "../api";

// Constantes
import { PAYS } from "../../geo/countries";
import { getAllNiveaux, getAllPositions } from "../../../shared/utils/userLabels";

// Composants UI partagés
import { AppInput } from "../../../shared/ui/AppInput";
import { AppButton } from "../../../shared/ui/AppButton";
import { KeyboardLayout } from "../../../shared/ui/KeyboardLayout";
import CountryPickerModal from "../components/CountryPickerModal";

// Providers
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";
import { useToast } from "../../../shared/toast/ToastProvider";

/* -------------------------------------------------------------------------- */
/*                                    Types                                   */
/* -------------------------------------------------------------------------- */

type AuthNav = NativeStackNavigationProp<AuthStackParamList>;

import { registerSchema, RegisterFormValues } from "../schemas";

/* -------------------------------------------------------------------------- */
/*                               Composant Register                           */
/* -------------------------------------------------------------------------- */

export default function Register() {
  // --- Hooks & Contextes ---
  const navigation = useNavigation<AuthNav>();
  const { theme, mode } = useTheme();
  const { t } = useTranslation();
  const toast = useToast();
  const styles = useMemo(() => createStyles(theme), [theme]);

  // --- États ---
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [ville, setVille] = useState("");
  const [pays, setPays] = useState<string>("FR");
  const [niveauJeu, setNiveauJeu] = useState<number | null>(null);
  const [positionPreferee, setPositionPreferee] = useState<number | null>(null);

  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof RegisterFormValues, string>>>({});
  const [countryPickerOpen, setCountryPickerOpen] = useState(false);

  // Obtenir les options traduites
  const niveauxOptions = useMemo(() => getAllNiveaux(t), [t]);
  const positionsOptions = useMemo(() => getAllPositions(t), [t]);

  // --- Handlers ---

  const handleRegister = async () => {
    setFieldErrors({});
    setLoading(true);

    try {
      // 1. Validation
      const values = await registerSchema.validate(
        { nom, prenom, email, password, ville, pays, niveauJeu, positionPreferee },
        { abortEarly: false }
      );

      // 2. Appel API
      await registerApi({
        email: values.email,
        password: values.password,
        nom: values.nom,
        prenom: values.prenom,
        pays: values.pays,
        ville: values.ville,
        niveauJeu: values.niveauJeu as any,
        positionPreferee: values.positionPreferee as any,
      });

      toast.showActionToast({
        message: t.auth.register.successTitle,
        type: "success",
        actions: [
          {
            label: "OK",
            onPress: () => navigation.replace("Login"),
            variant: "secondary"
          }
        ]
      });

    } catch (err: any) {
      if (err instanceof yup.ValidationError) {
        const nextErrors: Partial<Record<keyof RegisterFormValues, string>> = {};
        err.inner.forEach((e) => {
          const path = e.path as keyof RegisterFormValues | undefined;
          if (path) nextErrors[path] = e.message;
        });
        setFieldErrors(nextErrors);
        toast.error(t.auth.register.errors.fixForm);
      } else {
        toast.error(t.auth.register.errors.registrationFailed, err?.message ?? t.auth.register.errors.unknownError);
      }
    } finally {
      setLoading(false);
    }
  };

  // --- Render ---

  // Mapping des couleurs pour CountryPickerModal (compatibilité temporaire)
  const modalColors = {
    surface: theme.colors.bg.surface,
    border: theme.colors.border.default,
    textPrimary: theme.colors.text.primary,
    textSecondary: theme.colors.text.secondary,
    textMuted: theme.colors.text.muted,
    primary: theme.colors.accent.default,
    info: theme.colors.status.info,
    danger: theme.colors.status.danger,
  };

  return (
    <KeyboardLayout withScroll contentContainerStyle={styles.container} >

      {/* Profil */}
      <View style={styles.sectionTitleWrapper}>
        <Text style={styles.sectionTitle}>{t.auth.register.sectionProfile}</Text>
      </View>

      {/* Identité */}
      <View style={styles.row}>
        <View style={styles.col}>
          <AppInput
            label={t.auth.register.lastName}
            placeholder={t.auth.register.lastNamePlaceholder}
            value={nom}
            onChangeText={setNom}
            error={fieldErrors.nom}
            autoCapitalize="words"
          />
        </View>
        <View style={styles.col}>
          <AppInput
            label={t.auth.register.firstName}
            placeholder={t.auth.register.firstNamePlaceholder}
            value={prenom}
            onChangeText={setPrenom}
            error={fieldErrors.prenom}
            autoCapitalize="words"
          />
        </View>
      </View>

      <AppInput
        label={t.auth.register.email}
        placeholder={t.auth.register.emailPlaceholder}
        value={email}
        onChangeText={setEmail}
        error={fieldErrors.email}
        leftIcon="mail-outline"
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <AppInput
        label={t.auth.register.password}
        placeholder={t.auth.register.passwordPlaceholder}
        value={password}
        onChangeText={setPassword}
        error={fieldErrors.password}
        leftIcon="lock-closed-outline"
        secureTextEntry
      />
      <Text style={styles.hint}>{t.auth.register.passwordHint}</Text>

      {/* Localisation */}
      <View style={styles.sectionTitleWrapper}>
        <Text style={styles.sectionTitle}>{t.auth.register.sectionLocation}</Text>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>{t.auth.register.country}</Text>
        <TouchableOpacity
          onPress={() => setCountryPickerOpen(true)}
          style={[styles.countryField, !!fieldErrors.pays && styles.countryFieldError]}
        >
          <Ionicons name="earth" size={18} color={theme.colors.text.secondary} style={{ marginRight: 8 }} />
          <Text style={styles.countryFieldText}>
            {PAYS.find((x) => x.code === pays)?.label ?? t.auth.register.selectCountry}
          </Text>
          <Ionicons name="chevron-down" size={18} color={theme.colors.text.secondary} style={{ marginLeft: "auto" }} />
        </TouchableOpacity>
        {!!fieldErrors.pays && <Text style={styles.errorText}>{fieldErrors.pays}</Text>}
      </View>

      <AppInput
        label={t.auth.register.city}
        placeholder={t.auth.register.cityPlaceholder}
        value={ville}
        onChangeText={setVille}
        error={fieldErrors.ville}
        leftIcon="location-outline"
        autoCapitalize="words"
      />

      {/* Profil Foot */}
      <View style={styles.sectionTitleWrapper}>
        <Text style={styles.sectionTitle}>{t.auth.register.sectionPlayer}</Text>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>{t.auth.register.skillLevel}</Text>
        <View style={styles.segmentRow}>
          {niveauxOptions.map((niveau) => {
            const isActive = niveauJeu === niveau.id;
            return (
              <TouchableOpacity
                key={niveau.id}
                style={[styles.segment, isActive && styles.segmentActive]}
                onPress={() => setNiveauJeu(niveau.id)}
              >
                <Text style={[styles.segmentText, isActive && styles.segmentTextActive]}>{niveau.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {!!fieldErrors.niveauJeu && <Text style={styles.errorText}>{fieldErrors.niveauJeu}</Text>}
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>{t.auth.register.preferredPosition}</Text>
        <View style={styles.grid}>
          {positionsOptions.map((position) => {
            const isActive = positionPreferee === position.id;
            return (
              <TouchableOpacity
                key={position.id}
                style={[styles.chip, isActive && styles.chipActive]}
                onPress={() => setPositionPreferee(position.id)}
              >
                <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{position.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {!!fieldErrors.positionPreferee && <Text style={styles.errorText}>{fieldErrors.positionPreferee}</Text>}
      </View>

      {/* Actions */}
      <AppButton
        title={t.auth.register.createAccountButton}
        onPress={handleRegister}
        loading={loading}
        style={styles.submitButton}
      />

      <CountryPickerModal
        visible={countryPickerOpen}
        onClose={() => setCountryPickerOpen(false)}
        countries={PAYS}
        value={pays}
        onSelect={(code) => {
          setPays(code);
          setCountryPickerOpen(false);
        }}
        COLORS={modalColors}
      />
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
    paddingBottom: 100,
    backgroundColor: theme.colors.bg.surface,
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
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.text.secondary,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  col: {
    flex: 1,
  },
  hint: {
    color: theme.colors.text.secondary,
    fontSize: 12,
    marginTop: -10,
    marginBottom: 16,
    marginLeft: 4,
  },
  sectionTitleWrapper: {
    marginTop: 8,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.default,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.accent.default,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    color: theme.colors.text.secondary,
    marginBottom: 8,
    fontWeight: "600",
    fontSize: 13,
  },
  countryField: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.bg.elevated,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 48,
  },
  countryFieldError: {
    borderColor: theme.colors.status.danger,
  },
  countryFieldText: {
    color: theme.colors.text.primary,
    fontSize: 14,
    flex: 1,
  },
  errorText: {
    marginTop: 6,
    color: theme.colors.status.danger,
    fontSize: 12,
  },
  // Segments
  segmentRow: {
    flexDirection: "row",
    gap: 10,
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: theme.colors.bg.elevated,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    alignItems: "center",
  },
  segmentActive: {
    backgroundColor: theme.colors.accent.default,
    borderColor: theme.colors.accent.default,
  },
  segmentText: {
    color: theme.colors.text.primary,
    fontWeight: "600",
    fontSize: 13,
  },
  segmentTextActive: {
    color: theme.colors.text.inverse,
  },
  // Chips
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: theme.colors.bg.elevated,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },
  chipActive: {
    backgroundColor: theme.colors.accent.default,
    borderColor: theme.colors.accent.default,
  },
  chipText: {
    color: theme.colors.text.primary,
    fontWeight: "600",
    fontSize: 13,
  },
  chipTextActive: {
    color: theme.colors.text.inverse,
  },
  submitButton: {
    marginTop: 24,
  },
  link: {
    color: theme.colors.status.info,
    textAlign: "center",
    marginTop: 16,
    fontWeight: "600",
    fontSize: 14,
  },
});
