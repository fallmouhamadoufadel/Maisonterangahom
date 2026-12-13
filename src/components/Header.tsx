import React, { useState } from 'react';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { CategorySlug, STORE_CONFIG } from '../types';

interface HeaderProps {
  activeCategory: CategorySlug;
  onSelectCategory: (cat: CategorySlug) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenAccount: () => void;
  onOpenSearch: () => void;
  userFirstName: string | null;
}

const NAV_CATEGORIES: CategorySlug[] = [
  'Maison',
  'Décoration',
  'Cuisine',
  'Confort',
  'Accessoires',
  'Nouveautés',
];

export const Header: React.FC<HeaderProps> = ({
  activeCategory,
  onSelectCategory,
  cartCount,
  onOpenCart,
  onOpenAccount,
  onOpenSearch,
  userFirstName,
}) => {
  const [showPromoBar, setShowPromoBar] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleCategoryClick = (cat: CategorySlug) => {
    onSelectCategory(cat);
    setMobileMenuOpen(false);
    const el = document.getElementById('catalogue');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {showPromoBar && (
        <div className="bg-[#1E4635] text-[#FAF8F4] text-xs py-2 px-4 relative">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-3 text-center pr-6">
            <p className="truncate">
              Livraison en 24h à Dakar (offerte dès 35 000 FCFA) · Thiès 48h · Paiement à la livraison ou Mobile Money
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPromoBar(false)}
            aria-label="Fermer la barre d’annonce"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#FAF8F4]/80 hover:text-[#FAF8F4] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-md border-b border-[#E6DDD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1 : Marque seule */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Ouvrir le menu"
              className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center -ml-2 text-[#1F1E1C] hover:text-[#1E4635] transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                onSelectCategory('Toutes');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-editorial text-2xl sm:text-[26px] font-semibold tracking-tight text-[#1F1E1C] whitespace-nowrap shrink-0"
            >
              {STORE_CONFIG.brandName}
            </a>
          </div>

          {/* Zone 2 : Navigation catégories */}
          <nav
            aria-label="Catégories principales"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#5F5B54]"
          >
            {NAV_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryClick(cat)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    isActive
                      ? 'text-[#1E4635] border-[#1E4635] font-semibold'
                      : 'border-transparent hover:text-[#1F1E1C] hover:border-[#D3C6B4]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </nav>

          {/* Zone 3 : Actions Recherche, Compte, Panier */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Rechercher un article"
              className="min-w-[40px] min-h-[40px] px-2.5 flex items-center gap-1.5 text-sm text-[#1F1E1C] hover:text-[#1E4635] transition-colors rounded-lg whitespace-nowrap shrink-0"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.75} />
              <span className="hidden xl:inline text-sm">Rechercher</span>
            </button>

            <button
              type="button"
              onClick={onOpenAccount}
              aria-label="Mon compte client"
              className="min-w-[40px] min-h-[40px] px-2.5 flex items-center gap-1.5 text-sm text-[#1F1E1C] hover:text-[#1E4635] transition-colors rounded-lg whitespace-nowrap shrink-0"
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.75} />
              <span className="hidden sm:inline text-sm max-w-[110px] truncate">
                {userFirstName || 'Compte'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Ouvrir le panier"
              className="min-h-[40px] px-3.5 py-2 bg-[#1E4635] text-[#FAF8F4] hover:bg-[#163528] transition-colors rounded-lg flex items-center gap-2 text-sm font-medium whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={1.85} />
              <span>Panier</span>
              <span className="tabular-nums font-semibold">({cartCount})</span>
            </button>
          </div>
        </div>

        {/* Menu mobile dépliable */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#FAF8F4] border-t border-[#E6DDD0] px-4 py-4 space-y-1">
            <button
              type="button"
              onClick={() => handleCategoryClick('Toutes')}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeCategory === 'Toutes'
                  ? 'bg-[#EFE8DC] text-[#1E4635] font-semibold'
                  : 'text-[#1F1E1C] hover:bg-[#F5EFE6]'
              }`}
            >
              Toute la collection
            </button>
            {NAV_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  activeCategory === cat
                    ? 'bg-[#EFE8DC] text-[#1E4635] font-semibold'
                    : 'text-[#1F1E1C] hover:bg-[#F5EFE6]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </header>
    </>
  );
};
