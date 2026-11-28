import { useState } from 'react';

interface ArtworkImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
}

export function ArtworkImage({
  src,
  alt,
  title = 'Botanical Motif',
  className = 'w-full h-full object-cover',
}: ArtworkImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-surface-container-low via-tertiary-fixed/50 to-primary-fixed/40 text-on-surface-variant p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="w-12 h-12 text-primary/70 mb-2"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M24 40V18M24 22C18 22 14 17.5 14 12C19.5 12 24 16 24 22ZM24 26C30 26 34 21.5 34 16C28.5 16 24 20 24 26Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="12" r="2.5" fill="currentColor" opacity="0.6" />
        </svg>
        <span className="font-serif text-sm text-on-surface">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
