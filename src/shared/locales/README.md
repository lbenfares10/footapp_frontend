# 🌍 Système d'internationalisation (i18n)

Ce dossier contient le système d'internationalisation de l'application.

## 📁 Structure

```
src/
├── shared/
│   └── locales/
│       ├── provider.tsx        # LocaleProvider & hook useTranslation
│       ├── types.ts            # Types communs
│       ├── common.fr.ts        # Traductions communes (FR)
│       └── common.en.ts        # Traductions communes (EN)
└── features/
    └── [feature]/
        └── locales/
            ├── [feature].types.ts   # Types de traductions pour la feature
            ├── [feature].fr.ts      # Traductions FR
            └── [feature].en.ts      # Traductions EN
```

## 🚀 Utilisation dans un composant

### 1. Importer le hook

```tsx
import { useTranslation } from "@/shared/locales/provider";
```

### 2. Utiliser les traductions

```tsx
export default function MyComponent() {
  const { t, language, setLanguage } = useTranslation();
  
  return (
    <View>
      <Text>{t.auth.login.title}</Text>
      <Text>{t.common.submit}</Text>
      <Button onPress={() => setLanguage("en")} />
    </View>
  );
}
```

## ➕ Ajouter une nouvelle feature

### 1. Créer les types

`src/features/myfeature/locales/myfeature.types.ts`

```tsx
export interface MyFeatureTranslations {
    screen1: {
        title: string;
        description: string;
    };
    screen2: {
        title: string;
    };
}
```

### 2. Créer les traductions FR

`src/features/myfeature/locales/myfeature.fr.ts`

```tsx
import type { MyFeatureTranslations } from "./myfeature.types";

export const myFeatureFr: MyFeatureTranslations = {
    screen1: {
        title: "Mon titre",
        description: "Ma description",
    },
    screen2: {
        title: "Autre écran",
    },
};
```

### 3. Créer les traductions EN

`src/features/myfeature/locales/myfeature.en.ts`

```tsx
import type { MyFeatureTranslations } from "./myfeature.types";

export const myFeatureEn: MyFeatureTranslations = {
    screen1: {
        title: "My title",
        description: "My description",
    },
    screen2: {
        title: "Other screen",
    },
};
```

### 4. Intégrer dans le provider

`src/shared/locales/provider.tsx`

```tsx
// 1. Importer les types et traductions
import type { MyFeatureTranslations } from "../../features/myfeature/locales/myfeature.types";
import { myFeatureFr } from "../../features/myfeature/locales/myfeature.fr";
import { myFeatureEn } from "../../features/myfeature/locales/myfeature.en";

// 2. Ajouter au type Translations
export interface Translations extends CommonTranslations {
    auth: AuthTranslations;
    profil: ProfilTranslations;
    myFeature: MyFeatureTranslations;  // ← Ajouter ici
}

// 3. Ajouter aux traductions
const translations: Record<LanguageCode, Translations> = {
    fr: {
        ...commonFr,
        auth: authFr,
        profil: profilFr,
        myFeature: myFeatureFr,  // ← Ajouter ici
    },
    en: {
        ...commonEn,
        auth: authEn,
        profil: profilEn,
        myFeature: myFeatureEn,  // ← Ajouter ici
    },
};
```

### 5. Utiliser dans vos composants

```tsx
const { t } = useTranslation();

return <Text>{t.myFeature.screen1.title}</Text>;
```

## ✅ Avantages

- ✨ **Type-safe**: TypeScript garantit qu'aucune clé n'est manquante
- 🎯 **Simple**: Hook unique `useTranslation()` 
- 📦 **Modulaire**: Chaque feature a ses propres traductions
- 🔄 **Réactif**: Changement de langue en temps réel
- 🚀 **Performant**: Aucune bibliothèque externe
- 🛠️ **Maintenable**: Organisation claire par feature

## 🌐 Langues supportées

- 🇫🇷 Français (`fr`) - LTR
- 🇬🇧 English (`en`) - LTR
- 🇸🇦 العربية (`ar`) - RTL

## 🔄 Support RTL (Right-To-Left)

L'application supporte automatiquement le sens d'écriture RTL pour l'arabe :

### Ce qui change automatiquement :
- ✅ **Texte** : s'écrit de droite à gauche
- ✅ **Alignement** : `textAlign` s'inverse automatiquement
- ✅ **Flexbox** : `flexDirection: 'row'` devient `row-reverse`
- ✅ **Padding/Margin** : s'adaptent automatiquement
- ✅ **Navigation** : gestes de swipe s'inversent
- ✅ **Inputs** : curseur part de la droite

### Changements de langue RTL :
Quand vous changez vers/depuis une langue RTL (arabe), l'application affiche une alerte et redémarre automatiquement pour appliquer les changements. Ceci est nécessaire car React Native doit recharger complètement l'interface pour le RTL.

### Utilisation dans les composants :

```tsx
import { useTranslation, useRTL } from "@/shared/locales/provider";

export default function MyComponent() {
  const { t, isRTL } = useTranslation();

  return (
    <View>
      {/* Texte traduit */}
      <Text>{t.common.submit}</Text>

      {/* Icône qui s'inverse en RTL */}
      <Icon name={isRTL ? "arrow-left" : "arrow-right"} />

      {/* Élément qui doit TOUJOURS être à droite physiquement */}
      <View style={{ right: 10 }} />

      {/* Élément au début logique (gauche en LTR, droite en RTL) */}
      <View style={{ [isRTL ? 'right' : 'left']: 10 }} />
    </View>
  );
}
```

### Ajouter une nouvelle langue RTL :
1. Ajouter le code langue dans `RTL_LANGUAGES` dans `types.ts`
2. Créer les fichiers de traduction `.ar.ts`
3. Le RTL s'activera automatiquement avec redémarrage !

Pour ajouter une nouvelle langue, créer les fichiers `.ts` correspondants et les ajouter au `provider.tsx`.
