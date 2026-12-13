# Spécification de Sécurité Firestore — Maison Teranga

## 1. Invariants de Données
1. **Isolation PII (`/users/{userId}`)**: Un utilisateur authentifié et vérifié ne peut lire, créer ou modifier que son propre profil (`userId == request.auth.uid`), sauf administrateur vérifié. Aucun `list` public ou cross-utilisateur n'est autorisé.
2. **Intégrité des Favoris (`/users/{userId}/favorites/{productId}`)**: Seul le propriétaire du document parent `/users/{userId}` peut lister, ajouter ou retirer ses favoris, avec validation stricte des identifiants (`isValidId`).
3. **Intégrité Financière et de Statut des Commandes (`/orders/{orderId}`)**:
   - Une commande doit obligatoirement être créée avec `userId == request.auth.uid`, `status == 'En attente'`, `totalFcfa == subtotalFcfa + deliveryFeeFcfa`, et des horodatages serveur (`request.time`).
   - Les requêtes `list` sont filtrées au niveau des règles (`resource.data.userId == request.auth.uid || isAdmin()`).
   - Verrouillage d'état terminal : une commande `Livrée` ou `Annulée` ne peut plus être modifiée par le client.
   - Le client ne peut effectuer qu'une seule transition sur une commande `En attente` : l'annulation (`status == 'Annulée'`) via `affectedKeys().hasOnly(['status', 'updatedAt'])`.
4. **Confidentialité Newsletter (`/newsletter/{subId}`)**: Aucun utilisateur non-admin ne peut lister ou lire les adresses inscrites d'autres clients.

## 2. Les « Dirty Dozen » — 12 Payloads d'Attaque Bloqués
1. **Usurpation d'identité profil**: `POST /users/victimUid` avec `uid: "attackerUid"` -> Bloqué par `userId == request.auth.uid && incoming().uid == request.auth.uid`.
2. **Champ fantôme (Shadow Field) sur profil**: `PATCH /users/me` incluant `{ role: "admin" }` -> Bloqué par `affectedKeys().hasOnly(['displayName', 'phone', 'city', 'address', 'updatedAt'])` et `keys().hasOnly(...)`.
3. **Empoisonnement d'ID de document**: `PUT /orders/../../admin/secret_1500_chars...` -> Bloqué par `isValidId(orderId)` (`<= 128` caractères alphanumériques/tirets).
4. **Lecture PII d'un autre client**: `GET /users/otherUserId` -> Bloqué par `isOwner(userId) || isAdmin()`.
5. **Listing global des commandes par un client**: `LIST /orders` sans clause `where('userId', '==', uid)` -> Bloqué par `allow list: if isSignedIn() && (resource.data.userId == request.auth.uid || isAdmin())`.
6. **Manipulation du prix total de commande**: `POST /orders/o1` avec `subtotalFcfa: 20000, deliveryFeeFcfa: 2000, totalFcfa: 100` -> Bloqué par `incoming().totalFcfa == incoming().subtotalFcfa + incoming().deliveryFeeFcfa`.
7. **Auto-validation de commande à la création**: `POST /orders/o1` avec `status: "Livrée"` -> Bloqué par `incoming().status == 'En attente'`.
8. **Falsification d'horodatage client**: `POST /orders/o1` avec `createdAt: "2020-01-01T00:00:00Z"` -> Bloqué par `incoming().createdAt == request.time`.
9. **Modification d'une commande déjà livrée**: `PATCH /orders/o1` alors que `existing().status == 'Livrée'` -> Bloqué par verrou terminal `!(existing().status in ['Livrée', 'Annulée'])`.
10. **Injection de payload géant (`Denial of Wallet`)**: `POST /orders/o1` avec `itemsPreview` de 50 Ko -> Bloqué par `data.itemsPreview.size() <= 600`.
11. **Usurpation email non vérifié pour accès admin**: Requête avec `email == 'fallmouhamadoufadel8@gmail.com'` mais `email_verified == false` -> Bloqué par `request.auth.token.email_verified == true`.
12. **Écriture dans un favori d'un autre utilisateur**: `POST /users/victimUid/favorites/p1` -> Bloqué par `isOwner(userId) && incoming().userId == request.auth.uid`.
