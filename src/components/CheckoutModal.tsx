import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { CheckCircle2, MessageCircle, Smartphone, Truck, Wallet, X } from 'lucide-react';
import {
  createOrderInCloud,
  formatFirebaseAuthError,
  isUserVerifiedForWrites,
  resendVerificationEmail,
} from '../firebase';
import {
  CartItem,
  DELIVERY_ZONES,
  DeliveryZone,
  PaymentMethod,
  SCHEMA_CONSTRAINTS,
  UserProfile,
  buildWhatsAppUrl,
  computeDeliveryFee,
  formatFcfa,
} from '../types';
import { AuthPanel } from './AuthPanel';

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  user: User | null;
  profile: UserProfile | null;
  onClose: () => void;
  onReloadUser: () => Promise<void>;
  onOrderSuccess: () => void;
  onOpenAccountOrders: () => void;
}

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  title: string;
  subtitle: string;
  badge: string;
  icon: typeof Wallet;
}[] = [
  {
    id: 'cod',
    title: 'Paiement à la livraison (Espèces)',
    subtitle: 'Réglez directement le livreur à réception de votre colis après vérification.',
    badge: 'Actif',
    icon: Wallet,
  },
  {
    id: 'wave_config',
    title: 'Wave Mobile Money',
    subtitle: 'Option disponible à configurer avec votre lien ou compte marchand Wave Sénégal.',
    badge: 'À configurer',
    icon: Smartphone,
  },
  {
    id: 'orange_money_config',
    title: 'Orange Money',
    subtitle: 'Option disponible à configurer avec votre code marchand Orange Money.',
    badge: 'À configurer',
    icon: Smartphone,
  },
];

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  items,
  user,
  profile,
  onClose,
  onReloadUser,
  onOrderSuccess,
  onOpenAccountOrders,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('+221 ');
  const [zone, setZone] = useState<DeliveryZone>('Dakar');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [submitting, setSubmitting] = useState(false);
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderRef: string;
    totalFcfa: number;
    zone: DeliveryZone;
    paymentMethod: PaymentMethod;
    itemsText: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      if (profile) {
        setCustomerName(profile.displayName || '');
        setCustomerPhone(profile.phone || '+221 ');
        setAddress(profile.address || '');
        if (profile.city === 'Thiès') setZone('Thiès');
        else if (profile.city === 'Dakar') setZone('Dakar');
        else setZone('Autres régions');
      } else if (user) {
        setCustomerName(user.displayName || '');
        if (user.phoneNumber) setCustomerPhone(user.phoneNumber);
      }
    } else {
      setConfirmedOrder(null);
    }
  }, [isOpen, profile, user]);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.priceFcfa * item.quantity,
    0,
  );
  const deliveryFee = computeDeliveryFee(zone, subtotal);
  const totalFcfa = subtotal + deliveryFee;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const verified = isUserVerifiedForWrites(user);

  const itemsPreview = items
    .map((i) => `${i.quantity}× ${i.product.name} (${i.variant})`)
    .join(' · ')
    .slice(0, SCHEMA_CONSTRAINTS.ITEMS_PREVIEW_MAX);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (customerName.trim().length < 2) {
      setErrorMsg('Veuillez saisir votre nom complet.');
      return;
    }
    if (customerPhone.trim().length < 7) {
      setErrorMsg('Veuillez indiquer un numéro de téléphone sénégalais valide.');
      return;
    }
    if (address.trim().length < 3) {
      setErrorMsg('Veuillez préciser votre quartier et adresse de livraison.');
      return;
    }
    if (!user) {
      setErrorMsg(
        'Connectez-vous par Téléphone, E-mail ou Google ci-dessus pour enregistrer votre commande, ou envoyez-la directement via WhatsApp.',
      );
      return;
    }
    if (!verified) {
      setErrorMsg(
        'Veuillez d’abord valider votre adresse e-mail via le lien reçu (ou finaliser par WhatsApp).',
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await createOrderInCloud({
        uid: user.uid,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        zone,
        address: address.trim(),
        paymentMethod,
        itemsPreview,
        itemCount,
        subtotalFcfa: subtotal,
        deliveryFeeFcfa: deliveryFee,
      });

      setConfirmedOrder({
        orderRef: res.orderRef,
        totalFcfa,
        zone,
        paymentMethod,
        itemsText: itemsPreview,
      });
      onOrderSuccess();
    } catch {
      setErrorMsg(
        'Impossible d’enregistrer la commande pour le moment. Vous pouvez finaliser directement via WhatsApp.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const guestWhatsAppMessage = `Bonjour Maison Teranga, je souhaite passer commande :\nNom : ${customerName || 'Client'}\nTéléphone : ${customerPhone}\nZone : ${zone}\nAdresse : ${address || 'À préciser'}\nPaiement souhaité : ${
    PAYMENT_OPTIONS.find((p) => p.id === paymentMethod)?.title
  }\nArticles : ${itemsPreview}\nTotal estimé (avec livraison) : ${formatFcfa(totalFcfa)}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1F1E1C]/60 backdrop-blur-xs flex items-center justify-center p-0 sm:p-6 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
    >
      <div
        className="bg-[#FAF8F4] border border-[#E6DDD0] sm:rounded-2xl w-full max-w-2xl min-h-screen sm:min-h-0 max-h-none sm:max-h-[92vh] overflow-y-auto p-5 sm:p-8 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E6DDD0] mb-6">
          <div>
            <p className="text-xs text-[#5F5B54]">Commande sécurisée · Sénégal</p>
            <h2
              id="checkout-title"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1F1E1C]"
            >
              {confirmedOrder ? 'Commande confirmée' : 'Finaliser votre commande'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre de commande"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#5F5B54] hover:text-[#1F1E1C] rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="space-y-6 py-2">
            <div className="bg-[#EFE8DC] border border-[#E6DDD0] rounded-xl p-6 text-center">
              <CheckCircle2 className="w-10 h-10 text-[#1E4635] mx-auto mb-3" />
              <p className="text-xs font-semibold text-[#1E4635] mb-1">
                Référence {confirmedOrder.orderRef} · Statut : En attente
              </p>
              <h3 className="font-editorial text-2xl font-semibold text-[#1F1E1C] mb-2">
                Merci pour votre confiance !
              </h3>
              <p className="text-sm text-[#5F5B54] leading-relaxed">
                Votre commande d’un montant total de{' '}
                <strong className="text-[#1F1E1C] tabular-nums">
                  {formatFcfa(confirmedOrder.totalFcfa)}
                </strong>{' '}
                pour <strong className="text-[#1F1E1C]">{confirmedOrder.zone}</strong> est enregistrée dans votre compte client. Notre équipe vous contactera par téléphone avant le passage du livreur.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAccountOrders();
                }}
                className="flex-1 min-h-[44px] px-5 py-2.5 bg-[#1E4635] hover:bg-[#163528] text-[#FAF8F4] text-sm font-semibold rounded-lg transition-colors"
              >
                Suivre ma commande dans mon compte
              </button>
              <a
                href={buildWhatsAppUrl(
                  `Bonjour Maison Teranga, je viens de valider la commande ${confirmedOrder.orderRef} (${formatFcfa(confirmedOrder.totalFcfa)}).`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[44px] px-5 py-2.5 border border-[#1E4635] text-[#1E4635] hover:bg-[#1E4635]/5 text-sm font-medium rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Confirmer sur WhatsApp</span>
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Connexion compte client pour suivi */}
            {!user && <AuthPanel compact />}

            {user && !verified && (
              <div className="bg-[#EFE8DC] border border-[#E6DDD0] rounded-xl p-4 space-y-2.5">
                <p className="text-xs sm:text-sm font-semibold text-[#1F1E1C]">
                  Vérifiez votre e-mail ({user.email}) pour enregistrer la commande
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={verifyBusy}
                    onClick={async () => {
                      setVerifyBusy(true);
                      setErrorMsg('');
                      try {
                        await onReloadUser();
                      } catch (err) {
                        setErrorMsg(formatFirebaseAuthError(err));
                      } finally {
                        setVerifyBusy(false);
                      }
                    }}
                    className="min-h-[36px] px-3 py-1.5 bg-[#1E4635] text-[#FAF8F4] text-xs font-semibold rounded-lg"
                  >
                    J’ai vérifié mon e-mail
                  </button>
                  {user.email && (
                    <button
                      type="button"
                      disabled={verifyBusy}
                      onClick={async () => {
                        setVerifyBusy(true);
                        setErrorMsg('');
                        try {
                          await resendVerificationEmail(user);
                        } catch (err) {
                          setErrorMsg(formatFirebaseAuthError(err));
                        } finally {
                          setVerifyBusy(false);
                        }
                      }}
                      className="min-h-[36px] px-3 py-1.5 border border-[#D8CEC0] text-xs font-medium rounded-lg"
                    >
                      Renvoyer le lien
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Coordonnées */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1F1E1C] mb-1.5">
                  Nom complet *
                </label>
                <input
                  type="text"
                  required
                  maxLength={SCHEMA_CONSTRAINTS.DISPLAY_NAME_MAX}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex : Mariama Sow"
                  className="w-full min-h-[42px] px-3.5 py-2 bg-[#F5EFE6] border border-[#D8CEC0] rounded-lg text-sm focus:outline-none focus:border-[#1E4635]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F1E1C] mb-1.5">
                  Téléphone Sénégal (+221) *
                </label>
                <input
                  type="tel"
                  required
                  maxLength={SCHEMA_CONSTRAINTS.PHONE_MAX}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+221 77 123 45 67"
                  className="w-full min-h-[42px] px-3.5 py-2 bg-[#F5EFE6] border border-[#D8CEC0] rounded-lg text-sm tabular-nums focus:outline-none focus:border-[#1E4635]"
                />
              </div>
            </div>

            {/* Zone de livraison */}
            <div>
              <label className="block text-xs font-semibold text-[#1F1E1C] mb-2">
                Zone de livraison *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(Object.keys(DELIVERY_ZONES) as DeliveryZone[]).map((z) => {
                  const zoneFee = computeDeliveryFee(z, subtotal);
                  const active = zone === z;
                  return (
                    <button
                      key={z}
                      type="button"
                      onClick={() => setZone(z)}
                      className={`p-3 rounded-xl border text-left transition-colors ${
                        active
                          ? 'bg-[#1E4635] text-[#FAF8F4] border-[#1E4635]'
                          : 'bg-[#F5EFE6] text-[#1F1E1C] border-[#D8CEC0] hover:border-[#1E4635]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-sm font-semibold">{z}</span>
                        <span className="text-xs font-semibold tabular-nums">
                          {zoneFee === 0 ? 'Offerte' : formatFcfa(zoneFee)}
                        </span>
                      </div>
                      <p
                        className={`text-[11px] leading-snug ${
                          active ? 'text-[#FAF8F4]/85' : 'text-[#5F5B54]'
                        }`}
                      >
                        {DELIVERY_ZONES[z].delayLabel}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1F1E1C] mb-1.5">
                Quartier, rue et repère de livraison *
              </label>
              <input
                type="text"
                required
                maxLength={SCHEMA_CONSTRAINTS.ADDRESS_MAX}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ex : Sacré-Cœur 3, VDN, près de la boulangerie..."
                className="w-full min-h-[42px] px-3.5 py-2 bg-[#F5EFE6] border border-[#D8CEC0] rounded-lg text-sm focus:outline-none focus:border-[#1E4635]"
              />
            </div>

            {/* Moyens de paiement */}
            <div>
              <label className="block text-xs font-semibold text-[#1F1E1C] mb-2">
                Moyen de paiement souhaité
              </label>
              <div className="space-y-2.5">
                {PAYMENT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`w-full p-3.5 rounded-xl border text-left flex items-start gap-3 transition-colors ${
                        active
                          ? 'bg-[#EFE8DC] border-[#1E4635]'
                          : 'bg-[#FAF8F4] border-[#E6DDD0] hover:border-[#D8CEC0]'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-[#1E4635] shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#1F1E1C]">
                            {opt.title}
                          </span>
                          <span className="text-xs font-medium text-[#5F5B54]">
                            {opt.badge}
                          </span>
                        </div>
                        <p className="text-xs text-[#5F5B54] mt-0.5">{opt.subtitle}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Récapitulatif */}
            <div className="bg-[#F5EFE6] border border-[#E6DDD0] rounded-xl p-4 space-y-2 text-sm">
              <div className="flex justify-between text-[#5F5B54]">
                <span>Articles ({itemCount})</span>
                <span className="tabular-nums">{formatFcfa(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#5F5B54]">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#1E4635]" />
                  <span>Livraison ({zone})</span>
                </span>
                <span className="tabular-nums">
                  {deliveryFee === 0 ? 'Offerte' : formatFcfa(deliveryFee)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#D8CEC0] flex justify-between font-semibold text-base text-[#1F1E1C]">
                <span>Total à régler</span>
                <span className="tabular-nums">{formatFcfa(totalFcfa)}</span>
              </div>
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs sm:text-sm text-[#8B2626] bg-[#FBEAEA] border border-[#EBC7C7] rounded-lg px-3.5 py-2.5">
                {errorMsg}
              </p>
            )}

            <div className="space-y-2.5">
              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[46px] px-5 py-3 bg-[#1E4635] hover:bg-[#163528] disabled:opacity-60 text-[#FAF8F4] text-sm font-semibold rounded-lg transition-colors"
              >
                {submitting
                  ? 'Enregistrement en cours...'
                  : `Valider la commande · ${formatFcfa(totalFcfa)}`}
              </button>

              <a
                href={buildWhatsAppUrl(guestWhatsAppMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] px-4 py-2.5 border border-[#1E4635] text-[#1E4635] hover:bg-[#1E4635]/5 text-sm font-medium rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Ou envoyer directement ma commande sur WhatsApp</span>
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
