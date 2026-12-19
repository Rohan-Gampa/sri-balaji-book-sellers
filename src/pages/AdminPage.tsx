import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  FileSpreadsheet,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CategoryId, Enquiry, Offer, Product, StoreInfo } from '../types/store';
import { CATEGORIES } from '../data/initialData';
import {
  buildPhoneUrl,
  buildWhatsAppUrl,
  downloadCsvFile,
  exportProductsToCsv,
  formatPrice,
  getDefaultImageForCategory,
  importProductsFromCsv,
} from '../utils/storage';
import { SafeImage } from '../components/SafeImage';

type AdminTab = 'products' | 'offers' | 'enquiries' | 'store';

interface AdminPageProps {
  products: Product[];
  offers: Offer[];
  enquiries: Enquiry[];
  storeInfo: StoreInfo;
  onSaveProducts: (next: Product[]) => void;
  onSaveOffers: (next: Offer[]) => void;
  onSaveEnquiries: (next: Enquiry[]) => void;
  onSaveStoreInfo: (next: StoreInfo) => void;
  onResetDefaults: () => void;
}

const EMPTY_PRODUCT_DRAFT = (category: CategoryId = 'Books'): Omit<Product, 'id' | 'createdAt'> => ({
  name: '',
  category,
  subcategory: CATEGORIES.find((c) => c.id === category)?.subcategories[0] ?? 'General',
  price: null,
  shortDescription: '',
  fullDescription: '',
  inStock: true,
  featured: false,
  newArrival: true,
  image: getDefaultImageForCategory(category),
  brand: '',
  sku: '',
});

export const AdminPage: React.FC<AdminPageProps> = ({
  products,
  offers,
  enquiries,
  storeInfo,
  onSaveProducts,
  onSaveOffers,
  onSaveEnquiries,
  onSaveStoreInfo,
  onResetDefaults,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [searchTerm, setSearchTerm] = useState('');
  const [catFilter, setCatFilter] = useState<CategoryId | 'All'>('All');
  const [feedback, setFeedback] = useState<string>('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Product modal editor
  const [editingProductId, setEditingProductId] = useState<string | 'new' | null>(null);
  const [productDraft, setProductDraft] = useState(EMPTY_PRODUCT_DRAFT());
  const [priceInput, setPriceInput] = useState('');

  // Offer editor
  const [editingOfferId, setEditingOfferId] = useState<string | 'new' | null>(null);
  const [offerDraft, setOfferDraft] = useState<Omit<Offer, 'id'>>({
    title: '',
    discountLabel: '',
    category: 'Books',
    description: '',
    validUntil: '',
    active: true,
  });

  // Store info draft
  const [storeDraft, setStoreDraft] = useState<StoreInfo>(storeInfo);

  const csvInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => {
      setFeedback((prev) => (prev === msg ? '' : prev));
    }, 4000);
  };

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== 'All' && p.category !== catFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        (p.sku?.toLowerCase().includes(q) ?? false) ||
        (p.brand?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [products, searchTerm, catFilter]);

  const openNewProduct = () => {
    setEditingProductId('new');
    setProductDraft(EMPTY_PRODUCT_DRAFT('Books'));
    setPriceInput('');
  };

  const openEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProductDraft({
      name: p.name,
      category: p.category,
      subcategory: p.subcategory,
      price: p.price,
      shortDescription: p.shortDescription,
      fullDescription: p.fullDescription,
      inStock: p.inStock,
      featured: p.featured,
      newArrival: p.newArrival,
      image: p.image,
      brand: p.brand ?? '',
      sku: p.sku ?? '',
    });
    setPriceInput(p.price !== null ? String(p.price) : '');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 800;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const ratio = Math.min(maxSide / width, maxSide / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
          setProductDraft((prev) => ({ ...prev, image: dataUrl }));
          showToast('Photo loaded and optimized for web.');
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const saveProductEditor = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = productDraft.name.trim();
    if (!cleanName) return;

    const numeric = priceInput.trim() === '' ? null : Number(priceInput.trim());
    const validPrice =
      numeric !== null && Number.isFinite(numeric) && numeric > 0 ? Math.round(numeric) : null;

    const shortDesc =
      productDraft.shortDescription.trim() ||
      `${cleanName} available at ${storeInfo.shopName}.`;
    const fullDesc = productDraft.fullDescription.trim() || shortDesc;

    if (editingProductId === 'new') {
      const newProduct: Product = {
        id: `sbb-${Date.now()}`,
        name: cleanName,
        category: productDraft.category,
        subcategory: productDraft.subcategory,
        price: validPrice,
        shortDescription: shortDesc,
        fullDescription: fullDesc,
        inStock: productDraft.inStock,
        featured: productDraft.featured,
        newArrival: productDraft.newArrival,
        image: productDraft.image.trim() || getDefaultImageForCategory(productDraft.category),
        brand: productDraft.brand?.trim() || undefined,
        sku: productDraft.sku?.trim() || undefined,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      onSaveProducts([newProduct, ...products]);
      showToast(`Added "${cleanName}" to catalog.`);
    } else if (editingProductId) {
      const next = products.map((p) =>
        p.id === editingProductId
          ? {
              ...p,
              name: cleanName,
              category: productDraft.category,
              subcategory: productDraft.subcategory,
              price: validPrice,
              shortDescription: shortDesc,
              fullDescription: fullDesc,
              inStock: productDraft.inStock,
              featured: productDraft.featured,
              newArrival: productDraft.newArrival,
              image:
                productDraft.image.trim() || getDefaultImageForCategory(productDraft.category),
              brand: productDraft.brand?.trim() || undefined,
              sku: productDraft.sku?.trim() || undefined,
            }
          : p
      );
      onSaveProducts(next);
      showToast(`Updated "${cleanName}".`);
    }

    setEditingProductId(null);
  };

  const toggleProductField = (id: string, field: 'inStock' | 'featured' | 'newArrival') => {
    const next = products.map((p) => (p.id === id ? { ...p, [field]: !p[field] } : p));
    onSaveProducts(next);
  };

  const deleteProduct = (id: string) => {
    onSaveProducts(products.filter((p) => p.id !== id));
    setConfirmDeleteId(null);
    showToast('Product removed.');
  };

  const handleExportCsv = () => {
    const csv = exportProductsToCsv(products);
    downloadCsvFile('sri-balaji-products.csv', csv);
    showToast('Exported product list to CSV spreadsheet.');
  };

  const handleDownloadTemplate = () => {
    const sample: Product[] = [
      {
        id: 'sample-001',
        name: 'Sample Class 10 Science Guide',
        category: 'Books',
        subcategory: 'Academic',
        price: 260,
        inStock: true,
        featured: false,
        newArrival: true,
        shortDescription: 'Concise revision notes with solved exercises.',
        fullDescription: 'Updated syllabus study guide available at Sri Balaji Book Seller.',
        brand: 'Standard Press',
        sku: 'SBB-SAMPLE-1',
        image: getDefaultImageForCategory('Books'),
        createdAt: new Date().toISOString().slice(0, 10),
      },
    ];
    downloadCsvFile('sri-balaji-template.csv', exportProductsToCsv(sample));
    showToast('Downloaded sample CSV template.');
  };

  const handleImportCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const { merged, added, updated } = importProductsFromCsv(text, products);
      if (added === 0 && updated === 0) {
        showToast('No valid rows found in CSV file.');
      } else {
        onSaveProducts(merged);
        showToast(`Spreadsheet imported: ${added} added, ${updated} updated.`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const saveOfferEditor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerDraft.title.trim() || !offerDraft.discountLabel.trim()) return;
    if (editingOfferId === 'new') {
      const nextOffer: Offer = {
        id: `off-${Date.now()}`,
        title: offerDraft.title.trim(),
        discountLabel: offerDraft.discountLabel.trim(),
        category: offerDraft.category,
        description: offerDraft.description.trim(),
        validUntil: offerDraft.validUntil.trim() || 'Ongoing',
        active: offerDraft.active,
      };
      onSaveOffers([nextOffer, ...offers]);
      showToast('Offer added.');
    } else if (editingOfferId) {
      onSaveOffers(
        offers.map((o) =>
          o.id === editingOfferId
            ? {
                ...o,
                ...offerDraft,
                title: offerDraft.title.trim(),
                discountLabel: offerDraft.discountLabel.trim(),
                description: offerDraft.description.trim(),
                validUntil: offerDraft.validUntil.trim() || 'Ongoing',
              }
            : o
        )
      );
      showToast('Offer updated.');
    }
    setEditingOfferId(null);
  };

  const handleSaveStoreForm = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveStoreInfo(storeDraft);
    showToast('Store details updated.');
  };

  const newEnquiryCount = enquiries.filter((enq) => enq.status === 'new').length;
  const activeSubcategories =
    CATEGORIES.find((c) => c.id === productDraft.category)?.subcategories ?? [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1B365D] tracking-tight">
            Manage Store
          </h1>
          <p className="text-sm text-[#5A626D] mt-1">
            Add, edit, or remove products without coding—or update them in Excel/Google Sheets using CSV import &amp; export.
          </p>
        </div>
        <p className="text-xs text-[#5A626D] bg-[#F2EFE9] border border-[#E6E2D8] rounded-md px-3 py-2 max-w-xs">
          Changes save locally in this browser. Use <strong>Export CSV</strong> to keep a spreadsheet backup anytime.
        </p>
      </div>

      {/* Feedback notice */}
      {feedback && (
        <div
          role="status"
          className="mb-5 flex items-center justify-between gap-3 bg-[#166534]/10 border border-[#166534]/30 text-[#14532D] px-4 py-2.5 rounded-md text-sm font-medium"
        >
          <span className="inline-flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            {feedback}
          </span>
          <button
            type="button"
            onClick={() => setFeedback('')}
            aria-label="Dismiss notification"
            className="p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F2EFE9] rounded-lg w-full sm:w-fit mb-6">
        {[
          { id: 'products' as AdminTab, label: `Products (${products.length})` },
          { id: 'offers' as AdminTab, label: `Offers (${offers.length})` },
          {
            id: 'enquiries' as AdminTab,
            label: newEnquiryCount > 0 ? `Enquiries (${newEnquiryCount} new)` : `Enquiries (${enquiries.length})`,
          },
          { id: 'store' as AdminTab, label: 'Store Info' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap min-h-[40px] cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white text-[#1B365D] font-semibold shadow-sm'
                : 'text-[#5A626D] hover:text-[#1E242B]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PRODUCTS SPREADSHEET & EDITOR */}
      {activeTab === 'products' && (
        <div>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#5A626D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter products by name, code, brand..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E6E2D8] rounded-md focus:border-[#1B365D] focus:outline-none min-h-[42px]"
                />
              </div>
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value as CategoryId | 'All')}
                aria-label="Filter by category"
                className="bg-white border border-[#E6E2D8] rounded-md px-3 py-2 text-sm focus:border-[#1B365D] focus:outline-none min-h-[42px]"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={csvInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleImportCsv}
                className="hidden"
              />
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#5A626D] bg-white border border-[#E6E2D8] hover:border-[#1B365D]/40 hover:text-[#1E242B] rounded-md min-h-[40px] cursor-pointer whitespace-nowrap"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                Template CSV
              </button>
              <button
                type="button"
                onClick={() => csvInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1B365D] bg-white border border-[#E6E2D8] hover:border-[#1B365D]/40 rounded-md min-h-[40px] cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                Import CSV
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1B365D] bg-white border border-[#E6E2D8] hover:border-[#1B365D]/40 rounded-md min-h-[40px] cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                Export CSV
              </button>
              <button
                type="button"
                onClick={openNewProduct}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1B365D] hover:bg-[#142947] rounded-md min-h-[40px] cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Product
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#E6E2D8] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#FAF9F6] border-b border-[#E6E2D8] text-xs font-semibold text-[#5A626D]">
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-3 whitespace-nowrap">Category</th>
                    <th className="py-3 px-3 whitespace-nowrap">Price</th>
                    <th className="py-3 px-3 whitespace-nowrap">Stock</th>
                    <th className="py-3 px-3 whitespace-nowrap">Highlights</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E2D8]">
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-[#FAF9F6]/60 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[200px]">
                          <div className="w-11 h-11 rounded overflow-hidden bg-[#F2EFE9] shrink-0">
                            <SafeImage
                              src={product.image}
                              alt={product.name}
                              category={product.category}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-[#1E242B] truncate max-w-[240px]">
                              {product.name}
                            </p>
                            <p className="text-xs text-[#5A626D] truncate">
                              {product.sku || product.brand || product.subcategory}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap text-xs text-[#5A626D]">
                        <span className="font-medium text-[#1E242B]">{product.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{product.subcategory}</span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-semibold text-[#1E242B] tabular-nums">
                        {formatPrice(product.price)}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleProductField(product.id, 'inStock')}
                          className={`text-xs font-semibold px-2.5 py-1 rounded border transition-colors cursor-pointer ${
                            product.inStock
                              ? 'text-[#166534] border-[#166534]/30 bg-[#166534]/5'
                              : 'text-[#8C3B2B] border-[#8C3B2B]/30 bg-[#8C3B2B]/5'
                          }`}
                        >
                          {product.inStock ? 'In Stock' : 'Out of Stock'}
                        </button>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleProductField(product.id, 'featured')}
                            className={`text-xs px-2 py-1 rounded border cursor-pointer transition-colors ${
                              product.featured
                                ? 'bg-[#1B365D] text-white border-[#1B365D]'
                                : 'bg-white text-[#5A626D] border-[#E6E2D8]'
                            }`}
                          >
                            Featured
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleProductField(product.id, 'newArrival')}
                            className={`text-xs px-2 py-1 rounded border cursor-pointer transition-colors ${
                              product.newArrival
                                ? 'bg-[#B87314] text-white border-[#B87314]'
                                : 'bg-white text-[#5A626D] border-[#E6E2D8]'
                            }`}
                          >
                            New
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {confirmDeleteId === product.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => deleteProduct(product.id)}
                              className="text-xs font-semibold text-white bg-[#8C3B2B] px-2.5 py-1 rounded cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-xs font-medium text-[#5A626D] px-2 py-1 rounded hover:bg-[#F2EFE9] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditProduct(product)}
                              aria-label={`Edit ${product.name}`}
                              className="p-2 text-[#1B365D] hover:bg-[#F2EFE9] rounded-md cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(product.id)}
                              aria-label={`Remove ${product.name}`}
                              className="p-2 text-[#8C3B2B] hover:bg-[#8C3B2B]/10 rounded-md cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-sm text-[#5A626D]">
                        No products match your filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: OFFERS */}
      {activeTab === 'offers' && (
        <div>
          <div className="flex justify-end mb-4">
            <button
              type="button"
              onClick={() => {
                setEditingOfferId('new');
                setOfferDraft({
                  title: '',
                  discountLabel: '',
                  category: 'Books',
                  description: '',
                  validUntil: '',
                  active: true,
                });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1B365D] hover:bg-[#142947] rounded-md min-h-[40px] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Offer
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="bg-white border border-[#E6E2D8] rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-medium text-[#5A626D]">
                      {offer.category} · {offer.active ? 'Visible' : 'Hidden'}
                    </span>
                    <span className="text-xs font-semibold text-[#B87314]">
                      {offer.discountLabel}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#1E242B]">
                    {offer.title}
                  </h3>
                  <p className="text-sm text-[#5A626D] mt-1">{offer.description}</p>
                  <p className="text-xs text-[#5A626D] mt-2 tabular-nums">
                    Valid: {offer.validUntil}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#E6E2D8]">
                  <button
                    type="button"
                    onClick={() =>
                      onSaveOffers(
                        offers.map((o) =>
                          o.id === offer.id ? { ...o, active: !o.active } : o
                        )
                      )
                    }
                    className="text-xs font-semibold text-[#1B365D] hover:underline cursor-pointer"
                  >
                    {offer.active ? 'Hide offer' : 'Show offer'}
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingOfferId(offer.id);
                        setOfferDraft({
                          title: offer.title,
                          discountLabel: offer.discountLabel,
                          category: offer.category,
                          description: offer.description,
                          validUntil: offer.validUntil,
                          active: offer.active,
                        });
                      }}
                      className="p-2 text-[#1B365D] hover:bg-[#F2EFE9] rounded-md cursor-pointer"
                      aria-label={`Edit ${offer.title}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSaveOffers(offers.filter((o) => o.id !== offer.id));
                        showToast('Offer removed.');
                      }}
                      className="p-2 text-[#8C3B2B] hover:bg-[#8C3B2B]/10 rounded-md cursor-pointer"
                      aria-label={`Delete ${offer.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ENQUIRIES */}
      {activeTab === 'enquiries' && (
        <div className="space-y-4">
          {enquiries.length === 0 ? (
            <div className="bg-white border border-[#E6E2D8] rounded-xl p-12 text-center">
              <h2 className="font-display text-xl font-semibold text-[#1E242B] mb-1">
                No customer enquiries yet
              </h2>
              <p className="text-sm text-[#5A626D]">
                Messages sent from the Contact &amp; Visit Us page will appear here.
              </p>
            </div>
          ) : (
            enquiries.map((enq) => (
              <div
                key={enq.id}
                className="bg-white border border-[#E6E2D8] rounded-xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A626D] mb-1">
                    <span className="font-semibold text-[#1E242B] text-sm">{enq.name}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{enq.phone}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{enq.createdAt}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-semibold ${
                        enq.status === 'new' ? 'text-[#B87314]' : 'text-[#166534]'
                      }`}
                    >
                      {enq.status === 'new' ? 'New' : 'Resolved'}
                    </span>
                  </div>
                  <p className="text-sm text-[#1E242B] leading-relaxed mt-1.5">
                    {enq.message}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={buildWhatsAppUrl(
                      enq.phone,
                      `Hello ${enq.name}, thank you for contacting ${storeInfo.shopName}, Kamareddy regarding: "${enq.message}".`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#166534] hover:bg-[#14532D] rounded-md"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Reply
                  </a>
                  <a
                    href={buildPhoneUrl(enq.phone)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1B365D] border border-[#E6E2D8] rounded-md hover:bg-[#F2EFE9]"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      onSaveEnquiries(
                        enquiries.map((item) =>
                          item.id === enq.id
                            ? { ...item, status: item.status === 'new' ? 'resolved' : 'new' }
                            : item
                        )
                      )
                    }
                    className="text-xs font-semibold text-[#5A626D] px-2.5 py-1.5 rounded-md hover:bg-[#F2EFE9] cursor-pointer"
                  >
                    {enq.status === 'new' ? 'Mark resolved' : 'Reopen'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSaveEnquiries(enquiries.filter((item) => item.id !== enq.id))
                    }
                    aria-label="Delete enquiry"
                    className="p-1.5 text-[#8C3B2B] hover:bg-[#8C3B2B]/10 rounded-md cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: STORE INFO */}
      {activeTab === 'store' && (
        <form
          onSubmit={handleSaveStoreForm}
          className="bg-white border border-[#E6E2D8] rounded-xl p-6 sm:p-8 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5A626D] mb-1">Shop Name</label>
              <input
                type="text"
                value={storeDraft.shopName}
                onChange={(e) => setStoreDraft({ ...storeDraft, shopName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md bg-[#FAF9F6] focus:bg-white focus:border-[#1B365D] focus:outline-none min-h-[42px]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A626D] mb-1">Tagline</label>
              <input
                type="text"
                value={storeDraft.tagline}
                onChange={(e) => setStoreDraft({ ...storeDraft, tagline: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md bg-[#FAF9F6] focus:bg-white focus:border-[#1B365D] focus:outline-none min-h-[42px]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A626D] mb-1">Owner Name</label>
              <input
                type="text"
                value={storeDraft.ownerName}
                onChange={(e) => setStoreDraft({ ...storeDraft, ownerName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md bg-[#FAF9F6] focus:bg-white focus:border-[#1B365D] focus:outline-none min-h-[42px]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A626D] mb-1">
                Phone Number (10 digits)
              </label>
              <input
                type="text"
                value={storeDraft.phone}
                onChange={(e) =>
                  setStoreDraft({
                    ...storeDraft,
                    phone: e.target.value,
                    whatsappNumber: e.target.value,
                  })
                }
                className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md bg-[#FAF9F6] focus:bg-white focus:border-[#1B365D] focus:outline-none min-h-[42px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A626D] mb-1">Email</label>
              <input
                type="email"
                value={storeDraft.email}
                onChange={(e) => setStoreDraft({ ...storeDraft, email: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md bg-[#FAF9F6] focus:bg-white focus:border-[#1B365D] focus:outline-none min-h-[42px]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A626D] mb-1">Opening Hours</label>
              <textarea
                rows={2}
                value={storeDraft.openingHours}
                onChange={(e) => setStoreDraft({ ...storeDraft, openingHours: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md bg-[#FAF9F6] focus:bg-white focus:border-[#1B365D] focus:outline-none resize-y"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A626D] mb-1">Address Line 1</label>
              <input
                type="text"
                value={storeDraft.addressLine1}
                onChange={(e) => setStoreDraft({ ...storeDraft, addressLine1: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md bg-[#FAF9F6] focus:bg-white focus:border-[#1B365D] focus:outline-none min-h-[42px]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A626D] mb-1">
                City, State &amp; PIN
              </label>
              <input
                type="text"
                value={storeDraft.cityState}
                onChange={(e) => setStoreDraft({ ...storeDraft, cityState: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md bg-[#FAF9F6] focus:bg-white focus:border-[#1B365D] focus:outline-none min-h-[42px]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A626D] mb-1">Map Latitude</label>
              <input
                type="number"
                step="any"
                value={storeDraft.mapLat}
                onChange={(e) =>
                  setStoreDraft({ ...storeDraft, mapLat: Number(e.target.value) || 18.321 })
                }
                className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md bg-[#FAF9F6] focus:bg-white focus:border-[#1B365D] focus:outline-none min-h-[42px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A626D] mb-1">Map Longitude</label>
              <input
                type="number"
                step="any"
                value={storeDraft.mapLng}
                onChange={(e) =>
                  setStoreDraft({ ...storeDraft, mapLng: Number(e.target.value) || 78.3422 })
                }
                className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md bg-[#FAF9F6] focus:bg-white focus:border-[#1B365D] focus:outline-none min-h-[42px] tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A626D] mb-1">About Story</label>
            <textarea
              rows={3}
              value={storeDraft.aboutStory}
              onChange={(e) => setStoreDraft({ ...storeDraft, aboutStory: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md bg-[#FAF9F6] focus:bg-white focus:border-[#1B365D] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E6E2D8]">
            <button
              type="submit"
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#1B365D] hover:bg-[#142947] rounded-md min-h-[44px] cursor-pointer"
            >
              Save Store Info
            </button>

            {confirmReset ? (
              <div className="inline-flex items-center gap-2">
                <span className="text-xs text-[#8C3B2B] font-medium">Reset sample catalog?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetDefaults();
                    setConfirmReset(false);
                    showToast('Catalog reset to sample items.');
                  }}
                  className="text-xs font-semibold text-white bg-[#8C3B2B] px-3 py-1.5 rounded-md cursor-pointer"
                >
                  Yes, reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-xs font-medium text-[#5A626D] px-2 py-1.5 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A626D] hover:text-[#8C3B2B] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset to sample catalog
              </button>
            )}
          </div>
        </form>
      )}

      {/* PRODUCT ADD/EDIT MODAL */}
      {editingProductId !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
        >
          <div className="bg-white rounded-xl border border-[#E6E2D8] w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 id="product-modal-title" className="font-display text-2xl font-semibold text-[#1B365D]">
                {editingProductId === 'new' ? 'Add New Product' : 'Edit Product'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProductId(null)}
                aria-label="Close modal"
                className="p-2 text-[#5A626D] hover:bg-[#F2EFE9] rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={saveProductEditor} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#5A626D] mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={productDraft.name}
                  onChange={(e) => setProductDraft({ ...productDraft, name: e.target.value })}
                  placeholder="e.g., Classmate Spiral Notebook A4"
                  className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md focus:border-[#1B365D] focus:outline-none min-h-[42px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5A626D] mb-1">
                    Category
                  </label>
                  <select
                    value={productDraft.category}
                    onChange={(e) => {
                      const nextCat = e.target.value as CategoryId;
                      const nextSub =
                        CATEGORIES.find((c) => c.id === nextCat)?.subcategories[0] ?? 'General';
                      setProductDraft((prev) => ({
                        ...prev,
                        category: nextCat,
                        subcategory: nextSub,
                        image: prev.image.startsWith('/src/assets/images/category_')
                          ? getDefaultImageForCategory(nextCat)
                          : prev.image,
                      }));
                    }}
                    className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md bg-white focus:border-[#1B365D] focus:outline-none min-h-[42px]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5A626D] mb-1">
                    Subcategory
                  </label>
                  <select
                    value={productDraft.subcategory}
                    onChange={(e) =>
                      setProductDraft({ ...productDraft, subcategory: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md bg-white focus:border-[#1B365D] focus:outline-none min-h-[42px]"
                  >
                    {activeSubcategories.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5A626D] mb-1">
                    Price (₹) — blank for request
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                    placeholder="e.g., 250"
                    className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md focus:border-[#1B365D] focus:outline-none min-h-[42px] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5A626D] mb-1">
                    Brand / Publisher
                  </label>
                  <input
                    type="text"
                    value={productDraft.brand ?? ''}
                    onChange={(e) => setProductDraft({ ...productDraft, brand: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md focus:border-[#1B365D] focus:outline-none min-h-[42px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5A626D] mb-1">
                    Item Code
                  </label>
                  <input
                    type="text"
                    value={productDraft.sku ?? ''}
                    onChange={(e) => setProductDraft({ ...productDraft, sku: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md focus:border-[#1B365D] focus:outline-none min-h-[42px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5A626D] mb-1">
                  Short Description
                </label>
                <input
                  type="text"
                  value={productDraft.shortDescription}
                  onChange={(e) =>
                    setProductDraft({ ...productDraft, shortDescription: e.target.value })
                  }
                  placeholder="One crisp line shown on catalog card"
                  className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md focus:border-[#1B365D] focus:outline-none min-h-[42px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5A626D] mb-1">
                  Full Description
                </label>
                <textarea
                  rows={3}
                  value={productDraft.fullDescription}
                  onChange={(e) =>
                    setProductDraft({ ...productDraft, fullDescription: e.target.value })
                  }
                  placeholder="Details shown on the product detail view"
                  className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md focus:border-[#1B365D] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5A626D] mb-1">
                  Product Photo (Upload or URL)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={productDraft.image}
                    onChange={(e) => setProductDraft({ ...productDraft, image: e.target.value })}
                    placeholder="Image URL or leave default"
                    className="flex-1 px-3 py-2 text-sm border border-[#E6E2D8] rounded-md focus:border-[#1B365D] focus:outline-none min-h-[42px]"
                  />
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1B365D] bg-[#F2EFE9] border border-[#E6E2D8] hover:border-[#1B365D]/40 rounded-md min-h-[42px] cursor-pointer whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload Photo
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-[#1E242B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productDraft.inStock}
                    onChange={(e) =>
                      setProductDraft({ ...productDraft, inStock: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#166534]"
                  />
                  In Stock
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-[#1E242B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productDraft.featured}
                    onChange={(e) =>
                      setProductDraft({ ...productDraft, featured: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#1B365D]"
                  />
                  Featured on Home
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-[#1E242B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productDraft.newArrival}
                    onChange={(e) =>
                      setProductDraft({ ...productDraft, newArrival: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#B87314]"
                  />
                  New Arrival
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E6E2D8]">
                <button
                  type="button"
                  onClick={() => setEditingProductId(null)}
                  className="px-4 py-2.5 text-sm font-medium text-[#5A626D] hover:bg-[#F2EFE9] rounded-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1B365D] hover:bg-[#142947] rounded-md cursor-pointer"
                >
                  {editingProductId === 'new' ? 'Add Product' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* OFFER ADD/EDIT MODAL */}
      {editingOfferId !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-xl border border-[#E6E2D8] w-full max-w-lg p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl font-semibold text-[#1B365D]">
                {editingOfferId === 'new' ? 'Add Offer' : 'Edit Offer'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingOfferId(null)}
                className="p-2 text-[#5A626D] hover:bg-[#F2EFE9] rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={saveOfferEditor} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#5A626D] mb-1">Offer Title *</label>
                <input
                  type="text"
                  required
                  value={offerDraft.title}
                  onChange={(e) => setOfferDraft({ ...offerDraft, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md min-h-[42px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#5A626D] mb-1">
                    Discount Highlight *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., 15% Off"
                    value={offerDraft.discountLabel}
                    onChange={(e) =>
                      setOfferDraft({ ...offerDraft, discountLabel: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md min-h-[42px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5A626D] mb-1">Category</label>
                  <select
                    value={offerDraft.category}
                    onChange={(e) =>
                      setOfferDraft({
                        ...offerDraft,
                        category: e.target.value as CategoryId | 'All Store',
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md bg-white min-h-[42px]"
                  >
                    <option value="All Store">All Store</option>
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5A626D] mb-1">Valid Until</label>
                <input
                  type="text"
                  placeholder="e.g., 31 March 2027"
                  value={offerDraft.validUntil}
                  onChange={(e) => setOfferDraft({ ...offerDraft, validUntil: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md min-h-[42px]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5A626D] mb-1">Description</label>
                <textarea
                  rows={3}
                  value={offerDraft.description}
                  onChange={(e) => setOfferDraft({ ...offerDraft, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E6E2D8] rounded-md"
                />
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-[#E6E2D8]">
                <button
                  type="button"
                  onClick={() => setEditingOfferId(null)}
                  className="px-4 py-2 text-sm font-medium text-[#5A626D] hover:bg-[#F2EFE9] rounded-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#1B365D] hover:bg-[#142947] rounded-md cursor-pointer"
                >
                  Save Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
