import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../../../shared/theme/provider';
import { useTranslation } from '../../../shared/locales/provider';
import type { Theme } from '../../../shared/theme/types';
import type { User } from '../../../data/dto/User';
import UserStatsCard from './UserStatsCard';
import { buildDefaultAvatar } from '../services/settings';


  
type ProfileHeaderProps = {
    user: User | null;
    showEditButton?: boolean;
    onEditPress?: () => void;
    onAvatarPress?: () => void; 
};

export default function ProfileHeader({
    user,
    showEditButton = false,
    onEditPress,
    onAvatarPress,
}: ProfileHeaderProps) {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const styles = createStyles(theme);
    console.log(" user photo url : ",user?.photoUrl );
    return (
        <View style={styles.header}>
            <View style={styles.avatarContainer}>
                <Image
                    source={{ uri: user?.photoUrl || buildDefaultAvatar(user) }}
                    style={styles.avatar}
                    resizeMode="cover"
                />
                {showEditButton && (onAvatarPress || onEditPress) && (
                <TouchableOpacity
                    style={styles.editAvatarButton}
                    onPress={onAvatarPress ?? onEditPress}
                >
                    <Ionicons name="camera" size={18} color={theme.colors.accent.onAccent} />
                </TouchableOpacity>
                )}

            </View>
            <Text style={styles.userName}>
                {user?.prenom && user?.nom
                    ? `${user.prenom} ${user.nom}`
                    : user?.email || t.profil.profile.userFallback}
            </Text>
            <Text style={styles.userEmail}>{user?.email}</Text>

            {/* User Stats */}
            <UserStatsCard user={user} />
        </View>
    );
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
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
    });
