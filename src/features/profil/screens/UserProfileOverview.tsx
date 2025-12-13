import React, { useMemo, useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../../../shared/theme/provider';
import { useTranslation } from '../../../shared/locales/provider';
import type { Theme } from '../../../shared/theme/types';
import type { User } from '../../../data/dto/User';
import { useAuth } from '../../auth/provider/AuthProvider';
import AddReviewModal from '../../reviews/components/AddReviewModal';
import ReviewsList from '../../reviews/components/ReviewsList';
import { checkIfReviewed } from '../../reviews/api';
import ProfileHeader from '../components/ProfileHeader';

type UserProfileOverviewProps = {
    route: {
        params: {
            user: User;
        };
    };
};

export default function UserProfileOverview({ route }: UserProfileOverviewProps) {
    const { user: profileUser } = route.params;
    const { user: currentUser } = useAuth();
    const { theme } = useTheme();
    const { t } = useTranslation();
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
            <ProfileHeader
                user={profileUser}
                showEditButton={false}
            />

            {/* Reviews Section */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>{t.profil.userProfile.reviews}</Text>
                    {!isOwnProfile && !hasReviewed && (
                        <TouchableOpacity
                            style={styles.addReviewButton}
                            onPress={() => setShowAddReviewModal(true)}
                        >
                            <Ionicons name="add-circle" size={20} color={theme.colors.accent.default} />
                            <Text style={styles.addReviewText}>{t.profil.userProfile.giveReview}</Text>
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
    });
