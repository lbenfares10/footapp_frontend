// React
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ImageBackground,
} from "react-native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useNavigation } from "@react-navigation/native";

// Composants
import KeyboardContainer from "../../../shared/ui/containers/KeyboardContainer";

// Theme
import { palette } from "../../../shared/styles/theme";

// Navigation
import { SearchStackParamList } from "../../../app/navigation/types";

// Constantes
import { MATCH_FORMATS, MatchFormat } from "../../../shared/constants";

type SearchNav = NativeStackNavigationProp<SearchStackParamList>;

export default function SearchHome() {
    // Navigation
    const searchNav = useNavigation<SearchNav>();
    
    // États (Initialisation)
    const [ville, setVille] = useState("");
    const [date, setDate] = useState(new Date());
    const [showPicker, setShowPicker] = useState(false);
    const [format, setFormat] = useState<MatchFormat>("");

    const onPickDate = (_: any, selected?: Date) => {
        setShowPicker(false);
        if (selected && selected >= new Date(new Date().setHours(0, 0, 0, 0))) {
            setDate(selected);
        }
    };

    const onSearch = () => {
        if (!(ville && format)) return;
        searchNav.navigate("SearchResults", { ville, date: date.toISOString(), format });
    };

    return (
        <KeyboardContainer backgroundColor={palette.background}>
            <View style={styles.screen}>
                {/* Bandeau image */}
                <ImageBackground
                    source={require("../../../../assets/hero-pitch.jpg")}
                    style={styles.hero}
                    resizeMode="cover"
                >
                    <View style={styles.overlay} />
                    <Text style={styles.heroTitle}>Trouver un match</Text>
                </ImageBackground>

                {/* Carte de recherche */}
                <View style={styles.card}>
                    {/* Ville */}
                    <View style={styles.row}>
                        <Text style={styles.label}>Ville</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Saisir une ville"
                            value={ville}
                            onChangeText={setVille}
                            returnKeyType="next"
                        />
                    </View>

                    {/* Date */}
                    <View style={styles.row}>
                        <Text style={styles.label}>Date</Text>
                        <TouchableOpacity
                            style={styles.input}
                            onPress={() => setShowPicker(true)}
                            accessibilityRole="button"
                            accessibilityLabel="Choisir la date du match"
                        >
                            <Text style={{ color: palette.textPrimary }}>
                                {date.toLocaleDateString()}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* DatePicker */}
                    {showPicker && (
                        <DateTimePicker
                            mode="date"
                            value={date}
                            onChange={onPickDate}
                            minimumDate={new Date()}
                            display={Platform.select({ ios: "inline", android: "calendar" })}
                        />
                    )}

                    {/* Format de match */}
                    <View style={styles.row}>
                        <Text style={styles.label}>Format de match</Text>
                        <View style={styles.grid}>
                        {MATCH_FORMATS.map((f) => (
                            <TouchableOpacity
                                key={f}
                                style={[styles.chip, format === f && styles.chipActive]}
                                onPress={() => setFormat(f)}
                                accessibilityRole="button"
                                accessibilityLabel={`Choisir le format ${f}`}
                            >
                                <Text style={[styles.chipText, format === f && styles.chipTextActive]}>{f}</Text>
                            </TouchableOpacity>
                        ))}
                        </View>
                    </View>
                    
                    {/* Button de rechercher */}
                    <TouchableOpacity
                        style={[styles.cta, !(ville && format) && styles.ctaDisabled]}
                        onPress={onSearch}
                        disabled={!(ville && format)}
                        accessibilityRole="button"
                        accessibilityLabel="Rechercher des matches"
                    >
                        <Text style={styles.ctaText}>Rechercher</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardContainer>
    );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },

  hero: { height: 220, justifyContent: "flex-end" },
  overlay: { 
    ...StyleSheet.absoluteFillObject, 
    backgroundColor: palette.background, 
    opacity: 0.35 
  },
  heroTitle: { 
    color: palette.textPrimary, 
    fontSize: 22, 
    fontWeight: "700", 
    paddingHorizontal: 20, 
    paddingBottom: 16 
  },

  card: {
    marginHorizontal: 20,
    marginTop: -30, // effet carte qui remonte sur l’image
    backgroundColor: palette.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: palette.background,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },

  row: { marginBottom: 14 },
  label: { color: palette.textSecondary, marginBottom: 6, fontWeight: "600" },

  input: { 
    backgroundColor: palette.surface, 
    borderRadius: 12, 
    paddingHorizontal: 14, 
    paddingVertical: 14, 
    color: palette.textPrimary, 
    borderWidth: 1, 
    borderColor: palette.border 
  },

  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },

  chip: { 
    paddingVertical: 10, 
    paddingHorizontal: 14, 
    borderRadius: 999, 
    backgroundColor: palette.surface, 
    borderWidth: 1, 
    borderColor: palette.border 
  },
  chipActive: { backgroundColor: palette.primary, borderColor: palette.primary },
  chipText: { color: palette.textPrimary, fontWeight: "700" },
  chipTextActive: { color: palette.background },

  cta: { 
    backgroundColor: palette.primary, 
    borderRadius: 14, 
    alignItems: "center", 
    paddingVertical: 16, 
    marginTop: 6 
  },
  ctaDisabled: { opacity: 0.6 },
  ctaText: { color: palette.background, fontWeight: "700", fontSize: 16 },
});