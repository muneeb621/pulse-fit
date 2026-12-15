import { Loader2 } from 'lucide-react';
import clsx from 'clsx';

export default function Spinner({ className, label = 'Loading' }) {
  return (
    <span className={clsx('inline-flex items-center gap-2 text-sm text-muted', className)} role="status">
      <Loader2 className="h-4 w-4 animate-spin text-brand" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}
