import { useState } from 'react';
import { Zap } from 'lucide-react';

const KNOWN_DIMENSIONS: Record<string, { width: number; height: number }> = {
  '/products/triple-lens-camera.png': { width: 760, height: 618 },
  '/products/xg-solar-lamp-200w.png': { width: 760, height: 733 },
  '/products/rivo-power-bank-50k.png': { width: 461, height: 760 },
  '/products/hd-solar-security-camera.png': { width: 679, height: 760 },
  '/placeholder-product.svg': { width: 400, height: 300 },
};

export function getWebpVariant(src: string): string | null {
  if (/\.png$/i.test(src)) {
    return src.replace(/\.png$/i, '.webp');
  }
  return null;
}

export function getImageDimensions(src: string): { width: number; height: number } {
  return KNOWN_DIMENSIONS[src] ?? { width: 400, height: 300 };
}

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
  width?: number;
  height?: number;
}

export function ProductImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
  fetchPriority,
  width,
  height,
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-charcoal text-yellow select-none ${className}`}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-yellow/40 bg-black">
          <Zap className="h-6 w-6 text-yellow" strokeWidth={2} aria-hidden="true" />
        </div>
        <span className="mt-2.5 text-[11px] font-medium tracking-[0.16em] uppercase text-yellow-soft/75">
          Flowbell Electric
        </span>
      </div>
    );
  }

  const webpSrc = getWebpVariant(src);
  const dims = getImageDimensions(src);
  const imgWidth = width ?? dims.width;
  const imgHeight = height ?? dims.height;

  if (webpSrc) {
    return (
      <picture className="contents">
        <source srcSet={webpSrc} type="image/webp" />
        <img
          src={src}
          alt={alt}
          width={imgWidth}
          height={imgHeight}
          loading={loading}
          fetchPriority={fetchPriority}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={className}
        />
      </picture>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={imgWidth}
      height={imgHeight}
      loading={loading}
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
