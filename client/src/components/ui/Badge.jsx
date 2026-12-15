import clsx from 'clsx';

export default function Badge({ children, color = '#c8f751', className, dot = false }) {
  return (
    <span
      className={clsx('badge', className)}
      style={{ backgroundColor: `${color}1a`, color, border: `1px solid ${color}33` }}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />}
      {children}
    </span>
  );
}
