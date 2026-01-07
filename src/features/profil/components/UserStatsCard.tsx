import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../../../shared/theme/provider';
import { useTranslation } from '../../../shared/locales/provider';
import type { Theme } from '../../../shared/theme/types';
import type { User } from '../../../data/dto/User';
import { getNiveauLabel, getPositionLabel } from '../../../shared/utils/userLabels';

type UserStatsCardProps = {
    user: User | null | undefined;
};

export default function UserStatsCard({ user }: UserStatsCardProps) {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const styles = createStyles(theme);

    return (
        <View style={styles.statsContainer}>
            <View style={styles.statItem}>
                <Ionicons name="location" style={styles.statIcon} />
                <Text style={styles.statValue}>{user?.ville || '-'}</Text>
                <Text style={styles.statLabel}>{t.profil.profile.cityLabel}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.levelItem} >
                <Ionicons name="star" style={styles.statIcon} />
                <Text style={styles.statValue} numberOfLines={1}>{getNiveauLabel(user?.niveauJeu, t)}</Text>
                <Text style={styles.statLabel}>{t.profil.profile.levelLabel}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.levelItem}>
                <Ionicons name="football" style={styles.statIcon} />
                <Text style={styles.statValue}>{getPositionLabel(user?.positionPreferee, t)}</Text>
                <Text style={styles.statLabel}>{t.profil.profile.positionLabel}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
                <Ionicons name="trophy" style={styles.statIcon} />
                <Text style={styles.statValue}>{user?.mvpCount || 0}</Text>
                <Text style={styles.statLabel}>{t.profil.profile.mvpLabel}</Text>
            </View>
        </View>
    );
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
        statsContainer: {
            flexDirection: 'row',
            backgroundColor: theme.colors.bg.surface,
            borderRadius: 10,
            padding: 10,
            width: '100%',
            justifyContent: 'space-around',
            alignItems: 'center',
        },
        statIcon: {
            fontSize: 22,
            marginBottom: 2,
            color: theme.colors.accent.default,
        },
        statItem: {
            alignItems: 'center',
            flex: 1,
        },
        levelItem: {
            alignItems: 'center',
            flex: 1.4,
        },
        statValue: {
            fontSize: 12,
            fontWeight: '700',
            color: theme.colors.text.primary,
            marginTop: 6,
            marginBottom: 2,
        },
        statLabel: {
            fontSize: 10,
            color: theme.colors.text.secondary,
        },
        statDivider: {
            width: 1,
            height: 40,
            backgroundColor: theme.colors.border.default,
            marginInline: 10,
        },
    });
