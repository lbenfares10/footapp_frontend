import React, { useState, useCallback, useMemo, useEffect } from "react";
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  Switch,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView,
  Modal,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";

// API
import { createMatch, CreateMatchBody, updateMatch, UpdateMatchBody } from "../api";

// DTO
import { Terrain } from "../../../data/dto/Terrain";

// Provider
import { useAuth } from "../../auth/provider/AuthProvider";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";
import type { Theme } from "../../../shared/theme/types";

// Utils
import { formatDateTimeForDisplay } from "../../../shared/utils/date";
import { SUPPORTED_CURRENCIES } from "../../../shared/utils/supportedCurrencies";
// UI
import { AppCard } from "../../../shared/ui/AppCard";
import { useToast } from "../../../shared/toast/ToastProvider";
import { EditMatchParams } from "../../../data/types/EditMatchParams";

/* -------------------------------------------------------------------------- */
/*                               Types                                       */
/* -------------------------------------------------------------------------- */

/**
 * Props du composant MatchForm
 */
type Props = {
  /** Données du match initial (optionnel) */
  initialMatch?: EditMatchParams;
  /** Données du terrain sélectionné sur la carte */
  terrainData: Omit<Terrain, 'id'>;
  /** Callback appelé après soumission réussie du formulaire */
  onSuccess: () => void;
  /** Callback appelé quand un champ reçoit le focus (optionnel) */
  onFormFocus?: () => void;
  /** Callback pour mettre à jour la progression du formulaire (optionnel) */
  onProgressUpdate?: (progress: { completed: number; total: number }) => void;
  /** Trigger pour réinitialiser le formulaire */
  resetTrigger?: number;
};

/**
 * Props du composant CardHeader (header des sections)
 */
type CardHeaderProps = {
  /** Nom de l'icône Ionicons à afficher */
  icon: string;
  /** Texte à afficher à côté de l'icône */
  text: string;
};

/* -------------------------------------------------------------------------- */
/*                               Constantes                                   */
/* -------------------------------------------------------------------------- */

/**
 * Formats de match disponibles (5v5, 6v6, 7v7, 11v11)
 */
const FORMATS = ["5v5", "6v6", "7v7", "11v11"] as const;

/**
 * Configuration des formats : nombre minimum de joueurs par format
 */
const FORMAT_CONFIG = {
  "5v5": 10,   // 5v5 nécessite minimum 10 joueurs
  "6v6": 12,   // 6v6 nécessite minimum 12 joueurs
  "7v7": 14,   // 7v7 nécessite minimum 14 joueurs
  "11v11": 22, // 11v11 nécessite minimum 22 joueurs
} as const;

/** code de devises les plus courants   */
const QUICK_CURRENCIES = ["EUR", "DH", "USD"];

/* -------------------------------------------------------------------------- */
/*                            Composants Internes                            */
/* -------------------------------------------------------------------------- */

/**
 * CardHeader - Composant d'en-tête pour les sections du formulaire
 *
 * Affiche une icône et un texte stylisés pour identifier chaque section
 * du formulaire de création de match.
 */
const CardHeader: React.FC<CardHeaderProps> = ({ icon, text }) => {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.cardHeaderContainer}>
      <Ionicons name={icon as any} size={20} color={theme.colors.accent.default} />
      <Text style={styles.cardHeaderText}>{text}</Text>
    </View>
  );
};

/* -------------------------------------------------------------------------- */
/*                            Composant Principal                             */
/* -------------------------------------------------------------------------- */

/**
 * MatchForm - Formulaire de création de match de football
 *
 * Formulaire complet permettant à l'utilisateur de créer un nouveau match
 * en configurant tous les aspects nécessaires : terrain, date, format,
 * nombre de joueurs, tarif, équipement, et préférences.
 *
 * Fonctionnalités principales :
 * - Saisie des informations du terrain (ville, nom, adresse)
 * - Sélection de la date et heure du match
 * - Choix du format de jeu (5v5, 6v6, 7v7, 11v11)
 * - Configuration du nombre de joueurs
 * - Gestion du tarif (gratuit/payant)
 * - Configuration de l'équipement (ballon)
 * - Saisie de détails supplémentaires
 * - Paramètres de participation et acceptation automatique
 * - Validation complète avant soumission
 * - Suivi de progression en temps réel
 *
 * @param props - Les propriétés du composant
 * @returns Le composant MatchForm rendu
 */

export default function MatchForm({ terrainData, onSuccess, onFormFocus, onProgressUpdate, initialMatch, resetTrigger }: Props) {
  /* ---------------------------------------------------------------------- */
  /*                           État local                                   */
  /* ---------------------------------------------------------------------- */
  // mode édition
  const isEditMode = !!initialMatch;

  // Informations du terrain
  const [ville, setVille] = useState(isEditMode ? initialMatch.terrain.ville : terrainData.ville);           // Ville du terrain
  const [nomTerrain, setNomTerrain] = useState(isEditMode ? initialMatch.terrain.nom : terrainData.nom);   // Nom du terrain de foot
  const [adresse, setAdresse] = useState(isEditMode ? initialMatch.terrain.adresse : terrainData.adresse);     // Adresse complète

  // Configuration temporelle
  const [date, setDate] = useState(
    isEditMode ? new Date(initialMatch.dateHeure) : new Date()
  );
  const [tempDate, setTempDate] = useState(date);                  // Date temporaire pour iOS
  const [showDate, setShowDate] = useState(false);                 // Affichage du DatePicker iOS

  // Configuration du match
  const [format, setFormat] = useState<"" | "5v5" | "6v6" | "7v7" | "11v11">(
    isEditMode ? initialMatch.format : ""
  ); // Format sélectionné
  const [nbJoueursMax, setNbJoueursMax] = useState(
    isEditMode ? String(initialMatch.nbJoueursMax) : "10"
  );          // Nombre maximum de joueurs

  // Configuration financière
  const [isPaid, setIsPaid] = useState(
    (initialMatch?.prixParPersonne ?? 0) > 0
  ); // Match payant ou gratuit
  const [pricePerPerson, setPricePerPerson] = useState(
    initialMatch?.prixParPersonne && initialMatch.prixParPersonne > 0
      ? String(initialMatch.prixParPersonne)
      : ""
  ); // Prix par personne

  // Devise sélectionnée
  const [currency, setCurrency] = useState(initialMatch?.currency || "EUR");
  const [showCurrencyModal, setShowCurrencyModal] = useState(false); // Modal de sélection de devise

  // Configuration équipement
  const [hasBall, setHasBall] = useState(
    initialMatch?.hasBallon ?? false
  );                   // Créateur a un ballon
  const [needsBallFromPlayers, setNeedsBallFromPlayers] = useState(!initialMatch?.hasBallon); // Demander aux participants

  // Détails supplémentaires
  const [description, setDescription] = useState(initialMatch?.description ?? "");              // Description du match

  // Préférences de participation
  const [autoAccept, setAutoAccept] = useState(initialMatch?.autoAccept ?? true);              // Accepter automatiquement les demandes
  const [participe, setParticipe] = useState(
    isEditMode ? initialMatch.participeCreateur : true
  );                // Créateur participe au match

  // État UI
  const [loading, setLoading] = useState(false);                   // État de chargement lors de soumission

  /* ---------------------------------------------------------------------- */
  /*                           Hooks & Context                             */
  /* ---------------------------------------------------------------------- */

  // Authentification - récupération de l'utilisateur connecté
  const { user } = useAuth();
  const createurId = user?.id; // ID du créateur du match

  // Thème de l'application pour les styles dynamiques
  const { theme } = useTheme();
  const { t, language } = useTranslation();
  const toast = useToast();
  const styles = useMemo(() => createStyles(theme), [theme]);

  /* ---------------------------------------------------------------------- */
  /*                           Callbacks & Logique                         */
  /* ---------------------------------------------------------------------- */

  /**
   * Helper pour obtenir le label de devise selon la langue actuelle
   * @param currency - Objet devise
   * @returns Le label dans la langue appropriée
   */
  const getCurrencyLabel = (currency: typeof SUPPORTED_CURRENCIES[0]) => {
    switch (language) {
      case 'en':
        return currency.labelEn;
      case 'ar':
        return currency.labelAr;
      case 'fr':
      default:
        return currency.labelFr;
    }
  };

  /**
   * Calcule la progression du formulaire en temps réel
   * Comptabilise les sections remplies sur un total de 8 étapes
   *
   * @returns Objet avec le nombre d'étapes complétées et le total
   */
  const calculateProgress = useCallback(() => {
    let completed = 0;
    const total = 8;

    // 1. Terrain (ville, nom, adresse) - requis pour être complet
    if (ville.trim() && nomTerrain.trim() && adresse.trim()) completed++;

    // 2. Date & Heure (toujours considéré comme rempli par défaut)
    completed++;

    // 3. Format - requis pour être complet
    if (format) completed++;

    // 4. Nombre de joueurs (toujours considéré comme rempli par défaut)
    completed++;

    // 5. Prix du terrain (toujours considéré comme rempli - gratuit par défaut)
    completed++;

    // 6. Ballon (toujours considéré comme rempli - demander aux participants par défaut)
    completed++;

    // 7. Description (optionnel, mais on le compte comme rempli)
    completed++;

    // 8. Options (toujours remplies par défaut - auto-accept: true, participe: true)
    completed++;

    return { completed, total };
  }, [ville, nomTerrain, adresse, format]);

  /**
   * Effet qui met à jour la progression du formulaire
   * Se déclenche à chaque changement de valeur dans le formulaire
   * Notifie le composant parent (PublishModal) pour mettre à jour l'affichage
   */
  useEffect(() => {
    if (onProgressUpdate) {
      const progress = calculateProgress();
      onProgressUpdate(progress);
    }
  }, [calculateProgress, onProgressUpdate]);

  /**
   * Effet d'initialisation des données du terrain
   * Synchronise l'état local avec les données reçues en props
   * Se déclenche quand terrainData change (nouveau terrain sélectionné)
   */
  useEffect(() => {
    setVille(terrainData.ville);
    setNomTerrain(terrainData.nom);
    setAdresse(terrainData.adresse);
  }, [terrainData]);

  /**
   * Effet d'initialisation des données du match
   * Synchronise l'état local avec les données reçues en props
   * Se déclenche quand initialMatch change (nouveau match sélectionné)
   */
  useEffect(() => {
    if (!initialMatch) return;

    setVille(initialMatch.terrain.ville);
    setNomTerrain(initialMatch.terrain.nom);
    setAdresse(initialMatch.terrain.adresse);

    setDate(new Date(initialMatch.dateHeure));
    setFormat(initialMatch.format);
    setNbJoueursMax(String(initialMatch.nbJoueursMax));
    setAutoAccept(initialMatch.autoAccept);
    setParticipe(initialMatch.participeCreateur);

    const prix = initialMatch.prixParPersonne ?? 0;
    const paid = prix > 0;
    setIsPaid(paid);
    setPricePerPerson(paid ? String(prix) : "");

    setHasBall(initialMatch.hasBallon);
    setNeedsBallFromPlayers(!initialMatch.hasBallon);
    setCurrency(initialMatch.currency || "EUR");

    setDescription(initialMatch.description ?? "");
  }, [initialMatch]);

  /**
   * Effet de reset du formulaire
   * Se déclenche quand resetTrigger change
   * Comportement différent selon le mode édition
   */
  useEffect(() => {
    if (resetTrigger === undefined) return;

    if (isEditMode && initialMatch) {
      // Mode édition : revenir aux valeurs de initialMatch
      setVille(initialMatch.terrain.ville);
      setNomTerrain(initialMatch.terrain.nom);
      setAdresse(initialMatch.terrain.adresse);

      setDate(new Date(initialMatch.dateHeure));
      setFormat(initialMatch.format);
      setNbJoueursMax(String(initialMatch.nbJoueursMax));
      setAutoAccept(initialMatch.autoAccept);
      setParticipe(initialMatch.participeCreateur);

      const prix = initialMatch.prixParPersonne ?? 0;
      const paid = prix > 0;
      setIsPaid(paid);
      setPricePerPerson(paid ? String(prix) : "");

      setHasBall(initialMatch.hasBallon);
      setNeedsBallFromPlayers(!initialMatch.hasBallon);
      setCurrency(initialMatch.currency || "EUR");

      setDescription(initialMatch.description ?? "");
    } else {
      // Mode création : remettre tout à zéro (ignorer terrainData)
      setVille("");
      setNomTerrain("");
      setAdresse("");

      setDate(new Date());
      setFormat("");
      setNbJoueursMax("10");
      setIsPaid(false);
      setPricePerPerson("");
      setCurrency("EUR");

      setHasBall(false);
      setNeedsBallFromPlayers(true);

      setDescription("");
      setAutoAccept(true);
      setParticipe(true);
    }
  }, [resetTrigger, isEditMode, initialMatch]);

  /**
   * Gestionnaire de changement de format de match
   * Met à jour le format sélectionné et ajuste automatiquement le nombre minimum de joueurs
   *
   * @param selectedFormat - Format choisi ("5v5", "6v6", "7v7", "11v11")
   */
  const handleFormatChange = (selectedFormat: "5v5" | "6v6" | "7v7" | "11v11") => {
    setFormat(selectedFormat);
    // Définit automatiquement le nombre minimum de joueurs pour ce format
    const minPlayers = FORMAT_CONFIG[selectedFormat];
    setNbJoueursMax(minPlayers.toString());
  };

  /**
   * Ouvre le sélecteur de date selon la plateforme
   * iOS : modal intégré, Android : dialogs natifs en séquence (date puis heure)
   */
  const openDate = () => {
    if (Platform.OS === 'ios') {
      // iOS : initialise la date temporaire et ouvre le picker
      setTempDate(date);
      setShowDate(true);
    } else {
      // Android : ouvre d'abord le sélecteur de date
      DateTimePickerAndroid.open({
        value: date,
        mode: "date",
        minimumDate: new Date(), // Impossible de choisir une date passée
        onChange: onPickAndroidDate,
      });
    }
  };

  /**
   * 
   */
  const adjustDate = (selectedDate: any) => {
    // Récupère les composants locaux (l'heure affichée au picker)
    const y = selectedDate.getFullYear();
    const m = selectedDate.getMonth();
    const d = selectedDate.getDate();
    const h = selectedDate.getHours();
    const min = selectedDate.getMinutes();

    // Crée une date qui représente cette heure locale *sans décalage UTC*
    const localToUtc = new Date(Date.UTC(y, m, d, h, min));

    return localToUtc;
  };

  /**
   * Gestionnaire de sélection de date iOS
   * Met à jour la date temporaire sans fermer le picker
   *
   * @param _ - Paramètre ignoré (événement non utilisé)
   * @param selectedDate - Date sélectionnée par l'utilisateur
   */
  const onPickIOS = (_: any, selectedDate?: Date) => {
    if (selectedDate) {
      setTempDate(selectedDate); // Met à jour la date temporaire
    }
  };

  /**
   * Confirme la sélection de date iOS
   * Ferme le picker et valide la date temporaire
   */
  const confirmIOSDate = () => {
    const adjustedDate = adjustDate(tempDate);
    setDate(adjustedDate); // Valide la date temporaire
    setShowDate(false); // Ferme le picker
  };

  /**
   * Gestionnaire de sélection de date Android
   * Après sélection de la date, ouvre automatiquement le sélecteur d'heure
   *
   * @param _ - Paramètre ignoré (événement non utilisé)
   * @param selectedDate - Date sélectionnée par l'utilisateur
   */
  const onPickAndroidDate = (_: any, selectedDate?: Date) => {
    if (selectedDate) {
      // Ouvre le sélecteur d'heure avec la date déjà sélectionnée
      DateTimePickerAndroid.open({
        value: selectedDate,
        mode: "time",
        is24Hour: true, // Format 24h pour la France
        onChange: (_event, selectedTime) => {
          if (selectedTime) {
            // Combine la date et l'heure sélectionnées
            const finalDateTime = new Date(
              selectedDate.getFullYear(),
              selectedDate.getMonth(),
              selectedDate.getDate(),
              selectedTime.getHours(),
              selectedTime.getMinutes()
            );
            const adjustedDate = finalDateTime
            setDate(adjustedDate);
          } else {
            // Si pas d'heure sélectionnée, garde juste la date
            const adjustedDate = selectedDate
            setDate(adjustedDate);
          }
        },
      });
    }
  };

  /**
   * Gestionnaire de sélection de devise
   * Met à jour la devise sélectionnée et ferme la modal
   *
   * @param selectedCurrency - Code de la devise sélectionnée
   */
  const handleCurrencySelect = (selectedCurrency: string) => {
    setCurrency(selectedCurrency);
    setShowCurrencyModal(false);
  };

  /**
   * Fonction de soumission du formulaire
   * Effectue la validation complète, crée le match via l'API, et gère les erreurs
   */
  const submit = useCallback(async () => {
    console.log("MatchForm.submit - Mode édition:", isEditMode);
    console.log("MatchForm.submit - Terrain initial:", initialMatch?.terrain);
    console.log("MatchForm.submit - TerrainData actuel:", terrainData);
    /* ---------------------------------------------------------------------- */
    /*                           Validation                                  */
    /* ---------------------------------------------------------------------- */

    // Validation de la ville
    if (!ville || !ville.trim()) {
      toast.error(t.publish.form.validation.cityRequired);
      return;
    }

    // Validation de l'adresse
    if (!adresse || !adresse.trim()) {
      toast.error(t.publish.form.validation.addressRequired);
      return;
    }

    // Validation du format
    if (!format || !format.trim()) {
      toast.error(t.publish.form.validation.formatRequired);
      return;
    }

    // Validation du nombre de joueurs
    if (!nbJoueursMax) {
      toast.error(t.publish.form.validation.playersRequired);
      return;
    }

    // Validation du nom du terrain
    if (!nomTerrain || !nomTerrain.trim()) {
      toast.error(t.publish.form.validation.terrainNameRequired);
      return;
    }

    // Validation du prix si match payant
    if (isPaid && !pricePerPerson.trim()) {
      toast.error(t.publish.form.validation.priceRequired);
      return;
    }

    if (isPaid && currency.trim().length === 0) {
      toast.error(t.publish.form.validation.currencyRequired);
    }

    // Validation de l'équipement
    if (!hasBall && !needsBallFromPlayers) {
      toast.error(t.publish.form.validation.ballRequired);
      return;
    }

    // Validation des coordonnées du terrain
    if (!terrainData.latitude || !terrainData.longitude) {
      toast.error("Veuillez sélectionner le terrain sur la carte en utilisant le bouton +");
      return;
    }

    /* ---------------------------------------------------------------------- */
    /*                           Soumission                                  */
    /* ---------------------------------------------------------------------- */

    setLoading(true); // Active l'état de chargement

    try {
      // Vérification de l'authentification
      if (createurId == null) {
        throw new Error("Utilisateur non reconnu pour créer le Match.");
      }

      // Formater la date locale sans conversion UTC
      const formatLocalDateTime = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
      };

      // Construction du corps de la requête avec typage strict
      const body: CreateMatchBody = {
        dateHeure: formatLocalDateTime(date), // Envoie l'heure locale choisie directement
        format,
        nbJoueursMax: Number(nbJoueursMax),
        prixParPersonne: isPaid ? Number(pricePerPerson) : 0,
        currency: isPaid ? currency : "EUR",
        hasBallon: hasBall,
        description: description.trim(),
        terrain: {
          nom: nomTerrain.trim() || "Terrain ",
          ville,
          adresse,
          latitude: terrainData.latitude,
          longitude: terrainData.longitude
        },
        autoAccept,
        participe,
      };

      if (isEditMode) {
        console.log("MatchForm.submit - Mise à jour du match avec body:", body);
        const response = await updateMatch(initialMatch.id, body as UpdateMatchBody);
        console.log("MatchForm.submit - Réponse backend updateMatch:", response);
        toast.success(t.publish.form.success.matchUpdated);
      } else {
        console.log("MatchForm.submit - Création du match avec body:", body);
        const response = await createMatch(body);
        console.log("MatchForm.submit - Réponse backend createMatch:", response);
        toast.success(t.publish.form.success.matchCreated);
      }
      onSuccess(); // Callback de succès (fermeture modal, reset, etc.)

    } catch (e: any) {
      // Gestion d'erreur : log et notification utilisateur
      console.error("Erreur:", e);
      toast.error(t.publish.form.errors.generic + (e.message || "Création échouée"));
    } finally {
      // Toujours désactiver le chargement, même en cas d'erreur
      setLoading(false);
    }
  }, [
    // Dépendances pour useCallback - toutes les valeurs utilisées dans la fonction
    ville, adresse, format, nbJoueursMax, isPaid, pricePerPerson, currency,
    hasBall, needsBallFromPlayers, description, date, nomTerrain,
    autoAccept, participe, terrainData, onSuccess, createurId, initialMatch
  ]);

  /* ---------------------------------------------------------------------- */
  /*                           Rendu JSX                                   */
  /* ---------------------------------------------------------------------- */
  return (
    // Gestion du clavier : évite que le clavier cache les champs de saisie
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      {/* ScrollView principal avec gestion des taps sur le clavier */}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={styles.form}
        contentContainerStyle={styles.formContent}
      >
        {/* ------------------------------------------------------------------ */}
        {/*                    Section 1 : Informations Terrain                */}
        {/* ------------------------------------------------------------------ */}
        <AppCard style={styles.card}>
          <CardHeader icon="location" text={t.publish.form.sections.terrain} />

          {/* Champ Ville avec label */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>{t.publish.form.labels.city}</Text>
            <TextInput
              style={styles.input}
              placeholder={t.publish.form.placeholders.city}
              value={ville}
              onChangeText={setVille}
              placeholderTextColor={theme.colors.text.secondary}
              onFocus={onFormFocus}
            />
          </View>

          {/* Champ Nom du terrain avec label */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>{t.publish.form.labels.terrainName}</Text>
            <TextInput
              style={styles.input}
              placeholder={t.publish.form.placeholders.terrainName}
              value={nomTerrain}
              onChangeText={setNomTerrain}
              placeholderTextColor={theme.colors.text.secondary}
              onFocus={onFormFocus}
            />
          </View>

          {/* Champ Adresse avec label */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>{t.publish.form.labels.address}</Text>
            <TextInput
              style={styles.input}
              placeholder={t.publish.form.placeholders.address}
              value={adresse}
              onChangeText={setAdresse}
              placeholderTextColor={theme.colors.text.secondary}
              onFocus={onFormFocus}
            />
          </View>
        </AppCard>

        {/* ------------------------------------------------------------------ */}
        {/*                    Section 2 : Date & Heure                        */}
        {/* ------------------------------------------------------------------ */}
        <AppCard style={styles.card}>
          <CardHeader icon="calendar" text={t.publish.form.sections.dateTime} />

          {/* Bouton pour ouvrir le sélecteur de date */}
          <TouchableOpacity onPress={openDate} style={styles.input}>
            <Text style={styles.value}>
              {formatDateTimeForDisplay(date)}
            </Text>
          </TouchableOpacity>

          {/* DatePicker iOS (affichage inline) */}
          {showDate && Platform.OS === "ios" && (
            <View>
              <DateTimePicker
                value={tempDate}
                mode="datetime"
                onChange={onPickIOS}
                minimumDate={new Date()}
                display="inline"
                accentColor={theme.colors.accent.default}
              />
              {/* Bouton Confirmer */}
              <TouchableOpacity onPress={confirmIOSDate} style={[styles.cta, { marginTop: 12 }]}>
                <Text style={styles.ctaText}>Confirmer</Text>
              </TouchableOpacity>
            </View>
          )}
        </AppCard>

        {/* ------------------------------------------------------------------ */}
        {/*                    Section 3 : Format du match                     */}
        {/* ------------------------------------------------------------------ */}
        <AppCard style={styles.card}>
          <CardHeader icon="people" text={t.publish.form.sections.format} />

          {/* Grille de sélection des formats disponibles */}
          <View style={styles.grid}>
            {FORMATS.map((f) => (
              <TouchableOpacity
                key={f}
                onPress={() => handleFormatChange(f)}
                style={[styles.chip, format === f && styles.chipActive]}
              >
                <Text style={[styles.chipText, format === f && styles.chipTextActive]}>
                  {f}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </AppCard>

        {/* ------------------------------------------------------------------ */}
        {/*                    Section 4 : Nombre de joueurs                   */}
        {/* ------------------------------------------------------------------ */}
        <AppCard style={styles.card}>
          <CardHeader icon="person-add" text={t.publish.form.sections.players} />

          {/* Contrôles pour ajuster le nombre de joueurs */}
          <View style={styles.counterRow}>
            {/* Bouton de décrémentation */}
            <TouchableOpacity
              style={styles.counterButton}
              onPress={() => {
                const num = parseInt(nbJoueursMax) || 0;
                const minPlayers = format ? FORMAT_CONFIG[format] : 10;
                if (num > minPlayers) setNbJoueursMax(String(num - 1));
              }}
            >
              <Text style={styles.counterButtonText}>−</Text>
            </TouchableOpacity>

            {/* Champ de saisie numérique */}
            <TextInput
              style={styles.playerInput}
              keyboardType="number-pad"
              placeholder={t.publish.form.placeholders.players}
              value={nbJoueursMax}
              onChangeText={(text) => {
                const num = parseInt(text) || 0;
                const minPlayers = format ? FORMAT_CONFIG[format] : 10;
                if (num >= minPlayers) setNbJoueursMax(text);
              }}
              placeholderTextColor={theme.colors.text.secondary}
              onFocus={onFormFocus}
            />

            {/* Bouton d'incrémentation */}
            <TouchableOpacity
              style={styles.counterButton}
              onPress={() => {
                const num = parseInt(nbJoueursMax) || 0;
                setNbJoueursMax(String(num + 1));
              }}
            >
              <Text style={styles.counterButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </AppCard>

        {/* ------------------------------------------------------------------ */}
        {/*                    Section 5 : Tarif du match                      */}
        {/* ------------------------------------------------------------------ */}
        <AppCard style={styles.card}>
          <CardHeader icon="cash" text={t.publish.form.sections.pricing} />

          {/* Switch pour basculer entre gratuit et payant */}
          <View style={styles.row}>
            <Text style={styles.label}>{t.publish.form.labels.free}</Text>
            <Switch
              value={!isPaid}
              onValueChange={(val) => setIsPaid(!val)}
              trackColor={{ false: theme.colors.border.default, true: theme.colors.accent.default }}
              thumbColor={theme.colors.accent.onAccent}
            />
          </View>

          {/* Champ de prix et Devise (affiché seulement si match payant) */}
          {isPaid && (
            <View>
              {/* Prix */}
              <View style={{ marginBottom: 12 }}>
                <TextInput
                  style={styles.input}
                  keyboardType="decimal-pad"
                  placeholder={t.publish.form.placeholders.pricePerPerson}
                  value={pricePerPerson}
                  onChangeText={setPricePerPerson}
                  placeholderTextColor={theme.colors.text.secondary}
                  onFocus={onFormFocus}
                />
              </View>

              {/* SÉLECTEUR DE DEVISE */}
              <Text style={[styles.fieldLabel, { marginTop: 8 }]}>Devise</Text>

              {/* 1. Choix rapides (EUR, MAD, USD) */}
              <View style={[styles.grid, { marginBottom: 4 }]}>
                {QUICK_CURRENCIES.map((code) => (
                  <TouchableOpacity
                    key={code}
                    onPress={() => setCurrency(code)}
                    style={[
                      styles.chip,
                      currency === code && styles.chipActive,
                      { paddingVertical: 6, paddingHorizontal: 16 } // Un peu plus petit
                    ]}
                  >
                    <Text style={[styles.chipText, currency === code && styles.chipTextActive]}>
                      {code}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* 2. Liste complète */}
              <TouchableOpacity
                onPress={() => setShowCurrencyModal(true)}
                style={{
                  borderWidth: 1,
                  borderColor: theme.colors.border.default,
                  borderRadius: 10,
                  backgroundColor: theme.colors.bg.surface,
                  padding: 12,
                  marginTop: 4,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <Text style={{ color: theme.colors.text.primary, fontSize: 14 }}>
                  {getCurrencyLabel(SUPPORTED_CURRENCIES.find(c => c.code === currency)!) || currency} ({currency})
                </Text>
                <Ionicons name="chevron-down" size={16} color={theme.colors.text.secondary} />
              </TouchableOpacity>

              {/* Modal de sélection de devise */}
              <Modal
                visible={showCurrencyModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowCurrencyModal(false)}
              >
                <View style={styles.modalOverlay}>
                  <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>{t.publish.form.labels.selectCurrency}</Text>
                      <TouchableOpacity onPress={() => setShowCurrencyModal(false)}>
                        <Ionicons name="close" size={24} color={theme.colors.text.primary} />
                      </TouchableOpacity>
                    </View>
                    <FlatList
                      data={SUPPORTED_CURRENCIES}
                      keyExtractor={(item) => item.code}
                      renderItem={({ item }) => (
                        <TouchableOpacity
                          onPress={() => handleCurrencySelect(item.code)}
                          style={[
                            styles.currencyItem,
                            currency === item.code && styles.currencyItemSelected
                          ]}
                        >
                          <Text style={[
                            styles.currencyItemText,
                            currency === item.code && styles.currencyItemTextSelected
                          ]}>
                            {getCurrencyLabel(item)} ({item.code})
                          </Text>
                          {currency === item.code && (
                            <Ionicons name="checkmark" size={20} color={theme.colors.accent.default} />
                          )}
                        </TouchableOpacity>
                      )}
                      showsVerticalScrollIndicator={false}
                      style={styles.currencyList}
                    />
                  </View>
                </View>
              </Modal>
            </View>
          )}

        </AppCard>

        {/* ------------------------------------------------------------------ */}
        {/*                    Section 6 : Équipement                         */}
        {/* ------------------------------------------------------------------ */}
        <AppCard style={styles.card}>
          <CardHeader icon="football" text={t.publish.form.sections.equipment} />

          {/* Switch pour indiquer si le créateur a un ballon */}
          <View style={styles.row}>
            <Text style={styles.label}>{t.publish.form.labels.haveBall}</Text>
            <Switch
              value={hasBall}
              onValueChange={(value) => {
                setHasBall(value);
                if (value) {
                  setNeedsBallFromPlayers(false);
                } else {
                  setNeedsBallFromPlayers(true);
                }
              }}
              trackColor={{ false: theme.colors.border.default, true: theme.colors.accent.default }}
              thumbColor={theme.colors.accent.onAccent}
            />
          </View>

          {/* Option "Demander aux participants" (affichée si pas de ballon) */}
          {!hasBall && (
            <View style={styles.row}>
              <Text style={styles.label}>{t.publish.form.labels.askPlayers}</Text>
              <Switch
                value={true}
                disabled={true}
                trackColor={{ false: theme.colors.border.default, true: `${theme.colors.accent.default}80` }}
                thumbColor={`${theme.colors.accent.onAccent}80`}
              />
            </View>
          )}
        </AppCard>

        {/* ------------------------------------------------------------------ */}
        {/*                    Section 7 : Détails supplémentaires              */}
        {/* ------------------------------------------------------------------ */}
        <AppCard style={styles.card}>
          <CardHeader icon="information-circle" text={t.publish.form.sections.details} />

          {/* Texte d'aide pour guider l'utilisateur */}
          <Text style={styles.sectionSubtitle}>
            {t.publish.form.placeholders.details}
          </Text>

          {/* Zone de texte multiligne avec compteur de caractères */}
          <TextInput
            style={[styles.input, styles.descriptionInput]}
            value={description}
            onChangeText={setDescription}
            placeholderTextColor={theme.colors.text.secondary}
            onFocus={onFormFocus}
            multiline
            maxLength={500}
            textAlignVertical="top"
          />

          {/* Compteur de caractères */}
          <Text style={styles.charCounter}>
            {description.length}/500
          </Text>
        </AppCard>

        {/* ------------------------------------------------------------------ */}
        {/*                    Section 8 : Préférences                         */}
        {/* ------------------------------------------------------------------ */}
        <AppCard style={styles.card}>
          <CardHeader icon="settings" text={t.publish.form.sections.preferences} />

          {/* Préférence d'acceptation automatique */}
          <View style={styles.row}>
            <Text style={styles.label}>{t.publish.form.labels.autoAccept}</Text>
            <Switch
              value={autoAccept}
              onValueChange={setAutoAccept}
              trackColor={{ false: theme.colors.border.default, true: theme.colors.accent.default }}
              thumbColor={autoAccept ? theme.colors.accent.onAccent : theme.colors.text.secondary}
            />
          </View>

          {/* Préférence de participation du créateur */}
          <View style={styles.row}>
            <Text style={styles.label}>{t.publish.form.labels.participate}</Text>
            <Switch
              value={participe}
              onValueChange={setParticipe}
              trackColor={{ false: theme.colors.border.default, true: theme.colors.accent.default }}
              thumbColor={participe ? theme.colors.accent.onAccent : theme.colors.text.secondary}
            />
          </View>
        </AppCard>

        {/* ------------------------------------------------------------------ */}
        {/*                    Bouton de soumission                           */}
        {/* ------------------------------------------------------------------ */}
        <TouchableOpacity
          style={[styles.cta, loading && styles.ctaDisabled]}
          onPress={submit}
          disabled={loading}
        >
          {loading ? (
            // Indicateur de chargement pendant la soumission
            <ActivityIndicator color={theme.colors.bg.surface} />
          ) : (
            // Texte du bouton
            <Text style={styles.ctaText}>{isEditMode ? t.publish.form.buttons.update : t.publish.form.buttons.publish}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  form: {
    flex: 1,
    backgroundColor: theme.colors.bg.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16
  },
  formContent: {
    paddingBottom: 210,
    minHeight: "100%",
  },
  card: {
    marginBottom: 12,
  },
  cardHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.bg.elevated,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.default,
  },
  cardHeaderText: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.text.primary,
    marginLeft: 8,
  },
  cardHeader: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.text.primary,
    marginBottom: 12,
    textAlign: "center",
  },
  fieldContainer: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.text.primary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: theme.colors.bg.surface,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    color: theme.colors.text.primary,
  },
  value: { color: theme.colors.text.primary },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginVertical: 8
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: theme.colors.bg.surface,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },
  chipActive: {
    backgroundColor: theme.colors.accent.default,
    borderColor: theme.colors.accent.default
  },
  chipText: {
    fontWeight: "700",
    color: theme.colors.text.primary
  },
  chipTextActive: { color: theme.colors.bg.surface },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  counterButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: theme.colors.accent.default,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterButtonText: {
    color: theme.colors.accent.onAccent,
    fontSize: 20,
    fontWeight: 'bold',
  },
  playerInput: {
    flex: 1,
    backgroundColor: theme.colors.bg.surface,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    color: theme.colors.text.primary,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 10,
    fontStyle: "italic",
  },
  descriptionInput: {
    minHeight: 100,
    paddingTop: 12,
  },
  charCounter: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    textAlign: "right",
    marginTop: 4,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 8
  },
  label: { color: theme.colors.text.primary },
  cta: {
    backgroundColor: theme.colors.accent.default,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  ctaDisabled: { opacity: 0.6 },
  ctaText: {
    color: theme.colors.bg.surface,
    fontWeight: "700",
    fontSize: 16
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.bg.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
    minHeight: '40%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.default,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  currencyList: {
    padding: 20,
  },
  currencyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.default,
  },
  currencyItemSelected: {
    backgroundColor: theme.colors.accent.default + '20', // 20% opacity
  },
  currencyItemText: {
    fontSize: 16,
    color: theme.colors.text.primary,
  },
  currencyItemTextSelected: {
    fontWeight: '700',
    color: theme.colors.accent.default,
  },
});
