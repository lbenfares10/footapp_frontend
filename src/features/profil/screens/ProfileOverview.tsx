import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../../shared/theme/provider';
import { useTranslation } from '../../../shared/locales/provider';
import { useAuth } from '../../auth/provider/AuthProvider';
import type { Theme } from '../../../shared/theme/types';
import ReviewsList from '../../reviews/components/ReviewsList';
import ProfileHeader from '../components/ProfileHeader';
import MenuSection, { type MenuItem } from '../components/MenuSection';
import * as ImagePicker from "expo-image-picker";
import { uploadUserAvatarAPI } from '../api';
import { useToast } from '../../../shared/toast/ToastProvider';
import { deleteAccountAPI } from '../api';


export default function ProfileOverview() {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const toast = useToast();
    const { user, signOut, updateUser } = useAuth();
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
        toast.showActionToast({
            message: t.profil.profile.logoutConfirmMessage,
            type: "warning",
            actions: [
                {
                    label: t.profil.profile.cancel,
                    onPress: () => { },
                    variant: "secondary"
                },
                {
                    label: t.profil.profile.logout,
                    onPress: signOut,
                    variant: "primary"
                }
            ]
        });
    };

    const handleDeleteAccount = () => {
        toast.showActionToast({
            message: t.profil.profile.deleteAccountConfirmMessage,
            type: "error",
            actions: [
                {
                    label: t.profil.profile.cancel,
                    onPress: () => { },
                    variant: "secondary"
                },
                {
                    label: t.profil.profile.deleteAccount,
                    onPress: async () => {
                        try {
                            await deleteAccountAPI(user!.id);
                            signOut();
                        } catch (error) {
                            toast.error("Erreur lors de la suppression du compte");
                        }
                    },
                    variant: "primary"
                }
            ]
        });
    };

    const handleChangeAvatar = async () => {
        try {
            if (!user?.id) return;

            const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!perm.granted) {
                toast.error("Permission requise : Autorise l’accès à la galerie.");
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images"],
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.9,
            });

            if (result.canceled) return;

            const fileUri = result.assets[0].uri;

            // 1) upload -> renvoie l’URL publique créée par le backend
            const photoUrl = await uploadUserAvatarAPI(user.id, fileUri);
            
            
            // 2) met à jour user + storage via AuthProvider
            updateUser({ photoUrl: photoUrl + '?cache=' + Date.now() });

            toast.success("Photo de profil mise à jour.");
        } catch (e: any) {
            toast.error(e?.message ?? "Upload avatar impossible");
        }
    };


    const accountMenuItems: MenuItem[] = [
        {
            id: 'edit',
            title: t.profil.editProfile.title,
            icon: 'create-outline',
            onPress: handleEditProfile,
        },
        {
            id: 'settings',
            title: t.profil.settings.title,
            icon: 'settings-outline',
            onPress: handleSettings,
        },
    ];

    const supportMenuItems: MenuItem[] = [
        {
            id: 'help',
            title: t.profil.help.title,
            icon: 'help-circle-outline',
            onPress: handleHelp,
        },
        {
            id: 'about',
            title: t.profil.about.title,
            icon: 'information-circle-outline',
            onPress: handleAbout,
        },
    ];

    const legalMenuItems: MenuItem[] = [
        {
            id: 'privacy',
            title: t.profil.privacy.title,
            icon: 'shield-checkmark-outline',
            onPress: handlePrivacy,
        },
        {
            id: 'terms',
            title: t.profil.terms.title,
            icon: 'document-text-outline',
            onPress: handleTerms,
        },
    ];



    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
            {/* Profile Header */}
            <ProfileHeader
                user={user}
                showEditButton={true}
                onEditPress={handleEditProfile}
                onAvatarPress={handleChangeAvatar}
            />

            {/* Reviews Section */}
            {user?.id && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t.profil.profile.myReviews}</Text>
                    <ReviewsList
                        key={refreshKey}
                        userId={user.id}
                        onReviewDeleted={() => setRefreshKey(prev => prev + 1)}
                    />
                </View>
            )}

            {/* Account Section */}
            <MenuSection
                title={t.profil.profile.accountSection}
                items={accountMenuItems}
            />

            {/* Support Section */}
            <MenuSection
                title={t.profil.profile.supportSection}
                items={supportMenuItems}
            />

            {/* Legal Section */}
            <MenuSection
                title={t.profil.profile.legalSection}
                items={legalMenuItems}
            />

            {/* Logout Button */}
            <TouchableOpacity
                style={styles.logoutButton}
                onPress={handleLogout}
                activeOpacity={0.8}
            >
                <Ionicons name="log-out-outline" size={22} color={theme.colors.accent.onAccent} />
                <Text style={styles.logoutText}>{t.profil.profile.logout}</Text>
            </TouchableOpacity>

            {/* Delete Account Button */}
            <TouchableOpacity
                style={styles.deleteAccountButton}
                onPress={handleDeleteAccount}
                activeOpacity={0.8}
            >
                <Ionicons name="trash-outline" size={22} color={theme.colors.status.danger} />
                <Text style={styles.deleteAccountText}>{t.profil.profile.deleteAccount}</Text>
            </TouchableOpacity>

            {/* App Version */}
            <Text style={styles.versionText}>{t.profil.profile.version} 1.0.0</Text>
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
        deleteAccountButton: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            marginHorizontal: 16,
            marginTop: 16,
            paddingVertical: 12,
            borderRadius: 16,
            backgroundColor: 'transparent',
            borderWidth: 1.5,
            borderColor: theme.colors.status.danger,
        },
        deleteAccountText: {
            fontSize: 16,
            fontWeight: '700',
            color: theme.colors.status.danger,
            marginLeft: 8,
        },
        versionText: {
            textAlign: 'center',
            color: theme.colors.text.muted,
            fontSize: 12,
            marginTop: 24,
        },
    });
