import React from 'react';
import { X } from 'lucide-react';
import { STORE_CONFIG } from '../types';

export type InfoModalType = 'livraison' | 'retours' | 'cgv' | null;

interface InfoModalProps {
  type: InfoModalType;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ type, onClose }) => {
  if (!type) return null;

  const content: Record<
    Exclude<InfoModalType, null>,
    { title: string; sections: { heading: string; text: string }[] }
  > = {
    livraison: {
      title: 'Conditions & Délais de Livraison',
      sections: [
        {
          heading: 'Dakar & Banlieue (24h ouvrées)',
          text: 'Livraison par coursier dédié à 2 000 FCFA (offerte dès 35 000 FCFA d’achat). Le livreur vous appelle 30 minutes avant son passage.',
        },
        {
          heading: 'Thiès, Saly & Mbour (48h)',
          text: 'Expédition régulière à domicile ou point relais au tarif fixe de 3 000 FCFA.',
        },
        {
          heading: 'Autres régions du Sénégal (48h à 72h)',
          text: 'Dessertes vers Saint-Louis, Kaolack, Touba, Ziguinchor, Diourbel et Louga au tarif de 4 500 FCFA avec confirmation téléphonique.',
        },
      ],
    },
    retours: {
      title: 'Retours, Échanges & Garantie',
      sections: [
        {
          heading: 'Vérification à la réception',
          text: 'Vous pouvez contrôler l’état de votre colis en présence du livreur avant de finaliser votre règlement à la livraison.',
        },
        {
          heading: 'Droit de retour sous 7 jours',
          text: 'Tout article inutilisé dans son emballage d’origine peut être échangé ou remboursé sous 7 jours calendaires à Dakar et Thiès.',
        },
        {
          heading: 'Casse durant le transport',
          text: 'En cas de dommage constaté à l’ouverture, un remplacement gratuit est expédié sous 24h sur simple photo envoyée sur WhatsApp.',
        },
      ],
    },
    cgv: {
      title: 'Conditions Générales de Vente',
      sections: [
        {
          heading: 'Éditeur de la boutique',
          text: `${STORE_CONFIG.brandName} · ${STORE_CONFIG.showroomAddress} · Email : ${STORE_CONFIG.contactEmail} · WhatsApp : ${STORE_CONFIG.whatsappDisplay}.`,
        },
        {
          heading: 'Prix & Moyens de paiement',
          text: 'Tous les prix sont exprimés en francs CFA (FCFA), toutes taxes comprises. Le paiement s’effectue à la livraison en espèces ou via les solutions Mobile Money (Wave et Orange Money) une fois activées sur votre compte marchand.',
        },
        {
          heading: 'Protection des données personnelles',
          text: 'Vos coordonnées (nom, téléphone, adresse) servent exclusivement à la préparation, au suivi et à la livraison de vos commandes. Elles ne sont jamais cédées à des tiers.',
        },
      ],
    },
  };

  const active = content[type];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1F1E1C]/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
    >
      <div
        className="bg-[#FAF8F4] border border-[#E6DDD0] rounded-2xl max-w-lg w-full p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E6DDD0] mb-5">
          <h2 id="info-modal-title" className="font-editorial text-2xl font-semibold text-[#1F1E1C]">
            {active.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#5F5B54] hover:text-[#1F1E1C] rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {active.sections.map((sec) => (
            <div key={sec.heading}>
              <h3 className="text-sm font-semibold text-[#1F1E1C] mb-1">{sec.heading}</h3>
              <p className="text-sm text-[#5F5B54] leading-relaxed">{sec.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
