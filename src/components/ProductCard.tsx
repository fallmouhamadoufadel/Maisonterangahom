import React, { useState } from 'react';
import { Check, Heart, ShoppingBag } from 'lucide-react';
import { Product, formatFcfa } from '../types';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product, variant: string) => void;
  onOpenDetail: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
  onOpenDetail,
}) => {
  const [justAdded, setJustAdded] = useState(false);

  const discountPct =
    product.originalPriceFcfa && product.originalPriceFcfa > product.priceFcfa
      ? Math.round(
          ((product.originalPriceFcfa - product.priceFcfa) / product.originalPriceFcfa) * 100,
        )
      : null;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product, product.variants[0]);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article className="group bg-[#FAF8F4] border border-[#E6DDD0] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
      <div className="relative aspect-[4/3] bg-[#EFE8DC] overflow-hidden">
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          aria-label={`Voir la fiche de ${product.name}`}
          className="w-full h-full block text-left"
        >
          <SafeImage
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(product.id);
          }}
          aria-label={isFavorite ? 'Retirer des favoris' : 'Enregistrer dans mes favoris'}
          className="absolute top-3 right-3 min-w-[40px] min-h-[40px] rounded-full bg-[#FAF8F4]/90 backdrop-blur-sm border border-[#E6DDD0] flex items-center justify-center text-[#1F1E1C] hover:text-[#1E4635] transition-colors"
        >
          <Heart
            className={`w-4 h-4 ${isFavorite ? 'fill-[#1E4635] text-[#1E4635]' : ''}`}
            strokeWidth={1.75}
          />
        </button>
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-2 text-xs text-[#5F5B54] mb-1.5">
          <span>{product.category}</span>
          {discountPct ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#1E4635]">-{discountPct}%</span>
            </>
          ) : product.isNew ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#8C6A4A]">Nouveauté</span>
            </>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="text-left mb-1.5 focus-visible:outline-2 focus-visible:outline-[#1E4635] rounded"
        >
          <h3 className="text-base font-semibold text-[#1F1E1C] group-hover:text-[#1E4635] transition-colors leading-snug line-clamp-2">
            {product.name}
          </h3>
        </button>

        <p className="text-xs sm:text-sm text-[#5F5B54] leading-relaxed line-clamp-2 mb-4 flex-1">
          {product.shortDescription}
        </p>

        <div className="pt-3 border-t border-[#E6DDD0] flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-base font-semibold text-[#1F1E1C] tabular-nums whitespace-nowrap">
              {formatFcfa(product.priceFcfa)}
            </span>
            {product.originalPriceFcfa && (
              <span className="text-xs text-[#5F5B54] line-through tabular-nums whitespace-nowrap">
                {formatFcfa(product.originalPriceFcfa)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              justAdded
                ? 'bg-[#2C6B4F] text-[#FAF8F4]'
                : 'bg-[#1E4635] hover:bg-[#163528] text-[#FAF8F4]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" />
                <span>Ajouté</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Ajouter au panier</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
