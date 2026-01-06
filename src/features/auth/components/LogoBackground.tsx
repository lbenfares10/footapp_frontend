import React from 'react';
import { StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

type LogoBackgroundProps = {
    children?: React.ReactNode;
    style?: StyleProp<ViewStyle>;
};

export default function LogoBackground({ children, style }: LogoBackgroundProps) {
    return (
        <LinearGradient
            colors={['#8F2A27', '#6E2321', '#4A1413']}
            locations={[0, 0.55, 1]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={[styles.container, style]}
        >
            {children}
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
