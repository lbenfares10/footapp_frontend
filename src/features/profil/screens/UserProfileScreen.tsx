import React, { useMemo, useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../../../shared/theme/provider';
import type { Theme } from '../../../shared/theme/types';
import type { User } from '../../../data/dto/User';
import { useAuth } from '../../auth/provider/AuthProvider';
import AddReviewModal from '../../reviews/components/AddReviewModal';
import ReviewsList from '../../reviews/components/ReviewsList';
import { checkIfReviewed } from '../../reviews/api';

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
    const { user: profileUser } = route.params;
    const { user: currentUser } = useAuth();
    const { theme } = useTheme();
    const styles = useMemo(() => createStyles(theme), [theme]);

    const [showAddReviewModal, setShowAddReviewModal] = useState(false);
    const [hasReviewed, setHasReviewed] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    const isOwnProfile = currentUser?.id === profileUser.id;

    // Vérifier si l'utilisateur visiteur a déjà donné un avis
    useEffect(() => {
        if (!isOwnProfile && currentUser?.id) {
            checkIfReviewed(profileUser.id)
                .then(setHasReviewed)
                .catch(() => setHasReviewed(false));
        }
    }, [isOwnProfile, currentUser?.id, profileUser.id, refreshKey]);

    const handleReviewSuccess = () => {
        setRefreshKey(prev => prev + 1);
        setHasReviewed(true);
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
            {/* Profile Header */}
            <View style={styles.header}>
                <View style={styles.avatarContainer}>
                    <Image
                        source={{ uri: profileUser?.photoUrl || defaultAvatar }}
                        style={styles.avatar}
                        resizeMode="cover"
                    />
                </View>
                <Text style={styles.userName}>
                    {profileUser?.prenom && profileUser?.nom
                        ? `${profileUser.prenom} ${profileUser.nom}`
                        : profileUser?.email || 'Utilisateur'}
                </Text>
                <Text style={styles.userEmail}>{profileUser?.email}</Text>

                {/* User Stats */}
                <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                        <Ionicons name="location" size={20} color={theme.colors.accent.default} />
                        <Text style={styles.statValue}>{profileUser?.ville || '-'}</Text>
                        <Text style={styles.statLabel}>Ville</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Ionicons name="star" size={20} color={theme.colors.accent.default} />
                        <Text style={styles.statValue}>{profileUser?.niveauJeu || '-'}</Text>
                        <Text style={styles.statLabel}>Niveau</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <Text style={styles.statValue}>{profileUser?.positionPreferee || '-'}</Text>
                    <Text style={styles.statLabel}>Position</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                    <Ionicons name="trophy" size={20} color={theme.colors.accent.default} />
                    <Text style={styles.statValue}>{profileUser?.mvpCount || 0}</Text>
                    <Text style={styles.statLabel}>MVP</Text>
                </View>
            </View>

            {/* Reviews Section */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Avis</Text>
                    {!isOwnProfile && !hasReviewed && (
                        <TouchableOpacity
                            style={styles.addReviewButton}
                            onPress={() => setShowAddReviewModal(true)}
                        >
                            <Ionicons name="add-circle" size={20} color={theme.colors.accent.default} />
                            <Text style={styles.addReviewText}>Donner un avis</Text>
                        </TouchableOpacity>
                    )}
                </View>
                <ReviewsList
                    key={refreshKey}
                    userId={profileUser.id}
                    onReviewDeleted={handleReviewSuccess}
                />
            </View>

            {/* Add Review Modal */}
            <AddReviewModal
                visible={showAddReviewModal}
                reviewedUserId={profileUser.id}
                reviewedUserName={`${profileUser.prenom} ${profileUser.nom}`}
                onClose={() => setShowAddReviewModal(false)}
                onSuccess={handleReviewSuccess}
            />
        </ScrollView >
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
        sectionHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
        },
        sectionTitle: {
            fontSize: 16,
            fontWeight: '700',
            color: theme.colors.text.secondary,
            marginLeft: 4,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
        },
        addReviewButton: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 8,
            backgroundColor: theme.colors.bg.elevated,
        },
        addReviewText: {
            fontSize: 14,
            fontWeight: '600',
            color: theme.colors.accent.default,
            marginLeft: 4,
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

