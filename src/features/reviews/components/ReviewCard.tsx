import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Review } from '../../../data/dto/Review';
import RatingStars from './RatingStars';
import { useTheme } from '../../../shared/theme/provider';
import type { Theme } from '../../../shared/theme/types';
import { useTranslation } from '../../../shared/locales/provider';
import { formatDate } from '../../../shared/utils/date';
import { useToast } from '../../../shared/toast/ToastProvider';

const defaultAvatar = 'https://ui-avatars.com/api/?name=User&background=4CB881&color=fff&size=256';

interface ReviewCardProps {
    review: Review;
    canDelete?: boolean;
    onDelete?: (reviewId: number) => void;
}

export default function ReviewCard({ review, canDelete = false, onDelete }: ReviewCardProps) {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const styles = useMemo(() => createStyles(theme), [theme]);
    const toast = useToast();

    const handleDelete = () => {
        toast.showActionToast({
            message: t.reviews.reviewCard.delete.message,
            type: "warning",
            actions: [
                {
                    label: t.reviews.reviewCard.delete.cancel,
                    onPress: () => { },
                    variant: "secondary"
                },
                {
                    label: t.reviews.reviewCard.delete.confirm,
                    onPress: () => onDelete?.(review.id),
                    variant: "primary"
                }
            ]
        });
    };

    return (
        <View style={styles.card}>
            <View style={styles.header}>
                <View style={styles.userInfo}>
                    <Image
                        source={{ uri: review.reviewer.photoUrl || defaultAvatar }}
                        style={styles.avatar}
                    />
                    <View style={styles.info}>
                        <Text style={styles.name}>
                            {review.reviewer.prenom} {review.reviewer.nom}
                        </Text>
                        <Text style={styles.date}>{formatDate(review.createdAt, t.date)}</Text>
                    </View>
                </View>
                {canDelete && onDelete && (
                    <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
                        <Ionicons name="trash-outline" size={20} color={theme.colors.status.danger} />
                    </TouchableOpacity>
                )}
            </View>

            <View style={styles.ratingContainer}>
                <RatingStars rating={review.rating} size={16} />
            </View>

            {review.comment && (
                <Text style={styles.comment}>{review.comment}</Text>
            )}
        </View>
    );
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
        card: {
            backgroundColor: theme.colors.bg.elevated,
            borderRadius: 12,
            padding: 14,
            marginBottom: 10,
            borderWidth: 1,
            borderColor: theme.colors.border.muted,
        },
        header: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
        },
        userInfo: {
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
        },
        avatar: {
            width: 40,
            height: 40,
            borderRadius: 20,
            marginRight: 12,
        },
        info: {
            flex: 1,
        },
        name: {
            fontSize: 15,
            fontWeight: '600',
            color: theme.colors.text.primary,
        },
        date: {
            fontSize: 12,
            color: theme.colors.text.secondary,
            marginTop: 2,
        },
        deleteButton: {
            padding: 4,
        },
        ratingContainer: {
            marginBottom: 8,
        },
        comment: {
            fontSize: 14,
            color: theme.colors.text.primary,
            lineHeight: 20,
        },
    });
