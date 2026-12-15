import clsx from 'clsx';
import { Link } from 'react-router-dom';
import Button from './Button';

export default function EmptyState({ icon: Icon, title, description, actionLabel, onAction, actionTo, className, compact = false }) {
  return (
    <div className={clsx('flex flex-col items-center justify-center rounded-2xl border border-dashed border-line px-6 text-center', compact ? 'py-10' : 'py-16', className)}>
      {Icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
      )}
      <h3 className="font-display text-base font-semibold text-ink">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-muted">{description}</p>}
      {actionLabel && (
        actionTo ? (
          <Button className="mt-5" size="sm" as={Link} to={actionTo}>
            {actionLabel}
          </Button>
        ) : (
          <Button className="mt-5" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        )
      )}
    </div>
  );
}
