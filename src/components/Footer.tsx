import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { Check, Mail, MapPin, MessageCircle } from 'lucide-react';
import { isUserVerifiedForWrites, saveNewsletterInCloud } from '../firebase';
import { CategorySlug, SCHEMA_CONSTRAINTS, STORE_CONFIG, buildWhatsAppUrl } from '../types';
import { InfoModalType } from './InfoModal';

interface FooterProps {
  user: User | null;
  onSelectCategory: (cat: CategorySlug) => void;
  onOpenInfoModal: (type: Exclude<InfoModalType, null>) => void;
}

export const Footer: React.FC<FooterProps> = ({
  user,
  onSelectCategory,
  onOpenInfoModal,
}) => {
  const [email, setEmail] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim();
    if (!SCHEMA_CONSTRAINTS.EMAIL_PATTERN.test(clean)) {
      setStatusMsg('Veuillez entrer une adresse email valide.');
      return;
    }
    setSubmitting(true);
    setStatusMsg('');
    try {
      localStorage.setItem('mt_newsletter_email', clean);
      if (isUserVerifiedForWrites(user) && user) {
        await saveNewsletterInCloud(user.uid, clean);
      }
      setSubscribed(true);
      setEmail('');
      setStatusMsg('Merci ! Vous recevrez nos prochaines arrivées et offres privées.');
    } catch {
      setSubscribed(true);
      setStatusMsg('Votre inscription est bien enregistrée.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#1F1E1C] text-[#FAF8F4]">
      {/* Newsletter */}
      <div className="border-b border-[#FAF8F4]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6">
              <p className="text-xs text-[#E6DDD0] mb-1.5">Lettre Maison Teranga</p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-balance mb-2">
                Recevez nos nouvelles collections en avant-première
              </h2>
              <p className="text-sm text-[#FAF8F4]/75 max-w-md">
                Inspirations déco, arrivages de céramiques et offres réservées à nos abonnés au Sénégal. Sans spam.
              </p>
            </div>

            <div className="lg:col-span-6">
              <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  required
                  maxLength={SCHEMA_CONSTRAINTS.EMAIL_MAX}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Votre adresse email"
                  aria-label="Votre adresse email pour la newsletter"
                  className="flex-1 min-h-[46px] px-4 py-2.5 bg-[#FAF8F4]/10 border border-[#FAF8F4]/25 rounded-lg text-sm text-[#FAF8F4] placeholder:text-[#FAF8F4]/60 focus:outline-none focus:border-[#E6DDD0]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[46px] px-6 py-2.5 bg-[#1E4635] hover:bg-[#275A44] disabled:opacity-60 text-[#FAF8F4] text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  {subscribed ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Inscrit(e)</span>
                    </>
                  ) : (
                    <span>S’inscrire</span>
                  )}
                </button>
              </form>
              {statusMsg && (
                <p className="text-xs text-[#E6DDD0] mt-2.5">{statusMsg}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Colonnes pied de page */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="font-editorial text-2xl font-semibold mb-3">
              {STORE_CONFIG.brandName}
            </p>
            <p className="text-sm text-[#FAF8F4]/75 leading-relaxed mb-4">
              Décoration intérieure, cuisine, linge et organisation pensés pour les foyers exigeants au Sénégal.
            </p>
            <a
              href={buildWhatsAppUrl('Bonjour Maison Teranga, je souhaite vous contacter.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#E6DDD0] hover:text-[#FAF8F4] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp : {STORE_CONFIG.whatsappDisplay}</span>
            </a>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#FAF8F4] mb-3.5">Catégories</h3>
            <ul className="space-y-2 text-sm text-[#FAF8F4]/75">
              {(['Maison', 'Décoration', 'Cuisine', 'Confort', 'Accessoires', 'Nouveautés'] as CategorySlug[]).map(
                (cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCategory(cat);
                        document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="hover:text-[#FAF8F4] transition-colors"
                    >
                      {cat}
                    </button>
                  </li>
                ),
              )}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#FAF8F4] mb-3.5">Informations utiles</h3>
            <ul className="space-y-2 text-sm text-[#FAF8F4]/75">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('livraison')}
                  className="hover:text-[#FAF8F4] transition-colors text-left"
                >
                  Livraison Dakar, Thiès &amp; Régions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('retours')}
                  className="hover:text-[#FAF8F4] transition-colors text-left"
                >
                  Retours &amp; Échanges (7 jours)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('cgv')}
                  className="hover:text-[#FAF8F4] transition-colors text-left"
                >
                  Conditions Générales de Vente
                </button>
              </li>
              <li className="text-[#FAF8F4]/60 text-xs pt-2">
                Paiement : Espèces à la livraison · Wave &amp; Orange Money (à configurer)
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#FAF8F4] mb-3.5">Contact &amp; Showroom</h3>
            <ul className="space-y-2.5 text-sm text-[#FAF8F4]/75">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#E6DDD0] shrink-0 mt-0.5" />
                <span>{STORE_CONFIG.showroomAddress}</span>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-[#E6DDD0] shrink-0 mt-0.5" />
                <a
                  href={`mailto:${STORE_CONFIG.contactEmail}`}
                  className="hover:text-[#FAF8F4] transition-colors"
                >
                  {STORE_CONFIG.contactEmail}
                </a>
              </li>
              <li className="text-xs text-[#FAF8F4]/60 pt-1">
                Service client ouvert du lundi au samedi, de 9h à 19h.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#FAF8F4]/12 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FAF8F4]/60">
          <p>© {new Date().getFullYear()} {STORE_CONFIG.brandName} ({STORE_CONFIG.domain}). Tous droits réservés.</p>
          <p>Boutique sénégalaise de décoration et art de vivre · Prix en FCFA</p>
        </div>
      </div>
    </footer>
  );
};
