import React, { useState } from 'react';
import { ArrowLeft, Check, Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Product, StoreInfo } from '../types/store';
import { buildPhoneUrl, buildWhatsAppUrl, formatPrice } from '../utils/storage';
import { SafeImage } from '../components/SafeImage';
import { ProductCard } from '../components/ProductCard';

interface ProductDetailPageProps {
  product: Product;
  relatedProducts: Product[];
  storeInfo: StoreInfo;
  onBack: () => void;
  onSelectProduct: (productId: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  relatedProducts,
  storeInfo,
  onBack,
  onSelectProduct,
}) => {
  const images = [product.image, ...(product.gallery ?? [])].filter(Boolean);
  const [activeIndex, setActiveIndex] = useState(0);

  const currentImage = images[activeIndex] ?? product.image;

  const priceText = formatPrice(product.price);
  const waMessage = `Hello ${storeInfo.shopName}, I am interested in "${product.name}" (${product.category} - ${product.subcategory}, Listed: ${priceText}). Please let me know availability and details at your Kamareddy store.`;
  const waHref = buildWhatsAppUrl(storeInfo.whatsappNumber, waMessage);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#5A626D] hover:text-[#1B365D] transition-colors mb-6 min-h-[40px] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back to Catalog
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Larger Image Gallery */}
        <div className="lg:col-span-6">
          <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#E6E2D8] bg-[#F2EFE9]">
            <SafeImage
              src={currentImage}
              alt={product.name}
              category={product.category}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="flex items-center gap-3 mt-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View image ${idx + 1} of ${product.name}`}
                  className={`w-20 h-16 rounded-md overflow-hidden border-2 shrink-0 transition-colors cursor-pointer ${
                    idx === activeIndex ? 'border-[#1B365D]' : 'border-[#E6E2D8] opacity-75 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    category={product.category}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Contiguous Product Info & Enquiry Module */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-[#E6E2D8] p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A626D] mb-3">
            <span className="font-semibold text-[#1B365D]">{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>{product.subcategory}</span>
            {product.newArrival && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#B87314] font-semibold">New Arrival</span>
              </>
            )}
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E242B] leading-tight text-balance mb-4">
            {product.name}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-5 border-b border-[#E6E2D8]">
            <p
              className={`tabular-nums font-semibold ${
                product.price !== null
                  ? 'text-2xl text-[#1E242B]'
                  : 'text-xl text-[#1B365D]'
              }`}
            >
              {priceText}
            </p>

            <span
              className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                product.inStock ? 'text-[#166534]' : 'text-[#8C3B2B]'
              }`}
            >
              {product.inStock ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  In Stock
                </>
              ) : (
                <>
                  <Clock className="w-4 h-4" aria-hidden="true" />
                  Out of Stock
                </>
              )}
            </span>
          </div>

          <p className="text-[15px] text-[#5A626D] leading-relaxed mb-6">
            {product.fullDescription}
          </p>

          {(product.brand || product.sku) && (
            <dl className="grid grid-cols-2 gap-4 py-4 mb-6 border-y border-[#E6E2D8] text-sm">
              {product.brand && (
                <div>
                  <dt className="text-xs text-[#5A626D]">Brand / Publisher</dt>
                  <dd className="font-medium text-[#1E242B] mt-0.5">{product.brand}</dd>
                </div>
              )}
              {product.sku && (
                <div>
                  <dt className="text-xs text-[#5A626D]">Item Code</dt>
                  <dd className="font-medium text-[#1E242B] mt-0.5 tabular-nums">{product.sku}</dd>
                </div>
              )}
            </dl>
          )}

          {/* Primary Enquiry Actions — No Cart / No Online Checkout */}
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#166534] hover:bg-[#14532D] rounded-md transition-colors min-h-[48px] text-center"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              Enquire on WhatsApp
            </a>
            <a
              href={buildPhoneUrl(storeInfo.phone)}
              className="sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#1B365D] bg-[#FAF9F6] border border-[#1B365D]/30 hover:bg-[#F2EFE9] rounded-md transition-colors min-h-[48px] whitespace-nowrap"
            >
              <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
              Call Us
            </a>
          </div>

          <div className="flex items-start gap-2.5 text-xs text-[#5A626D] bg-[#FAF9F6] rounded-md p-3.5 border border-[#E6E2D8]">
            <MapPin className="w-4 h-4 text-[#B87314] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong className="text-[#1E242B]">Store purchase only:</strong> This website is a catalog showcase. Visit us at {storeInfo.addressLine1}, {storeInfo.cityState} or message us to check current availability before coming by.
            </p>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-10 border-t border-[#E6E2D8]">
          <h2 className="font-display text-2xl font-semibold text-[#1E242B] mb-6">
            More in {product.category}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                onSelect={onSelectProduct}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
