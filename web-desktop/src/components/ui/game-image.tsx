import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface GameImageProps {
  src: string;
  alt: string;
  fallbackSrc?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  loading?: 'eager' | 'lazy';
  rounded?: boolean;
  glow?: boolean;
  onLoad?: () => void;
  onError?: () => void;
}

const sizeClasses = {
  sm: 'w-8 h-8',
  md: 'w-12 h-12',  
  lg: 'w-16 h-16',
  xl: 'w-20 h-20',
};

export function GameImage({
  src,
  alt,
  fallbackSrc = '/placeholder.svg',
  className,
  size = 'md',
  loading = 'lazy',
  rounded = true,
  glow = false,
  onLoad,
  onError,
}: GameImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setCurrentSrc(src);
    setIsLoading(true);
    setHasError(false);
  }, [src]);

  const handleLoad = () => {
    setIsLoading(false);
    setHasError(false);
    onLoad?.();
  };

  const handleError = () => {
    setIsLoading(false);
    
    if (currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
      setHasError(false);
    } else {
      setHasError(true);
    }
    
    onError?.();
  };

  return (
    <div className={cn(
      'relative overflow-hidden bg-muted/20 border border-border/50',
      sizeClasses[size],
      rounded && 'rounded-lg',
      glow && 'glow-gold',
      className
    )}>
      {/* Loading skeleton */}
      {isLoading && (
        <div className="absolute inset-0 bg-muted/30 animate-pulse rounded-lg" />
      )}
      
      {/* Error fallback */}
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/20">
          <div className="w-4 h-4 rounded bg-muted/50" />
        </div>
      )}
      
      {/* Main image */}
      <img
        src={currentSrc}
        alt={alt}
        loading={loading}
        onLoad={handleLoad}
        onError={handleError}
        className={cn(
          'w-full h-full object-cover transition-opacity duration-300',
          isLoading || hasError ? 'opacity-0' : 'opacity-100'
        )}
        draggable={false}
      />
      
      {/* Glow overlay */}
      {glow && !isLoading && !hasError && (
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent pointer-events-none" />
      )}
    </div>
  );
}