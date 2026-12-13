import React from 'react';
import { MessageCircle, Search, SlidersHorizontal, X } from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import { CategorySlug, Product, buildWhatsAppUrl, formatFcfa } from '../types';
import { ProductCard } from './ProductCard';
import { SafeImage } from './SafeImage';

export type PriceBracket = 'all' | 'under10k' | '10kto18k' | 'over18k';
export type SortMode = 'featured' | 'price-asc' | 'price-desc';

interface CatalogSectionProps {
  activeCategory: CategorySlug;
  onSelectCategory: (cat: CategorySlug) => void;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  priceBracket: PriceBracket;
  onPriceBracketChange: (p: PriceBracket) => void;
  sortMode: SortMode;
  onSortModeChange: (s: SortMode) => void;
  favoriteIds: string[];
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product, variant: string) => void;
  onOpenDetail: (product: Product) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

const CATEGORIES: CategorySlug[] = [
  'Toutes',
  'Maison',
  'Décoration',
  'Cuisine',
  'Confort',
  'Accessoires',
  'Nouveautés',
];

const PRICE_OPTIONS: { id: PriceBracket; label: string }[] = [
  { id: 'all', label: 'Tous les prix' },
  { id: 'under10k', label: '5 000 – 10 000 FCFA' },
  { id: '10kto18k', label: '10 000 – 18 000 FCFA' },
  { id: 'over18k', label: '18 000 – 25 000 FCFA' },
];

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchQueryChange,
  priceBracket,
  onPriceBracketChange,
  sortMode,
  onSortModeChange,
  favoriteIds,
  onToggleFavorite,
  onAddToCart,
  onOpenDetail,
  searchInputRef,
}) => {
  const bestSellers = PRODUCTS.filter((p) => p.isBestSeller).slice(0, 4);
  const newArrivals = PRODUCTS.filter((p) => p.isNew).slice(0, 4);
  const promoProducts = PRODUCTS.filter((p) => p.isPromo).slice(0, 3);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProducts = PRODUCTS.filter((product) => {
    if (activeCategory === 'Nouveautés' && !product.isNew) return false;
    if (
      activeCategory !== 'Toutes' &&
      activeCategory !== 'Nouveautés' &&
      product.category !== activeCategory
    ) {
      return false;
    }

    if (priceBracket === 'under10k' && product.priceFcfa > 10000) return false;
    if (
      priceBracket === '10kto18k' &&
      (product.priceFcfa < 10000 || product.priceFcfa > 18000)
    ) {
      return false;
    }
    if (priceBracket === 'over18k' && product.priceFcfa < 18000) return false;

    if (normalizedQuery) {
      const haystack =
        `${product.name} ${product.category} ${product.shortDescription} ${product.materials}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) return false;
    }

    return true;
  }).sort((a, b) => {
    if (sortMode === 'price-asc') return a.priceFcfa - b.priceFcfa;
    if (sortMode === 'price-desc') return b.priceFcfa - a.priceFcfa;
    return 0;
  });

  const hasActiveFilters =
    activeCategory !== 'Toutes' || priceBracket !== 'all' || normalizedQuery.length > 0;

  return (
    <>
      {/* 1. Nos meilleures ventes */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <p className="text-xs text-[#5F5B54] mb-1.5">Plébiscités à Dakar &amp; Thiès</p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1F1E1C]">
                Nos meilleures ventes
              </h2>
            </div>
            <p className="text-sm text-[#5F5B54] max-w-sm">
              Les pièces préférées de nos clients pour leur tenue, leur douceur et leur rapport qualité-prix.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {bestSellers.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isFavorite={favoriteIds.includes(product.id)}
                onToggleFavorite={onToggleFavorite}
                onAddToCart={onAddToCart}
                onOpenDetail={onOpenDetail}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 2. Section Promotionnelle — Offres du moment */}
      <section className="py-10 sm:py-14 bg-[#EFE8DC] border-y border-[#E6DDD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#1E4635] mb-2">
                Sélection avantageuse · Stock disponible à Dakar
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1F1E1C] text-balance mb-3">
                Offres du moment jusqu’à -17 %
              </h2>
              <p className="text-sm sm:text-base text-[#5F5B54] leading-relaxed mb-6">
                Profitez de tarifs privilégiés sur nos ensembles de décoration, paniers d’organisation et textiles en lin lavé. Livraison offerte à Dakar dès 35 000 FCFA d’achats.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onSelectCategory('Toutes');
                    onPriceBracketChange('all');
                    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="min-h-[44px] px-5 py-2.5 bg-[#1E4635] hover:bg-[#163528] text-[#FAF8F4] text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
                >
                  Voir toute la sélection
                </button>
                <a
                  href={buildWhatsAppUrl(
                    'Bonjour Maison Teranga, je souhaite profiter des offres du moment et connaître les disponibilités.',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-4 py-2.5 border border-[#1E4635] text-[#1E4635] hover:bg-[#1E4635]/5 text-sm font-medium rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Demander sur WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {promoProducts.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onOpenDetail(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenDetail(item);
                    }
                  }}
                  className="bg-[#FAF8F4] border border-[#E6DDD0] rounded-xl overflow-hidden cursor-pointer group transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#E6DDD0]">
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3.5">
                    <p className="text-xs text-[#1E4635] font-semibold mb-1">
                      Offre spéciale
                    </p>
                    <h3 className="text-sm font-semibold text-[#1F1E1C] line-clamp-1 mb-1">
                      {item.name}
                    </h3>
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-semibold text-[#1F1E1C] tabular-nums">
                        {formatFcfa(item.priceFcfa)}
                      </span>
                      {item.originalPriceFcfa && (
                        <span className="text-xs text-[#5F5B54] line-through tabular-nums">
                          {formatFcfa(item.originalPriceFcfa)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Nos nouveautés */}
      <section className="py-12 sm:py-16 border-b border-[#E6DDD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <p className="text-xs text-[#5F5B54] mb-1.5">Collection actuelle</p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1F1E1C]">
                Nos nouveautés
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('Nouveautés');
                document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-sm font-medium text-[#1E4635] hover:underline underline-offset-4 self-start sm:self-auto whitespace-nowrap"
            >
              Filtrer sur les nouveautés
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {newArrivals.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isFavorite={favoriteIds.includes(product.id)}
                onToggleFavorite={onToggleFavorite}
                onAddToCart={onAddToCart}
                onOpenDetail={onOpenDetail}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Catalogue complet avec recherche & filtres catégorie/prix */}
      <section id="catalogue" className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-xs text-[#5F5B54] mb-1.5">Catalogue complet</p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1F1E1C]">
                Tous nos articles pour la maison
              </h2>
            </div>

            <div className="w-full md:w-80 relative">
              <Search className="w-4 h-4 text-[#5F5B54] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                placeholder="Rechercher un vase, plaid, lin..."
                aria-label="Rechercher un produit dans la boutique"
                className="w-full min-h-[44px] pl-10 pr-9 py-2 bg-[#FAF8F4] border border-[#D8CEC0] rounded-lg text-sm text-[#1F1E1C] placeholder:text-[#7A756C] focus:outline-none focus:border-[#1E4635]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchQueryChange('')}
                  aria-label="Effacer la recherche"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5F5B54] hover:text-[#1F1E1C]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Barre de filtres catégorie + prix + tri */}
          <div className="bg-[#FAF8F4] border border-[#E6DDD0] rounded-xl p-4 sm:p-5 mb-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onSelectCategory(cat)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#1E4635] text-[#FAF8F4]'
                        : 'bg-[#F5EFE6] text-[#1F1E1C] hover:bg-[#E6DDD0]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#E6DDD0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5F5B54] mr-1">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Budget :</span>
                </span>
                {PRICE_OPTIONS.map((opt) => {
                  const active = priceBracket === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onPriceBracketChange(opt.id)}
                      className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#1F1E1C] text-[#FAF8F4]'
                          : 'bg-[#F5EFE6] text-[#5F5B54] hover:text-[#1F1E1C]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3">
                <span className="text-xs text-[#5F5B54] tabular-nums whitespace-nowrap">
                  {filteredProducts.length} {filteredProducts.length > 1 ? 'articles' : 'article'}
                </span>
                <select
                  value={sortMode}
                  onChange={(e) => onSortModeChange(e.target.value as SortMode)}
                  aria-label="Trier les produits"
                  className="min-h-[38px] px-3 py-1.5 bg-[#F5EFE6] border border-[#D8CEC0] rounded-lg text-xs font-medium text-[#1F1E1C] focus:outline-none focus:border-[#1E4635]"
                >
                  <option value="featured">Trier : Sélection</option>
                  <option value="price-asc">Prix croissant</option>
                  <option value="price-desc">Prix décroissant</option>
                </select>
              </div>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-[#FAF8F4] border border-[#E6DDD0] rounded-xl p-10 text-center">
              <h3 className="font-editorial text-2xl font-semibold text-[#1F1E1C] mb-2">
                Aucun article ne correspond à ces critères
              </h3>
              <p className="text-sm text-[#5F5B54] mb-5">
                Essayez d’élargir votre tranche de prix ou de réinitialiser les filtres.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectCategory('Toutes');
                    onPriceBracketChange('all');
                    onSearchQueryChange('');
                  }}
                  className="min-h-[42px] px-5 py-2 bg-[#1E4635] text-[#FAF8F4] text-sm font-medium rounded-lg hover:bg-[#163528] transition-colors"
                >
                  Tout afficher
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isFavorite={favoriteIds.includes(product.id)}
                  onToggleFavorite={onToggleFavorite}
                  onAddToCart={onAddToCart}
                  onOpenDetail={onOpenDetail}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
};
