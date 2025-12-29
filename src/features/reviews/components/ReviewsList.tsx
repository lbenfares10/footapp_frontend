import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, FlatList, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Review, UserRating } from '../../../data/dto/Review';
import { getReviewsByUser, getUserRating, deleteReview } from '../api';
import ReviewCard from './ReviewCard';
import RatingStars from './RatingStars';
import { useTheme } from '../../../shared/theme/provider';
import type { Theme } from '../../../shared/theme/types';
import { useTranslation } from '../../../shared/locales/provider';
import { useAuth } from '../../auth/provider/AuthProvider';
import { useToast } from '../../../shared/toast/ToastProvider';

interface ReviewsListProps {
    userId: number;
    onReviewDeleted?: () => void;
}

export default function ReviewsList({ userId, onReviewDeleted }: ReviewsListProps) {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const toast = useToast();
    const { user } = useAuth();
    const styles = useMemo(() => createStyles(theme), [theme]);

    const [reviews, setReviews] = useState<Review[]>([]);
    const [rating, setRating] = useState<UserRating | null>(null);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState(false);

    const loadData = useCallback(async () => {
        try {
            setLoading(true);
            const [reviewsData, ratingData] = await Promise.all([
                getReviewsByUser(userId),
                getUserRating(userId),
            ]);
            setReviews(reviewsData);
            setRating(ratingData);
        } catch (error) {
            toast.error('Error loading reviews:' + error);
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleDelete = async (reviewId: number) => {
        try {
            await deleteReview(reviewId);
            await loadData();
            onReviewDeleted?.();
        } catch (error: any) {
            toast.error('Error deleting review:' + error);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.accent.default} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Rating Summary - Toujours visible et cliquable */}
            {rating && rating.totalReviews > 0 && (
                <TouchableOpacity
                    style={styles.summary}
                    onPress={() => setExpanded(!expanded)}
                    activeOpacity={0.7}
                >
                    <View style={styles.ratingRow}>
                        <Text style={styles.averageRating}>
                            {rating.averageRating?.toFixed(1) || '0.0'}
                        </Text>
                        <View style={styles.ratingInfo}>
                            <RatingStars
                                rating={Math.round(rating.averageRating || 0)}
                                size={16}
                            />
                            <Text style={styles.totalReviews}>
                                {rating.totalReviews} {t.reviews.reviewsList.reviews}
                            </Text>
                        </View>
                        <Ionicons
                            name={expanded ? 'chevron-up' : 'chevron-down'}
                            size={20}
                            color={theme.colors.text.secondary}
                        />
                    </View>
                </TouchableOpacity>
            )}

            {/* Reviews List - Dépliable */}
            {expanded && (
                reviews.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="chatbox-outline" size={28} color={theme.colors.text.muted} />
                        <Text style={styles.emptyText}>{t.reviews.reviewsList.noReviews}</Text>
                    </View>
                ) : (
                    <FlatList
                        data={reviews}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={({ item }) => (
                            <ReviewCard
                                review={item}
                                canDelete={user?.id === item.reviewer.id}
                                onDelete={handleDelete}
                            />
                        )}
                        scrollEnabled={false}
                        contentContainerStyle={styles.listContent}
                    />
                )
            )}
        </View>
    );
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
        container: {
            flex: 1,
        },
        loadingContainer: {
            padding: 32,
            alignItems: 'center',
        },
        summary: {
            backgroundColor: theme.colors.bg.elevated,
            borderRadius: 12,
            padding: 14,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: theme.colors.border.muted,
        },
        ratingRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
        },
        averageRating: {
            fontSize: 32,
            fontWeight: '700',
            color: theme.colors.text.primary,
        },
        ratingInfo: {
            flex: 1,
            gap: 4,
        },
        totalReviews: {
            fontSize: 12,
            color: theme.colors.text.secondary,
        },
        emptyContainer: {
            padding: 40,
            alignItems: 'center',
            gap: 8,
        },
        emptyText: {
            fontSize: 13,
            color: theme.colors.text.secondary,
        },
        listContent: {
            paddingBottom: 16,
        },
    });
