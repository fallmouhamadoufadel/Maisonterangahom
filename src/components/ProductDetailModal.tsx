import React, { useEffect, useState } from 'react';
import {
  Check,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import { Product, buildWhatsAppUrl, formatFcfa } from '../types';
import { SafeImage } from './SafeImage';

interface ProductDetailModalProps {
  product: Product | null;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product, variant: string, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isFavorite,
  onClose,
  onToggleFavorite,
  onAddToCart,
}) => {
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedImageIdx(0);
      setSelectedVariant(product.variants[0] || 'Standard');
      setQuantity(1);
      setAddedFeedback(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const activePhoto = product.gallery[selectedImageIdx] || product.gallery[0];
  const savings =
    product.originalPriceFcfa && product.originalPriceFcfa > product.priceFcfa
      ? product.originalPriceFcfa - product.priceFcfa
      : 0;

  const whatsappMessage = `Bonjour Maison Teranga, je suis intéressé(e) par : ${product.name} (${selectedVariant}, quantité : ${quantity}) à ${formatFcfa(product.priceFcfa)}. Est-il disponible pour une livraison ?`;

  const handleAdd = () => {
    onAddToCart(product, selectedVariant, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1F1E1C]/60 backdrop-blur-xs flex items-center justify-center p-0 sm:p-6 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div
        className="bg-[#FAF8F4] border border-[#E6DDD0] sm:rounded-2xl w-full max-w-4xl min-h-screen sm:min-h-0 max-h-none sm:max-h-[90vh] overflow-y-auto relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la fiche produit"
          className="sticky sm:absolute top-4 right-4 ml-auto mr-4 mt-4 sm:m-0 z-20 min-w-[44px] min-h-[44px] rounded-full bg-[#FAF8F4] border border-[#E6DDD0] flex items-center justify-center text-[#1F1E1C] hover:text-[#1E4635] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 p-5 sm:p-8">
          {/* Galerie multi-images */}
          <div className="md:col-span-6 space-y-3">
            <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#EFE8DC] border border-[#E6DDD0]">
              <SafeImage
                src={activePhoto.src}
                alt={activePhoto.alt}
                className={`w-full h-full object-cover transition-transform duration-300 ${
                  activePhoto.focalClass || ''
                }`}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-[#5F5B54]">
              <span>{activePhoto.caption}</span>
              <span className="tabular-nums">
                Vue {selectedImageIdx + 1} / {product.gallery.length}
              </span>
            </div>

            {product.gallery.length > 1 && (
              <div className="grid grid-cols-3 gap-3">
                {product.gallery.map((img, idx) => (
                  <button
                    key={`${img.caption}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImageIdx === idx
                        ? 'border-[#1E4635]'
                        : 'border-[#E6DDD0] opacity-80 hover:opacity-100'
                    }`}
                  >
                    <SafeImage
                      src={img.src}
                      alt={img.alt}
                      className={`w-full h-full object-cover ${img.focalClass || ''}`}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Module d'achat contigu */}
          <div className="md:col-span-6 flex flex-col">
            <div className="flex items-center gap-2 text-xs text-[#5F5B54] mb-2">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#1E4635] font-medium">En stock</span>
            </div>

            <h2
              id="pdp-title"
              className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1F1E1C] leading-tight mb-3"
            >
              {product.name}
            </h2>

            <div className="flex items-baseline gap-3 mb-4">
              <span className="text-2xl font-semibold text-[#1F1E1C] tabular-nums">
                {formatFcfa(product.priceFcfa)}
              </span>
              {product.originalPriceFcfa && (
                <span className="text-sm text-[#5F5B54] line-through tabular-nums">
                  {formatFcfa(product.originalPriceFcfa)}
                </span>
              )}
              {savings > 0 && (
                <span className="text-xs font-semibold text-[#1E4635]">
                  Économisez {formatFcfa(savings)}
                </span>
              )}
            </div>

            <p className="text-sm text-[#5F5B54] leading-relaxed mb-5">
              {product.fullDescription}
            </p>

            {/* Variantes */}
            <div className="mb-5">
              <p className="text-xs font-semibold text-[#1F1E1C] mb-2">
                Finition / Coloris : <span className="font-normal text-[#5F5B54]">{selectedVariant}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      selectedVariant === variant
                        ? 'bg-[#1E4635] text-[#FAF8F4] border-[#1E4635]'
                        : 'bg-[#F5EFE6] text-[#1F1E1C] border-[#D8CEC0] hover:border-[#1E4635]'
                    }`}
                  >
                    {variant}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantité + Actions */}
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <div className="inline-flex items-center border border-[#D8CEC0] rounded-lg bg-[#F5EFE6]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Diminuer la quantité"
                  className="min-w-[40px] min-h-[44px] flex items-center justify-center text-[#1F1E1C] hover:text-[#1E4635]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="Augmenter la quantité"
                  className="min-w-[40px] min-h-[44px] flex items-center justify-center text-[#1F1E1C] hover:text-[#1E4635]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 min-h-[44px] px-5 py-2.5 bg-[#1E4635] hover:bg-[#163528] text-[#FAF8F4] text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Ajouté au panier</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Ajouter au panier</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleFavorite(product.id)}
                aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                className="min-w-[44px] min-h-[44px] rounded-lg border border-[#D8CEC0] bg-[#FAF8F4] flex items-center justify-center text-[#1F1E1C] hover:border-[#1E4635] transition-colors"
              >
                <Heart
                  className={`w-4 h-4 ${isFavorite ? 'fill-[#1E4635] text-[#1E4635]' : ''}`}
                />
              </button>
            </div>

            <a
              href={buildWhatsAppUrl(whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[44px] px-4 py-2.5 border border-[#1E4635] text-[#1E4635] hover:bg-[#1E4635]/5 rounded-lg text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors mb-6"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Commander ou poser une question sur WhatsApp</span>
            </a>

            {/* Caractéristiques & Livraison Sénégal */}
            <div className="pt-4 border-t border-[#E6DDD0] space-y-3 text-xs text-[#5F5B54]">
              <div className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-[#1E4635] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#1F1E1C]">Livraison rapide au Sénégal</p>
                  <p>Dakar 24h (2 000 FCFA, offerte dès 35 000 FCFA) · Thiès 48h · Régions 48–72h.</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#1E4635] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#1F1E1C]">Matières &amp; Dimensions</p>
                  <p>
                    {product.materials} · {product.dimensions}. Retour ou échange possible sous 7 jours.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
