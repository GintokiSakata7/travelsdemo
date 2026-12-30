import React, { useState } from 'react';

interface ResponsiveImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  aspectClassName?: string;
  priority?: boolean;
  sizes?: string;
  objectPosition?: string;
  width?: number;
  height?: number;
}

/**
 * Serves locally stored optimized WebP assets with automatic -sm.webp srcset
 * pairing, explicit aspect framing to avoid CLS, and graceful load transition.
 */
export const ResponsiveImage: React.FC<ResponsiveImageProps> = ({
  src,
  alt,
  className = '',
  imgClassName = '',
  aspectClassName = '',
  priority = false,
  sizes = '(max-width: 767px) 100vw, 50vw',
  objectPosition = 'center center',
  width,
  height,
}) => {
  const [loaded, setLoaded] = useState(false);

  const mobileVariant = src.endsWith('.webp') ? src.replace(/\.webp$/, '-sm.webp') : undefined;
  const srcSet = mobileVariant ? `${mobileVariant} 720w, ${src} 1400w` : undefined;

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#18294A]/10 ${aspectClassName} ${className}`}
    >
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#18294A]/10 via-[#E9F5EF]/40 to-[#18294A]/10"
        />
      )}
      <img
        src={src}
        srcSet={srcSet}
        sizes={srcSet ? sizes : undefined}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={() => setLoaded(true)}
        onError={(e) => {
          // Fallback cleanly if -sm variant isn't present or load fails
          const img = e.currentTarget;
          if (img.srcset) {
            img.srcset = '';
          }
          setLoaded(true);
        }}
        style={{ objectPosition }}
        className={`h-full w-full object-cover transition-opacity duration-500 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
      />
    </div>
  );
};
