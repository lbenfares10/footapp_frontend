// KeyboardContainer.tsx
import React, { PropsWithChildren } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleProp,
  ViewStyle,
  TouchableWithoutFeedback,
  Keyboard,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';

type Props = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  backgroundColor?: string;
  /**
   * Offset supplémentaire si tu as une toolbar custom, un player, etc.
   */
  extraOffset?: number;
  /**
   * Sur iOS, tu peux forcer "position" si "padding" ne suffit pas
   */
  iosBehavior?: 'padding' | 'position' | 'height';
  /**
   * Sur Android, "height" est le plus fiable (évite "padding" qui peut clignoter)
   */
  androidBehavior?: 'padding' | 'position' | 'height';
  /**
   * Désactiver le tap pour fermer le clavier si besoin
   */
  dismissOnTap?: boolean;
}>;

export default function KeyboardContainer({
  children,
  style,
  backgroundColor,
  extraOffset = 0,
  iosBehavior = 'padding',
  androidBehavior = 'height',
  dismissOnTap = true,
}: Props) {
  const insets = useSafeAreaInsets();
  const headerHeight = (() => {
    try {
      return useHeaderHeight?.() ?? 0;
    } catch {
      return 0;
    }
  })();

  // Offset total : encoche/StatusBar + éventuel header + offset custom
  const keyboardVerticalOffset =
    (Platform.OS === 'ios' ? insets.top : 0) + headerHeight + extraOffset;

  const behavior = Platform.select({
    ios: iosBehavior,
    android: androidBehavior,
    default: undefined,
  });

  const Container = dismissOnTap ? TouchableWithoutFeedback : React.Fragment;
  const containerProps = dismissOnTap
    ? { onPress: Keyboard.dismiss, accessible: false }
    : {};

  return (
    <KeyboardAvoidingView
      style={[{ flex: 1, backgroundColor }, style]}
      behavior={behavior}
      keyboardVerticalOffset={keyboardVerticalOffset}
    >
      <Container {...containerProps}>
        <View>{children}</View>
      </Container>
    </KeyboardAvoidingView>
  );
}
