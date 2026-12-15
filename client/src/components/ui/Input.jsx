import { useId } from 'react';
import clsx from 'clsx';

function FieldShell({ id, label, error, hint, required, className, children }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="label">
          {label}
          {required && <span className="ml-0.5 text-brand">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-rose-400" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export function Input({ label, error, hint, required, icon: Icon, className, wrapperClassName, id, ...props }) {
  const autoId = useId();
  const inputId = id || autoId;
  return (
    <FieldShell id={inputId} label={label} error={error} hint={hint} required={required} className={wrapperClassName}>
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        )}
        <input
          id={inputId}
          className={clsx('input', Icon && 'pl-10', error && 'border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/20', className)}
          aria-invalid={Boolean(error)}
          {...props}
        />
      </div>
    </FieldShell>
  );
}

export function Textarea({ label, error, hint, required, className, wrapperClassName, id, rows = 4, ...props }) {
  const autoId = useId();
  const inputId = id || autoId;
  return (
    <FieldShell id={inputId} label={label} error={error} hint={hint} required={required} className={wrapperClassName}>
      <textarea
        id={inputId}
        rows={rows}
        className={clsx('input resize-none', error && 'border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/20', className)}
        aria-invalid={Boolean(error)}
        {...props}
      />
    </FieldShell>
  );
}

export function Select({ label, error, hint, required, options = [], placeholder, className, wrapperClassName, id, children, ...props }) {
  const autoId = useId();
  const inputId = id || autoId;
  return (
    <FieldShell id={inputId} label={label} error={error} hint={hint} required={required} className={wrapperClassName}>
      <select
        id={inputId}
        className={clsx('input cursor-pointer appearance-none bg-[right_0.9rem_center] bg-no-repeat pr-9', error && 'border-rose-500/60', className)}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2393a199' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        }}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
        {children}
      </select>
    </FieldShell>
  );
}

export function Checkbox({ label, className, id, ...props }) {
  const autoId = useId();
  const inputId = id || autoId;
  return (
    <label htmlFor={inputId} className={clsx('flex cursor-pointer items-start gap-2.5 text-sm text-muted', className)}>
      <input
        id={inputId}
        type="checkbox"
        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-line bg-elevated accent-[#c8f751] focus:ring-2 focus:ring-brand/40"
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}
