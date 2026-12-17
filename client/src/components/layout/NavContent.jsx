import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  BookmarkCheck,
  Dumbbell,
  Goal,
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  LineChart,
  MessagesSquare,
  Salad,
  Settings,
  ShieldCheck,
  Sparkles,
  Timer,
  TrendingUp,
  FileText,
} from 'lucide-react';

export const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/coach', label: 'AI Coach', icon: Sparkles, badge: 'AI' },
      { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Track',
    items: [
      { to: '/workouts', label: 'Workouts', icon: Dumbbell },
      { to: '/nutrition', label: 'Nutrition', icon: Salad },
      { to: '/progress', label: 'Progress', icon: TrendingUp },
      { to: '/goals', label: 'Goals', icon: Goal },
    ],
  },
  {
    label: 'Connect',
    items: [
      { to: '/community', label: 'Community', icon: MessagesSquare },
      { to: '/notifications', label: 'Notifications', icon: Bell },
      { to: '/reminders', label: 'Reminders', icon: Timer },
    ],
  },
  {
    label: 'More',
    items: [
      { to: '/reports', label: 'Reports & export', icon: FileText },
      { to: '/settings', label: 'Settings', icon: Settings },
      { to: '/support', label: 'Support', icon: LifeBuoy },
    ],
  },
];

export const MOBILE_PRIMARY = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/workouts', label: 'Train', icon: Dumbbell },
  { to: '/nutrition', label: 'Food', icon: Salad },
  { to: '/progress', label: 'Progress', icon: LineChart },
];

export function NavList({ onNavigate, compact = false, isAdmin = false }) {
  const sections = isAdmin
    ? [
        ...NAV_SECTIONS,
        {
          label: 'Admin',
          items: [
            { to: '/admin', label: 'Admin console', icon: ShieldCheck, end: true },
            { to: '/admin/feedback', label: 'Feedback inbox', icon: Inbox },
          ],
        },
      ]
    : NAV_SECTIONS;

  return (
    <nav className="flex flex-col gap-5" aria-label="Main navigation">
      {sections.map((section) => (
        <div key={section.label}>
          {!compact && (
            <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/70">{section.label}</p>
          )}
          <div className="space-y-0.5">
            {section.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onNavigate}
                className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}
              >
                <item.icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
                {item.badge && (
                  <span className="ml-auto rounded-full border border-brand/25 bg-brand/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-brand">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

export const QUICK_LINKS = [
  { to: '/reports', label: 'Export report', icon: BookmarkCheck },
];
