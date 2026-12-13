import React from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { HERO_IMAGE } from '../data/catalog';
import { buildWhatsAppUrl } from '../types';
import { SafeImage } from './SafeImage';

interface HeroProps {
  onDiscoverCollection: () => void;
  onExploreNew: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onDiscoverCollection, onExploreNew }) => {
  const whatsappHref = buildWhatsAppUrl(
    'Bonjour Maison Teranga, je souhaite découvrir vos articles disponibles et connaître les délais de livraison.',
  );

  return (
    <section id="top" className="relative bg-[#F5EFE6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8 sm:pt-6 sm:pb-12">
        <div className="relative rounded-2xl overflow-hidden bg-[#2A2622] min-h-[460px] sm:min-h-[540px] lg:min-h-[600px] flex items-end lg:items-center">
          <SafeImage
            src={HERO_IMAGE}
            alt="Salon lumineux aménagé avec les pièces Maison Teranga à Dakar"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#1F1E1C]/85 via-[#1F1E1C]/45 to-transparent lg:bg-gradient-to-r lg:from-[#1F1E1C]/85 lg:via-[#1F1E1C]/50 lg:to-transparent"
          />

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-w-xl p-6 sm:p-10 lg:p-14 text-[#FAF8F4]"
          >
            <p className="text-xs sm:text-sm text-[#E6DDD0] tracking-wide mb-3">
              Art de vivre &amp; décoration · Dakar, Thiès et régions
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[1.08] text-balance mb-4">
              L’élégance des matières naturelles pour votre intérieur
            </h1>
            <p className="text-sm sm:text-base text-[#FAF8F4]/90 leading-relaxed mb-7 max-w-md">
              Céramiques en grès, linge en lin lavé et pièces d’organisation choisies pour durer, à prix doux entre 5 000 et 25 000 FCFA.
            </p>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={onDiscoverCollection}
                className="min-h-[44px] px-6 py-3 bg-[#1E4635] hover:bg-[#163528] text-[#FAF8F4] text-sm font-semibold rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <span>Découvrir la collection</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onExploreNew}
                className="min-h-[44px] px-5 py-3 bg-[#FAF8F4]/15 hover:bg-[#FAF8F4]/25 backdrop-blur-sm border border-[#FAF8F4]/35 text-[#FAF8F4] text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
              >
                Voir les nouveautés
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-3 text-[#FAF8F4] hover:text-[#E6DDD0] text-sm font-medium inline-flex items-center gap-2 underline underline-offset-4 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Conseil WhatsApp</span>
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
