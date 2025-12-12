import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TextInput,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import RatingInput from './RatingInput';
import { useTheme } from '../../../shared/theme/provider';
import type { Theme } from '../../../shared/theme/types';
import { useTranslation } from '../../../shared/locales/provider';
import { createReview } from '../api';
import type { CreateReviewRequest } from '../../../data/dto/Review';

interface AddReviewModalProps {
    visible: boolean;
    reviewedUserId: number;
    reviewedUserName: string;
    onClose: () => void;
    onSuccess: () => void;
}

/**
 * Modal pour créer un nouvel avis
 */
export default function AddReviewModal({
    visible,
    reviewedUserId,
    reviewedUserName,
    onClose,
    onSuccess,
}: AddReviewModalProps) {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const styles = useMemo(() => createStyles(theme), [theme]);

    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (rating === 0 || !rating) {
            Alert.alert(t.reviews.addReview.alerts.error, t.reviews.addReview.errors.selectRating);
            return;
        }

        if (comment.length > 500) {
            Alert.alert(t.reviews.addReview.alerts.error, t.reviews.addReview.errors.commentTooLong);
            return;
        }

        try {
            setLoading(true);
            const request: CreateReviewRequest = {
                reviewedUserId: reviewedUserId,
                rating: Math.floor(rating), // S'assurer que c'est un entier
                comment: comment.trim() || undefined,
            };

            console.log('Sending review request:', request); // Debug

            await createReview(request);
            Alert.alert(t.reviews.addReview.success.title, t.reviews.addReview.success.message);
            handleClose();
            onSuccess();
        } catch (error: any) {
            console.error('Error creating review:', error); // Debug
            // Essayer d'extraire le message d'erreur du backend
            const message = error?.message || t.reviews.addReview.alerts.genericError;
            Alert.alert(t.reviews.addReview.alerts.error, message);
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setRating(0);
        setComment('');
        onClose();
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={handleClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.overlay}
            >
                <TouchableOpacity
                    style={styles.backdrop}
                    activeOpacity={1}
                    onPress={handleClose}
                />
                <View style={styles.modal}>
                    <View style={styles.header}>
                        <Text style={styles.title}>{t.reviews.addReview.title}</Text>
                        <TouchableOpacity onPress={handleClose}>
                            <Ionicons name="close" size={24} color={theme.colors.text.primary} />
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.subtitle}>
                        {t.reviews.addReview.subtitle.replace('{userName}', reviewedUserName)}
                    </Text>

                    <View style={styles.ratingSection}>
                        <Text style={styles.label}>{t.reviews.addReview.ratingLabel}</Text>
                        <RatingInput
                            value={rating}
                            onChange={setRating}
                            color={theme.colors.accent.default}
                        />
                    </View>

                    <View style={styles.commentSection}>
                        <Text style={styles.label}>
                            {t.reviews.addReview.commentLabel}
                        </Text>
                        <TextInput
                            style={styles.input}
                            placeholder={t.reviews.addReview.commentPlaceholder}
                            placeholderTextColor={theme.colors.text.muted}
                            value={comment}
                            onChangeText={setComment}
                            multiline
                            numberOfLines={4}
                            maxLength={500}
                            textAlignVertical="top"
                        />
                        <Text style={styles.charCount}>
                            {t.reviews.addReview.charCount.replace('{count}', comment.length.toString())}
                        </Text>
                    </View>

                    <View style={styles.buttons}>
                        <TouchableOpacity
                            style={[styles.button, styles.cancelButton]}
                            onPress={handleClose}
                            disabled={loading}
                        >
                            <Text style={styles.cancelButtonText}>{t.reviews.addReview.cancelButton}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.button, styles.submitButton]}
                            onPress={handleSubmit}
                            disabled={loading || rating === 0}
                        >
                            {loading ? (
                                <ActivityIndicator color={theme.colors.accent.onAccent} />
                            ) : (
                                <Text style={styles.submitButtonText}>{t.reviews.addReview.submitButton}</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
        overlay: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
        },
        backdrop: {
            ...StyleSheet.absoluteFillObject,
            backgroundColor: theme.colors.bg.overlayScrim,
        },
        modal: {
            backgroundColor: theme.colors.bg.surface,
            borderRadius: 16,
            padding: 24,
            width: '90%',
            maxWidth: 400,
            elevation: 5,
            shadowColor: theme.colors.shadow.default,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 4,
        },
        header: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
        },
        title: {
            fontSize: 20,
            fontWeight: '700',
            color: theme.colors.text.primary,
        },
        subtitle: {
            fontSize: 14,
            color: theme.colors.text.secondary,
            marginBottom: 24,
        },
        ratingSection: {
            marginBottom: 24,
        },
        label: {
            fontSize: 14,
            fontWeight: '600',
            color: theme.colors.text.primary,
            marginBottom: 12,
        },
        commentSection: {
            marginBottom: 24,
        },
        input: {
            backgroundColor: theme.colors.bg.elevated,
            borderRadius: 8,
            padding: 12,
            fontSize: 14,
            color: theme.colors.text.primary,
            borderWidth: 1,
            borderColor: theme.colors.border.default,
            minHeight: 100,
        },
        charCount: {
            fontSize: 12,
            color: theme.colors.text.muted,
            textAlign: 'right',
            marginTop: 4,
        },
        buttons: {
            flexDirection: 'row',
            gap: 12,
        },
        button: {
            flex: 1,
            paddingVertical: 12,
            borderRadius: 8,
            alignItems: 'center',
            justifyContent: 'center',
        },
        cancelButton: {
            backgroundColor: theme.colors.bg.elevated,
            borderWidth: 1,
            borderColor: theme.colors.border.default,
        },
        cancelButtonText: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.colors.text.primary,
        },
        submitButton: {
            backgroundColor: theme.colors.accent.default,
        },
        submitButtonText: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.colors.accent.onAccent,
        },
    });
