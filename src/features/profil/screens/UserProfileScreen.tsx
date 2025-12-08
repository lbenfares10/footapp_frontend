import React, { useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../../../shared/theme/provider';
import type { Theme } from '../../../shared/theme/types';
import type { User } from '../../../data/dto/User';

const defaultAvatar =
    'https://ui-avatars.com/api/?name=User&background=4CB881&color=fff&size=256';

type UserProfileScreenProps = {
    route: {
        params: {
            user: User;
        };
    };
};

export default function UserProfileScreen({ route }: UserProfileScreenProps) {
    const { user } = route.params;
    const { theme } = useTheme();
    const styles = useMemo(() => createStyles(theme), [theme]);

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
            {/* Profile Header */}
            <View style={styles.header}>
                <View style={styles.avatarContainer}>
                    <Image
                        source={{ uri: user?.photoUrl || defaultAvatar }}
                        style={styles.avatar}
                        resizeMode="cover"
                    />
                </View>
                <Text style={styles.userName}>
                    {user?.prenom && user?.nom
                        ? `${user.prenom} ${user.nom}`
                        : user?.email || 'Utilisateur'}
                </Text>
                <Text style={styles.userEmail}>{user?.email}</Text>

                {/* User Stats */}
                <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                        <Ionicons name="location" size={20} color={theme.colors.accent.default} />
                        <Text style={styles.statValue}>{user?.ville || '-'}</Text>
                        <Text style={styles.statLabel}>Ville</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Ionicons name="star" size={20} color={theme.colors.accent.default} />
                        <Text style={styles.statValue}>{user?.niveauJeu || '-'}</Text>
                        <Text style={styles.statLabel}>Niveau</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Ionicons name="football" size={20} color={theme.colors.accent.default} />
                        <Text style={styles.statValue}>{user?.positionPreferee || '-'}</Text>
                        <Text style={styles.statLabel}>Position</Text>
                    </View>
                </View>
            </View>

            {/* Additional Info Section */}
            {user?.pays && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Informations</Text>
                    <View style={styles.infoCard}>
                        <View style={styles.infoRow}>
                            <View style={styles.infoLeft}>
                                <View style={styles.iconContainer}>
                                    <Ionicons
                                        name="flag-outline"
                                        size={22}
                                        color={theme.colors.text.primary}
                                    />
                                </View>
                                <Text style={styles.infoText}>Pays</Text>
                            </View>
                            <Text style={styles.infoValue}>{user.pays}</Text>
                        </View>
                    </View>
                </View>
            )}
        </ScrollView>
    );
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.colors.bg.surface,
        },
        contentContainer: {
            paddingBottom: 150,
        },
        header: {
            alignItems: 'center',
            paddingVertical: 32,
            paddingHorizontal: 24,
            backgroundColor: theme.colors.bg.elevated,
            borderBottomLeftRadius: 24,
            borderBottomRightRadius: 24,
        },
        avatarContainer: {
            position: 'relative',
            marginBottom: 16,
        },
        avatar: {
            width: 100,
            height: 100,
            borderRadius: 50,
            borderWidth: 3,
            borderColor: theme.colors.accent.default,
        },
        userName: {
            fontSize: 24,
            fontWeight: '700',
            color: theme.colors.text.primary,
            marginBottom: 4,
        },
        userEmail: {
            fontSize: 14,
            color: theme.colors.text.secondary,
            marginBottom: 20,
        },
        statsContainer: {
            flexDirection: 'row',
            backgroundColor: theme.colors.bg.surface,
            borderRadius: 16,
            padding: 16,
            width: '100%',
            justifyContent: 'space-around',
            alignItems: 'center',
        },
        statItem: {
            alignItems: 'center',
            flex: 1,
        },
        statValue: {
            fontSize: 14,
            fontWeight: '700',
            color: theme.colors.text.primary,
            marginTop: 6,
            marginBottom: 2,
        },
        statLabel: {
            fontSize: 12,
            color: theme.colors.text.secondary,
        },
        statDivider: {
            width: 1,
            height: 40,
            backgroundColor: theme.colors.border.default,
            marginInline: 15,
        },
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
        infoCard: {
            backgroundColor: theme.colors.bg.elevated,
            borderRadius: 16,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: theme.colors.border.muted,
        },
        infoRow: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingVertical: 16,
            paddingHorizontal: 16,
        },
        infoLeft: {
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
        infoText: {
            fontSize: 16,
            color: theme.colors.text.primary,
            fontWeight: '500',
        },
        infoValue: {
            fontSize: 16,
            color: theme.colors.text.secondary,
            fontWeight: '500',
        },
    });
