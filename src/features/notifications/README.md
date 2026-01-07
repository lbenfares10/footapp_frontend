# 🔔 Système de Notifications - Documentation Complète

## Vue d'ensemble

Le système de notifications de FootApp gère à la fois les **notifications push** (Expo) et les **notifications in-app** en temps réel via WebSocket. Il est conçu pour garantir que les utilisateurs reçoivent leurs notifications dès l'ouverture de l'app.

## 🏗️ Architecture

### Ordre des Providers (App.tsx)

```jsx
ToastProvider
└── ThemeProvider
    └── LocaleProvider
        └── ErrorBoundary
            └── AuthProvider          // 🔑 Authentification (user, token)
                └── NotificationProvider  // 📨 Notifications in-app
                    └── MessageProvider
                        └── SafeAreaProvider
                            └── AppContent     // 🎯 Push notifications + enregistrement
```

### Composants Principaux

- **`usePushNotifications`** - Hook pour les notifications push Expo
- **`NotificationProvider`** - Contexte pour les notifications in-app
- **`NotificationsScreen`** - Écran de liste des notifications
- **`InAppNotificationBanner`** - Bannière flottante pour nouvelles notifications
- **`notificationsWsClient`** - Client WebSocket STOMP

## 🔄 Flux de Fonctionnement

### 1. Au Démarrage de l'App

**AuthProvider :**
- Récupère `user` et `token` depuis AsyncStorage
- Fournit `useAuth()` aux composants enfants

**NotificationProvider :**
- Utilise `useAuth()` pour obtenir user/token
- Charge notifications existantes : `loadFromBackend()`
- Double chargement : immédiat + différé (1s) pour garantir disponibilité
- Connecte WebSocket : `createNotificationsClient()`

**AppContent :**
- Initialise `usePushNotifications()`
- Enregistre automatiquement le push token quand disponible

### 2. Notifications Push

```jsx
// Dans AppContent
const { expoPushToken } = usePushNotifications();
const { user, token } = useAuth(); // ✅ Token JWT aussi

useEffect(() => {
  if (expoPushToken && user?.id && token) { // ✅ Vérification complète
    updatePushToken(user.id, expoPushToken); // Backend
  }
}, [expoPushToken, user?.id, token]); // ✅ Toutes les dépendances
```

**Gestion des clics :**
- Navigation intelligente selon le type de notification
- `matchId` → détails du match
- `type` → screen appropriée (MyMatches, SearchHome, etc.)

### 3. Notifications In-App (WebSocket)

**Connexion :**
```javascript
const client = createNotificationsClient(token);
attachNotificationsHandlers(client, (newNotifs) => {
  setNotifications(prev => [...newNotifs, ...prev]);
});
client.activate();
```

**Réception temps réel :**
- Abonnement à `/user/queue/notifications`
- Parsing JSON des messages STOMP
- Mise à jour automatique de la liste
- Bannière auto-disparition après 4s

### 4. Affichage (NotificationsScreen)

**Chargement automatique :**
```jsx
useFocusEffect(
  useCallback(() => {
    loadFromBackend(); // Rechargement à chaque ouverture
  }, [loadFromBackend])
);
```

**Pull-to-refresh :**
- `RefreshControl` sur FlatList
- Rechargement manuel avec feedback toast

**Navigation corrigée :**
```jsx
if (notif.target.screen === 'MatchDetails') {
  navigation.navigate('MyMatches', {
    screen: 'MatchDetails',
    params: notif.target.params
  });
}
```

## 📁 Structure des Fichiers

```
src/features/notifications/
├── api.ts                    # API calls (get, markAsRead, etc.)
├── components/
│   ├── InAppNotificationBanner.tsx  # Bannière flottante
│   └── NotificationBell.tsx         # Indicateur cloche
├── hooks/
│   └── usePushNotifications.ts      # Push notifications Expo
├── locales/                  # Traductions (fr, en, ar)
├── screens/
│   └── NotificationsScreen.tsx      # Liste complète
└── services/
    ├── NotificationProvider.tsx     # Contexte principal
    └── notificationsWsClient.ts     # WebSocket STOMP
```

## 🔧 Configuration Requise

### App.json (Expo)
```json
{
  "plugins": [
    "expo-notifications"  // Requis pour les push notifications
  ]
}
```

### Backend
- Endpoint `/api/users/{userId}/push-token` pour enregistrer tokens
- WebSocket STOMP sur `/api/ws`
- Queue `/user/queue/notifications` pour les notifications temps réel

## 🐛 Debugging & Logs

### Logs Disponibles

| Emoji | Signification | Localisation |
|-------|---------------|--------------|
| 🚀 | Initialisation | usePushNotifications |
| ✅ | Succès | Tous les composants |
| ❌ | Erreurs | Tous les composants |
| 🔄 | Rechargements | NotificationProvider, NotificationsScreen |
| 📨 | Réception WS | notificationsWsClient |
| 🔌 | Connexion WS | NotificationProvider |
| 📱 | Navigation | NotificationsScreen |

### Console Logs Exemples

```
🚀 Initialisation notifications push
✅ Expo Push Token enregistré:ExponentPushToken[xxx]
🔄 Chargement initial des notifications pour user: 123
🔌 WS NOTIF: Initialisation connexion pour user: 123
✅ WS NOTIF connecté
📨 WS NOTIF: Réception de 1 nouvelle(s) notification(s)
📱 NotificationsScreen: focus - rechargement notifications
```

### Debugging Étape par Étape

1. **Vérifier démarrage :** Logs `🚀` et `✅` dans console
2. **Vérifier WS :** Logs `🔌` et `✅ WS NOTIF connecté`
3. **Vérifier chargement :** Logs `🔄` et `📨`
4. **Vérifier affichage :** Ouvrir NotificationsScreen

### Tests Possibles

- **Push test :** Envoyer notification depuis backend
- **WS test :** Créer une notification via API
- **Refresh test :** Pull-to-refresh dans NotificationsScreen
- **Navigation test :** Clic sur notification → vérification navigation

## 🚨 Gestion d'Erreurs

### Erreurs Gérées

- **Token push expiré :** Re-génération automatique
- **WS déconnexion :** Reconnexion automatique (reconnectDelay: 5000ms)
- **API failures :** Toasts d'erreur + retry manuel
- **Permissions refusées :** Toast informatif

### Recovery Automatique

- **WS :** Reconnexion toutes les 5 secondes
- **Tokens :** Re-enregistrement au login/démarrage
- **Permissions :** Re-demande à chaque initialisation

## 🔄 États & Cycle de Vie

### États du Provider

```typescript
interface NotificationContextValue {
  notifications: InAppNotification[];    // Liste complète
  unreadCount: number;                   // Compteur non lues
  loading: boolean;                      // État de chargement
  loadFromBackend: () => Promise<void>;  // Rechargement manuel
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  deleteAllNotifications: () => Promise<void>;
}
```

### Cycle de Vie

1. **Mount :** AuthProvider → NotificationProvider → chargement initial
2. **Login :** Enregistrement push token
3. **Navigation :** useFocusEffect recharge dans NotificationsScreen
4. **WS :** Réception temps réel continue
5. **Logout :** Nettoyage WS + état

## 🎯 Points d'Amélioration Futurs

- [ ] Cache offline des notifications
- [ ] Pagination pour gros volumes
- [ ] Catégorisation des notifications (matchs, messages, etc.)
- [ ] Préférences utilisateur (son, vibration, etc.)
- [ ] Analytics des taux d'ouverture

## 📞 Support

Pour tout problème :
1. Vérifier les logs console avec les emojis ci-dessus
2. Tester la connectivité réseau/WebSocket
3. Vérifier les permissions push notifications
4. Consulter les erreurs toast affichées

---

**Dernière mise à jour :** Janvier 2026
**Version :** 1.0.0
