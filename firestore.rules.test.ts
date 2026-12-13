/**
 * Suite de vérification des règles Firestore (Phase 0 - Payload-First Security TDD).
 * Décrit les 12 cas de test Dirty Dozen devant retourner PERMISSION_DENIED.
 */

export interface SecurityTestCase {
  id: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  description: string;
  expectedResult: 'PERMISSION_DENIED';
}

export const dirtyDozenSecurityCases: SecurityTestCase[] = [
  {
    id: 'DD-01',
    collection: 'users',
    operation: 'create',
    description: 'Rejette la création de profil avec un uid différent de request.auth.uid',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    collection: 'users',
    operation: 'update',
    description: 'Rejette un champ fantôme (role: admin) lors de la mise à jour du profil',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    collection: 'orders',
    operation: 'create',
    description: 'Rejette un identifiant de document dépassant 128 caractères ou contenant des caractères invalides',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    collection: 'users',
    operation: 'get',
    description: 'Rejette la lecture des informations PII d’un autre client',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    collection: 'orders',
    operation: 'list',
    description: 'Rejette une requête list globale sur /orders sans filtre userId == auth.uid',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    collection: 'orders',
    operation: 'create',
    description: 'Rejette une incohérence entre totalFcfa et subtotalFcfa + deliveryFeeFcfa',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    collection: 'orders',
    operation: 'create',
    description: 'Rejette la création d’une commande déjà marquée Livrée ou Confirmée',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    collection: 'orders',
    operation: 'create',
    description: 'Rejette un timestamp createdAt falsifié ne correspondant pas à request.time',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    collection: 'orders',
    operation: 'update',
    description: 'Rejette toute modification client après le statut terminal Livrée ou Annulée',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    collection: 'orders',
    operation: 'create',
    description: 'Rejette un champ texte dépassant les bornes maxLength (Denial of Wallet)',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    collection: 'orders',
    operation: 'update',
    description: 'Rejette un accès admin si email_verified est false',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    collection: 'users/favorites',
    operation: 'create',
    description: 'Rejette l’ajout de favori sous le compte d’un autre utilisateur',
    expectedResult: 'PERMISSION_DENIED',
  },
];
