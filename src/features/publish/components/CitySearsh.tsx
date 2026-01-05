import React, { useState, useMemo } from "react";
import { View, TextInput, StyleSheet } from "react-native";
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

  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const onChangeCity = (text: string) => {
    setSearchCity(text);
    onSelectCity(text);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "transparent" }}>
      <TextInput
        style={styles.input}
        value={searchCity}
        onChangeText={onChangeCity}
        onFocus={onFocus}
        onBlur={onBlur}
        placeholder={t.publish.form.placeholders.city}
        placeholderTextColor={theme.colors.text.secondary}
        editable={countryCode.length > 0}
      />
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
});
