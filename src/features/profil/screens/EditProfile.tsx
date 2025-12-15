import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../../../shared/theme/provider';
import { useTranslation } from '../../../shared/locales/provider';
import { useAuth } from '../../auth/provider/AuthProvider';
import type { Theme } from '../../../shared/theme/types';
import { AppInput } from '../../../shared/ui/AppInput';
import { AppButton } from '../../../shared/ui/AppButton';
import { KeyboardLayout } from '../../../shared/ui/KeyboardLayout';
import CountryPickerModal from '../../auth/components/CountryPickerModal';
import { PAYS } from '../../geo/countries';
import { updateUserAPI } from '../api';
import { getAllNiveaux, getAllPositions } from '../../../shared/utils/userLabels';
import { useToast } from '../../../shared/toast/ToastProvider';

export default function EditProfile() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { t } = useTranslation();
  const toast = useToast();
  const { user, updateUser, signOut } = useAuth();
  const styles = useMemo(() => createStyles(theme), [theme]);

  // États locaux pour le formulaire
  const [nom, setNom] = useState(user?.nom || '');
  const [prenom, setPrenom] = useState(user?.prenom || '');
  const [ville, setVille] = useState(user?.ville || '');
  const [pays, setPays] = useState(user?.pays || 'FR');
  const [niveauJeu, setNiveauJeu] = useState<number | null>(user?.niveauJeu || null);
  const [positionPreferee, setPositionPreferee] = useState<number | null>(user?.positionPreferee || null);

  const [loading, setLoading] = useState(false);
  const [countryPickerOpen, setCountryPickerOpen] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Obtenir les options traduites
  const niveauxOptions = useMemo(() => getAllNiveaux(t), [t]);
  const positionsOptions = useMemo(() => getAllPositions(t), [t]);

  const handleSave = async () => {
    setFieldErrors({});

    // Validation simple
    const errors: Record<string, string> = {};
    if (!nom.trim()) errors.nom = t.profil.editProfile.errors.lastNameRequired;
    if (!prenom.trim()) errors.prenom = t.profil.editProfile.errors.firstNameRequired;
    if (!ville.trim()) errors.ville = t.profil.editProfile.errors.cityRequired;
    if (!pays.trim()) errors.pays = t.profil.editProfile.errors.countryRequired;
    if (!niveauJeu) errors.niveauJeu = t.profil.editProfile.errors.skillLevelRequired;
    if (!positionPreferee) errors.positionPreferee = t.profil.editProfile.errors.positionRequired;

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      toast.error(t.profil.editProfile.errors.fillAllFields);
      return;
    }

    setLoading(true);
    try {
      const patch = {
        email: user?.email,
        nom: nom.trim(),
        prenom: prenom.trim(),
        pays: pays.trim(),
        ville: ville.trim(),
        niveauJeu: niveauJeu as any,
        positionPreferee: positionPreferee as any,
      };

      const updatedUser = await updateUserAPI(user!.id, patch);
      updateUser(updatedUser);

      Alert.alert(t.profil.editProfile.successTitle, t.profil.editProfile.successMessage, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      console.error('Update error:', error);
      if (error?.response?.status === 403) {
        Alert.alert(t.profil.editProfile.sessionExpired, t.profil.editProfile.sessionExpiredMessage, [
          { text: 'OK', onPress: signOut },
        ]);
      } else {
        toast.error(error?.message || t.profil.editProfile.errors.updateFailed);
      }
    } finally {
      setLoading(false);
    }
  };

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

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>{t.profil.editProfile.loading}</Text>
      </View>
    );
  }

  return (
    <KeyboardLayout withScroll contentContainerStyle={styles.container}>
      {/* Identité */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t.profil.editProfile.sectionIdentity}</Text>
        <View style={styles.row}>
          <View style={styles.col}>
            <AppInput
              label={t.profil.editProfile.lastName}
              placeholder={t.profil.editProfile.lastNamePlaceholder}
              value={nom}
              onChangeText={setNom}
              error={fieldErrors.nom}
              autoCapitalize="words"
            />
          </View>
          <View style={styles.col}>
            <AppInput
              label={t.profil.editProfile.firstName}
              placeholder={t.profil.editProfile.firstNamePlaceholder}
              value={prenom}
              onChangeText={setPrenom}
              error={fieldErrors.prenom}
              autoCapitalize="words"
            />
          </View>
        </View>
      </View>

      {/* Localisation */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t.profil.editProfile.sectionLocation}</Text>

        <View style={styles.formGroup}>
          <Text style={styles.label}>{t.profil.editProfile.country}</Text>
          <TouchableOpacity
            onPress={() => setCountryPickerOpen(true)}
            style={[styles.countryField, !!fieldErrors.pays && styles.countryFieldError]}
          >
            <Ionicons name="earth" size={18} color={theme.colors.text.secondary} style={{ marginRight: 8 }} />
            <Text style={styles.countryFieldText}>
              {PAYS.find((x) => x.code === pays)?.label || t.profil.editProfile.selectCountry}
            </Text>
            <Ionicons name="chevron-down" size={18} color={theme.colors.text.secondary} style={{ marginLeft: 'auto' }} />
          </TouchableOpacity>
          {!!fieldErrors.pays && <Text style={styles.errorText}>{fieldErrors.pays}</Text>}
        </View>

        <AppInput
          label={t.profil.editProfile.city}
          placeholder={t.profil.editProfile.cityPlaceholder}
          value={ville}
          onChangeText={setVille}
          error={fieldErrors.ville}
          leftIcon="location-outline"
          autoCapitalize="words"
        />
      </View>

      {/* Profil Joueur */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t.profil.editProfile.sectionPlayer}</Text>

        <View style={styles.formGroup}>
          <Text style={styles.label}>{t.profil.editProfile.skillLevel}</Text>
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
          <Text style={styles.label}>{t.profil.editProfile.preferredPosition}</Text>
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
      </View>

      {/* Email (non éditable) */}
      <View style={styles.section}>
        <AppInput
          label={t.profil.editProfile.email}
          value={user.email}
          editable={false}
          leftIcon="mail-outline"
          containerStyle={{ opacity: 0.6 }}
        />
        <Text style={styles.hint}>{t.profil.editProfile.emailHint}</Text>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <AppButton
          title={t.profil.editProfile.saveButton}
          onPress={handleSave}
          loading={loading}
          style={styles.saveButton}
        />
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
          disabled={loading}
        >
          <Text style={styles.cancelText}>{t.profil.editProfile.cancelButton}</Text>
        </TouchableOpacity>
      </View>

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

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.colors.bg.surface,
    },
    loadingText: {
      color: theme.colors.text.secondary,
      fontSize: 16,
    },
    container: {
      flexGrow: 1,
      padding: 24,
      paddingBottom: 150,
      backgroundColor: theme.colors.bg.surface,
    },
    section: {
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.colors.accent.default,
      marginBottom: 16,
      paddingBottom: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border.default,
    },
    row: {
      flexDirection: 'row',
      gap: 12,
    },
    col: {
      flex: 1,
    },
    formGroup: {
      marginBottom: 16,
    },
    label: {
      color: theme.colors.text.secondary,
      marginBottom: 8,
      fontWeight: '600',
      fontSize: 13,
    },
    countryField: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.bg.elevated,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      paddingHorizontal: 12,
      paddingVertical: 14,
      minHeight: 50,
    },
    countryFieldError: {
      borderColor: theme.colors.status.danger,
    },
    countryFieldText: {
      color: theme.colors.text.primary,
      fontSize: 15,
      flex: 1,
    },
    errorText: {
      marginTop: 6,
      color: theme.colors.status.danger,
      fontSize: 12,
    },
    segmentRow: {
      flexDirection: 'row',
      gap: 10,
    },
    segment: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 12,
      backgroundColor: theme.colors.bg.elevated,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      alignItems: 'center',
    },
    segmentActive: {
      backgroundColor: theme.colors.accent.default,
      borderColor: theme.colors.accent.default,
    },
    segmentText: {
      color: theme.colors.text.primary,
      fontWeight: '600',
      fontSize: 13,
    },
    segmentTextActive: {
      color: theme.colors.accent.onAccent,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    chip: {
      paddingVertical: 10,
      paddingHorizontal: 16,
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
      fontWeight: '600',
      fontSize: 13,
    },
    chipTextActive: {
      color: theme.colors.accent.onAccent,
    },
    hint: {
      color: theme.colors.text.muted,
      fontSize: 12,
      marginTop: 4,
      fontStyle: 'italic',
    },
    actions: {
      marginTop: 8,
    },
    saveButton: {
      marginBottom: 12,
    },
    cancelButton: {
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      backgroundColor: theme.colors.bg.elevated,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    cancelText: {
      color: theme.colors.text.secondary,
      fontSize: 16,
      fontWeight: '600',
    },
  });
