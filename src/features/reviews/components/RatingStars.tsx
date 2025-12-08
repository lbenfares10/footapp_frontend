import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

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
    color = '#FFD700',
    emptyColor = '#D3D3D3'
}: RatingStarsProps) {
    const stars = [];

    for (let i = 1; i <= 5; i++) {
        stars.push(
            <Ionicons
                key={i}
                name={i <= rating ? 'star' : 'star-outline'}
                size={size}
                color={i <= rating ? color : emptyColor}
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
