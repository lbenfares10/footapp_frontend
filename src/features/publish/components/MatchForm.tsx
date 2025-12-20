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
} from "react-native";
import DateTimePicker, {
  DateTimePickerAndroid,
} from "@react-native-community/datetimepicker";
import {
  createMatch,
  CreateMatchBody,
  updateMatch,
  UpdateMatchBody,
} from "../api";
import { Terrain } from "../../../data/dto/Terrain";
import { useAuth } from "../../auth/provider/AuthProvider";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";
import { EditMatchParams } from "../../../data/types/EditMatchParams";

type Props = {
  terrainData: Omit<Terrain, "id">;
  onSuccess: () => void;
  onFormFocus?: () => void;
  initialMatch?: EditMatchParams;
};

const FORMATS = ["5v5", "6v6", "7v7", "11v11"] as const;

const FORMAT_CONFIG = {
  "5v5": 10,
  "6v6": 12,
  "7v7": 14,
  "11v11": 22,
} as const;

export default function MatchForm({
  terrainData,
  onSuccess,
  onFormFocus,
  initialMatch,
}: Props) {
  const { user } = useAuth();
  const createurId = user?.id;

  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const isEditMode = !!initialMatch;

  // état avec initialMatch si présent
  const [ville, setVille] = useState(terrainData.ville);
  const [nomTerrain, setNomTerrain] = useState(terrainData.nom);
  const [adresse, setAdresse] = useState(terrainData.adresse);

  const [date, setDate] = useState(
    initialMatch ? new Date(initialMatch.dateHeure) : new Date()
  );

  const [format, setFormat] = useState<"" | "5v5" | "6v6" | "7v7" | "11v11">(
    initialMatch?.format ?? ""
  );

  const [nbJoueursMax, setNbJoueursMax] = useState(
    initialMatch ? String(initialMatch.nbJoueursMax) : "10"
  );

  const [autoAccept, setAutoAccept] = useState(initialMatch?.autoAccept ?? true);
  const [participe, setParticipe] = useState(
    initialMatch?.participeCreateur ?? true
  );

  const [loading, setLoading] = useState(false);
  const [showDate, setShowDate] = useState(false);

  const [isPaid, setIsPaid] = useState((initialMatch?.prixParPersonne ?? 0) > 0);
  const [pricePerPerson, setPricePerPerson] = useState(
    initialMatch?.prixParPersonne && initialMatch.prixParPersonne > 0
      ? String(initialMatch.prixParPersonne)
      : ""
  );

  const [hasBall, setHasBall] = useState(initialMatch?.hasBallon ?? false);
  const [needsBallFromPlayers, setNeedsBallFromPlayers] = useState(
    !(initialMatch?.hasBallon ?? false)
  );

  const [description, setDescription] = useState(initialMatch?.description ?? "");

  // si terrainData change (changement de ville / terrain choisi)
  useEffect(() => {
    setVille(terrainData.ville);
    setNomTerrain(terrainData.nom);
    setAdresse(terrainData.adresse);
  }, [terrainData]);

  // si initialMatch change (ex: on ouvre l'écran d'édition avec un autre match)
  useEffect(() => {
    if (!initialMatch) return;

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

    setDescription(initialMatch.description ?? "");
  }, [initialMatch]);

  const handleFormatChange = (selectedFormat: "5v5" | "6v6" | "7v7" | "11v11") => {
    setFormat(selectedFormat);
    const minPlayers = FORMAT_CONFIG[selectedFormat];
    setNbJoueursMax(minPlayers.toString());
  };

  const openDate = () => {
    if (Platform.OS === "ios") {
      setShowDate(true);
    } else {
      DateTimePickerAndroid.open({
        value: date,
        mode: "date",
        minimumDate: new Date(),
        onChange: onPickAndroidDate,
      });
    }
  };

  const onPickIOS = (_: any, selectedDate?: Date) => {
    setShowDate(false);
    if (selectedDate) setDate(selectedDate);
  };

  const onPickAndroidDate = (_: any, selectedDate?: Date) => {
    if (!selectedDate) return;

    DateTimePickerAndroid.open({
      value: selectedDate,
      mode: "time",
      is24Hour: true,
      onChange: (_event, selectedTime) => {
        if (selectedTime) {
          const finalDateTime = new Date(
            selectedDate.getFullYear(),
            selectedDate.getMonth(),
            selectedDate.getDate(),
            selectedTime.getHours(),
            selectedTime.getMinutes()
          );
          setDate(finalDateTime);
        } else {
          setDate(selectedDate);
        }
      },
    });
  };

  const submit = useCallback(async () => {
    if (!ville.trim()) return alert("Renseignez la ville !");
    if (!adresse.trim()) return alert("Renseignez l'adresse !");
    if (!format.trim()) return alert("Renseignez le format !");
    if (!nbJoueursMax) return alert("Renseignez le nombre de joueurs max !");
    if (!nomTerrain.trim()) return alert("Renseignez le nom du terrain.");
    if (isPaid && !pricePerPerson.trim()) return alert("Veuillez entrer le prix par personne.");
    if (!hasBall && !needsBallFromPlayers) {
      return alert("Veuillez indiquer si vous avez un ballon ou si vous le demandez aux participants.");
    }

    setLoading(true);
    try {
      if (createurId == null) throw new Error("Utilisateur non reconnu.");

      const body: CreateMatchBody = {
        dateHeure: date.toISOString(),
        format: format as "5v5" | "6v6" | "7v7" | "11v11",
        nbJoueursMax: Number(nbJoueursMax),
        prixParPersonne: isPaid ? Number(pricePerPerson) : 0,
        hasBallon: hasBall,
        description: description.trim(),
        terrain: {
          nom: nomTerrain.trim() || "Terrain ",
          ville,
          adresse,
          latitude: terrainData.latitude,
          longitude: terrainData.longitude,
        },
      };

      if (initialMatch) {
        await updateMatch(initialMatch.id, body as UpdateMatchBody, { createurId });
        alert("Match modifié avec succès");
      } else {
        await createMatch(body, { createurId, autoAccept, participe });
        alert("Match créé avec succès");
      }

      onSuccess();
    } catch (e: any) {
      console.error("Erreur:", e);
      alert("Erreur : " + (e.message || "Action échouée"));
    } finally {
      setLoading(false);
    }
  }, [
    ville,
    adresse,
    format,
    nbJoueursMax,
    isPaid,
    pricePerPerson,
    hasBall,
    needsBallFromPlayers,
    description,
    date,
    nomTerrain,
    autoAccept,
    participe,
    terrainData,
    onSuccess,
    createurId,
    initialMatch,
  ]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={styles.form}
        contentContainerStyle={styles.formContent}
      >
        <TextInput
          style={styles.input}
          placeholder="Ville"
          value={ville}
          onChangeText={setVille}
          placeholderTextColor={theme.colors.text.secondary}
          onFocus={onFormFocus}
        />
        <TextInput
          style={styles.input}
          placeholder="Nom du terrain"
          value={nomTerrain}
          onChangeText={setNomTerrain}
          placeholderTextColor={theme.colors.text.secondary}
          onFocus={onFormFocus}
        />
        <TextInput
          style={styles.input}
          placeholder="Adresse"
          value={adresse}
          onChangeText={setAdresse}
          placeholderTextColor={theme.colors.text.secondary}
          onFocus={onFormFocus}
        />

        <TouchableOpacity onPress={openDate} style={styles.input}>
          <Text style={styles.value}>{date.toLocaleString()}</Text>
        </TouchableOpacity>

        {showDate && Platform.OS === "ios" && (
          <DateTimePicker
            value={date}
            mode="datetime"
            onChange={onPickIOS}
            minimumDate={new Date()}
          />
        )}

        <View style={styles.grid}>
          {FORMATS.map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => handleFormatChange(f)}
              style={[styles.chip, format === f && styles.chipActive]}
            >
              <Text style={[styles.chipText, format === f && styles.chipTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.playerCountContainer}>
          <Text style={styles.label}>
            Nombre de joueurs {format ? `(minimum: ${FORMAT_CONFIG[format]})` : ""}
          </Text>

          <View style={styles.counterRow}>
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

            <TextInput
              style={styles.playerInput}
              keyboardType="number-pad"
              placeholder="Nombre de joueurs"
              value={nbJoueursMax}
              onChangeText={(text) => {
                const num = parseInt(text) || 0;
                const minPlayers = format ? FORMAT_CONFIG[format] : 10;
                if (num >= minPlayers) setNbJoueursMax(text);
              }}
              placeholderTextColor={theme.colors.text.secondary}
              onFocus={onFormFocus}
            />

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
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Prix du terrain</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Gratuit</Text>
            <Switch value={!isPaid} onValueChange={(val) => setIsPaid(!val)} />
          </View>

          {isPaid && (
            <TextInput
              style={styles.input}
              keyboardType="decimal-pad"
              placeholder="Prix par personne (€)"
              value={pricePerPerson}
              onChangeText={setPricePerPerson}
              placeholderTextColor={theme.colors.text.secondary}
              onFocus={onFormFocus}
            />
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ballon</Text>
          <View style={styles.row}>
            <Text style={styles.label}>J'ai un ballon</Text>
            <Switch
              value={hasBall}
              onValueChange={(value) => {
                setHasBall(value);
                setNeedsBallFromPlayers(!value);
              }}
            />
          </View>

          {!hasBall && (
            <View style={styles.row}>
              <Text style={styles.label}>Demander aux participants</Text>
              <Switch value={true} disabled={true} />
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description & Infos</Text>
          <Text style={styles.sectionSubtitle}>
            Ajoute d'autres infos utiles pour les participants (points de repère, parking, vestiaires, etc.)
          </Text>

          <TextInput
            style={[styles.input, styles.descriptionInput]}
            placeholder="Par exemple: Parking à 200m, vestiaires disponibles..."
            value={description}
            onChangeText={setDescription}
            placeholderTextColor={theme.colors.text.secondary}
            onFocus={onFormFocus}
            multiline
            maxLength={500}
            textAlignVertical="top"
          />

          <Text style={styles.charCounter}>{description.length}/500</Text>
        </View>

        {!isEditMode && (
          <>
            <View style={styles.row}>
              <Text style={styles.label}>Accepter auto</Text>
              <Switch value={autoAccept} onValueChange={setAutoAccept} />
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Je participe</Text>
              <Switch value={participe} onValueChange={setParticipe} />
            </View>
          </>
        )}

        <TouchableOpacity
          style={[styles.cta, loading && styles.ctaDisabled]}
          onPress={submit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={theme.colors.bg.surface} />
          ) : (
            <Text style={styles.ctaText}>{initialMatch ? "Enregistrer" : "Publier"}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    form: {
      flex: 1,
      backgroundColor: theme.colors.bg.surface,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 16,
    },
    formContent: {
      paddingBottom: 200,
      minHeight: "100%",
    },
    input: {
      backgroundColor: theme.colors.bg.surface,
      padding: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      marginBottom: 8,
      color: theme.colors.text.primary,
    },
    value: { color: theme.colors.text.primary },
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
      marginVertical: 8,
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
      borderColor: theme.colors.accent.default,
    },
    chipText: {
      fontWeight: "700",
      color: theme.colors.text.primary,
    },
    chipTextActive: { color: theme.colors.bg.surface },
    playerCountContainer: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: 12,
      padding: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
    },
    counterRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      marginTop: 8,
    },
    counterButton: {
      width: 40,
      height: 40,
      borderRadius: 8,
      backgroundColor: theme.colors.accent.default,
      justifyContent: "center",
      alignItems: "center",
    },
    counterButtonText: {
      color: theme.colors.accent.onAccent,
      fontSize: 20,
      fontWeight: "bold",
    },
    playerInput: {
      flex: 1,
      backgroundColor: theme.colors.bg.surface,
      padding: 10,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      color: theme.colors.text.primary,
      textAlign: "center",
      fontSize: 16,
      fontWeight: "700",
    },
    section: {
      backgroundColor: theme.colors.bg.surface,
      borderRadius: 12,
      padding: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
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
      marginVertical: 8,
    },
    label: { color: theme.colors.text.primary },
    cta: {
      backgroundColor: theme.colors.accent.default,
      padding: 14,
      borderRadius: 12,
      alignItems: "center",
      marginTop: 16,
    },
    ctaDisabled: { opacity: 0.6 },
    ctaText: {
      color: theme.colors.bg.surface,
      fontWeight: "700",
      fontSize: 16,
    },
  });
