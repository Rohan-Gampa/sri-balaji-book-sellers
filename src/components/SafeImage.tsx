import React, { useState, useEffect } from 'react';
import { BookOpen, Gift, PenTool, Trophy } from 'lucide-react';
import { CategoryId } from '../types/store';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  category?: CategoryId;
  loading?: 'lazy' | 'eager';
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  category = 'Books',
  loading = 'lazy',
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
    const Icon =
      category === 'Stationery'
        ? PenTool
        : category === 'Sports'
          ? Trophy
          : category === 'Gifts'
            ? Gift
            : BookOpen;

    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F2EFE9] to-[#E6E2D8] text-[#1B365D]/70 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Icon className="w-8 h-8 stroke-[1.5]" aria-hidden="true" />
        <span className="text-xs font-medium text-[#5A626D] line-clamp-2 max-w-[180px]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
