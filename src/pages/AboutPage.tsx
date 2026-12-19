import React from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { PageRoute, StoreInfo } from '../types/store';
import { CATEGORIES, STORE_IMAGES } from '../data/initialData';
import { SafeImage } from '../components/SafeImage';

interface AboutPageProps {
  storeInfo: StoreInfo;
  onNavigate: (page: PageRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ storeInfo, onNavigate }) => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-8">
      {/* Intro Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-14">
        <div className="lg:col-span-6">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B87314] mb-3">
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
            Kamareddy, Telangana
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1B365D] tracking-tight text-balance mb-5">
            Our Story
          </h1>
          <p className="text-[15px] text-[#5A626D] leading-relaxed mb-6">
            {storeInfo.aboutStory}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 pt-5 border-t border-[#E6E2D8]">
            <div>
              <p className="font-display text-2xl font-semibold text-[#1B365D] tabular-nums">
                {storeInfo.yearsInBusiness}
              </p>
              <p className="text-xs text-[#5A626D] mt-0.5">Years in business</p>
            </div>
            <div>
              <p className="font-display text-2xl font-semibold text-[#1B365D] tabular-nums">
                4
              </p>
              <p className="text-xs text-[#5A626D] mt-0.5">Store departments</p>
            </div>
            <div>
              <p className="font-display text-2xl font-semibold text-[#1B365D]">
                Local
              </p>
              <p className="text-xs text-[#5A626D] mt-0.5">Family-run service</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#E6E2D8] bg-[#F2EFE9]">
            <SafeImage
              src={STORE_IMAGES.storeInterior}
              alt="Book shelves and stationery counter inside Sri Balaji Book Seller"
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Store Photos Grid */}
      <section className="mb-14">
        <h2 className="font-display text-2xl font-semibold text-[#1E242B] mb-5">
          Inside Our Store
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 aspect-[16/9] rounded-xl overflow-hidden border border-[#E6E2D8] bg-[#F2EFE9]">
            <SafeImage
              src={STORE_IMAGES.hero}
              alt="Sunlit retail space with books, notebooks, and sports corner"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="aspect-[4/3] md:aspect-auto rounded-xl overflow-hidden border border-[#E6E2D8] bg-[#F2EFE9]">
            <SafeImage
              src={STORE_IMAGES.gifts}
              alt="Gift wrapping and festive brass keepsake table"
              category="Gifts"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Four Departments */}
      <section className="bg-[#F2EFE9] border border-[#E6E2D8] rounded-xl p-6 sm:p-10 mb-10">
        <h2 className="font-display text-2xl font-semibold text-[#1E242B] mb-6">
          Four Departments Under One Roof
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORIES.map((cat) => (
            <div key={cat.id}>
              <h3 className="font-display text-lg font-semibold text-[#1B365D] mb-1.5">
                {cat.title}
              </h3>
              <p className="text-sm text-[#5A626D] leading-relaxed">
                {cat.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Visit CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-[#E6E2D8]">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#1E242B]">
            Come visit us in Kamareddy
          </h2>
          <p className="text-sm text-[#5A626D] mt-1 tabular-nums">
            {storeInfo.openingHours.replace(/\n+/g, ' · ')} · Speak with {storeInfo.ownerName} ({storeInfo.phone})
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('contact')}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B365D] hover:bg-[#142947] rounded-md transition-colors min-h-[44px] self-start sm:self-auto cursor-pointer whitespace-nowrap"
        >
          Directions &amp; Contact
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
