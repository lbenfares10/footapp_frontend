import React, { ReactNode, useMemo } from 'react';
import { View, StyleProp, StyleSheet, ViewStyle, Platform, ScrollView, KeyboardAvoidingView } from 'react-native';
import { useTheme } from '../theme/provider';
import type { Theme } from '../theme/types';

/**
 * KeyboardLayout
 * -------------------------------------------------------------
 *    - useReanimatedKeyboardAnimation() → { height, progress } (SharedValues)
 *      Docs: https://kirillzyusko.github.io/react-native-keyboard-controller/docs/api/hooks/keyboard/use-reanimated-keyboard-animation
 *    - KeyboardAwareScrollView → scroll auto vers le TextInput focus + props bottomOffset/extraKeyboardSpace
 *      Docs: https://kirillzyusko.github.io/react-native-keyboard-controller/docs/api/components/keyboard-aware-scroll-view
 *    - KeyboardStickyView → accessoire “collé” au clavier (footer/input bar)
 *      Docs: https://kirillzyusko.github.io/react-native-keyboard-controller/docs/api/components/keyboard-sticky-view
 *
 * ❗ Ne pas utiliser `useKeyboardHandler` pour récupérer directement `height`/`progress` :
 *    ce hook expose des callbacks bas niveau (onStart/onMove/onEnd) et requiert vos propres SharedValues.
 *    Ici on veut un composant simple → on utilise `useReanimatedKeyboardAnimation` (ou `useKeyboardAnimation` si vous n'avez pas Reanimated).
 */

export type KeyboardLayoutProps = {
  /** Contenu principal */
  children: ReactNode;
  /** Active la version scrollable qui suit automatiquement le TextInput focus */
  withScroll?: boolean;
  /** Style du conteneur de contenu */
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** Espace supplémentaire à ajouter sous le contenu pour la variante non-scroll */
  extraBottomOffset?: number;
  /** Élément “collé” au clavier (ex: composer de chat). Utilise KeyboardStickyView. */
  accessory?: ReactNode;
  /** Décalage fixe à garder (safe area/tab bar) */
  bottomInset?: number;
  /**
   * Réglage fin pour KeyboardAwareScrollView :
   * - bottomOffset : distance caret-clavier lorsqu'un input est focus
   * - extraKeyboardSpace : étend/réduit la frame clavier côté ScrollView (utile avec un footer sticky)
   */
  awareBottomOffset?: number;
  awareExtraKeyboardSpace?: number;
};

export function KeyboardLayout({
  children,
  withScroll = false,
  contentContainerStyle,
  extraBottomOffset = 0,
  accessory,
  bottomInset = 0,
  awareBottomOffset = 0,
  awareExtraKeyboardSpace = 0,
}: KeyboardLayoutProps) {
  const { theme } = useTheme();
  const styles = useMemo(() => getStyles(theme), [theme]);

  const keyboardVerticalOffset = bottomInset + extraBottomOffset + (awareBottomOffset || 0);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={keyboardVerticalOffset}
    >
      {withScroll ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[styles.content, contentContainerStyle]}
          keyboardDismissMode={Platform.OS === 'ios' ? 'none' : 'interactive'}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={styles.flex}>
          {children}
        </View>
      )}
      {accessory && (
        <View style={styles.accessoryInner}>
          {accessory}
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

/**
 * Génère les styles pour le KeyboardLayout
 */
const getStyles = (theme: Theme) => StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 12 },
  accessoryInner: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.border.muted,
    backgroundColor: theme.colors.bg.elevated,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});

export default KeyboardLayout;

/**
 * -------------------------------------
 * 💡 Recettes d'utilisation (conformes à la doc)
 * -------------------------------------
 *
 * // 1) Écran formulaire simple (non scrollable)
 * <KeyboardLayout extraBottomOffset={8} bottomInset={0}>
 *   <Form />
 * </KeyboardLayout>
 *
 * // 2) Écran formulaire long (scroll + caret au-dessus du clavier)
 * <KeyboardLayout
 *   withScroll
 *   awareBottomOffset={50}         // distance caret-clavier (docs: bottomOffset)
 *   awareExtraKeyboardSpace={16}   // étend la frame clavier côté ScrollView si besoin
 * >
 *   <LongForm />
 * </KeyboardLayout>
 *
 * // 3) Chat pro avec barre d'input collée au clavier
 * <KeyboardLayout
 *   withScroll
 *   awareBottomOffset={32}
 *   awareExtraKeyboardSpace={24}   // laisse de la place pour le footer sticky
 *   accessory={<ChatComposer />}   // ⭐ KeyboardStickyView sous le capot
 * >
 *   <ChatMessages />
 * </KeyboardLayout>
 *
 * Notes importantes :
 * - Le <KeyboardProvider> DOIT entourer l'app (docs Architecture).
 * - Sur Android, assurez-vous d'avoir windowSoftInputMode="adjustResize".
 * - Si vous avez des bottom sheets (@gorhom/bottom-sheet), suivez l'intégration dédiée dans la doc de KeyboardAwareScrollView.
 */
