import React, { ReactNode, useMemo } from 'react';
import { View, StyleProp, StyleSheet, ViewStyle, Platform, ScrollView, KeyboardAvoidingView } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import {
  KeyboardAwareScrollView,
  KeyboardStickyView,
  useReanimatedKeyboardAnimation,
} from 'react-native-keyboard-controller';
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

  // Sur iOS, utiliser KeyboardAvoidingView natif pour une meilleure compatibilité
  if (Platform.OS === 'ios') {
    const keyboardVerticalOffset = bottomInset + extraBottomOffset;

    return (
      <KeyboardAvoidingView
        style={styles.flex}
        behavior="padding"
        keyboardVerticalOffset={keyboardVerticalOffset}
      >
        {withScroll ? (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={[styles.content, contentContainerStyle]}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        ) : (
          <View style={styles.flex}>
            {children}
          </View>
        )}

        {/* Accessoire non supporté sur iOS avec cette implémentation */}
        {accessory && (
          <View style={styles.accessoryInner}>
            {accessory}
          </View>
        )}
      </KeyboardAvoidingView>
    );
  }

  // Sur Android, utiliser react-native-keyboard-controller pour de meilleures performances
  /**
   * Hook recommandé par la doc pour obtenir des valeurs animées du clavier.
   * - height.value : 0 → keyboardHeight
   * - progress.value : 0 (fermé) → 1 (ouvert)
   */
  const { height } = useReanimatedKeyboardAnimation();

  /**
   * Variante non-scroll : on pousse le contenu au-dessus du clavier
   * en ajoutant un paddingBottom animé = height + offsets.
   *
   * ⚠️ Si vous utilisez KeyboardAwareScrollView, PAS BESOIN de ce padding :
   * la ScrollView s'occupe d'assurer la visibilité de l'input focus (utilisez
   * plutôt bottomOffset/extraKeyboardSpace côté ScrollView).
   */
  const animatedBottomPadding = useAnimatedStyle(() => ({
    paddingBottom: withScroll
      ? 0 // géré par KeyboardAwareScrollView
      : height.value + extraBottomOffset + bottomInset,
  }));

  /**
   * Accessoire sticky : utilisez l'API officielle KeyboardStickyView.
   * → Ne pas bricoler un translateY manuel si vous voulez un comportement natif et fiable.
   *   Props utiles : offset.opened / offset.closed pour micro-ajustements.
   */
  const stickyOffset = useMemo(() => ({
    closed: 0,
    opened: 0, // ajustez (ex: 8/12) si vous voulez un petit gap visuel
  }), []);

  return (
    <View style={styles.flex}>
      <Animated.View style={[styles.flex, animatedBottomPadding]}>
        {/*
         * Variante Scroll : KeyboardAwareScrollView respecte les props documentées :
         * - bottomOffset : distance caret-clavier (équivalent à extraHeight de RNKAS)
         * - extraKeyboardSpace : étend/réduit la frame clavier pour mieux cohabiter avec un sticky footer
         */}
        {withScroll ? (
          <KeyboardAwareScrollView
            style={styles.flex}
            contentContainerStyle={[styles.content, contentContainerStyle]}
            bottomOffset={awareBottomOffset}
            extraKeyboardSpace={awareExtraKeyboardSpace}
            disableScrollOnKeyboardHide={false}
          >
            {children}
          </KeyboardAwareScrollView>
        ) : (
          <View style={styles.flex}>{children}</View>
        )}
      </Animated.View>

      {/* Footer collé au clavier (optionnel) */}
      {accessory ? (
        <KeyboardStickyView offset={stickyOffset} enabled>
          <View style={styles.accessoryInner}>{accessory}</View>
        </KeyboardStickyView>
      ) : null}
    </View>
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
