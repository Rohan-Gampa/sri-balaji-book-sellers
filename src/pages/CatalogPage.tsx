import React, { useMemo, useState } from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import { CategoryId, Product } from '../types/store';
import { CATEGORIES } from '../data/initialData';
import { ProductCard } from '../components/ProductCard';

type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'name-asc';

interface CatalogPageProps {
  products: Product[];
  selectedCategory: CategoryId | 'All';
  onCategoryChange: (category: CategoryId | 'All') => void;
  onSelectProduct: (productId: string) => void;
}

export const CatalogPage: React.FC<CatalogPageProps> = ({
  products,
  selectedCategory,
  onCategoryChange,
  onSelectProduct,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  const activeCategoryDef = useMemo(
    () => CATEGORIES.find((c) => c.id === selectedCategory),
    [selectedCategory]
  );

  const handleCategorySelect = (cat: CategoryId | 'All') => {
    onCategoryChange(cat);
    setSelectedSubcategory('All');
  };

  const resetFilters = () => {
    setSearchQuery('');
    onCategoryChange('All');
    setSelectedSubcategory('All');
    setSortBy('featured');
    setInStockOnly(false);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedSubcategory !== 'All' && p.subcategory !== selectedSubcategory) return false;
      if (inStockOnly && !p.inStock) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.fullDescription.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        (p.brand?.toLowerCase().includes(q) ?? false)
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return (
            Number(b.newArrival) - Number(a.newArrival) ||
            b.createdAt.localeCompare(a.createdAt)
          );
        case 'price-asc': {
          const pa = a.price ?? Number.POSITIVE_INFINITY;
          const pb = b.price ?? Number.POSITIVE_INFINITY;
          return pa - pb;
        }
        case 'price-desc': {
          const pa = a.price ?? -1;
          const pb = b.price ?? -1;
          return pb - pa;
        }
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'featured':
        default:
          return (
            Number(b.featured) - Number(a.featured) ||
            Number(b.inStock) - Number(a.inStock) ||
            a.name.localeCompare(b.name)
          );
      }
    });
  }, [products, selectedCategory, selectedSubcategory, inStockOnly, searchQuery, sortBy]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'All' ||
    selectedSubcategory !== 'All' ||
    inStockOnly ||
    sortBy !== 'featured';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1B365D] tracking-tight">
          Product Catalog
        </h1>
        <p className="text-sm sm:text-base text-[#5A626D] mt-2 max-w-2xl">
          Browse items available at our Kamareddy store. Select any product to view full details, check stock, or enquire directly on WhatsApp.
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F2EFE9] rounded-lg w-full sm:w-fit mb-5">
        {(['All', 'Books', 'Stationery', 'Sports', 'Gifts'] as const).map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategorySelect(cat)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap min-h-[40px] cursor-pointer ${
                isActive
                  ? 'bg-white text-[#1B365D] font-semibold shadow-sm'
                  : 'text-[#5A626D] hover:text-[#1E242B]'
              }`}
            >
              {cat === 'All' ? 'All Categories' : cat}
            </button>
          );
        })}
      </div>

      {/* Subcategory Filter Buttons */}
      {activeCategoryDef && (
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <button
            type="button"
            onClick={() => setSelectedSubcategory('All')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors min-h-[34px] cursor-pointer ${
              selectedSubcategory === 'All'
                ? 'bg-[#1B365D] text-white border-[#1B365D]'
                : 'bg-white text-[#5A626D] border-[#E6E2D8] hover:border-[#1B365D]/40 hover:text-[#1E242B]'
            }`}
          >
            All {activeCategoryDef.title}
          </button>
          {activeCategoryDef.subcategories.map((sub) => {
            const isSubActive = selectedSubcategory === sub;
            return (
              <button
                key={sub}
                type="button"
                onClick={() => setSelectedSubcategory(sub)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors min-h-[34px] cursor-pointer ${
                  isSubActive
                    ? 'bg-[#1B365D] text-white border-[#1B365D]'
                    : 'bg-white text-[#5A626D] border-[#E6E2D8] hover:border-[#1B365D]/40 hover:text-[#1E242B]'
                }`}
              >
                {sub}
              </button>
            );
          })}
        </div>
      )}

      {/* Search, Sort & In-Stock Toolbar */}
      <div className="flex flex-col md:flex-row gap-3 mb-6 pb-6 border-b border-[#E6E2D8]">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#5A626D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search books, notebooks, cricket bats, gifts..."
            aria-label="Search products"
            className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-[#E6E2D8] rounded-md text-[#1E242B] placeholder:text-[#5A626D]/70 focus:border-[#1B365D] focus:outline-none min-h-[44px]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5A626D] hover:text-[#1E242B] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-sm text-[#1E242B] bg-white border border-[#E6E2D8] rounded-md px-3.5 min-h-[44px] cursor-pointer whitespace-nowrap select-none">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="w-4 h-4 accent-[#1B365D] rounded"
            />
            In stock only
          </label>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort products"
            className="bg-white border border-[#E6E2D8] rounded-md px-3.5 py-2.5 text-sm text-[#1E242B] focus:border-[#1B365D] focus:outline-none min-h-[44px] cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: New Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Results meta line */}
      <div className="flex items-center justify-between gap-4 mb-6 text-sm text-[#5A626D]">
        <p className="tabular-nums">
          Showing <strong className="text-[#1E242B]">{filteredProducts.length}</strong>{' '}
          {filteredProducts.length === 1 ? 'item' : 'items'}
          {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
          {selectedSubcategory !== 'All' ? ` · ${selectedSubcategory}` : ''}
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B365D] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset filters
          </button>
        )}
      </div>

      {/* Product Grid or Empty State */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#E6E2D8] rounded-lg px-6 py-16 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#1E242B] mb-2">
            No matching products found
          </h2>
          <p className="text-sm text-[#5A626D] max-w-md mx-auto mb-6">
            Try clearing your search or switching categories. Looking for a specific title or sports item? Send us a WhatsApp message and we will check the shelf for you.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B365D] hover:bg-[#142947] rounded-md transition-colors min-h-[44px] cursor-pointer"
          >
            Show all products
          </button>
        </div>
      )}
    </div>
  );
};
