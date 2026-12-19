import React from 'react';
import { ArrowRight, MapPin, MessageCircle, Phone } from 'lucide-react';
import { CategoryId, PageRoute, Product, StoreInfo } from '../types/store';
import { CATEGORIES, STORE_IMAGES } from '../data/initialData';
import { buildPhoneUrl, buildWhatsAppUrl, formatPrice } from '../utils/storage';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';

interface HomePageProps {
  products: Product[];
  storeInfo: StoreInfo;
  onSelectCategory: (category: CategoryId) => void;
  onSelectProduct: (productId: string) => void;
  onNavigate: (page: PageRoute) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  products,
  storeInfo,
  onSelectCategory,
  onSelectProduct,
  onNavigate,
}) => {
  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);
  const newArrivals = products.filter((p) => p.newArrival).slice(0, 4);

  const whatsappGreeting = buildWhatsAppUrl(
    storeInfo.whatsappNumber,
    `Hello ${storeInfo.shopName}, I would like to check product availability in your Kamareddy store.`
  );

  return (
    <div>
      {/* Hero Banner */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="inline-flex items-center gap-1.5 text-sm font-medium text-[#B87314] mb-3">
              <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Kamareddy, Telangana</span>
            </p>
            <h1 className="font-display text-[clamp(2.25rem,4.2vw,3.5rem)] leading-[1.08] font-semibold text-[#1B365D] tracking-tight text-balance mb-4">
              {storeInfo.shopName}
            </h1>
            <p className="font-display text-lg sm:text-xl text-[#1E242B]/85 mb-4">
              {storeInfo.tagline}
            </p>
            <p className="text-[15px] sm:text-base text-[#5A626D] leading-relaxed max-w-md mb-7">
              Browse books, school stationery, sports goods, and thoughtful gifts online—then call, message on WhatsApp, or visit our counter to pick them up.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1B365D] hover:bg-[#142947] rounded-md transition-colors min-h-[46px] cursor-pointer whitespace-nowrap"
              >
                Browse Catalog
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-[#1B365D] bg-white border border-[#E6E2D8] hover:border-[#1B365D]/40 rounded-md transition-colors min-h-[46px] cursor-pointer whitespace-nowrap"
              >
                Visit Store
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[260px] sm:min-h-[360px] lg:min-h-[420px] rounded-xl overflow-hidden border border-[#E6E2D8] bg-[#F2EFE9]">
              <SafeImage
                src={STORE_IMAGES.hero}
                alt="Inside Sri Balaji Book Seller showing bookshelves, stationery, and sports gear"
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Clean full-width store summary strip */}
        <div className="mt-10 pt-6 border-t border-[#E6E2D8] grid grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
          <div>
            <p className="font-semibold text-[#1E242B] tabular-nums">{storeInfo.yearsInBusiness} Years</p>
            <p className="text-[#5A626D] mt-0.5">Serving Kamareddy families</p>
          </div>
          <div>
            <p className="font-semibold text-[#1E242B]">4 Departments</p>
            <p className="text-[#5A626D] mt-0.5">Books, stationery, sports &amp; gifts</p>
          </div>
          <div>
            <p className="font-semibold text-[#1E242B]">In-Store Pickup</p>
            <p className="text-[#5A626D] mt-0.5">Browse online, buy at our shop</p>
          </div>
          <div>
            <p className="font-semibold text-[#1E242B] tabular-nums">{storeInfo.phone}</p>
            <p className="text-[#5A626D] mt-0.5">Direct WhatsApp &amp; phone enquiries</p>
          </div>
        </div>
      </section>

      {/* Four Category Cards */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E242B] tracking-tight">
              Shop by Category
            </h2>
            <p className="text-sm sm:text-base text-[#5A626D] mt-1.5">
              Tap a department to explore items and subcategories in stock.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B365D] hover:underline underline-offset-4 whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            View full catalog
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className="group text-left bg-white rounded-lg border border-[#E6E2D8] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D] flex flex-col h-full cursor-pointer"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#F2EFE9]">
                <SafeImage
                  src={cat.image}
                  alt={cat.title}
                  category={cat.id}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-5 flex flex-col flex-1">
                <h3 className="font-display text-xl font-semibold text-[#1E242B] group-hover:text-[#1B365D] transition-colors">
                  {cat.title}
                </h3>
                <p className="text-xs text-[#5A626D] mt-1.5 leading-relaxed flex-1">
                  {cat.subcategories.join(' · ')}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#1B365D]">
                  Explore {cat.title}
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E242B] tracking-tight">
              Featured Products
            </h2>
            <p className="text-sm sm:text-base text-[#5A626D] mt-1.5">
              Popular picks across books, stationery, sports, and gifts.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B365D] hover:underline underline-offset-4 whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            Browse all {products.length} items
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      </section>

      {/* New Arrivals Strip */}
      {newArrivals.length > 0 && (
        <section className="bg-[#F2EFE9] border-y border-[#E6E2D8] py-12 my-4">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E242B] tracking-tight">
                  New Arrivals
                </h2>
                <p className="text-sm text-[#5A626D] mt-1">
                  Freshly stocked this season at our Kamareddy counter.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('offers')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B87314] hover:underline underline-offset-4 whitespace-nowrap self-start sm:self-auto cursor-pointer"
              >
                See current offers
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {newArrivals.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectProduct(item.id)}
                  className="text-left bg-white rounded-lg border border-[#E6E2D8] p-4 flex items-center gap-4 hover:border-[#1B365D]/40 hover:shadow-sm transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D]"
                >
                  <div className="w-16 h-16 rounded-md overflow-hidden shrink-0 bg-[#F2EFE9]">
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      category={item.category}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-[#B87314] font-medium truncate">
                      {item.category} · {item.subcategory}
                    </p>
                    <p className="text-sm font-semibold text-[#1E242B] line-clamp-2 leading-snug mt-0.5">
                      {item.name}
                    </p>
                    <p className="text-xs font-semibold text-[#1B365D] tabular-nums mt-1">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Short Welcome Message */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#E6E2D8] bg-[#F2EFE9]">
              <SafeImage
                src={STORE_IMAGES.storeInterior}
                alt="Warm family bookstore interior at Sri Balaji Book Seller"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold text-[#B87314] mb-2">
              A note from {storeInfo.ownerName} &amp; family
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E242B] leading-snug text-balance mb-4">
              {storeInfo.welcomeTitle}
            </h2>
            <p className="text-[15px] text-[#5A626D] leading-relaxed mb-6 max-w-2xl">
              {storeInfo.welcomeMessage}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={whatsappGreeting}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#166534] hover:bg-[#14532D] rounded-md transition-colors min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Enquire on WhatsApp
              </a>
              <a
                href={buildPhoneUrl(storeInfo.phone)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#1B365D] bg-white border border-[#E6E2D8] hover:border-[#1B365D]/40 rounded-md transition-colors min-h-[44px] tabular-nums"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                Call {storeInfo.phone}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
