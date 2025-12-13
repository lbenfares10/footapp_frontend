import React, { useState, useCallback, useMemo } from "react";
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
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { createMatch, CreateMatchBody } from "../api";
import { Terrain } from "../../../data/dto/Terrain";  // ✅ Import du type Terrain
import { useAuth } from "../../auth/provider/AuthProvider";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";

type Props = {
  terrainData: Omit<Terrain, 'id'>;
  onSuccess: () => void;
  onFormFocus?: () => void;
};

const FORMATS = ["5v5", "6v6", "7v7", "11v11"] as const;

const FORMAT_CONFIG = {
  "5v5": 10,
  "6v6": 12,
  "7v7": 14,
  "11v11": 22,
} as const;

export default function MatchForm({ terrainData, onSuccess, onFormFocus }: Props) {
  const [ville, setVille] = useState(terrainData.ville);
  const [nomTerrain, setNomTerrain] = useState(terrainData.nom);  // ✅ Utilise terrainData.nom au lieu de nomTerrain
  const [adresse, setAdresse] = useState(terrainData.adresse);
  const [date, setDate] = useState(new Date());
  const [format, setFormat] = useState<"" | "5v5" | "6v6" | "7v7" | "11v11">("");
  const [nbJoueursMax, setNbJoueursMax] = useState("10");
  const [autoAccept, setAutoAccept] = useState(true);
  const [participe, setParticipe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showDate, setShowDate] = useState(false);

  const [isPaid, setIsPaid] = useState(false);
  const [pricePerPerson, setPricePerPerson] = useState("");
  const [hasBall, setHasBall] = useState(false);
  const [needsBallFromPlayers, setNeedsBallFromPlayers] = useState(true);

  const [description, setDescription] = useState("");

  const { user } = useAuth();
  const createurId = user?.id;

  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  React.useEffect(() => {
    setVille(terrainData.ville);
    setNomTerrain(terrainData.nom);  // ✅ Utilise terrainData.nom
    setAdresse(terrainData.adresse);
  }, [terrainData]);

  const handleFormatChange = (selectedFormat: "5v5" | "6v6" | "7v7" | "11v11") => {
    setFormat(selectedFormat);
    const minPlayers = FORMAT_CONFIG[selectedFormat];
    setNbJoueursMax(minPlayers.toString());
  };

  const openDate = () => {
    if (Platform.OS === 'ios') {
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
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const onPickAndroidDate = (_: any, selectedDate?: Date) => {
    if (selectedDate) {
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
    }
  };

  const submit = useCallback(async () => {
    if (!ville || !ville.trim()) {
      alert("Renseignez la ville !");
      return;
    }

    if (!adresse || !adresse.trim()) {
      alert("Renseignez l'adresse !");
      return;
    }

    if (!format || !format.trim()) {
      alert("Renseignez le format ! ");
      return;
    }

    if (!nbJoueursMax) {
      alert("Renseignez le nombre de joueurs max !");
      return;
    }

    if (!nomTerrain || !nomTerrain.trim()) {
      alert("Renseignez le nom du terrain.");
      return;
    }
    if (isPaid && !pricePerPerson.trim()) {
      alert("Veuillez entrer le prix par personne.");
      return;
    }

    if (!hasBall && !needsBallFromPlayers) {
      alert("Veuillez indiquer si vous avez un ballon ou si vous le demandez aux participants.");
      return;
    }

    setLoading(true);
    try {
      if (createurId == null) throw new Error("Utilisateur non reconnu pour créer le Match.");

      // ✅ Body avec le typage CreateMatchBody
      const body: CreateMatchBody = {
        dateHeure: date.toISOString(),
        format,
        nbJoueursMax: Number(nbJoueursMax),
        prixParPersonne: isPaid ? Number(pricePerPerson) : 0,
        hasBallon: hasBall,
        description: description.trim(),
        terrain: {
          nom: nomTerrain.trim() || "Terrain ",
          ville,
          adresse,
          latitude: terrainData.latitude,  // ✅ Utilise terrainData.latitude
          longitude: terrainData.longitude,  // ✅ Utilise terrainData.longitude
        },
      };

      await createMatch(body, { createurId, autoAccept, participe });
      alert("Match créé avec succès");
      onSuccess();
    } catch (e: any) {
      console.error("Erreur:", e);
      alert("Erreur : " + (e.message || "Création échouée"));
    } finally {
      setLoading(false);
    }
  }, [ville, adresse, format, nbJoueursMax, isPaid, pricePerPerson, hasBall, needsBallFromPlayers, description, date, nomTerrain, autoAccept, participe, terrainData, onSuccess]);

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
                if (num > minPlayers) {
                  setNbJoueursMax((num - 1).toString());
                }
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
                if (num >= minPlayers) {
                  setNbJoueursMax(text);
                }
              }}
              placeholderTextColor={theme.colors.text.secondary}
              onFocus={onFormFocus}
            />

            <TouchableOpacity
              style={styles.counterButton}
              onPress={() => {
                const num = parseInt(nbJoueursMax) || 0;
                setNbJoueursMax((num + 1).toString());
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
                if (value) {
                  setNeedsBallFromPlayers(false);
                } else {
                  setNeedsBallFromPlayers(true);
                }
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
            placeholder="Par exemple: Parking à 200m, vestiaires disponibles, terrain éclairé le soir..."
            value={description}
            onChangeText={setDescription}
            placeholderTextColor={theme.colors.text.secondary}
            onFocus={onFormFocus}
            multiline
            maxLength={500}
            textAlignVertical="top"
          />
          <Text style={styles.charCounter}>
            {description.length}/500
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Accepter auto</Text>
          <Switch value={autoAccept} onValueChange={setAutoAccept} />
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Je participe</Text>
          <Switch value={participe} onValueChange={setParticipe} />
        </View>
        <TouchableOpacity
          style={[styles.cta, loading && styles.ctaDisabled]}
          onPress={submit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={theme.colors.bg.surface} />
          ) : (
            <Text style={styles.ctaText}>Publier</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ✅ Les styles restent identiques
const createStyles = (theme: Theme) => StyleSheet.create({
  form: {
    flex: 1,
    backgroundColor: theme.colors.bg.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16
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
  playerCountContainer: {
    backgroundColor: theme.colors.bg.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },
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
    marginVertical: 8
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
    fontSize: 16
  },
});
