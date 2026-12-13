import React from 'react';
import { CheckCircle2, MapPin, MessageCircle, ShieldCheck, Star, Truck, Wallet } from 'lucide-react';
import { CUSTOMER_REVIEWS } from '../data/catalog';
import { STORE_CONFIG, buildWhatsAppUrl } from '../types';

const TRUST_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Qualité vérifiée avant envoi',
    description:
      'Chaque pièce de céramique, de bois ou de lin est contrôlée manuellement dans notre entrepôt de Mermoz avant son emballage soigné.',
  },
  {
    icon: Truck,
    title: 'Livraison Dakar, Thiès & Régions',
    description:
      'Réception en 24h à Dakar, 48h à Thiès et Saly, et 48 à 72h vers Saint-Louis, Kaolack, Touba et Ziguinchor avec appel préalable.',
  },
  {
    icon: Wallet,
    title: 'Paiement flexible et transparent',
    description:
      'Réglez en espèces à la livraison après vérification du colis, ou via Mobile Money (Wave et Orange Money à configurer selon votre choix).',
  },
  {
    icon: MessageCircle,
    title: 'Conseillers basés à Dakar',
    description:
      `Une question sur une dimension ou une teinte ? Notre équipe répond sur WhatsApp au ${STORE_CONFIG.whatsappDisplay} du lundi au samedi.`,
  },
];

export const TrustAndReviews: React.FC = () => {
  return (
    <>
      {/* Pourquoi faire confiance à Maison Teranga */}
      <section id="confiance" className="py-12 sm:py-16 bg-[#FAF8F4] border-y border-[#E6DDD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs text-[#5F5B54] mb-1.5">Engagements Maison Teranga</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1F1E1C] text-balance mb-3">
              Une boutique pensée pour commander en toute sérénité
            </h2>
            <p className="text-sm sm:text-base text-[#5F5B54] leading-relaxed">
              Nous privilégions la clarté des matières, des délais tenus et un contact humain direct à chaque étape de votre commande.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRUST_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="bg-[#F5EFE6] border border-[#E6DDD0] rounded-xl p-6"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#1E4635] text-[#FAF8F4] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="text-base font-semibold text-[#1F1E1C] mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#5F5B54] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Tableau synthétique des zones de livraison */}
          <div className="mt-8 bg-[#F5EFE6] border border-[#E6DDD0] rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#1E4635] shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-[#1F1E1C]">
                  Barème transparent de livraison au Sénégal
                </p>
                <p className="text-[#5F5B54]">
                  Dakar : 2 000 FCFA (offerte dès 35 000 FCFA) · Thiès &amp; Petite Côte : 3 000 FCFA · Autres régions : 4 500 FCFA
                </p>
              </div>
            </div>
            <a
              href={buildWhatsAppUrl(
                'Bonjour Maison Teranga, je souhaite vérifier le délai de livraison pour ma localité.',
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] px-4 py-2 bg-[#1E4635] hover:bg-[#163528] text-[#FAF8F4] text-sm font-medium rounded-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap self-start lg:self-auto"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Vérifier ma zone sur WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* Avis clients */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs text-[#5F5B54] mb-1.5">Retours vérifiés</p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1F1E1C]">
                Ce que disent nos clients
              </h2>
            </div>
            <div className="flex items-center gap-2 text-sm text-[#1F1E1C]">
              <div className="flex items-center text-[#8C6A4A]" aria-label="Note moyenne 4,9 sur 5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-[#8C6A4A]" />
                ))}
              </div>
              <span className="font-semibold tabular-nums">4,9 / 5</span>
              <span className="text-[#5F5B54]">· Commandes livrées au Sénégal</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CUSTOMER_REVIEWS.map((review) => (
              <article
                key={review.id}
                className="bg-[#FAF8F4] border border-[#E6DDD0] rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-0.5 text-[#8C6A4A]">
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-[#8C6A4A]" />
                      ))}
                    </div>
                    <span className="text-xs text-[#5F5B54]">{review.dateLabel}</span>
                  </div>

                  <p className="text-sm text-[#1F1E1C] leading-relaxed mb-5">
                    « {review.comment} »
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E6DDD0]">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-semibold text-[#1F1E1C]">
                      {review.author}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[#1E4635]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Achat vérifié</span>
                    </span>
                  </div>
                  <p className="text-xs text-[#5F5B54]">
                    {review.city} · {review.productPurchased}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
