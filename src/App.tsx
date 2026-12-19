import React, { useEffect, useMemo, useState } from 'react';
import { CategoryId, Enquiry, Offer, PageRoute, Product, StoreInfo } from './types/store';
import {
  loadEnquiries,
  loadOffers,
  loadProducts,
  loadStoreInfo,
  resetAllData,
  saveEnquiries,
  saveOffers,
  saveProducts,
  saveStoreInfo,
} from './utils/storage';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { OffersPage } from './pages/OffersPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => loadProducts());
  const [offers, setOffers] = useState<Offer[]>(() => loadOffers());
  const [enquiries, setEnquiries] = useState<Enquiry[]>(() => loadEnquiries());
  const [storeInfo, setStoreInfo] = useState<StoreInfo>(() => loadStoreInfo());

  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'All'>('All');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  // Listen for Google Maps Platform quota / auth limit notifications
  useEffect(() => {
    const handler = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  // Scroll to top on page changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [currentPage, selectedProductId]);

  const handleNavigate = (page: PageRoute) => {
    setCurrentPage(page);
    if (page !== 'product') {
      setSelectedProductId(null);
    }
  };

  const handleSelectCategory = (category: CategoryId) => {
    setSelectedCategory(category);
    setSelectedProductId(null);
    setCurrentPage('catalog');
  };

  const handleSelectProduct = (productId: string) => {
    setSelectedProductId(productId);
    setCurrentPage('product');
  };

  const handleSaveProducts = (next: Product[]) => {
    setProducts(next);
    saveProducts(next);
  };

  const handleSaveOffers = (next: Offer[]) => {
    setOffers(next);
    saveOffers(next);
  };

  const handleSaveEnquiries = (next: Enquiry[]) => {
    setEnquiries(next);
    saveEnquiries(next);
  };

  const handleAddEnquiry = (payload: Omit<Enquiry, 'id' | 'createdAt' | 'status'>) => {
    const nextItem: Enquiry = {
      id: `enq-${Date.now()}`,
      name: payload.name,
      phone: payload.phone,
      message: payload.message,
      productName: payload.productName,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      status: 'new',
    };
    const next = [nextItem, ...enquiries];
    setEnquiries(next);
    saveEnquiries(next);
  };

  const handleSaveStoreInfo = (next: StoreInfo) => {
    setStoreInfo(next);
    saveStoreInfo(next);
  };

  const handleResetDefaults = () => {
    const defaults = resetAllData();
    setProducts(defaults.products);
    setOffers(defaults.offers);
    setStoreInfo(defaults.storeInfo);
  };

  const activeProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) ?? null,
    [products, selectedProductId]
  );

  const relatedProducts = useMemo(() => {
    if (!activeProduct) return [];
    return products
      .filter((p) => p.category === activeProduct.category && p.id !== activeProduct.id)
      .slice(0, 3);
  }, [products, activeProduct]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1E242B]">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Header
        currentPage={currentPage}
        shopName={storeInfo.shopName}
        onNavigate={handleNavigate}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            products={products}
            storeInfo={storeInfo}
            onSelectCategory={handleSelectCategory}
            onSelectProduct={handleSelectProduct}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'catalog' && (
          <CatalogPage
            products={products}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {currentPage === 'product' && activeProduct && (
          <ProductDetailPage
            product={activeProduct}
            relatedProducts={relatedProducts}
            storeInfo={storeInfo}
            onBack={() => handleNavigate('catalog')}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {currentPage === 'product' && !activeProduct && (
          <CatalogPage
            products={products}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {currentPage === 'offers' && (
          <OffersPage
            offers={offers}
            storeInfo={storeInfo}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'about' && (
          <AboutPage storeInfo={storeInfo} onNavigate={handleNavigate} />
        )}

        {currentPage === 'contact' && (
          <ContactPage storeInfo={storeInfo} onAddEnquiry={handleAddEnquiry} />
        )}

        {currentPage === 'admin' && (
          <AdminPage
            products={products}
            offers={offers}
            enquiries={enquiries}
            storeInfo={storeInfo}
            onSaveProducts={handleSaveProducts}
            onSaveOffers={handleSaveOffers}
            onSaveEnquiries={handleSaveEnquiries}
            onSaveStoreInfo={handleSaveStoreInfo}
            onResetDefaults={handleResetDefaults}
          />
        )}
      </main>

      <Footer storeInfo={storeInfo} onNavigate={handleNavigate} />

      <FloatingWhatsApp
        storeInfo={storeInfo}
        productName={activeProduct?.name}
      />
    </div>
  );
}
