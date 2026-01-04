import React, { useState, useEffect, useMemo } from "react";
import { View, TextInput, FlatList, TouchableOpacity, Text, StyleSheet } from "react-native";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";
import { useTranslation } from "../../../shared/locales/provider";

type Props = {
  countryCode: string;
  onSelectCity: (city: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
};

export default function CitySearch({ countryCode, onSelectCity, onFocus, onBlur }: Props) {
  const [searchCity, setSearchCity] = useState("");
  const [allCities, setAllCities] = useState<string[]>([]);
  const [filteredCities, setFilteredCities] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);  // ✅ Nouveau état
  const username = "footapp";

  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(theme), [theme]);

  useEffect(() => {
    if (!countryCode) {
      setAllCities([]);
      return;
    }
    let ignore = false;
    const fetchCities = async () => {
      try {
        const url = `http://api.geonames.org/searchJSON?country=${countryCode.toUpperCase()}&featureClass=P&maxRows=1000&username=${username}`;
        const resp = await fetch(url);
        console.log("Response:", resp);
        const data = await resp.json();
        const citiesSet = new Set(data.geonames.map((c: any) => c.name));
        if (!ignore) setAllCities(Array.from(citiesSet) as string[]);
      } catch (error) {
        console.log("Error fetching cities", error);
        if (!ignore) setAllCities([]);
      }
    };
    fetchCities();
    return () => {
      ignore = true;
    };
  }, [countryCode]);

  useEffect(() => {
    if (!searchCity) {
      setFilteredCities([]);
      setShowSuggestions(false);
      return;
    }
    const filtered = allCities.filter(city =>
      city.toLowerCase().startsWith(searchCity.toLowerCase())
    );
    setFilteredCities(filtered);
  }, [searchCity, allCities]);

  const onChangeCity = (text: string) => {
    setSearchCity(text);
    setShowSuggestions(true);  // ✅ Ouvre les suggestions quand l'utilisateur tape
  };

  const onSelect = (city: string) => {
    setSearchCity(city);
    setShowSuggestions(false);  // ✅ Ferme immédiatement la liste
    setFilteredCities([]);      // ✅ Vide la liste pour éviter qu'elle se réaffiche
    onSelectCity(city);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "transparent" }}>
      <TextInput
        style={styles.input}
        value={searchCity}
        onChangeText={onChangeCity}
        onFocus={() => {
          onFocus?.();
          if (searchCity) setShowSuggestions(true);  // ✅ Réouvre si déjà du texte
        }}
        onBlur={onBlur}
        placeholder={t.publish.form.placeholders.city}
        placeholderTextColor={theme.colors.text.secondary}
        editable={countryCode.length > 0}
      />
      {showSuggestions && filteredCities.length > 0 && (  // ✅ Condition avec showSuggestions
        <FlatList
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled={true}
          showsVerticalScrollIndicator={true}
          data={filteredCities}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => onSelect(item)}>
              <Text style={styles.suggestion}>{item}</Text>
            </TouchableOpacity>
          )}
          style={[styles.suggestionsList, { maxHeight: 200 }]}
          contentContainerStyle={{ paddingBottom: 10, flexGrow: 1 }}
        />
      )}
    </View>
  );
}

const createStyles = (theme: Theme) => StyleSheet.create({
  input: {
    backgroundColor: theme.colors.bg.elevated,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    color: theme.colors.text.primary,
  },
  suggestionsList: {
    maxHeight: 200,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    position: "absolute",
    top: 44,
    left: 0,
    right: 0,
    backgroundColor: theme.colors.bg.elevated,
    zIndex: 20,
  },
  suggestion: {
    padding: 8,
    fontSize: 16,
    borderBottomWidth: 1,
    borderColor: theme.colors.border.default,
  },
});
