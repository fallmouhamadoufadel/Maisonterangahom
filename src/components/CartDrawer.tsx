import React from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { CartItem, STORE_CONFIG, buildWhatsAppUrl, formatFcfa } from '../types';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout,
}) => {
  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.priceFcfa * item.quantity,
    0,
  );
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const remainingForFreeDakar = Math.max(
    0,
    STORE_CONFIG.freeDakarDeliveryThreshold - subtotal,
  );
  const progressPct = Math.min(
    100,
    Math.round((subtotal / STORE_CONFIG.freeDakarDeliveryThreshold) * 100),
  );

  const whatsappSummary = `Bonjour Maison Teranga, je souhaite commander :\n${items
    .map(
      (i) =>
        `- ${i.quantity}× ${i.product.name} (${i.variant}) : ${formatFcfa(
          i.product.priceFcfa * i.quantity,
        )}`,
    )
    .join('\n')}\nSous-total : ${formatFcfa(subtotal)}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1F1E1C]/50 backdrop-blur-xs flex justify-end"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Votre panier"
    >
      <aside
        className="w-full max-w-md bg-[#FAF8F4] h-full flex flex-col border-l border-[#E6DDD0]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#E6DDD0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#1E4635]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#1F1E1C]">
              Votre panier ({totalCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le panier"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#5F5B54] hover:text-[#1F1E1C] rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Barre livraison offerte Dakar */}
        {items.length > 0 && (
          <div className="px-5 py-3 bg-[#EFE8DC] border-b border-[#E6DDD0]">
            <p className="text-xs text-[#1F1E1C] mb-1.5">
              {remainingForFreeDakar === 0
                ? 'Félicitations ! La livraison à Dakar est offerte sur votre commande.'
                : `Plus que ${formatFcfa(remainingForFreeDakar)} pour bénéficier de la livraison offerte à Dakar.`}
            </p>
            <div className="w-full h-1.5 bg-[#D8CEC0] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1E4635] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#8C6A4A] mb-3" strokeWidth={1.5} />
              <p className="font-editorial text-2xl font-semibold text-[#1F1E1C] mb-1">
                Votre panier est vide
              </p>
              <p className="text-sm text-[#5F5B54] max-w-xs mb-6">
                Parcourez notre sélection de pièces pour la maison, la cuisine et le confort.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-5 py-2 bg-[#1E4635] text-[#FAF8F4] text-sm font-medium rounded-lg hover:bg-[#163528] transition-colors"
              >
                Découvrir les articles
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.product.id}-${item.variant}`}
                className="flex gap-3.5 pb-4 border-b border-[#E6DDD0]"
              >
                <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#EFE8DC] shrink-0">
                  <SafeImage
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#1F1E1C] line-clamp-1">
                      {item.product.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.product.id, item.variant)}
                      aria-label={`Supprimer ${item.product.name}`}
                      className="text-[#5F5B54] hover:text-[#1F1E1C] p-1 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-[#5F5B54] mb-2">{item.variant}</p>
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center border border-[#D8CEC0] rounded-md bg-[#F5EFE6]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.product.id, item.variant, -1)}
                        aria-label="Diminuer la quantité"
                        className="w-8 h-8 flex items-center justify-center text-[#1F1E1C]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.product.id, item.variant, 1)}
                        aria-label="Augmenter la quantité"
                        className="w-8 h-8 flex items-center justify-center text-[#1F1E1C]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-[#1F1E1C] tabular-nums">
                      {formatFcfa(item.product.priceFcfa * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-5 border-t border-[#E6DDD0] bg-[#F5EFE6] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5F5B54]">Sous-total articles</span>
              <span className="text-lg font-semibold text-[#1F1E1C] tabular-nums">
                {formatFcfa(subtotal)}
              </span>
            </div>
            <p className="text-xs text-[#5F5B54]">
              Frais de livraison calculés à l’étape suivante selon votre ville (Dakar, Thiès ou Régions).
            </p>
            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full min-h-[46px] px-5 py-3 bg-[#1E4635] hover:bg-[#163528] text-[#FAF8F4] text-sm font-semibold rounded-lg transition-colors"
            >
              Passer la commande
            </button>
            <a
              href={buildWhatsAppUrl(whatsappSummary)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[42px] px-4 py-2 border border-[#1E4635] text-[#1E4635] hover:bg-[#1E4635]/5 text-xs sm:text-sm font-medium rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Commander directement via WhatsApp</span>
            </a>
          </div>
        )}
      </aside>
    </div>
  );
};
