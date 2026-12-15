import { useState } from 'react';
import clsx from 'clsx';
import { initials } from '../../utils/format';

const SIZES = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl',
};

export default function Avatar({ src, name = '', size = 'md', className, ring = false }) {
  const [failed, setFailed] = useState(false);
  const showImage = src && !failed;

  return (
    <span
      className={clsx(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand/10 font-display font-bold text-brand',
        SIZES[size],
        ring && 'ring-2 ring-brand/40 ring-offset-2 ring-offset-surface',
        className
      )}
    >
      {showImage ? (
        <img src={src} alt={name ? `${name}'s avatar` : 'Avatar'} className="h-full w-full object-cover" loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <span aria-hidden="true">{initials(name) || 'P'}</span>
      )}
    </span>
  );
}
