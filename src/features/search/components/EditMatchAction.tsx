import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Theme } from "../../../shared/theme/types";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";

type Props = {
    onPress: () => void;
};

export default function EditMatchAction({ onPress }: Props) {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const styles = createStyles(theme);

    return (
        <TouchableOpacity
            style={[styles.button, styles.editButton]}
            onPress={onPress}
            activeOpacity={0.8}
        >
            <Ionicons name="create-outline" size={20} color={theme.colors.status.onWarning} />
            <Text style={styles.buttonText}>{t.search.editMatch.buttonText}</Text>
        </TouchableOpacity>
    );
}

const createStyles = (theme: Theme) => StyleSheet.create({
    button: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 16,
        borderRadius: 12,
        marginHorizontal: 16,
        marginBottom: 24,
        backgroundColor: theme.colors.accent.default,
    },
    editButton: {
        backgroundColor: theme.colors.status.warning,
    },
    buttonText: {
        fontSize: 16,
        fontWeight: "600",
        color: theme.colors.status.onWarning,
        marginLeft: 12,
    },
});
