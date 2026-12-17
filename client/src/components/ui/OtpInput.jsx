import { useEffect, useRef } from 'react';
import clsx from 'clsx';

/**
 * Accessible 6-digit one-time-code input.
 * Supports typing, backspace navigation, arrow keys, paste and mobile
 * one-time-code autofill.
 */
export default function OtpInput({
  value = '',
  onChange,
  length = 6,
  disabled = false,
  autoFocus = true,
  error = false,
  ariaLabel = 'Verification code',
}) {
  const refs = useRef([]);
  const digits = Array.from({ length }, (_, index) => value[index] || '');

  useEffect(() => {
    if (!autoFocus) return;
    const target = refs.current[Math.min(value.length, length - 1)];
    target?.focus();
    // Run only on mount: we don't want focus jumps while typing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const commit = (nextDigits) => {
    onChange(nextDigits.join('').slice(0, length));
  };

  const handleChange = (index, raw) => {
    const clean = String(raw || '').replace(/\D/g, '');
    const next = digits.slice();

    if (!clean) {
      next[index] = '';
      commit(next);
      return;
    }

    if (clean.length > 1) {
      const chars = clean.slice(0, length - index).split('');
      chars.forEach((char, offset) => {
        next[index + offset] = char;
      });
      commit(next);
      refs.current[Math.min(index + chars.length, length - 1)]?.focus();
      return;
    }

    next[index] = clean;
    commit(next);
    if (index < length - 1) refs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace') {
      event.preventDefault();
      const next = digits.slice();
      if (next[index]) {
        next[index] = '';
        commit(next);
      } else if (index > 0) {
        next[index - 1] = '';
        commit(next);
        refs.current[index - 1]?.focus();
      }
    } else if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      refs.current[index - 1]?.focus();
    } else if (event.key === 'ArrowRight' && index < length - 1) {
      event.preventDefault();
      refs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (event) => {
    const pasted = String(event.clipboardData?.getData('text') || '')
      .replace(/\D/g, '')
      .slice(0, length);
    if (!pasted) return;
    event.preventDefault();
    const next = Array.from({ length }, (_, index) => pasted[index] || '');
    commit(next);
    refs.current[Math.min(pasted.length, length - 1)]?.focus();
  };

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-2.5" role="group" aria-label={ariaLabel}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            refs.current[index] = element;
          }}
          value={digit}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          onFocus={(event) => event.target.select()}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          disabled={disabled}
          aria-label={`Digit ${index + 1} of ${length}`}
          aria-invalid={error || undefined}
          className={clsx(
            'h-14 w-11 rounded-xl border bg-elevated text-center font-mono text-xl font-bold text-ink outline-none transition sm:h-16 sm:w-12 sm:text-2xl',
            error
              ? 'border-rose-500/60 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
              : 'border-line focus:border-brand/70 focus:ring-2 focus:ring-brand/25',
            digit && !error && 'border-brand/45',
            'disabled:cursor-not-allowed disabled:opacity-60'
          )}
        />
      ))}
    </div>
  );
}
