import { initializeApp } from 'firebase/app';
import {
  ConfirmationResult,
  GoogleAuthProvider,
  RecaptchaVerifier,
  User,
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  DeliveryZone,
  OrderRecord,
  PaymentMethod,
  ProfileCity,
  SCHEMA_CONSTRAINTS,
  UserProfile,
} from './types';

const firebaseConfig = {
  apiKey: 'AIzaSyAiXRj-rbG7xFu1oVsY5PKZxo2z6P0pNKE',
  authDomain: 'planning-with-ai-46974.firebaseapp.com',
  projectId: 'planning-with-ai-46974',
  storageBucket: 'planning-with-ai-46974.firebasestorage.app',
  messagingSenderId: '808620163770',
  appId: '1:808620163770:web:c6b5019eb8b3827b3c7883',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
auth.languageCode = 'fr';

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Veuillez vérifier la configuration Firebase (client hors ligne).');
    }
  }
}
void testConnection();

export function isUserVerifiedForWrites(user: User | null): boolean {
  if (!user) return false;
  return Boolean(
    user.emailVerified ||
      user.phoneNumber ||
      user.providerData?.some((p) => p.providerId === 'phone'),
  );
}

export function subscribeAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function registerWithEmail(
  fullName: string,
  email: string,
  password: string,
): Promise<User> {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (fullName.trim()) {
    await updateProfile(cred.user, {
      displayName: fullName.trim().slice(0, SCHEMA_CONSTRAINTS.DISPLAY_NAME_MAX),
    });
  }
  await sendEmailVerification(cred.user);
  return cred.user;
}

export async function loginWithEmail(email: string, password: string): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export async function resetPasswordEmail(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function resendVerificationEmail(user: User): Promise<void> {
  const target = auth.currentUser || user;
  if (!target?.email) {
    throw new Error('Aucune adresse e-mail n’est associée à ce compte.');
  }
  await sendEmailVerification(target);
}

export async function reloadCurrentUser(): Promise<User | null> {
  if (!auth.currentUser) return null;
  await auth.currentUser.reload();
  return auth.currentUser;
}

export function createPhoneRecaptcha(containerId: string): RecaptchaVerifier {
  return new RecaptchaVerifier(auth, containerId, {
    size: 'invisible',
  });
}

export function normalizeSenegalPhone(raw: string): string {
  const cleaned = raw.replace(/[\s\-().]/g, '');
  if (cleaned.startsWith('+')) return cleaned;
  if (cleaned.startsWith('00')) return `+${cleaned.slice(2)}`;
  if (cleaned.startsWith('221')) return `+${cleaned}`;
  if (/^[37][0-9]{8}$/.test(cleaned)) return `+221${cleaned}`;
  return `+${cleaned}`;
}

export async function sendPhoneOtp(
  rawPhone: string,
  verifier: RecaptchaVerifier,
): Promise<ConfirmationResult> {
  const phone = normalizeSenegalPhone(rawPhone);
  return signInWithPhoneNumber(auth, phone, verifier);
}

export async function confirmPhoneOtp(
  confirmation: ConfirmationResult,
  code: string,
): Promise<User> {
  const cred = await confirmation.confirm(code.trim());
  return cred.user;
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

export function formatFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Un compte existe déjà avec cette adresse e-mail. Essayez de vous connecter.';
    case 'auth/invalid-email':
      return 'Veuillez saisir une adresse e-mail valide.';
    case 'auth/missing-email':
      return 'Aucune adresse e-mail n’est associée à ce compte.';
    case 'auth/weak-password':
      return 'Le mot de passe doit contenir au moins 6 caractères.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-mail ou mot de passe incorrect.';
    case 'auth/invalid-phone-number':
      return 'Numéro invalide. Utilisez le format international, ex : +221 77 123 45 67.';
    case 'auth/invalid-verification-code':
      return 'Le code SMS saisi est incorrect. Veuillez vérifier les 6 chiffres.';
    case 'auth/code-expired':
      return 'Ce code SMS a expiré. Demandez un nouveau code.';
    case 'auth/too-many-requests':
      return 'Trop de tentatives récentes. Patientez quelques instants avant de réessayer.';
    case 'auth/operation-not-allowed':
      return 'Ce mode de connexion doit être activé dans Firebase Console (Authentication > Sign-in method).';
    case 'auth/popup-closed-by-user':
      return 'La fenêtre de connexion a été fermée avant la fin.';
    default:
      return error instanceof Error
        ? error.message
        : 'Impossible de finaliser la connexion pour le moment.';
  }
}

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const fallbackName =
      user.displayName || user.phoneNumber || user.email?.split('@')[0] || 'Client Maison Teranga';
    const newProfile = {
      uid: user.uid,
      displayName: clampString(fallbackName, SCHEMA_CONSTRAINTS.DISPLAY_NAME_MAX),
      email: clampString(user.email || '', SCHEMA_CONSTRAINTS.EMAIL_MAX),
      phone: clampString(user.phoneNumber || '', SCHEMA_CONSTRAINTS.PHONE_MAX),
      city: 'Dakar' as ProfileCity,
      address: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, newProfile);
    return newProfile as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveUserProfile(
  uid: string,
  payload: { displayName: string; phone: string; city: ProfileCity; address: string },
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    await updateDoc(ref, {
      displayName: clampString(payload.displayName || 'Client', SCHEMA_CONSTRAINTS.DISPLAY_NAME_MAX),
      phone: clampString(payload.phone, SCHEMA_CONSTRAINTS.PHONE_MAX),
      city: payload.city,
      address: clampString(payload.address, SCHEMA_CONSTRAINTS.ADDRESS_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeFavorites(
  uid: string,
  onChange: (productIds: string[]) => void,
  onError?: (err: Error) => void,
): () => void {
  const path = `users/${uid}/favorites`;
  const q = query(collection(db, path), limit(60));
  return onSnapshot(
    q,
    (snapshot) => {
      onChange(snapshot.docs.map((d) => d.id));
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function toggleFavoriteInCloud(
  uid: string,
  productId: string,
  currentlyFavorited: boolean,
): Promise<void> {
  if (!SCHEMA_CONSTRAINTS.ID_PATTERN.test(productId)) return;
  const path = `users/${uid}/favorites/${productId}`;
  try {
    const ref = doc(db, 'users', uid, 'favorites', productId);
    if (currentlyFavorited) {
      await deleteDoc(ref);
    } else {
      await setDoc(ref, {
        userId: uid,
        productId,
        addedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, currentlyFavorited ? OperationType.DELETE : OperationType.CREATE, path);
  }
}

export async function createOrderInCloud(input: {
  uid: string;
  customerName: string;
  customerPhone: string;
  zone: DeliveryZone;
  address: string;
  paymentMethod: PaymentMethod;
  itemsPreview: string;
  itemCount: number;
  subtotalFcfa: number;
  deliveryFeeFcfa: number;
}): Promise<{ id: string; orderRef: string }> {
  const randomDigits = Math.floor(100000 + Math.random() * 899999);
  const orderRef = `MT-${randomDigits}`;
  const orderId = `${orderRef}_${Date.now()}`;
  const path = `orders/${orderId}`;

  const cleanSubtotal = Math.max(1000, Math.round(input.subtotalFcfa));
  const cleanDelivery = Math.max(0, Math.round(input.deliveryFeeFcfa));
  const totalFcfa = cleanSubtotal + cleanDelivery;

  try {
    await setDoc(doc(db, 'orders', orderId), {
      orderRef,
      userId: input.uid,
      customerName: clampString(input.customerName, SCHEMA_CONSTRAINTS.DISPLAY_NAME_MAX),
      customerPhone: clampString(input.customerPhone, SCHEMA_CONSTRAINTS.PHONE_MAX),
      zone: input.zone,
      address: clampString(input.address, SCHEMA_CONSTRAINTS.ADDRESS_MAX),
      paymentMethod: input.paymentMethod,
      status: 'En attente',
      itemsPreview: clampString(input.itemsPreview, SCHEMA_CONSTRAINTS.ITEMS_PREVIEW_MAX),
      itemCount: Math.min(99, Math.max(1, Math.round(input.itemCount))),
      subtotalFcfa: cleanSubtotal,
      deliveryFeeFcfa: cleanDelivery,
      totalFcfa,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: orderId, orderRef };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeUserOrders(
  uid: string,
  onChange: (orders: OrderRecord[]) => void,
  onError?: (err: Error) => void,
): () => void {
  const path = 'orders';
  const q = query(
    collection(db, path),
    where('userId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(25),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: OrderRecord[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<OrderRecord, 'id'>),
      }));
      onChange(items);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function fetchUserOrdersOnce(uid: string): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<OrderRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function cancelPendingOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'Annulée',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveNewsletterInCloud(uid: string, email: string): Promise<void> {
  const cleanEmail = clampString(email, SCHEMA_CONSTRAINTS.EMAIL_MAX);
  if (!SCHEMA_CONSTRAINTS.EMAIL_PATTERN.test(cleanEmail)) {
    throw new Error('Adresse email invalide');
  }
  const path = `newsletter/${uid}`;
  try {
    await setDoc(doc(db, 'newsletter', uid), {
      uid,
      email: cleanEmail,
      subscribedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
