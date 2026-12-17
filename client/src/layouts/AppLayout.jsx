import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LogOut, Menu, MessageCircle, Moon, Plus, Search, ShieldCheck, Sun } from 'lucide-react';
import Avatar from '../components/ui/Avatar';
import RylenWordmark from '../components/layout/RylenWordmark';
import Drawer from '../components/ui/Drawer';
import Button from '../components/ui/Button';
import GlobalSearch from '../components/layout/GlobalSearch';
import NotificationsMenu from '../components/layout/NotificationsMenu';
import TeamRylenNote from '../components/layout/TeamRylenNote';
import UserMenu from '../components/layout/UserMenu';
import { MOBILE_PRIMARY, NavList } from '../components/layout/NavContent';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  useEffect(() => {
    const handler = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleLogout = async () => {
    setMoreOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-xl focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-surface lg:flex">
        <div className="flex h-16 items-center border-b border-line px-5">
          <RylenWordmark />
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4 no-scrollbar [&_.nav-item]:py-2">
          <NavList isAdmin={user?.role === 'admin'} />
        </div>
        <div className="border-t border-line p-2">
          <TeamRylenNote className="mb-1.5" />
          <Link
            to={`/u/${user.id}`}
            className="flex items-center gap-3 rounded-xl border border-line bg-elevated p-2.5 transition hover:border-brand/30"
          >
            <Avatar src={user.avatar} name={user.name} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
              <p className="truncate text-[11px] text-muted">@{user.username}</p>
            </div>
          </Link>
        </div>
      </aside>

      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line glass px-4 sm:px-6">
          <div className="lg:hidden">
            <RylenWordmark size="sm" />
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="hidden w-64 items-center gap-2 rounded-xl border border-line bg-elevated px-3 py-2 text-sm text-muted transition hover:border-brand/40 hover:text-ink md:flex"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Search anything…</span>
            <kbd className="ml-auto rounded border border-line bg-surface px-1.5 py-0.5 text-[10px] font-semibold">Ctrl K</kbd>
          </button>

          <button type="button" onClick={() => setSearchOpen(true)} className="btn-icon md:hidden" aria-label="Search">
            <Search className="h-[18px] w-[18px]" />
          </button>

          <div className="ml-auto flex items-center gap-2">
            {user?.role === 'admin' && (
              <Button as={Link} to="/admin" size="sm" variant="secondary" icon={ShieldCheck} className="hidden sm:inline-flex">
                Admin
              </Button>
            )}
            <Button to="/workouts?new=1" as={Link} size="sm" icon={Plus} className="hidden sm:inline-flex">
              Log workout
            </Button>
            <button
              type="button"
              onClick={toggleTheme}
              className="btn-icon"
              aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {resolvedTheme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            </button>
            <NotificationsMenu />
            <UserMenu />
          </div>
        </header>

        <main id="main-content" className="mx-auto w-full max-w-[1440px] px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line glass lg:hidden" aria-label="Mobile navigation">
        <div className="grid grid-cols-5">
          {MOBILE_PRIMARY.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition ${
                  isActive ? 'text-brand' : 'text-muted'
                }`
              }
            >
              <item.icon className="h-5 w-5" aria-hidden="true" />
              {item.label}
            </NavLink>
          ))}
          <button type="button" onClick={() => setMoreOpen(true)} className="flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold text-muted">
            <Menu className="h-5 w-5" aria-hidden="true" />
            More
          </button>
        </div>
      </nav>

      <Drawer open={moreOpen} onClose={() => setMoreOpen(false)} title="Menu" width="max-w-sm">
        <div className="mb-5 flex items-center gap-3 rounded-2xl border border-line bg-elevated p-3">
          <Avatar src={user.avatar} name={user.name} size="md" />
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">{user.name}</p>
            <p className="truncate text-xs text-muted">@{user.username}</p>
          </div>
        </div>
        <NavList onNavigate={() => setMoreOpen(false)} isAdmin={user?.role === 'admin'} />
        <TeamRylenNote variant="full" className="mt-6" onNavigate={() => setMoreOpen(false)} />
        <div className="mt-6 space-y-1 border-t border-line pt-4">
          <a
            href="https://wa.me/923170236726"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMoreOpen(false)}
            className="menu-item"
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp Team Rylen · +92 317 0236726
          </a>
          <button type="button" onClick={handleLogout} className="menu-item text-rose-400">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
          <p className="pt-4 text-center text-[10px] leading-relaxed text-muted/70">
            PulseFit · A product by Team Rylen
            <br />
            Design, engineering &amp; support in-house
          </p>
        </div>
      </Drawer>

      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
