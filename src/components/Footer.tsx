import React from 'react';
import { Facebook, Instagram, Mail, MapPin, MessageCircle, Phone, Youtube } from 'lucide-react';
import { PageRoute, StoreInfo } from '../types/store';
import { buildPhoneUrl, buildWhatsAppUrl } from '../utils/storage';

interface FooterProps {
  storeInfo: StoreInfo;
  onNavigate: (page: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ storeInfo, onNavigate }) => {
  const waUrl = buildWhatsAppUrl(
    storeInfo.whatsappNumber,
    `Hello ${storeInfo.shopName}, I would like to enquire about your products.`
  );

  return (
    <footer className="bg-[#1B2A41] text-[#E6E9EE] mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Column 1: Brand & note */}
          <div>
            <h2 className="font-display text-2xl font-semibold text-white tracking-tight mb-3">
              {storeInfo.shopName}
            </h2>
            <p className="text-sm text-[#C8D0DC] leading-relaxed max-w-xs mb-5">
              Your local destination in Kamareddy for books, stationery, sports goods, and thoughtful gifts. Browse online and visit our store to buy.
            </p>
            <div className="flex items-center gap-3">
              {[
                { label: 'Instagram', url: storeInfo.instagramUrl, Icon: Instagram },
                { label: 'Facebook', url: storeInfo.facebookUrl, Icon: Facebook },
                { label: 'YouTube', url: storeInfo.youtubeUrl, Icon: Youtube },
              ].map(({ label, url, Icon }) =>
                url ? (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-white/15 text-[#E6E9EE] hover:bg-white/10 transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ) : (
                  <button
                    key={label}
                    type="button"
                    onClick={() => onNavigate('contact')}
                    aria-label={`${label} — contact store`}
                    title={`Ask us about our ${label}`}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-white/15 text-[#C8D0DC] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                )
              )}
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-white/15 text-[#E6E9EE] hover:bg-[#166534] hover:border-[#166534] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick links */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-[#C8D0DC]">
              {[
                { id: 'home' as PageRoute, label: 'Home' },
                { id: 'catalog' as PageRoute, label: 'Products & Catalog' },
                { id: 'offers' as PageRoute, label: 'Current Offers' },
                { id: 'about' as PageRoute, label: 'About Our Store' },
                { id: 'contact' as PageRoute, label: 'Contact & Visit Us' },
                { id: 'admin' as PageRoute, label: 'Manage Store (Owner)' },
              ].map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className="hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Visit or Contact Us</h3>
            <ul className="space-y-3 text-sm text-[#C8D0DC]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#D89B3C]" aria-hidden="true" />
                <span>
                  {storeInfo.addressLine1}, {storeInfo.addressLine2}
                  <br />
                  {storeInfo.cityState}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 shrink-0 text-[#D89B3C]" aria-hidden="true" />
                <a
                  href={buildPhoneUrl(storeInfo.phone)}
                  className="tabular-nums hover:text-white hover:underline underline-offset-4"
                >
                  {storeInfo.ownerName} · {storeInfo.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 shrink-0 text-[#D89B3C]" aria-hidden="true" />
                <a
                  href={`mailto:${storeInfo.email}`}
                  className="hover:text-white hover:underline underline-offset-4 break-all"
                >
                  {storeInfo.email}
                </a>
              </li>
              <li className="text-xs text-[#A7B2C2] pt-1 tabular-nums whitespace-pre-line leading-relaxed">
                {storeInfo.openingHours}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#A7B2C2]">
          <p>
            © {new Date().getFullYear()} {storeInfo.shopName}, Kamareddy. Catalog only — no online checkout or payment.
          </p>
          <p>
            Maps powered by Google Maps Platform ·{' '}
            <a
              href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-white"
            >
              Google Maps Terms
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};
