import React from 'react';
import { View, TouchableOpacity, StyleSheet, Platform, Text } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, {
    useAnimatedStyle,
    withSpring,
    withTiming
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../shared/theme/provider';
import { useMessages } from '../../../features/messages/provider/MessageProvider';
import { useNotifications } from '../../../features/notifications/services/NotificationProvider';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export default function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();
    const { unreadTotal } = useMessages();
    const { unreadCount } = useNotifications();

    const getIconName = (routeName: string, focused: boolean): keyof typeof Ionicons.glyphMap => {
        switch (routeName) {
            case 'Search':
                return focused ? 'search' : 'search-outline';
            case 'Publish':
                return focused ? 'add-circle' : 'add-circle-outline';
            case 'MyMatches':
                return focused ? 'football' : 'football-outline';
            case 'Chat':
                return focused ? 'chatbubbles' : 'chatbubbles-outline';
            case 'Profile':
                return focused ? 'person' : 'person-outline';
            default:
                return 'home-outline';
        }
    };

    return (
        <View
            style={[
                styles.container,
                {
                    paddingBottom: insets.bottom > 0 ? insets.bottom + 15 : 22,
                    paddingHorizontal: 16,
                },
            ]}
        >
            <View
                style={[
                    styles.tabBar,
                    {
                        backgroundColor: theme.colors.bg.elevated,
                        borderColor: theme.colors.border.default,
                        shadowColor: theme.colors.shadow.default,
                    },
                ]}
            >
                {state.routes.map((route, index) => {
                    const { options } = descriptors[route.key];
                    const label =
                        options.tabBarLabel !== undefined
                            ? options.tabBarLabel
                            : options.title !== undefined
                                ? options.title
                                : route.name;

                    const isFocused = state.index === index;

                    const onPress = () => {
                        const event = navigation.emit({
                            type: 'tabPress',
                            target: route.key,
                            canPreventDefault: true,
                        });

                        if (!isFocused && !event.defaultPrevented) {
                            navigation.navigate(route.name);
                        }
                    };

                    const onLongPress = () => {
                        navigation.emit({
                            type: 'tabLongPress',
                            target: route.key,
                        });
                    };

                    // Animation pour l'icône avec rotation subtile
                    const animatedIconStyle = useAnimatedStyle(() => {
                        const scale = withSpring(isFocused ? 1.15 : 1, {
                            damping: 12,
                            stiffness: 180,
                        });

                        const translateY = withSpring(isFocused ? -2 : 0, {
                            damping: 15,
                            stiffness: 150,
                        });

                        return {
                            transform: [{ scale }, { translateY }],
                        };
                    });

                    // Animation pour le conteneur avec effet pill
                    const animatedContainerStyle = useAnimatedStyle(() => {
                        const backgroundColor = withTiming(
                            isFocused ? theme.colors.accent.default : 'transparent',
                            { duration: 250 }
                        );

                        const scale = withSpring(isFocused ? 1.02 : 1, {
                            damping: 15,
                            stiffness: 150,
                        });

                        return {
                            backgroundColor,
                            transform: [{ scale }]
                        };
                    });

                    // Animation pour le texte
                    const animatedTextStyle = useAnimatedStyle(() => {
                        const opacity = withTiming(isFocused ? 1 : 0.7, {
                            duration: 200,
                        });

                        return {
                            opacity,
                        };
                    });

                    // Afficher le badge seulement pour l'onglet Chat et s'il y a des messages non lus
                    const showUnreadBadge = route.name === 'Chat' && unreadTotal > 0;

                    const isBig = unreadCount > 9;
                    const badgeSize = isBig ? 22 : 18;


                    return (
                        <AnimatedTouchable
                            key={route.key}
                            accessibilityRole="button"
                            accessibilityState={isFocused ? { selected: true } : {}}
                            accessibilityLabel={options.tabBarAccessibilityLabel}
                            onPress={onPress}
                            onLongPress={onLongPress}
                            style={[styles.tabButton, animatedContainerStyle]}
                            activeOpacity={0.7}
                        >
                            <Animated.View style={[animatedIconStyle, { position: 'relative' }]}>
                                <Ionicons
                                    name={getIconName(route.name, isFocused)}
                                    size={isFocused ? 28 : 24}
                                    color={isFocused ? theme.colors.accent.onAccent : theme.colors.text.secondary}
                                />
                                {showUnreadBadge && (
                                    <View style={styles.unreadBadge}>
                                        <Text style={styles.unreadText}>
                                            {unreadTotal > 99 ? '99+' : unreadTotal}
                                        </Text>
                                    </View>
                                )}
                                {route.name === "Profile" && unreadCount > 0 && (
                                    <View
                                        style={{
                                            position: "absolute",
                                            top: -10,
                                            right: -8,
                                            minWidth: unreadCount > 9 ? 26 : 18,
                                            height: unreadCount > 9 ? 26 : 18,
                                            borderRadius: unreadCount > 9 ? 13 : 9,
                                            paddingHorizontal: unreadCount > 9 ? 4 : 0,
                                            backgroundColor: "#E53935",
                                            justifyContent: "center",
                                            alignItems: "center",
                                            borderWidth: 1.5,
                                            borderColor: theme.colors.bg.elevated,
                                            zIndex: 20,
                                        }}
                                    >
                                        <Text
                                            style={{
                                                color: "#FFFFFF",
                                                fontSize: unreadCount > 9 ? 11 : 12,
                                                fontWeight: "700",
                                            }}
                                        >
                                            {unreadCount > 9 ? "9+" : unreadCount}
                                        </Text>
                                    </View>
                                )}

                            </Animated.View>
                            {/* <Animated.Text
                                style={[
                                    styles.label,
                                    animatedTextStyle,
                                    {
                                        color: isFocused ? theme.colors.accent.onAccent : theme.colors.text.secondary,
                                        fontWeight: isFocused ? '700' : '600',
                                    },
                                ]}
                            >
                                {typeof label === 'string' ? label : ''}
                            </Animated.Text> */}
                        </AnimatedTouchable>
                    );
                })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingTop: 8,
    },
    tabBar: {
        flexDirection: 'row',
        borderRadius: 28,
        paddingVertical: 10,
        paddingHorizontal: 6,
        borderWidth: 1,
        ...Platform.select({
            ios: {
                shadowOffset: { width: 0, height: -6 },
                shadowOpacity: 0.15,
                shadowRadius: 16,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    tabButton: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        paddingHorizontal: 6,
        borderRadius: 20,
        gap: 3,
        minHeight: 60,
    },
    label: {
        fontSize: 10.5,
        marginTop: 3,
        letterSpacing: 0.2,
    },
    unreadBadge: {
        position: 'absolute',
        top: -5,
        right: -5,
        backgroundColor: '#E53935', // Rouge comme dans NotificationBell
        borderRadius: 10,
        minWidth: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 4,
        borderWidth: 2,
        borderColor: '#FFFFFF', // Blanc pour contraster avec la TabBar
    },
    unreadText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
});
