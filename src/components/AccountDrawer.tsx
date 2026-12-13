import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  CheckCircle2,
  Clock,
  Heart,
  LogOut,
  MessageCircle,
  Package,
  ShoppingBag,
  Truck,
  User as UserIcon,
  X,
  XCircle,
} from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import {
  cancelPendingOrder,
  formatFirebaseAuthError,
  isUserVerifiedForWrites,
  resendVerificationEmail,
  saveUserProfile,
} from '../firebase';
import {
  OrderRecord,
  OrderStatus,
  Product,
  ProfileCity,
  SCHEMA_CONSTRAINTS,
  UserProfile,
  buildWhatsAppUrl,
  formatFcfa,
} from '../types';
import { AuthPanel } from './AuthPanel';
import { SafeImage } from './SafeImage';

interface AccountDrawerProps {
  isOpen: boolean;
  user: User | null;
  profile: UserProfile | null;
  orders: OrderRecord[];
  favoriteIds: string[];
  onClose: () => void;
  onReloadUser: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onProfileSaved: (updated: Partial<UserProfile>) => void;
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product, variant: string) => void;
}

type AccountTab = 'orders' | 'favorites' | 'profile';

const CITIES: ProfileCity[] = [
  'Dakar',
  'Thiès',
  'Saint-Louis',
  'Saly / Mbour',
  'Autre région',
];

function getStatusDisplay(status: OrderStatus) {
  switch (status) {
    case 'Livrée':
      return { icon: CheckCircle2, label: 'Livrée', tone: 'text-[#1E4635]' };
    case 'En cours de livraison':
      return { icon: Truck, label: 'En cours de livraison', tone: 'text-[#1E4635]' };
    case 'En préparation':
    case 'Confirmée':
      return { icon: Package, label: status, tone: 'text-[#8C6A4A]' };
    case 'Annulée':
      return { icon: XCircle, label: 'Annulée', tone: 'text-[#8B2626]' };
    default:
      return { icon: Clock, label: 'En attente de confirmation', tone: 'text-[#5F5B54]' };
  }
}

export const AccountDrawer: React.FC<AccountDrawerProps> = ({
  isOpen,
  user,
  profile,
  orders,
  favoriteIds,
  onClose,
  onReloadUser,
  onSignOut,
  onProfileSaved,
  onToggleFavorite,
  onAddToCart,
}) => {
  const [activeTab, setActiveTab] = useState<AccountTab>('orders');
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState<ProfileCity>('Dakar');
  const [address, setAddress] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState('');
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setPhone(profile.phone || '');
      setCity(profile.city || 'Dakar');
      setAddress(profile.address || '');
    } else if (user) {
      setDisplayName(user.displayName || '');
      setPhone(user.phoneNumber || '');
    }
  }, [profile, user]);

  if (!isOpen) return null;

  const favoriteProducts = PRODUCTS.filter((p) => favoriteIds.includes(p.id));
  const verified = isUserVerifiedForWrites(user);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    setProfileSavedMsg('');
    try {
      await saveUserProfile(user.uid, { displayName, phone, city, address });
      onProfileSaved({ displayName, phone, city, address });
      setProfileSavedMsg('Vos coordonnées ont été enregistrées.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setVerifyBusy(true);
    setVerifyMsg('');
    try {
      await resendVerificationEmail(user);
      setVerifyMsg('Un nouvel e-mail de confirmation vient d’être envoyé.');
    } catch (err) {
      setVerifyMsg(formatFirebaseAuthError(err));
    } finally {
      setVerifyBusy(false);
    }
  };

  const handleCheckVerified = async () => {
    setVerifyBusy(true);
    setVerifyMsg('');
    try {
      await onReloadUser();
    } catch (err) {
      setVerifyMsg(formatFirebaseAuthError(err));
    } finally {
      setVerifyBusy(false);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    setCancellingId(orderId);
    try {
      await cancelPendingOrder(orderId);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1F1E1C]/50 backdrop-blur-xs flex justify-end"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Mon compte client Maison Teranga"
    >
      <aside
        className="w-full max-w-lg bg-[#FAF8F4] h-full flex flex-col border-l border-[#E6DDD0]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#E6DDD0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-[#1E4635]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#1F1E1C]">
              Espace client
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer l’espace client"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#5F5B54] hover:text-[#1F1E1C] rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!user ? (
          <div className="flex-1 p-5 sm:p-7 overflow-y-auto flex flex-col justify-center">
            <AuthPanel />
          </div>
        ) : !verified ? (
          <div className="flex-1 p-6 flex flex-col justify-center">
            <div className="bg-[#F5EFE6] border border-[#E6DDD0] rounded-2xl p-6 space-y-4 text-center">
              <h3 className="font-editorial text-2xl font-semibold text-[#1F1E1C]">
                Confirmez votre adresse e-mail
              </h3>
              <p className="text-sm text-[#5F5B54] leading-relaxed">
                Un lien de confirmation a été envoyé à <strong className="text-[#1F1E1C]">{user.email}</strong>. Cliquez sur ce lien puis actualisez pour accéder à vos commandes et sauvegardes sécurisées.
              </p>
              {verifyMsg && (
                <p className="text-xs font-medium text-[#1E4635]">{verifyMsg}</p>
              )}
              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  disabled={verifyBusy}
                  onClick={() => void handleCheckVerified()}
                  className="w-full min-h-[44px] px-4 py-2.5 bg-[#1E4635] hover:bg-[#163528] text-[#FAF8F4] text-sm font-semibold rounded-lg transition-colors"
                >
                  {verifyBusy ? 'Vérification...' : 'J’ai vérifié mon e-mail'}
                </button>
                {user.email && (
                  <button
                    type="button"
                    disabled={verifyBusy}
                    onClick={() => void handleResendVerification()}
                    className="w-full min-h-[40px] px-4 py-2 border border-[#D8CEC0] text-[#1F1E1C] text-xs font-medium rounded-lg hover:bg-[#EFE8DC] transition-colors"
                  >
                    Renvoyer le lien de confirmation
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  className="w-full text-xs text-[#5F5B54] hover:text-[#1F1E1C] underline pt-1"
                >
                  Se déconnecter ou utiliser un autre mode
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* En-tête utilisateur + Onglets */}
            <div className="px-5 pt-4 pb-3 border-b border-[#E6DDD0] bg-[#F5EFE6]">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1F1E1C] truncate">
                    {profile?.displayName || user.displayName || user.phoneNumber || 'Client Maison Teranga'}
                  </p>
                  <p className="text-xs text-[#5F5B54] truncate">
                    {user.email || user.phoneNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  className="min-h-[36px] px-3 py-1.5 border border-[#D8CEC0] rounded-lg text-xs font-medium text-[#5F5B54] hover:text-[#1F1E1C] inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Déconnexion</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeTab === 'orders'
                      ? 'bg-[#1E4635] text-[#FAF8F4]'
                      : 'bg-[#FAF8F4] text-[#5F5B54] hover:text-[#1F1E1C]'
                  }`}
                >
                  Mes commandes ({orders.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('favorites')}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeTab === 'favorites'
                      ? 'bg-[#1E4635] text-[#FAF8F4]'
                      : 'bg-[#FAF8F4] text-[#5F5B54] hover:text-[#1F1E1C]'
                  }`}
                >
                  Favoris ({favoriteProducts.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeTab === 'profile'
                      ? 'bg-[#1E4635] text-[#FAF8F4]'
                      : 'bg-[#FAF8F4] text-[#5F5B54] hover:text-[#1F1E1C]'
                  }`}
                >
                  Mon adresse
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {activeTab === 'orders' && (
                <div className="space-y-4">
                  {orders.length === 0 ? (
                    <div className="text-center py-12">
                      <Package className="w-9 h-9 text-[#8C6A4A] mx-auto mb-3" strokeWidth={1.5} />
                      <p className="font-editorial text-xl font-semibold text-[#1F1E1C] mb-1">
                        Aucune commande enregistrée
                      </p>
                      <p className="text-xs sm:text-sm text-[#5F5B54]">
                        Vos prochaines commandes validées apparaîtront ici avec leur suivi de livraison.
                      </p>
                    </div>
                  ) : (
                    orders.map((order) => {
                      const statusMeta = getStatusDisplay(order.status);
                      const StatusIcon = statusMeta.icon;
                      return (
                        <div
                          key={order.id}
                          className="bg-[#F5EFE6] border border-[#E6DDD0] rounded-xl p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[#1F1E1C] tabular-nums">
                              {order.orderRef}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusMeta.tone}`}
                            >
                              <StatusIcon className="w-3.5 h-3.5" />
                              <span>{statusMeta.label}</span>
                            </span>
                          </div>

                          <p className="text-xs text-[#5F5B54] leading-relaxed">
                            {order.itemsPreview}
                          </p>

                          <div className="text-xs text-[#5F5B54] flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6DDD0]">
                            <span>
                              {order.zone} · {order.address}
                            </span>
                            <span className="text-sm font-semibold text-[#1F1E1C] tabular-nums">
                              {formatFcfa(order.totalFcfa)}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <a
                              href={buildWhatsAppUrl(
                                `Bonjour Maison Teranga, je souhaite avoir un point sur ma commande ${order.orderRef}.`,
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[36px] px-3 py-1.5 bg-[#FAF8F4] border border-[#D8CEC0] rounded-lg text-xs font-medium text-[#1E4635] inline-flex items-center gap-1.5 hover:border-[#1E4635]"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>Contacter le suivi</span>
                            </a>

                            {order.status === 'En attente' && (
                              <button
                                type="button"
                                disabled={cancellingId === order.id}
                                onClick={() => void handleCancelOrder(order.id)}
                                className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-[#8B2626] hover:underline"
                              >
                                {cancellingId === order.id
                                  ? 'Annulation...'
                                  : 'Annuler la commande'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {activeTab === 'favorites' && (
                <div className="space-y-3">
                  {favoriteProducts.length === 0 ? (
                    <div className="text-center py-12">
                      <Heart className="w-9 h-9 text-[#8C6A4A] mx-auto mb-3" strokeWidth={1.5} />
                      <p className="font-editorial text-xl font-semibold text-[#1F1E1C] mb-1">
                        Votre liste d’envies est vide
                      </p>
                      <p className="text-xs sm:text-sm text-[#5F5B54]">
                        Cliquez sur le cœur d’un article pour le retrouver facilement ici.
                      </p>
                    </div>
                  ) : (
                    favoriteProducts.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center gap-3.5 bg-[#F5EFE6] border border-[#E6DDD0] rounded-xl p-3"
                      >
                        <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#EFE8DC] shrink-0">
                          <SafeImage
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-[#1F1E1C] truncate">
                            {product.name}
                          </p>
                          <p className="text-xs font-semibold text-[#1E4635] tabular-nums mb-1.5">
                            {formatFcfa(product.priceFcfa)}
                          </p>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => onAddToCart(product, product.variants[0])}
                              className="text-xs font-semibold text-[#1E4635] inline-flex items-center gap-1 hover:underline"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>Ajouter au panier</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleFavorite(product.id)}
                              className="text-xs text-[#5F5B54] hover:text-[#1F1E1C]"
                            >
                              Retirer
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'profile' && (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1E1C] mb-1.5">
                      Nom complet
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={SCHEMA_CONSTRAINTS.DISPLAY_NAME_MAX}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full min-h-[42px] px-3.5 py-2 bg-[#F5EFE6] border border-[#D8CEC0] rounded-lg text-sm focus:outline-none focus:border-[#1E4635]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#1F1E1C] mb-1.5">
                      Téléphone (+221)
                    </label>
                    <input
                      type="tel"
                      maxLength={SCHEMA_CONSTRAINTS.PHONE_MAX}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+221 77 000 00 00"
                      className="w-full min-h-[42px] px-3.5 py-2 bg-[#F5EFE6] border border-[#D8CEC0] rounded-lg text-sm tabular-nums focus:outline-none focus:border-[#1E4635]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#1F1E1C] mb-1.5">
                      Ville principale
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value as ProfileCity)}
                      className="w-full min-h-[42px] px-3.5 py-2 bg-[#F5EFE6] border border-[#D8CEC0] rounded-lg text-sm focus:outline-none focus:border-[#1E4635]"
                    >
                      {CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#1F1E1C] mb-1.5">
                      Adresse de livraison par défaut
                    </label>
                    <textarea
                      rows={3}
                      maxLength={SCHEMA_CONSTRAINTS.ADDRESS_MAX}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Quartier, rue, villa ou repère..."
                      className="w-full px-3.5 py-2 bg-[#F5EFE6] border border-[#D8CEC0] rounded-lg text-sm focus:outline-none focus:border-[#1E4635]"
                    />
                  </div>

                  {profileSavedMsg && (
                    <p className="text-xs font-medium text-[#1E4635]">{profileSavedMsg}</p>
                  )}

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="w-full min-h-[44px] px-5 py-2.5 bg-[#1E4635] hover:bg-[#163528] disabled:opacity-60 text-[#FAF8F4] text-sm font-semibold rounded-lg transition-colors"
                  >
                    {savingProfile ? 'Enregistrement...' : 'Enregistrer mes coordonnées'}
                  </button>
                </form>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
};
