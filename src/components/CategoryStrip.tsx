import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CATEGORY_TILES, PRODUCTS } from '../data/catalog';
import { CategorySlug } from '../types';
import { SafeImage } from './SafeImage';

interface CategoryStripProps {
  onSelectCategory: (category: CategorySlug) => void;
}

export const CategoryStrip: React.FC<CategoryStripProps> = ({ onSelectCategory }) => {
  const getCountForCategory = (slug: Exclude<CategorySlug, 'Toutes'>): number => {
    if (slug === 'Nouveautés') {
      return PRODUCTS.filter((p) => p.isNew).length;
    }
    return PRODUCTS.filter((p) => p.category === slug).length;
  };

  return (
    <section className="py-10 sm:py-14 border-b border-[#E6DDD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs text-[#5F5B54] mb-1.5">Univers de la maison</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1F1E1C]">
              Explorer par catégorie
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onSelectCategory('Toutes')}
            className="text-sm font-medium text-[#1E4635] hover:underline underline-offset-4 self-start sm:self-auto whitespace-nowrap"
          >
            Afficher tous les articles
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
          {CATEGORY_TILES.map((tile) => {
            const count = getCountForCategory(tile.slug);
            return (
              <button
                key={tile.slug}
                type="button"
                onClick={() => onSelectCategory(tile.slug)}
                className="group text-left bg-[#FAF8F4] border border-[#E6DDD0] rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[#1E4635]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#EFE8DC]">
                  <SafeImage
                    src={tile.image}
                    alt={tile.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-3.5">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-sm font-semibold text-[#1F1E1C] truncate">
                      {tile.slug}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#5F5B54] group-hover:text-[#1E4635] shrink-0 transition-colors" />
                  </div>
                  <p className="text-xs text-[#5F5B54] tabular-nums">
                    {count} {count > 1 ? 'pièces' : 'pièce'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
