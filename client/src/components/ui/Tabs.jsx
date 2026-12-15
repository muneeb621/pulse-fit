import clsx from 'clsx';

export default function Tabs({ items, value, onChange, variant = 'pills', className }) {
  if (variant === 'underline') {
    return (
      <div className={clsx('flex gap-1 overflow-x-auto border-b border-line no-scrollbar', className)} role="tablist">
        {items.map((item) => {
          const active = item.value === value;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(item.value)}
              className={clsx(
                'relative whitespace-nowrap px-4 py-3 text-sm font-semibold transition',
                active ? 'text-ink' : 'text-muted hover:text-ink'
              )}
            >
              {item.label}
              {item.count !== undefined && <span className="ml-1.5 text-xs text-muted">{item.count}</span>}
              {active && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand" />}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={clsx('inline-flex flex-wrap gap-1 rounded-xl border border-line bg-elevated p-1', className)} role="tablist">
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={clsx(
              'rounded-lg px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm',
              active ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
