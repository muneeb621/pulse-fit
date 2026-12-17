import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Settings, ShieldCheck, User, LifeBuoy, ChevronDown, MessageCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';

export default function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-xl border border-line bg-elevated p-1 pr-2 transition hover:border-brand/40"
        aria-label="Account menu"
        aria-expanded={open}
      >
        <Avatar src={user.avatar} name={user.name} size="sm" />
        <span className="hidden max-w-[110px] truncate text-sm font-medium text-ink sm:block">{user.name.split(' ')[0]}</span>
        <ChevronDown className="h-3.5 w-3.5 text-muted" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="menu absolute right-0 top-12 z-50 w-60">
            <div className="border-b border-line px-3 py-2.5">
              <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
              <p className="truncate text-xs text-muted">
                @{user.username}
                {user.role === 'admin' && <span className="ml-1.5 font-semibold text-brand">· Administrator</span>}
              </p>
            </div>
            <div className="p-1">
              {user.role === 'admin' && (
                <Link to="/admin" onClick={() => setOpen(false)} className="menu-item text-brand">
                  <ShieldCheck className="h-4 w-4" /> Admin console
                </Link>
              )}
              <Link to={`/u/${user.id}`} onClick={() => setOpen(false)} className="menu-item">
                <User className="h-4 w-4" /> My profile
              </Link>
              <Link to="/settings" onClick={() => setOpen(false)} className="menu-item">
                <Settings className="h-4 w-4" /> Settings
              </Link>
              <Link to="/support" onClick={() => setOpen(false)} className="menu-item">
                <LifeBuoy className="h-4 w-4" /> Get support
              </Link>
              <a
                href="https://wa.me/923170236726"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="menu-item"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp Team Rylen
              </a>
              <button type="button" onClick={handleLogout} className="menu-item text-rose-400 hover:text-rose-300">
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
            <div className="border-t border-line px-3 py-2 text-center text-[10px] text-muted/70">
              PulseFit · A product by Team Rylen
            </div>
          </div>
        </>
      )}
    </div>
  );
}
