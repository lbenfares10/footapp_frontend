# ErrorHandler - Gestion d'erreurs centralisée

Ce module fournit un système unifié pour gérer les erreurs dans l'application React Native. Il combine logging, gestion d'erreurs utilisateur et préparation pour monitoring externe.

## Table des matières

- [Vue d'ensemble](#vue-densemble)
- [Installation](#installation)
- [Utilisation de base](#utilisation-de-base)
- [API détaillée](#api-détaillée)
- [Configuration](#configuration)
- [Intégration avec Sentry](#intégration-avec-sentry)
- [Exemples pratiques](#exemples-pratiques)
- [Meilleures pratiques](#meilleures-pratiques)

## Vue d'ensemble

Le système ErrorHandler comprend :

- **Logger** : Logging structuré avec niveaux (debug, info, warn, error)
- **ErrorHandler** : Gestion des erreurs utilisateur avec toasts
- **ExternalLogger** : Interface pour services externes (Sentry, etc.)
- **Hook useErrorHandler** : Intégration React facile

### Avantages

- ✅ Cohérence dans toute l'app
- ✅ Logging structuré et configurable
- ✅ Gestion d'erreurs utilisateur (toasts)
- ✅ Préparation pour monitoring en production
- ✅ TypeScript complet
- ✅ Non-bloquant

## Installation

Le module est déjà intégré dans l'app. Importez depuis :

```typescript
import { createLogger, useErrorHandler, ErrorHandler } from './shared/utils/errorHandler';
```

## Utilisation de base

### Dans un composant React

```typescript
import React from 'react';
import { useErrorHandler } from '../shared/utils/errorHandler';

function MonComposant() {
  const errorHandler = useErrorHandler('MonComposant');

  const handleAction = async () => {
    try {
      await apiCall();
    } catch (error) {
      // Log + affiche un toast d'erreur
      errorHandler.handleApiError(error);
    }
  };

  return (
    <button onPress={handleAction}>
      Action
    </button>
  );
}
```

### Dans un module/fonction

```typescript
import { createLogger } from '../shared/utils/errorHandler';

const logger = createLogger('AuthAPI');

export async function login(credentials) {
  try {
    logger.info('Tentative de connexion', { email: credentials.email });
    const response = await http.post('/login', credentials);
    logger.info('Connexion réussie');
    return response.data;
  } catch (error) {
    logger.error('Échec de connexion', error);
    throw error; // Laisser le composant gérer l'affichage
  }
}
```

## API détaillée

### Logger

Classe pour logging structuré.

```typescript
const logger = createLogger('NomDuModule');

// Méthodes de logging
logger.debug('Message debug', contexteOptionnel);
logger.info('Information générale', contexteOptionnel);
logger.warn('Avertissement', contexteOptionnel);
logger.error('Message d\'erreur', erreur, contexteOptionnel);
```

### ErrorHandler

Classe pour gestion d'erreurs utilisateur.

```typescript
const errorHandler = new ErrorHandler('Contexte');
errorHandler.setToast(toastHook); // Nécessaire pour les toasts

// Gérer erreur API (normalise le message + toast)
const message = errorHandler.handleApiError(error, 'Message de fallback');

// Gérer erreur générique (toast + logging)
errorHandler.handleError(error, 'Message personnalisé');

// Seulement logging (pas de toast)
errorHandler.logError(error, 'Message optionnel');

// Wrapper async avec gestion d'erreur
const result = await errorHandler.wrapAsync(
  () => fetchData(),
  'Message si échec'
);
```

### useErrorHandler Hook

Hook React qui combine ErrorHandler + ToastProvider.

```typescript
function useErrorHandler(context: string): ErrorHandler
```

### setExternalLogger

Configure un logger externe pour monitoring en production.

```typescript
setExternalLogger({
  log: (level: LogLevel, message: string, error?: Error, context?: any) => {
    // Envoyer à Sentry, Firebase, etc.
  }
});
```

## Configuration

### LOG_CONFIG

```typescript
const LOG_CONFIG = {
  enableConsoleLogging: __DEV__,     // Log en console en dev
  enableExternalLogging: false,      // Activer logger externe
};
```

### Niveaux de log

```typescript
enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}
```

## Intégration avec Sentry

### 1. Installer Sentry

```bash
npm install @sentry/react-native
```

### 2. Configurer dans App.tsx

```typescript
import * as Sentry from '@sentry/react-native';
import { setExternalLogger } from './shared/utils/errorHandler';

// Initialiser Sentry
Sentry.init({
  dsn: 'YOUR_DSN',
});

// Configurer ErrorHandler pour Sentry
setExternalLogger({
  log: (level, message, error, context) => {
    if (level === 'error') {
      Sentry.captureException(error || new Error(message), {
        extra: context,
      });
    } else {
      Sentry.captureMessage(message, level as any);
    }
  },
});

// Activer logging externe
// Dans errorHandler.ts : LOG_CONFIG.enableExternalLogging = true;
```

## Exemples pratiques

### Gestion d'erreur dans un écran

```typescript
import { useErrorHandler } from '../../shared/utils/errorHandler';

function LoginScreen() {
  const errorHandler = useErrorHandler('LoginScreen');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (credentials) => {
    setLoading(true);
    try {
      const user = await login(credentials);
      navigation.navigate('Home');
    } catch (error) {
      errorHandler.handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View>
      {/* Formulaire */}
      <Button
        title="Se connecter"
        onPress={handleLogin}
        loading={loading}
      />
    </View>
  );
}
```

### Logging dans une API

```typescript
import { createLogger } from '../shared/utils/errorHandler';

const logger = createLogger('UserAPI');

class UserAPI {
  async getUser(id: number) {
    logger.debug('Récupération utilisateur', { userId: id });

    try {
      const response = await http.get(`/users/${id}`);
      logger.info('Utilisateur récupéré', { userId: id });
      return response.data;
    } catch (error) {
      logger.error('Échec récupération utilisateur', error, { userId: id });
      throw error;
    }
  }

  async updateUser(id: number, data: Partial<User>) {
    logger.info('Mise à jour utilisateur', { userId: id, fields: Object.keys(data) });

    try {
      const response = await http.put(`/users/${id}`, data);
      logger.info('Utilisateur mis à jour', { userId: id });
      return response.data;
    } catch (error) {
      logger.error('Échec mise à jour utilisateur', error, { userId: id });
      throw error;
    }
  }
}

export const userAPI = new UserAPI();
```

### Gestion d'erreurs async

```typescript
function useUserData(userId: number) {
  const errorHandler = useErrorHandler('useUserData');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    errorHandler.wrapAsync(async () => {
      const userData = await userAPI.getUser(userId);
      setUser(userData);
    }).then(() => {
      setLoading(false);
    });
  }, [userId]);

  return { user, loading };
}
```

## Meilleures pratiques

### 1. Utilisez des contextes descriptifs

```typescript
// ✅ Bon
const logger = createLogger('Auth/LoginScreen');
const errorHandler = useErrorHandler('Auth/LoginScreen');

// ❌ Éviter
const logger = createLogger('test');
const errorHandler = useErrorHandler('component');
```

### 2. Gérez les erreurs à la source

```typescript
// ✅ Dans l'API : log + throw
export async function apiCall() {
  try {
    return await http.get('/data');
  } catch (error) {
    logger.error('API call failed', error);
    throw error; // Laisser l'UI gérer l'affichage
  }
}

// ✅ Dans le composant : gérer l'affichage
const handleClick = async () => {
  try {
    await apiCall();
  } catch (error) {
    errorHandler.handleApiError(error); // Toast + logging déjà fait
  }
};
```

### 3. Utilisez le bon niveau de log

- **DEBUG** : Infos détaillées pour développement
- **INFO** : Actions importantes (connexion, création, etc.)
- **WARN** : Situations anormales mais non-bloquantes
- **ERROR** : Erreurs qui empêchent le fonctionnement

### 4. Incluez du contexte utile

```typescript
logger.error('Payment failed', error, {
  userId: user.id,
  amount: payment.amount,
  paymentMethod: payment.method,
});
```

### 5. Évitez les logs sensibles

```typescript
// ❌ Éviter
logger.info('Login attempt', { email, password: '***' });

// ✅ Préférer
logger.info('Login attempt', { email: maskEmail(email) });
```

## Architecture

```
src/shared/utils/errorHandler.ts
├── Logger (logging structuré)
├── ErrorHandler (gestion erreurs utilisateur)
├── useErrorHandler (hook React)
├── ExternalLogger (interface pour Sentry)
└── Configuration (LOG_CONFIG)
```

Le système est conçu pour être :
- **Modulaire** : Utilisez seulement ce dont vous avez besoin
- **Extensible** : Facile d'ajouter de nouvelles fonctionnalités
- **Non-intrusif** : N'interfère pas avec le code existant
- **Production-ready** : Logging configurable selon l'environnement
