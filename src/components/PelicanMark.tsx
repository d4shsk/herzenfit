import type { ImgHTMLAttributes } from 'react';

export interface PelicanMarkProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'width' | 'height'> {
  className?: string;
  size?: number;
}

/**
 * Renders the official Herzen University emblem (`/herzen-logo.svg`, aspect 79:91)
 * with crisp proportions and object-fit: contain.
 */
export function PelicanMark({
  className,
  size = 40,
  alt = 'РГПУ им. А. И. Герцена',
  style,
  ...rest
}: PelicanMarkProps) {
  const width = Math.round(size * (79 / 91));
  return (
    <img
      src={`${import.meta.env.BASE_URL}herzen-logo.svg`}
      alt={alt}
      width={width}
      height={size}
      className={`hf-herzen-logo ${className ?? ''}`.trim()}
      style={{
        width: `${width}px`,
        height: `${size}px`,
        objectFit: 'contain',
        display: 'block',
        flexShrink: 0,
        ...style,
      }}
      {...rest}
    />
  );
}
