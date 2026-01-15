import React, { useState, useEffect, useMemo } from "react";
import { View, TextInput, FlatList, TouchableOpacity, Text, StyleSheet } from "react-native";
import { countriesList } from "../../../shared/utils/pays";
import { useTheme } from "../../../shared/theme/provider";
import type { Theme } from "../../../shared/theme/types";
import { useTranslation } from "../../../shared/locales/provider";

type Country = { code: string; name: string };

type Props = {
  defaultCountryCode?: string;
  onSelectCountry: (country: Country) => void;
  onFocus?: () => void;      // Nouveau
  onBlur?: () => void;        // Nouveau
};

export default function CountrySearch({ defaultCountryCode, onSelectCountry, onFocus, onBlur }: Props) {
  const [searchCountry, setSearchCountry] = useState("");
  const [suggestedCountries, setSuggestedCountries] = useState<Country[]>([]);

  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(theme), [theme]);

  useEffect(() => {
    if (defaultCountryCode) {
      const defaultCountry = countriesList.find(c => c.code === defaultCountryCode);
      if (defaultCountry) setSearchCountry(defaultCountry.name);
    } else {
      // Remettre à zéro si defaultCountryCode est vide
      setSearchCountry("");
    }
  }, [defaultCountryCode]);

  const searchCountries = (query: string) => {
    if (!query) {
      setSuggestedCountries([]);
      return;
    }
    const filtered = countriesList.filter(c =>
      c.name.toLowerCase().startsWith(query.toLowerCase())
    );// augmenter limite si 
    setSuggestedCountries(filtered);
  };

  const onChangeCountry = (text: string) => {
    setSearchCountry(text);
    searchCountries(text);
  };

  const onSelect = (country: Country) => {
    setSearchCountry(country.name);
    setSuggestedCountries([]);
    onSelectCountry(country);
  };

  return (
    <View style={{ flex: 1, marginRight: 8 }}>
      <TextInput
        style={styles.input}
        value={searchCountry}
        onChangeText={onChangeCountry}
        onFocus={onFocus}           // Appel callback
        onBlur={onBlur}             // Appel callback
        placeholder={t.publish.form.placeholders.country}
        placeholderTextColor={theme.colors.text.secondary}
        autoCapitalize="characters"
      />
      {suggestedCountries.length > 0 && (
        <FlatList
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled={true}
          showsVerticalScrollIndicator={true}
          data={suggestedCountries}
          keyExtractor={(item) => item.code}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => onSelect(item)}>
              <Text style={styles.suggestion}>{item.name}</Text>
            </TouchableOpacity>
          )}
          style={[styles.suggestionsList, { maxHeight: 200 }]}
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
