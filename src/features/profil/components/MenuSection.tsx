import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../../../shared/theme/provider';
import type { Theme } from '../../../shared/theme/types';
import { useTranslation } from '../../../shared/locales/provider';

export type MenuItem = {
    id: string;
    title: string;
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
    color?: string;
};

type MenuSectionProps = {
    title: string;
    items: MenuItem[];
};

export default function MenuSection({ title, items }: MenuSectionProps) {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const { isRTL } = useTranslation();

    const renderMenuItem = (item: MenuItem) => (
        <TouchableOpacity
            key={item.id}
            style={styles.menuItem}
            onPress={item.onPress}
            activeOpacity={0.7}
        >
            <View style={styles.menuItemLeft}>
                <View style={[styles.iconContainer, item.color && { backgroundColor: item.color + '15' }]}>
                    <Ionicons
                        name={item.icon}
                        size={22}
                        color={item.color || theme.colors.text.primary}
                    />
                </View>
                <Text style={styles.menuItemText}>{item.title}</Text>
            </View>
            <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={20} color={theme.colors.text.muted} />
        </TouchableOpacity>
    );

    return (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <View style={styles.menuCard}>
                {items.map(renderMenuItem)}
            </View>
        </View>
    );
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
        section: {
            marginTop: 24,
            paddingHorizontal: 16,
        },
        sectionTitle: {
            fontSize: 16,
            fontWeight: '700',
            color: theme.colors.text.secondary,
            marginBottom: 12,
            marginLeft: 4,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
        },
        menuCard: {
            backgroundColor: theme.colors.bg.elevated,
            borderRadius: 16,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: theme.colors.border.muted,
        },
        menuItem: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingVertical: 16,
            paddingHorizontal: 16,
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.border.muted,
        },
        menuItemLeft: {
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
        },
        iconContainer: {
            width: 40,
            height: 40,
            borderRadius: 12,
            backgroundColor: theme.colors.bg.surface,
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 12,
        },
        menuItemText: {
            fontSize: 16,
            color: theme.colors.text.primary,
            fontWeight: '500',
        },
    });
