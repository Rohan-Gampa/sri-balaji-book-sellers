import React from 'react';
import { MessageCircle } from 'lucide-react';
import { StoreInfo } from '../types/store';
import { buildWhatsAppUrl } from '../utils/storage';

interface FloatingWhatsAppProps {
  storeInfo: StoreInfo;
  productName?: string;
}

export const FloatingWhatsApp: React.FC<FloatingWhatsAppProps> = ({
  storeInfo,
  productName,
}) => {
  const message = productName
    ? `Hello ${storeInfo.shopName}, I would like to enquire about "${productName}". Is it currently available in your Kamareddy store?`
    : `Hello ${storeInfo.shopName}, I am browsing your catalog and have a question about a product.`;

  const href = buildWhatsAppUrl(storeInfo.whatsappNumber, message);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enquire on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 bg-[#166534] hover:bg-[#14532D] text-white font-semibold text-sm px-4 py-3 rounded-full shadow-lg transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#166534] min-h-[48px]"
    >
      <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
    </a>
  );
};
