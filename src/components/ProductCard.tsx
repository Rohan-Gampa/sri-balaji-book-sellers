import React from 'react';
import { Check, Clock } from 'lucide-react';
import { Product } from '../types/store';
import { formatPrice } from '../utils/storage';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  onSelect: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect }) => {
  return (
    <article
      onClick={() => onSelect(product.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(product.id);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`View details for ${product.name}`}
      className="group flex flex-col h-full bg-white rounded-lg border border-[#E6E2D8] overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2EFE9]">
        <SafeImage
          src={product.image}
          alt={product.name}
          category={product.category}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-col flex-1 p-5">
        {/* Clean unboxed metadata row */}
        <div className="flex items-center gap-1.5 text-xs text-[#5A626D] mb-2 truncate">
          <span className="font-medium text-[#1B365D]">{product.category}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{product.subcategory}</span>
          {product.newArrival && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#B87314] font-medium shrink-0">New</span>
            </>
          )}
        </div>

        <h3 className="font-sans text-base font-semibold text-[#1E242B] leading-snug mb-1.5 line-clamp-2 group-hover:text-[#1B365D] transition-colors">
          {product.name}
        </h3>

        <p className="text-sm text-[#5A626D] leading-relaxed line-clamp-2 mb-4 flex-1">
          {product.shortDescription}
        </p>

        <div className="flex items-center justify-between gap-3 pt-3.5 border-t border-[#E6E2D8] mt-auto">
          <span
            className={`tabular-nums font-semibold ${
              product.price !== null
                ? 'text-[15px] text-[#1E242B]'
                : 'text-sm text-[#1B365D]'
            }`}
          >
            {formatPrice(product.price)}
          </span>

          <span
            className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 ${
              product.inStock ? 'text-[#166534]' : 'text-[#8C3B2B]'
            }`}
          >
            {product.inStock ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                In Stock
              </>
            ) : (
              <>
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                Out of Stock
              </>
            )}
          </span>
        </div>
      </div>
    </article>
  );
};
