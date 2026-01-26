import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Theme } from "../../../shared/theme/types";
import { useTheme } from "../../../shared/theme/provider";
import { useTranslation } from "../../../shared/locales/provider";

type Props = {
    onPress: () => void;
};

export default function DeleteMatchAction({ onPress }: Props) {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const styles = createStyles(theme);

    return (
        <TouchableOpacity
            style={[styles.button, styles.deleteButton]}
            onPress={onPress}
            activeOpacity={0.8}
        >
            <Ionicons name="trash-outline" size={20} color={theme.colors.status.onDanger} />
            <Text style={styles.buttonText}>{t.search.deleteMatch.buttonText}</Text>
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
    },
    deleteButton: {
        backgroundColor: theme.colors.status.danger,
    },
    buttonText: {
        fontSize: 16,
        fontWeight: "600",
        color: theme.colors.status.onDanger,
        marginLeft: 12,
    },
});
