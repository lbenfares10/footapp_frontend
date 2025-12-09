import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Alert,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../../shared/theme/provider';
import { useAuth } from '../../auth/provider/AuthProvider';
import type { Theme } from '../../../shared/theme/types';
import ReviewsList from '../../reviews/components/ReviewsList';

const defaultAvatar =
    'https://ui-avatars.com/api/?name=User&background=4CB881&color=fff&size=256';

type MenuItem = {
    id: string;
    title: string;
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
    color?: string;
};

export default function ProfileScreen() {
    const { theme } = useTheme();
    const { user, signOut } = useAuth();
    const navigation = useNavigation<any>();
    const styles = createStyles(theme);
    const [refreshKey, setRefreshKey] = useState(0);

    const handleEditProfile = () => {
        navigation.navigate('EditProfile');
    };

    const handleSettings = () => {
        navigation.navigate('Settings');
    };

    const handleHelp = () => {
        navigation.navigate('HelpSupport');
    };

    const handleAbout = () => {
        navigation.navigate('About');
    };

    const handlePrivacy = () => {
        navigation.navigate('PrivacyPolicy');
    };

    const handleTerms = () => {
        navigation.navigate('TermsConditions');
    };

    const handleLogout = () => {
        Alert.alert(
            'Déconnexion',
            'Êtes-vous sûr de vouloir vous déconnecter ?',
            [
                { text: 'Annuler', style: 'cancel' },
                { text: 'Déconnexion', style: 'destructive', onPress: signOut },
            ]
        );
    };

    const accountMenuItems: MenuItem[] = [
        {
            id: 'edit',
            title: 'Éditer le profil',
            icon: 'create-outline',
            onPress: handleEditProfile,
        },
        {
            id: 'settings',
            title: 'Paramètres',
            icon: 'settings-outline',
            onPress: handleSettings,
        },
    ];

    const supportMenuItems: MenuItem[] = [
        {
            id: 'help',
            title: 'Aide & Support',
            icon: 'help-circle-outline',
            onPress: handleHelp,
        },
        {
            id: 'about',
            title: 'À Propos',
            icon: 'information-circle-outline',
            onPress: handleAbout,
        },
    ];

    const legalMenuItems: MenuItem[] = [
        {
            id: 'privacy',
            title: 'Confidentialité',
            icon: 'shield-checkmark-outline',
            onPress: handlePrivacy,
        },
        {
            id: 'terms',
            title: 'Conditions d\'utilisation',
            icon: 'document-text-outline',
            onPress: handleTerms,
        },
    ];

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
            <Ionicons name="chevron-forward" size={20} color={theme.colors.text.muted} />
        </TouchableOpacity>
    );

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
                    <TouchableOpacity style={styles.editAvatarButton} onPress={handleEditProfile}>
                        <Ionicons name="camera" size={18} color={theme.colors.accent.onAccent} />
                    </TouchableOpacity>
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
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Ionicons name="trophy" size={20} color={theme.colors.accent.default} />
                        <Text style={styles.statValue}>{user?.mvpCount || 0}</Text>
                        <Text style={styles.statLabel}>MVP</Text>
                    </View>
                </View>
            </View>

            {/* Reviews Section */}
            {user?.id && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Mes avis</Text>
                    <ReviewsList
                        key={refreshKey}
                        userId={user.id}
                        onReviewDeleted={() => setRefreshKey(prev => prev + 1)}
                    />
                </View>
            )}

            {/* Account Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Compte</Text>
                <View style={styles.menuCard}>
                    {accountMenuItems.map(renderMenuItem)}
                </View>
            </View>

            {/* Support Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Support</Text>
                <View style={styles.menuCard}>
                    {supportMenuItems.map(renderMenuItem)}
                </View>
            </View>

            {/* Legal Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Légal</Text>
                <View style={styles.menuCard}>
                    {legalMenuItems.map(renderMenuItem)}
                </View>
            </View>

            {/* Logout Button */}
            <TouchableOpacity
                style={styles.logoutButton}
                onPress={handleLogout}
                activeOpacity={0.8}
            >
                <Ionicons name="log-out-outline" size={22} color={theme.colors.accent.onAccent} />
                <Text style={styles.logoutText}>Se déconnecter</Text>
            </TouchableOpacity>

            {/* App Version */}
            <Text style={styles.versionText}>Version 1.0.0</Text>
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
        editAvatarButton: {
            position: 'absolute',
            bottom: 0,
            right: 0,
            backgroundColor: theme.colors.accent.default,
            width: 36,
            height: 36,
            borderRadius: 18,
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 3,
            borderColor: theme.colors.bg.elevated,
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
        logoutButton: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            marginHorizontal: 16,
            marginTop: 32,
            paddingVertical: 16,
            borderRadius: 16,
            backgroundColor: theme.colors.status.danger,
            borderWidth: 1.5,
            borderColor: theme.colors.status.danger,
        },
        logoutText: {
            fontSize: 16,
            fontWeight: '700',
            color: theme.colors.accent.onAccent,
            marginLeft: 8,
        },
        versionText: {
            textAlign: 'center',
            color: theme.colors.text.muted,
            fontSize: 12,
            marginTop: 24,
        },
    });
