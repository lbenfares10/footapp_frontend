import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../shared/theme/provider';

interface RatingInputProps {
    value: number;
    onChange: (rating: number) => void;
    size?: number;
    color?: string;
    emptyColor?: string;
}

/**
 * Composant pour sélectionner une note (1-5 étoiles)
 */
export default function RatingInput({
    value,
    onChange,
    size = 32,
    color,
    emptyColor
}: RatingInputProps) {
    const { theme } = useTheme();
    const [hoverRating, setHoverRating] = useState(0);

    const defaultColor = color || theme.colors.status.warning;
    const defaultEmptyColor = emptyColor || theme.colors.state.disabled;

    const stars = [];

    for (let i = 1; i <= 5; i++) {
        const filled = i <= (hoverRating || value);
        stars.push(
            <TouchableOpacity
                key={i}
                onPress={() => onChange(i)}
                onPressIn={() => setHoverRating(i)}
                onPressOut={() => setHoverRating(0)}
                activeOpacity={0.7}
            >
                <Ionicons
                    name={filled ? 'star' : 'star-outline'}
                    size={size}
                    color={filled ? defaultColor : defaultEmptyColor}
                    style={styles.star}
                />
            </TouchableOpacity>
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
        marginHorizontal: 4,
    },
});
