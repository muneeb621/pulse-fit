import { clamp } from '../../utils/format';

export default function ProgressRing({
  value = 0,
  size = 96,
  stroke = 8,
  color = '#c8f751',
  trackColor = 'rgba(128,145,135,0.18)',
  children,
  className,
  label,
}) {
  const safe = clamp(value, 0, 100);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dash = (safe / 100) * circumference;

  return (
    <div className={className} style={{ width: size, height: size }} role="img" aria-label={`${Math.round(safe)}%${label ? ` ${label}` : ''}`}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={trackColor} strokeWidth={stroke} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference - dash}`}
            style={{ transition: 'stroke-dasharray 700ms cubic-bezier(.4,0,.2,1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
      </div>
    </div>
  );
}
