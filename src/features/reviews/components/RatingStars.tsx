import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../shared/theme/provider';

interface RatingStarsProps {
    rating: number;
    size?: number;
    color?: string;
    emptyColor?: string;
}

/**
 * Composant pour afficher des étoiles de notation
 */
export default function RatingStars({
    rating,
    size = 16,
    color,
    emptyColor
}: RatingStarsProps) {
    const { theme } = useTheme();
    const defaultColor = color || theme.colors.status.warning;
    const defaultEmptyColor = emptyColor || theme.colors.state.disabled;

    const stars = [];

    for (let i = 1; i <= 5; i++) {
        stars.push(
            <Ionicons
                key={i}
                name={i <= rating ? 'star' : 'star-outline'}
                size={size}
                color={i <= rating ? defaultColor : defaultEmptyColor}
                style={styles.star}
            />
        );
    }

    return <View style={styles.container}>{stars}</View>;
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    star: {
        marginRight: 2,
    },
});
