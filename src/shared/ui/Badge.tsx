import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../shared/theme/provider';

interface BadgeProps {
    count: number;
    position?: {
        top: number;
        right: number;
    };
}

const Badge: React.FC<BadgeProps> = ({ count, position = { top: -5, right: -5 } }) => {
    const { theme } = useTheme();
    const isBig = count > 9;
    const displayCount = count > 99 ? '99+' : count > 9 ? '9+' : count.toString();

    return (
        <View
            style={{
                position: 'absolute',
                top: position.top,
                right: position.right,
                backgroundColor: theme.colors.status.danger,
                borderRadius: isBig ? 11 : 9,
                minWidth: isBig ? 22 : 18,
                height: isBig ? 22 : 18,
                justifyContent: 'center',
                alignItems: 'center',
                paddingHorizontal: isBig ? 4 : 0,
                borderWidth: 1.5,
                borderColor: theme.colors.bg.elevated,
                zIndex: 20,
            }}
        >
            <Text
                style={{
                    color: theme.colors.status.onDanger,
                    fontSize: isBig ? 11 : 12,
                    fontWeight: '700',
                }}
            >
                {displayCount}
            </Text>
        </View>
    );
};

export default Badge;
