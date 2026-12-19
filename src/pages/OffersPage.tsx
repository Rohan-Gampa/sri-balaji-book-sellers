import React from 'react';
import { Calendar, MessageCircle, Tag } from 'lucide-react';
import { Offer, PageRoute, StoreInfo } from '../types/store';
import { buildWhatsAppUrl } from '../utils/storage';

interface OffersPageProps {
  offers: Offer[];
  storeInfo: StoreInfo;
  onNavigate: (page: PageRoute) => void;
}

export const OffersPage: React.FC<OffersPageProps> = ({
  offers,
  storeInfo,
  onNavigate,
}) => {
  const activeOffers = offers.filter((o) => o.active);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-8">
      <div className="max-w-2xl mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1B365D] tracking-tight">
          Offers &amp; Seasonal Deals
        </h1>
        <p className="text-sm sm:text-base text-[#5A626D] mt-2 leading-relaxed">
          Current in-store discounts, school bundles, and special seasonal pricing available at {storeInfo.shopName}, Kamareddy. Mention any offer at our counter or on WhatsApp.
        </p>
      </div>

      {activeOffers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {activeOffers.map((offer) => {
            const waUrl = buildWhatsAppUrl(
              storeInfo.whatsappNumber,
              `Hello ${storeInfo.shopName}, I would like to know more about the "${offer.title}" (${offer.discountLabel}) offer.`
            );
            return (
              <article
                key={offer.id}
                className="bg-white rounded-xl border border-[#E6E2D8] p-6 sm:p-7 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <span className="text-xs font-semibold text-[#5A626D]">
                      {offer.category}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B87314]">
                      <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                      {offer.discountLabel}
                    </span>
                  </div>

                  <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1E242B] leading-snug mb-2.5">
                    {offer.title}
                  </h2>

                  <p className="text-sm text-[#5A626D] leading-relaxed">
                    {offer.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E6E2D8] flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#5A626D] tabular-nums">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    Valid: {offer.validUntil}
                  </span>

                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#166534] hover:underline underline-offset-4"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    Ask on WhatsApp
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-[#E6E2D8] rounded-xl px-6 py-16 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#1E242B] mb-2">
            No seasonal offers listed right now
          </h2>
          <p className="text-sm text-[#5A626D] max-w-md mx-auto mb-6">
            Visit our store or call {storeInfo.phone} for bulk school booklist discounts and festive specials.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#1B365D] hover:bg-[#142947] rounded-md transition-colors min-h-[44px] cursor-pointer"
          >
            Browse Catalog
          </button>
        </div>
      )}
    </div>
  );
};
